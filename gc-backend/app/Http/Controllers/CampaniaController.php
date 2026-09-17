<?php
namespace App\Http\Controllers;

use App\Http\Requests\CampaniaRequest;
use App\Models\Campania;
use App\Models\Contacto;
use App\Services\Campanias\CampaniaService;
use App\Services\ML\MLIntegrationService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class CampaniaController extends Controller
{
    public function __construct(
        private readonly CampaniaService $campaniaService,
    ) {
    }


    public function index(Request $request): JsonResponse
    {

        $filters = $request->validate([
            'search' => 'nullable|string|max:255',
            'estado' => 'nullable|string|in:programada,en_proceso,pausada,completada,cancelada',
            'per_page' => 'nullable|integer|min:5|max:100',
            'page' => 'nullable|integer|min:1',

        ]);

        try {

            $perPage = $request->integer('per_page', 50);

            $paginator = $this->campaniaService->getAllPaginated($filters, $perPage);

            return response()->json([
                'success' => true,
                'data' => $paginator->items(),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'from' => $paginator->firstItem(),
                    'to' => $paginator->lastItem(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener campañas: ' . $e->getMessage(),
            ], 500);

            // Log::error('Error al listar campañas', [
            //     'exception' => $e,
            //     'request'   => $request->all(),
            //     'user_id'   => auth()->id(),
            // ]);

            // return response()->json([
            //     'success' => false,
            //     'message' => 'Error interno del servidor al obtener las campañas.',
            // ], 500);
        }
    }

    public function store(CampaniaRequest $request): JsonResponse
    {

        // //Log::info('Datos recibidos del front: ' . json_encode($request));
        // //dd('Datos que vienen del front', $request->all());
        // Log::info('Datos recibidos del front controller', $request->all());

        try {

            $campania = $this->campaniaService->create($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Campaña creada exitosamente',
                'data' => $campania,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'data' => $this->campaniaService->findById($id), //$campania->load(['listaContactos', 'listaContactos.contactos']),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function update(CampaniaRequest $request, Campania $campania): JsonResponse
    {
        try {
            $campania = $this->campaniaService->update($campania, $request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Campaña actualizada exitosamente',
                'data' => $campania,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function destroy(Campania $campania): JsonResponse
    {
        try {
            $this->campaniaService->delete($campania);

            return response()->json([
                'success' => true,
                'message' => 'Campaña eliminada exitosamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function optimizarTexto(Request $request, \App\Services\ML\MLIntegrationService $mlService): JsonResponse
    {
        $request->validate([
            'segment_description' => 'required|string|max:255',
            'base_subject' => 'required|string',
            'base_html' => 'required|string',
        ]);

        try {
            $optimizedData = $mlService->optimizeText(
                $request->input('segment_description'),
                $request->input('base_subject'),
                $request->input('base_html')
            );

            if (!$optimizedData) {
                return response()->json(['success' => false, 'message' => 'No se pudo optimizar el texto con IA'], 500);
            }

            return response()->json([
                'success' => true,
                'data' => $optimizedData // returns optimized_subject and optimized_html
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error en IA: ' . $e->getMessage()], 500);
        }
    }

    public function iniciar(Campania $campania): JsonResponse
    {
        try {
            $campania = $this->campaniaService->iniciarcampania($campania);

            return response()->json([
                'success' => true,
                'message' => 'Campaña iniciada exitosamente',
                'data' => $campania,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al iniciar campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function pausar(Campania $campania): JsonResponse
    {
        try {
            $campania = $this->campaniaService->pausarcampania($campania);

            return response()->json([
                'success' => true,
                'message' => 'Campaña pausada exitosamente',
                'data' => $campania,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al pausar campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function reanudar(Campania $campania): JsonResponse
    {
        try {
            $campania = $this->campaniaService->reanudarcampania($campania);

            return response()->json([
                'success' => true,
                'message' => 'Campaña reanudada exitosamente',
                'data' => $campania,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al reanudar campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function cancelar(Campania $campania): JsonResponse
    {
        try {
            $campania = $this->campaniaService->cancelarcampania($campania);

            return response()->json([
                'success' => true,
                'message' => 'Campaña cancelada exitosamente',
                'data' => $campania,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al cancelar campaña: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function metricas(Campania $campania): JsonResponse
    {
        try {
            $metricas = $this->campaniaService->getMetricas($campania);

            return response()->json([
                'success' => true,
                'data' => $metricas,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener métricas: ' . $e->getMessage(),
            ], 500);
        }
    }

    //--------------------------------------
    // Enviart test con laravel smtp
    //--------------------------------------
    // public function enviarTest(Campania $campania): JsonResponse
    // {
    //     try {
    //         $campania = $this->campaniaService->iniciarCampania($campania);

    //         return response()->json([
    //             'success' => true,
    //             'message' => 'Campaña iniciada exitosamente',
    //             'data'    => $campania,
    //         ]);
    //     } catch (\Exception $e) {
    //         return response()->json([
    //             'success' => false,
    //             'message' => 'Error al iniciar campaña: ' . $e->getMessage(),
    //         ], 500);
    //     }
    // }

    /**
     * Segmenta contactos usando Email Engagement como proxy RFM.
     * - Sin historial de email → etiqueta directa "Nuevos" (sin llamar al ML)
     * - Con historial → usa aperturas/clics/recencia como R/F/M y llama al K-Means
     */
    public function segmentar(Campania $campania, MLIntegrationService $mlService): JsonResponse
    {
        try {
            $campania->load('listaContactos.contactos');

            if (!$campania->listaContactos) {
                return response()->json(['success' => false, 'message' => 'La campaña no tiene lista de contactos'], 422);
            }

            $contactos = $campania->listaContactos->contactos
                ->where('estado', 'activo')
                ->where('subscribed', true)
                ->values();

            if ($contactos->isEmpty()) {
                return response()->json(['success' => false, 'message' => 'No hay contactos activos en la lista'], 422);
            }

            $contactoIds = $contactos->pluck('id')->toArray();

            // ── 1. Calcular métricas de engagement por contacto en una sola query ──
            $emailStats = DB::table('emails')
                ->whereIn('contacto_id', $contactoIds)
                ->select(
                    'contacto_id',
                    DB::raw('COUNT(*) as total_recibidos'),
                    DB::raw('SUM(CASE WHEN fecha_apertura IS NOT NULL THEN 1 ELSE 0 END) as total_aperturas'),
                    DB::raw('MAX(fecha_apertura) as ultima_apertura'),
                    DB::raw('MAX(fecha_envio) as ultimo_envio')
                )
                ->groupBy('contacto_id')
                ->get()
                ->keyBy('contacto_id');

            $clickStats = DB::table('clics_enlaces')
                ->whereIn('contacto_id', $contactoIds)
                ->select('contacto_id', DB::raw('COUNT(*) as total_clics'))
                ->groupBy('contacto_id')
                ->get()
                ->keyBy('contacto_id');

            $ahora      = now();
            $nuevosIds  = [];
            $clientsData = [];

            foreach ($contactos as $contacto) {
                $stats = $emailStats->get($contacto->id);
                $clics = $clickStats->get($contacto->id);

                // ── Sin historial de email → etiqueta directa como "Nuevos" ──
                if (!$stats || (int) $stats->total_recibidos === 0) {
                    $nuevosIds[] = $contacto->id;
                    continue;
                }

                // ── Con historial → calcular métricas Email-RFM ──────────────
                // R: días desde la última apertura (o último envío si nunca abrió)
                $ultimaInteraccion = $stats->ultima_apertura ?? $stats->ultimo_envio;
                $recencyDays = $ultimaInteraccion
                    ? (int) $ahora->diffInDays(Carbon::parse($ultimaInteraccion))
                    : 365;

                $totalRecibidos  = (int) $stats->total_recibidos;
                $totalAperturas  = (int) $stats->total_aperturas;   // F: frecuencia de aperturas
                $totalClics      = (int) ($clics->total_clics ?? 0); // M: engagement (clics)
                $engagementRate  = $totalRecibidos > 0
                    ? round(($totalClics / $totalRecibidos) * 100, 2)
                    : 0;

                $clientsData[] = [
                    'client_id'       => $contacto->id,
                    'recency_days'    => $recencyDays,      // R
                    'frequency'       => $totalAperturas,   // F
                    'monetary'        => $totalClics,       // M
                    'avg_order_value' => $engagementRate,   // tasa de engagement %
                    'total_orders'    => $totalRecibidos,   // emails recibidos
                ];
            }

            // ── 2. Marcar "Nuevos" directamente sin pasar por el ML ───────────
            if (!empty($nuevosIds)) {
                DB::table('contactos')
                    ->whereIn('id', $nuevosIds)
                    ->update(['segmento_ia' => 'Nuevos']);
            }

            // ── 3. Segmentar con K-Means solo los que tienen historial ────────
            $distribucion = [];
            $segmentados  = [];

            if (!empty($clientsData)) {
                $result = $mlService->segmentClients($campania->id, $clientsData);

                if (!empty($result['segments'])) {
                    DB::transaction(function () use ($result) {
                        foreach ($result['segments'] as $seg) {
                            Contacto::where('id', $seg['client_id'])
                                ->update(['segmento_ia' => $seg['segment_label']]);
                        }
                    });

                    $distribucion = collect($result['segments'])
                        ->groupBy('segment_label')
                        ->map(fn($g) => count($g))
                        ->toArray();

                    $segmentados = $result['segments'];
                }
            }

            // Incluir "Nuevos" en la distribución final
            if (!empty($nuevosIds)) {
                $distribucion['Nuevos'] = ($distribucion['Nuevos'] ?? 0) + count($nuevosIds);
            }

            Log::info('Segmentación Email-RFM completada', [
                'campania_id'    => $campania->id,
                'nuevos'         => count($nuevosIds),
                'con_historial'  => count($clientsData),
                'distribucion'   => $distribucion,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Segmentación completada con éxito',
                'data'    => [
                    'total_contactos'  => $contactos->count(),
                    'nuevos'           => count($nuevosIds),
                    'con_historial'    => count($clientsData),
                    'distribucion'     => $distribucion,
                    'segments'         => $segmentados,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error en segmentación ML: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Error en segmentación: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Devuelve métricas de IA para una campaña:
     * distribución de segmentos, score promedio de conversión y emails omitidos por IA.
     */
    public function mlInsights(Campania $campania): JsonResponse
    {
        try {
            $campaniaId = $campania->id;

            // 1. Distribución de segmentos de los contactos de la lista
            $campania->load('listaContactos');
            $segmentos = [];
            if ($campania->listaContactos) {
                $segmentos = DB::table('lista_contacto_miembros')
                    ->join('contactos', 'contactos.id', '=', 'lista_contacto_miembros.contacto_id')
                    ->where('lista_contacto_miembros.lista_contactos_id', $campania->lista_contactos_id)
                    ->whereNotNull('contactos.segmento_ia')
                    ->select('contactos.segmento_ia', DB::raw('COUNT(*) as total'))
                    ->groupBy('contactos.segmento_ia')
                    ->pluck('total', 'segmento_ia')
                    ->toArray();
            }

            // 2. Score promedio de conversión de los emails de esta campaña
            $scorePromedio = DB::table('emails')
                ->join('contactos', 'contactos.id', '=', 'emails.contacto_id')
                ->where('emails.campania_id', $campaniaId)
                ->whereNotNull('contactos.probabilidad_conversion_ia')
                ->avg('contactos.probabilidad_conversion_ia');

            // 3. Emails omitidos por IA vs enviados
            $conteoEstados = DB::table('emails')
                ->where('campania_id', $campaniaId)
                ->selectRaw("
                    SUM(CASE WHEN estado = 'omitido_ia' THEN 1 ELSE 0 END) as omitidos_ia,
                    SUM(CASE WHEN estado IN ('enviado','entregado','abierto') THEN 1 ELSE 0 END) as enviados,
                    COUNT(*) as total
                ")
                ->first();

            return response()->json([
                'success' => true,
                'data'    => [
                    'segmentos'             => $segmentos,
                    'score_promedio'        => $scorePromedio ? round((float)$scorePromedio * 100, 1) : null,
                    'emails_omitidos_ia'    => (int) ($conteoEstados->omitidos_ia ?? 0),
                    'emails_enviados'       => (int) ($conteoEstados->enviados ?? 0),
                    'total_emails'          => (int) ($conteoEstados->total ?? 0),
                    'contactos_segmentados' => array_sum($segmentos),
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error en mlInsights: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Error al obtener insights: ' . $e->getMessage()], 500);
        }
    }

}
