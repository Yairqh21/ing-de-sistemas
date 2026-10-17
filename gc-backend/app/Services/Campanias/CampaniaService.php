<?php
namespace App\Services\Campanias;

use App\Jobs\ProcesarBatchJob;
use App\Models\Campania;
use App\Models\Email;
use App\Models\EmailBatch;
use App\Models\ListaContacto;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CampaniaService
{
    private const BATCH_SIZE = 1000;
    private const BATCH_NAME_PREFIX = ' - Batch ';

    public function __construct(
        private readonly Campania $campaniaModel,
        private readonly ListaContacto $listaContactoModel,
        private readonly TrackingService $trackingService,
    ) {
    }

    // ==================== OPERACIONES CRUD ====================

    /**
     * Obtener campañas paginadas con filtros
     */
    public function getAllPaginated(array $filters = [], int $perPage = 50)
    {
        return $this->campaniaModel
            ->when(isset($filters['search']), function ($query) use ($filters) {
                $query->where('nombre', 'like', "%{$filters['search']}%");
            })
            ->when(isset($filters['estado']), fn($q) => $q->where('estado', $filters['estado']))
            ->with(['listaContactos'])
            ->orderBy('prioridad', 'asc')
            // ->orderBy('created_at', 'asc')
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    /**
     * Buscar campaña por ID con relaciones
     */
    public function findById(int $id): ?Campania
    {
        return $this->campaniaModel//->with(['listaContactos', 'listaContactos.contactos'])
            ->with(['listaContactos'])
            ->find($id);
    }

    /**
     * Crear nueva campaña con toda su estructura
     */
    public function create(array $data): Campania
    {
        // Log::info('Datos recibidos del servicio: ' . json_encode($data));

        return DB::transaction(function () use ($data) {
            // 1. Validar y cargar lista de contactos
            $lista = $this->validarListaContactos($data);
            $data['total_emails'] = $lista->total_contactos;

            // 2. Crear campaña
            $campania = $this->campaniaModel->create($data);

            // 3. Procesar enlaces del contenido HTML
            $htmlProcesado = $this->procesarPlantilla($campania);

            // 4. Crear EmailBatch inicial
            $emailBatch = $this->crearEmailBatch($campania, $htmlProcesado);

            // 5. Preparar emails para envío
            $totalEmails = $this->prepararEmailsParaEnvio($campania, $emailBatch, $htmlProcesado);

            // 6. Actualizar totales
            $emailBatch->update(['total_emails' => $totalEmails]);
            $campania->update(['total_emails' => $totalEmails]);

            // 7. Iniciar automáticamente si está configurado
            //Log::info('dator de envia_-inmediato------>'. $campania->enviar_inmediato);
            if ($campania->enviar_inmediato) {
                $this->iniciarCampania($campania);
            }

            Log::info("Campaña creada exitosamente", [
                'campania_id' => $campania->id,
                'total_emails' => $totalEmails,
                'batch_id' => $emailBatch->id,
            ]);

            return $campania->load('plantilla', 'listaContactos');
        });
    }

    /**
     * Actualizar campaña existente
     */
    public function update(Campania $campania, array $data): Campania
    {
        return DB::transaction(function () use ($campania, $data) {
            // Validar estado antes de modificar
            if (in_array($campania->estado, ['en_proceso', 'completada'])) {
                throw new \Exception('No se puede modificar una campaña en proceso o completada');
            }

            // Recalcular total si cambia la lista
            if ($this->cambioListaContactos($campania, $data)) {
                $lista = $this->listaContactoModel->find($data['lista_contactos_id']);
                $data['total_emails'] = $lista?->total_contactos ?? 0;
            }

            $campania->update($data);
            return $campania->fresh(['listaContactos', 'plantilla']);
        });
    }

    /**
     * Eliminar campaña
     */
    public function delete(Campania $campania): bool
    {
        return DB::transaction(function () use ($campania) {
            // Validar que no esté en proceso
            if ($campania->estado === 'en_proceso') {
                throw new \Exception('No se puede eliminar una campaña en proceso');
            }

            return $campania->delete();
        });
    }

    // ==================== ACCIONES DE CAMPAÑA ====================

    /**
     * Iniciar envío de campaña
     */
    public function iniciarCampania(Campania $campania): Campania
    {
        return DB::transaction(function () use ($campania) {
            // Validaciones previas
            $this->validarCampaniaParaIniciar($campania);

            // Ajustar fecha si es necesario
            $this->ajustarFechaInicio($campania);

            // Actualizar estado de campaña
            $campania->update([
                'estado' => 'en_proceso',
                'fecha_real_inicio' => now(),
            ]);

            // Obtener y activar primer batch
            $batch = $this->activarPrimerBatch($campania);

            // Programar job con delay si es necesario
            $this->programarEnvioBatch($campania, $batch);

            Log::info("Campaña iniciada", [
                'campania_id' => $campania->id,
                'batch_id' => $batch->id,
            ]);

            return $campania->fresh();
        });
    }

    /**
     * Pausar campaña en ejecución
     */
    public function pausarCampania(Campania $campania): Campania
    {
        return DB::transaction(function () use ($campania) {

            $batchActivo = $campania->batches()
                ->whereIn('estado', ['en_proceso', 'enviando'])
                ->first();

            if ($batchActivo) {
                // Aquí podrías matar el Job activo si es necesario
                Log::info("Batch activo pausado", ['batch_id' => $batchActivo->id]);
            }

            if (!in_array($campania->estado, ['en_proceso', 'programada'])) {
                throw new \Exception('Solo se pueden pausar campañas en proceso o programadas');
            }

            $campania->update(['estado' => 'pausada']);

            // Pausar todos los batches activos
            $campania->batches()
                ->whereIn('estado', ['en_proceso', 'enviando'])
                ->update(['estado' => 'pausado']);

            Log::info("Campaña pausada", ['campania_id' => $campania->id]);

            return $campania->fresh();
        });
    }

    /**
     * Reanudar campaña pausada
     */
    public function reanudarCampania(Campania $campania): Campania
    {
        return DB::transaction(function () use ($campania) {
            if ($campania->estado !== 'pausada') {
                throw new \Exception('Solo se pueden reanudar campañas pausadas');
            }

            $campania->update(['estado' => 'en_proceso']);

            // Reanudar batches pausados
            $batches = $campania->batches()
                ->where('estado', 'pausado')
                ->get();

            foreach ($batches as $batch) {
                $batch->update(['estado' => 'enviando']);
                dispatch(new ProcesarBatchJob($batch->id));
            }

            Log::info("Campaña reanudada", ['campania_id' => $campania->id]);

            return $campania->fresh();
        });
    }

    /**
     * Cancelar campaña
     */
    public function cancelarCampania(Campania $campania): Campania
    {
        return DB::transaction(function () use ($campania) {
            if (in_array($campania->estado, ['completada', 'cancelada'])) {
                throw new \Exception('La campaña ya está finalizada');
            }

            $campania->update([
                'estado' => 'cancelada',
                'fecha_real_fin' => now(),
            ]);

            // Cancelar todos los batches
            $campania->batches()->update(['estado' => 'cancelado']);

            Log::info("Campaña cancelada", ['campania_id' => $campania->id]);

            return $campania->fresh();
        });
    }

    // ==================== MÉTRICAS Y ESTADÍSTICAS ====================
    public function getMetricas(Campania $campania): array
    {
        $enviados = $campania->emails_enviados;

        $counts = DB::table('eventos_email')
            ->where('campania_id', $campania->id)
            ->selectRaw("
            SUM(CASE WHEN tipo_evento = 'apertura' THEN 1 ELSE 0 END) as aperturas,
            SUM(CASE WHEN tipo_evento = 'queja'    THEN 1 ELSE 0 END) as quejas,
            SUM(CASE WHEN tipo_evento = 'rebote'   THEN 1 ELSE 0 END) as rebotes
        ")
            ->first();

        $clicsTotales = $campania->enlacesRastreados()->sum('total_clics');

        // ✅ Contactos únicos que dieron clic en enlace de WhatsApp (Conversión)
        $conversiones = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->where('clics_enlaces.campania_id', $campania->id)
            ->where(function ($query) {
                $query->where('enlaces_rastreados.url_original', 'LIKE', '%wa.me%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%whatsapp.com%')
                    ->orWhere('enlaces_rastreados.url_original', 'LIKE', '%api.whatsapp%');
            })
            ->distinct()
            ->count('clics_enlaces.contacto_id');

        // // 🔍 DEBUG
        // Log::info('METRICAS DEBUG', [
        //     'campania_id' => $campania->id,
        //     'enviados' => $enviados,
        //     'aperturas' => $counts->aperturas,
        //     'clics_totales' => $clicsTotales,
        //     'conversiones' => $conversiones,
        //     'rebotes' => $counts->rebotes,
        //     'quejas' => $counts->quejas,
        // ]);

        // ✅ NUEVO: contactos con sus aperturas y clics
        $contactos = DB::table('emails')
            ->join('contactos', 'contactos.id', '=', 'emails.contacto_id')
            ->leftJoin(
                DB::raw('(SELECT contacto_id, COUNT(*) as total_clics FROM clics_enlaces WHERE campania_id = ' . $campania->id . ' GROUP BY contacto_id) as clics_por_contacto'),
                'clics_por_contacto.contacto_id',
                '=',
                'emails.contacto_id'
            )
            ->where('emails.campania_id', $campania->id)
            ->select([
                'contactos.id',
                'contactos.nombre',
                'contactos.apellido',
                'contactos.correo',
                'contactos.subscribed',
                'contactos.estado as contacto_estado',
                'contactos.fecha_baja',
                'emails.estado',
                'emails.fecha_envio',
                'emails.fecha_apertura',
                'emails.fecha_primer_click',
                DB::raw('COALESCE(clics_por_contacto.total_clics, 0) as total_clics'),
            ])
            ->get();


        // ✅ NUEVO: qué enlaces clickeó cada contacto
        $clicsDetalle = DB::table('clics_enlaces')
            ->join('enlaces_rastreados', 'enlaces_rastreados.id', '=', 'clics_enlaces.enlace_id')
            ->where('clics_enlaces.campania_id', $campania->id)
            ->select([
                'clics_enlaces.contacto_id',
                'enlaces_rastreados.url_original',
                'clics_enlaces.fecha_click',
            ])
            ->orderBy('clics_enlaces.fecha_click', 'desc')
            ->get()
            ->groupBy('contacto_id');


        return [
            'emails_enviados' => (int) $enviados,
            'aperturas' => (int) $counts->aperturas,
            'clics' => (int) $clicsTotales,
            'conversiones' => (int) $conversiones,
            'rebotes' => (int) $counts->rebotes,
            'quejas' => (int) $counts->quejas,

            'tasa_apertura' => $enviados ? round($counts->aperturas / $enviados * 100, 2) : 0,
            'tasa_clics' => $enviados ? round($clicsTotales / $enviados * 100, 2) : 0,
            'tasa_conversion' => $enviados ? round($conversiones / $enviados * 100, 2) : 0,
            'tasa_rebotes' => $enviados ? round($counts->rebotes / $enviados * 100, 2) : 0,
            'tasa_queja' => $enviados ? round($counts->quejas / $enviados * 100, 2) : 0,

            'contactos' => $contactos,
            'clics_detalle' => $clicsDetalle,
        ];
    }

    /**
     * Obtener estadísticas globales
     */
    public function getEstadisticas(): array
    {
        return [
            'total' => $this->campaniaModel->count(),
            'programadas' => $this->campaniaModel->where('estado', 'programada')->count(),
            'en_proceso' => $this->campaniaModel->where('estado', 'en_proceso')->count(),
            'completadas' => $this->campaniaModel->where('estado', 'completada')->count(),
            'pausadas' => $this->campaniaModel->where('estado', 'pausada')->count(),
            'canceladas' => $this->campaniaModel->where('estado', 'cancelada')->count(),
            'emails_totales' => $this->campaniaModel->sum('total_emails'),
            'emails_enviados' => $this->campaniaModel->sum('emails_enviados'),
        ];
    }

    // ==================== MÉTODOS PRIVADOS - HELPERS ====================

    /**
     * Validar lista de contactos y que tenga contactos
     */
    private function validarListaContactos(array $data): ListaContacto
    {
        if (!isset($data['lista_contactos_id'])) {
            throw new \Exception('Debe especificar una lista de contactos');
        }

        $lista = $this->listaContactoModel->find($data['lista_contactos_id']);

        if (!$lista) {
            throw new \Exception('La lista de contactos no existe');
        }

        if ($lista->total_contactos === 0) {
            throw new \Exception('La lista de contactos está vacía');
        }

        return $lista;
    }

    /**
     * Procesar plantilla y enlaces de tracking
     */
    private function procesarPlantilla(Campania $campania): ?string
    {
        if (!$campania->plantilla) {
            return null;
        }

        return $this->trackingService->procesarEnlaces($campania);
    }

    /**
     * Crear EmailBatch inicial
     */
    private function crearEmailBatch(Campania $campania, ?string $htmlProcesado): EmailBatch
    {
        return EmailBatch::create([
            'campania_id' => $campania->id,
            'nombre_batch' => $campania->nombre . self::BATCH_NAME_PREFIX . '1',
            'batch_number' => 1,
            'total_emails' => 0,
            'emails_procesados' => 0,
            'emails_enviados' => 0,
            'emails_fallidos' => 0,
            'asunto_base' => $campania->plantilla->asunto ?? null,
            'contenido_html_base' => $htmlProcesado,
            'contenido_texto_base' => strip_tags($htmlProcesado ?? ''),
            'provider' => config('mail.driver_custom', 'laravel'),
            'estado' => 'preparando',
            'velocidad_envio' => $campania->velocidad_envio ?? 100,
            'prioridad' => $campania->prioridad ?? 5,
        ]);
    }

    /**
     * Preparar emails individuales para envío
     */
    private function prepararEmailsParaEnvio(Campania $campania, EmailBatch $emailBatch): int
    {
        $campania->load('listaContactos.contactos');

        // Filtrar solo contactos activos y suscritos
        $contactos = $campania->listaContactos
            ->contactos
            ->where('estado', 'activo')
            ->where('subscribed', true);

        if ($contactos->isEmpty()) {
            throw new \Exception('No hay contactos activos y suscritos para enviar');
        }

        $totalEmails = 0;
        $mlService = app(\App\Services\ML\MLIntegrationService::class);

        // Procesar en lotes para mejor performance
        foreach ($contactos->chunk(self::BATCH_SIZE) as $chunk) {
            $emailsData = [];
            
            // 1. Preparar datos para predicción
            $clientsData = [];
            foreach ($chunk as $contacto) {
                // Extraemos métricas demográficas de campos_personalizados o usamos defaults
                $demo = $contacto->campos_personalizados['demografia'] ?? [];
                $clientsData[] = [
                    'client_id' => $contacto->id,
                    'age' => $demo['age'] ?? 30,
                    'job' => $demo['job'] ?? 'unknown',
                    'marital' => $demo['marital'] ?? 'married',
                    'education' => $demo['education'] ?? 'secondary',
                    'default' => $demo['default'] ?? 'no',
                    'balance' => $demo['balance'] ?? 0,
                    'housing' => $demo['housing'] ?? 'no',
                    'loan' => $demo['loan'] ?? 'no',
                    'contact' => $demo['contact'] ?? 'unknown',
                    'day' => $demo['day'] ?? 15,
                    'month' => $demo['month'] ?? 'may',
                    'duration' => $demo['duration'] ?? 100,
                    'campaign' => $demo['campaign'] ?? 1,
                    'pdays' => $demo['pdays'] ?? -1,
                    'previous' => $demo['previous'] ?? 0,
                    'poutcome' => $demo['poutcome'] ?? 'unknown',
                ];
            }

            // 2. Llamar al microservicio ML para predecir
            $predictions = [];
            if (!empty($clientsData)) {
                $response = $mlService->predictConversion($campania->id, $clientsData);
                if (!empty($response['predictions'])) {
                    foreach ($response['predictions'] as $pred) {
                        $predictions[$pred['client_id']] = $pred;
                    }
                }
            }

            // 3. Crear Emails
            foreach ($chunk as $contacto) {
                // Validar email antes de crear
                if (!filter_var($contacto->correo, FILTER_VALIDATE_EMAIL)) {
                    Log::warning("Email inválido omitido: {$contacto->correo}");
                    continue;
                }
                
                $estado = 'pendiente';
                
                // 4. Aplicar Filtro IA: Si sabemos que no convertirá y estamos seguros, omitimos el envío real
                $pred = $predictions[$contacto->id] ?? null;
                if ($pred) {
                    // Guardar probabilidad en DB
                    $contacto->update(['probabilidad_conversion_ia' => $pred['probability']]);

                    // Si no va a convertir y la confianza es alta, marcamos como omitido para ahorrar costos
                    if ($pred['will_convert'] === false && $pred['confidence'] === 'Alta') {
                        $estado = 'omitido_ia'; 
                    }
                }

                $emailsData[] = [
                    'campania_id' => $campania->id,
                    'batch_id' => $emailBatch->id,
                    'contacto_id' => $contacto->id,
                    'email_destinatario' => $contacto->correo,
                    'estado' => $estado,
                    'intentos_envio' => 0,
                    'tracking_token' => bin2hex(random_bytes(32)),
                    'created_at' => now(),
                    'updated_at' => now(),
                ];

                $totalEmails++;
            }

            // Inserción masiva
            if (!empty($emailsData)) {
                Email::insert($emailsData);
            }
        }

        return $totalEmails;
    }

    /**
     * Verificar si cambió la lista de contactos
     */
    private function cambioListaContactos(Campania $campania, array $data): bool
    {
        return isset($data['lista_contactos_id'])
            && $campania->lista_contactos_id != $data['lista_contactos_id'];
    }

    /**
     * Validar que la campaña puede iniciarse
     */
    private function validarCampaniaParaIniciar(Campania $campania): void
    {
        if ($campania->estado !== 'programada') {
            throw new \Exception('Solo se pueden iniciar campañas programadas');
        }

        if (!$campania->plantilla_id) {
            throw new \Exception('La campaña no tiene plantilla asignada');
        }

        if (!$campania->lista_contactos_id) {
            throw new \Exception('La campaña no tiene lista de contactos asignada');
        }

        $emailsPendientes = Email::where('campania_id', $campania->id)
            ->where('estado', 'pendiente')
            ->count();

        if ($emailsPendientes === 0) {
            throw new \Exception('No hay emails pendientes para enviar');
        }
    }

    /**
     * Ajustar fecha de inicio si ya pasó la fecha programada
     */
    private function ajustarFechaInicio(Campania $campania): void
    {
        $fechaActual = now();

        if ($campania->fecha_programada_inicio && $campania->fecha_programada_inicio > $fechaActual) {
            return; // La fecha programada es futura, no ajustar
        }

        // Actualizar fecha de inicio a ahora
        $campania->update([
            'fecha_programada_inicio' => $fechaActual,
        ]);
    }

    /**
     * Activar el primer batch de la campaña
     */
    private function activarPrimerBatch(Campania $campania): EmailBatch
    {
        $batch = $campania->batches()->first();

        if (!$batch) {
            throw new \Exception('No se encontró batch para la campaña');
        }

        $batch->update([
            'estado' => 'enviando',
            'fecha_inicio' => now(),
        ]);

        return $batch;
    }

    /**
     * Programar el job de envío con delay si es necesario
     */
    private function programarEnvioBatch(Campania $campania, EmailBatch $batch): void
    {
        $delay = now()->greaterThanOrEqualTo($campania->fecha_programada_inicio)
            ? now()
            : $campania->fecha_programada_inicio;

        dispatch(new ProcesarBatchJob($batch->id))->delay($delay);

        Log::info("Job de envío programado", [
            'campania_id' => $campania->id,
            'batch_id' => $batch->id,
            'delay' => $delay->toDateTimeString(),
        ]);
    }
}
