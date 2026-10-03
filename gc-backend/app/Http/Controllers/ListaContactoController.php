<?php
namespace App\Http\Controllers;

use App\Http\Requests\ListaContactoRequest;
use App\Models\Contacto;
use App\Models\ListaContacto;
use App\Services\ListaContactoService;
use App\Services\ML\MLIntegrationService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ListaContactoController extends Controller
{
    public function __construct(
        private readonly ListaContactoService $listaContactoService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $filtros = $request->validate([
            'estado' => 'nullable|in:activa,inactiva',
            'term' => 'nullable|string|max:255',
            'per_page' => 'nullable|integer|min:1|max:100',
            'page' => 'nullable|integer|min:1',
        ]);

        try {

            $perPage = $request->integer('per_page', 50);

            $listas = $this->listaContactoService->getAllPaginated($filtros, $perPage);

            return response()->json([
                'success' => true,
                'data' => $listas->items(),
                'meta' => [
                    'current_page' => $listas->currentPage(),
                    'last_page' => $listas->lastPage(),
                    'per_page' => $listas->perPage(),
                    'total' => $listas->total(),
                    'from' => $listas->firstItem(),
                    'to' => $listas->lastItem(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener listas',
                //'message' => 'Error al obtener listas: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function store(ListaContactoRequest $request): JsonResponse
    {
        try {
            $lista = $this->listaContactoService->create($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Lista creada exitosamente',
                'data' => $lista,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear lista',
                //'message' => 'Error al crear lista: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $lista_contactos = $this->listaContactoService->findById($id);

            if (!$lista_contactos) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lista no encontrada',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $lista_contactos,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener lista',
                //'message' => 'Error al obtener lista: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function update(ListaContactoRequest $request, ListaContacto $listas_contacto)
    {
        try {
            $lista = $this->listaContactoService->update($listas_contacto, $request->validated());

            if (!$lista) {
                return response()->json([
                    'success' => false,
                    'message' => 'Lista no encontrada',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'message' => 'Lista actualizada exitosamente',
                'data' => $lista,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar lista'
                //'message' => 'Error al actualizar lista: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $deleted = $this->listaContactoService->delete($id);

            if ($deleted) {
                return response()->json([
                    'success' => true,
                    'message' => 'Lista eliminada exitosamente',
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'No se pudo eliminar la lista',
            ], 400);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar lista',
                //'message' => 'Error al eliminar lista: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function agregarContactos(Request $request, ListaContacto $lista): JsonResponse
    {
        try {
            $request->validate([
                'contactos' => 'required|array',
                'contactos.*' => 'exists:contactos,id',
            ]);

            $resultado = $this->listaContactoService->agregarContactos($lista, $request->contactos);
            $listaActualizada = $resultado['lista'];
            $nuevos = $resultado['nuevos'];

            if ($nuevos === 0) {
                return response()->json([
                    'success' => true, // Lo dejamos en true para que el frontend no estalle como error, pero mandamos un mensaje de advertencia
                    'status_type' => 'warning',
                    'message' => 'Los contactos seleccionados ya estaban en la lista',
                    'data' => $listaActualizada,
                ]);
            }

            return response()->json([
                'success' => true,
                'status_type' => 'success',
                'message' => $nuevos === 1 ? '1 contacto agregado correctamente' : "{$nuevos} contactos agregados correctamente",
                'data' => $listaActualizada,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al agregar contactos',
                //'message' => 'Error al agregar contactos: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function removerContactos(Request $request, ListaContacto $lista): JsonResponse
    {
        try {
            $request->validate([
                'contactos' => 'required|array',
                'contactos.*' => 'exists:contactos,id',
            ]);

            $lista = $this->listaContactoService->removerContactos($lista, $request->contactos);

            return response()->json([
                'success' => true,
                'message' => 'Contactos removidos exitosamente',
                'data' => $lista,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al remover contactos',
                //'message' => 'Error al remover contactos: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function aplicarFiltros(ListaContacto $lista): JsonResponse
    {
        try {
            $this->listaContactoService->aplicarCondicionesFiltro($lista);

            return response()->json([
                'success' => true,
                'message' => 'Filtros aplicados exitosamente',
                'data' => $lista->fresh(['contactos']),
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al aplicar filtros'
                //'message' => 'Error al aplicar filtros: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Segmenta los contactos de una lista usando Email Engagement RFM multi-señal.
     *
     * Señales consideradas:
     *  - Recencia        → días desde último clic / apertura / envío
     *  - Frecuencia      → campañas distintas en que interactuó
     *  - Clics totales   → volumen de clics acumulados
     *  - Clics únicos    → diversidad de enlaces visitados
     *  - Aperturas       → total de aperturas únicas por campaña
     *  - Tasa apertura   → aperturas / recibidos
     *  - Tasa clics      → campañas con clic / recibidos
     *  - Score engagement→ ponderado (apertura=1, primer_clic=2, extra_clic=0.5)
     *
     * Escenarios:
     *  - Sin historial (0 emails recibidos) → «Nuevos»
     *  - Con historial → K-Means (segmentos VIP, Regulares, Esporádicos, En Riesgo)
     *  - Modelo no disponible               → regla determinista de fallback
     */
    public function segmentar(
        ListaContacto $lista,
        MLIntegrationService $mlService,
        \App\Services\ContactoComportamientoService $comportamientoService
    ): JsonResponse {
        try {
            // Obtenemos TODOS los contactos activos del sistema, no solo los de la lista
            $contactos = Contacto::where('estado', 'activo')
                ->where('subscribed', true)
                ->get();

            if ($contactos->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No hay contactos activos en el sistema para segmentar',
                ], 422);
            }

            $contactoIds = $contactos->pluck('id')->toArray();

            // ── 1. Recalcular comportamiento multi-señal ─────────────────────
            $comportamientos = $comportamientoService->recalcular($contactoIds);

            // ── 2. Separar contactos sin historial ───────────────────────────
            $nuevosIds   = [];
            $clientsData = [];

            foreach ($contactoIds as $cid) {
                $comp = $comportamientos->get($cid);

                if (!$comp || $comp->total_emails_recibidos === 0) {
                    $nuevosIds[] = $cid;
                    continue;
                }

                $clientsData[] = $comportamientoService->toMlFeature($comp);
            }

            // ── 3. Marcar «Nuevos» sin pasar por ML ─────────────────────────
            if (!empty($nuevosIds)) {
                DB::table('contactos')
                    ->whereIn('id', $nuevosIds)
                    ->update(['segmento_ia' => 'Nuevos']);

                DB::table('contacto_comportamientos')
                    ->whereIn('contacto_id', $nuevosIds)
                    ->update([
                        'segmento_ia'         => 'Nuevos',
                        'ultima_segmentacion' => now(),
                    ]);
            }

            // ── 4. K-Means para contactos con historial ──────────────────────
            $distribucion = [];
            $segmentosPorContacto = [];

            if (!empty($clientsData)) {
                try {
                    $result = $mlService->segmentClients(0, $clientsData);

                    if (empty($result) || empty($result['segments'])) {
                        throw new \Exception("El modelo K-Means no devolvió segmentos (probablemente no esté entrenado).");
                    }

                    DB::transaction(function () use ($result, &$segmentosPorContacto) {
                        foreach ($result['segments'] as $seg) {
                            $label = $seg['segment_label'];
                            $cid   = $seg['client_id'];

                            Contacto::where('id', $cid)
                                ->update(['segmento_ia' => $label]);

                            DB::table('contacto_comportamientos')
                                ->where('contacto_id', $cid)
                                ->update([
                                    'segmento_ia'         => $label,
                                    'ultima_segmentacion' => now(),
                                ]);

                            $segmentosPorContacto[$cid] = $label;
                        }
                    });

                    $distribucion = collect($result['segments'])
                        ->groupBy('segment_label')
                        ->map(fn($g) => count($g))
                        ->toArray();
                        
                } catch (\Exception $mlError) {
                    // Fallback determinista si el ML no está disponible o falla
                    Log::warning('[Segmentar] ML no disponible o falló, aplicando reglas deterministas: ' . $mlError->getMessage());

                    foreach ($clientsData as $clientData) {
                        $comp  = $comportamientos->get($clientData['client_id']);
                        $label = $this->segmentarPorReglas($comp);

                        Contacto::where('id', $clientData['client_id'])
                            ->update(['segmento_ia' => $label]);

                        DB::table('contacto_comportamientos')
                            ->where('contacto_id', $clientData['client_id'])
                            ->update([
                                'segmento_ia'         => $label,
                                'ultima_segmentacion' => now(),
                            ]);

                        $segmentosPorContacto[$clientData['client_id']] = $label;
                        $distribucion[$label] = ($distribucion[$label] ?? 0) + 1;
                    }
                }
            }

            if (!empty($nuevosIds)) {
                $distribucion['Nuevos'] = ($distribucion['Nuevos'] ?? 0) + count($nuevosIds);
            }

            // ── 5. Poblar la lista con segmentos de alta interacción ─────────
            //       Se agregan: VIP / Top, Regulares
            //       Se excluyen: Esporádicos, En Riesgo (Dormidos), Nuevos
            $segmentosEnLista = ['VIP / Top', 'Regulares'];
            $contactosParaLista = collect($segmentosPorContacto)
                ->filter(fn($label) => in_array($label, $segmentosEnLista))
                ->keys()
                ->toArray();

            $agregadosALista = 0;
            if (!empty($contactosParaLista)) {
                // Obtener los que ya están en la lista para no contarlos como "nuevos agregados"
                $yaEnLista = DB::table('lista_contacto_miembros')
                    ->where('lista_contactos_id', $lista->id)
                    ->whereIn('contacto_id', $contactosParaLista)
                    ->pluck('contacto_id')
                    ->toArray();

                $nuevosParaAgregar = array_diff($contactosParaLista, $yaEnLista);
                $agregadosALista = count($nuevosParaAgregar);

                if ($agregadosALista > 0) {
                    $inserts = array_map(fn($cid) => [
                        'lista_contactos_id' => $lista->id,
                        'contacto_id'        => $cid,
                        'fecha_insercion'    => now(),
                        'created_at'         => now(),
                        'updated_at'         => now(),
                    ], $nuevosParaAgregar);

                    DB::table('lista_contacto_miembros')->insert($inserts);

                    // Actualizar contador de la lista
                    $totalEnLista = DB::table('lista_contacto_miembros')
                        ->where('lista_contactos_id', $lista->id)
                        ->count();

                    $lista->update(['total_contactos' => $totalEnLista]);
                }
            }

            Log::info('[Segmentar] Email-RFM multi-señal completado', [
                'lista_id'          => $lista->id,
                'nuevos'            => count($nuevosIds),
                'con_historial'     => count($clientsData),
                'agregados_a_lista' => $agregadosALista,
                'distribucion'      => $distribucion,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Segmentación completada con éxito',
                'data'    => [
                    'total_contactos'   => $contactos->count(),
                    'nuevos'            => count($nuevosIds),
                    'con_historial'     => count($clientsData),
                    'agregados_a_lista' => $agregadosALista,
                    'segmentos_en_lista'=> $segmentosEnLista,
                    'distribucion'      => $distribucion,
                ],
            ]);

        } catch (\Exception $e) {
            Log::error('[Segmentar] Error: ' . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
            return response()->json([
                'success' => false,
                'message' => 'Error al segmentar: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Fallback determinista cuando el ML no está disponible.
     * Clasifica usando umbrales sobre las señales calculadas.
     */
    private function segmentarPorReglas(\App\Models\ContactoComportamiento $c): string
    {
        $score    = $c->score_engagement;
        $recencia = $c->dias_desde_ultima_interaccion;
        $frec     = $c->frecuencia_interaccion;
        $tasaClic = $c->tasa_clics;

        // VIP: alto score + baja recencia + alta frecuencia
        if ($score >= 5 && $recencia <= 30 && $frec >= 3) {
            return 'VIP / Top';
        }

        // En Riesgo: lleva mucho tiempo sin interactuar
        if ($recencia > 90 && $score < 2) {
            return 'En Riesgo (Dormidos)';
        }

        // Regulares: interacción moderada
        if ($frec >= 2 || $tasaClic > 0.1 || $score >= 2) {
            return 'Regulares';
        }

        return 'Esporádicos';
    }
}

