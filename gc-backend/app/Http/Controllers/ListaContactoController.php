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
     * Segmenta los contactos de una lista usando Email Engagement RFM.
     * - Sin historial de email → "Nuevos" directo
     * - Con historial → K-Means sobre aperturas/clics/recencia
     */
    public function segmentar(ListaContacto $lista, MLIntegrationService $mlService): JsonResponse
    {
        try {
            $lista->load('contactos');

            $contactos = $lista->contactos
                ->where('estado', 'activo')
                ->where('subscribed', true)
                ->values();

            if ($contactos->isEmpty()) {
                return response()->json(['success' => false, 'message' => 'No hay contactos activos en la lista'], 422);
            }

            $contactoIds = $contactos->pluck('id')->toArray();

            // ── Calcular métricas Email-RFM por contacto ────────────────────────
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

            $ahora       = now();
            $nuevosIds   = [];
            $clientsData = [];

            foreach ($contactos as $contacto) {
                $stats = $emailStats->get($contacto->id);
                $clics = $clickStats->get($contacto->id);

                if (!$stats || (int) $stats->total_recibidos === 0) {
                    $nuevosIds[] = $contacto->id;
                    continue;
                }

                $ultimaInteraccion = $stats->ultima_apertura ?? $stats->ultimo_envio;
                $recencyDays = $ultimaInteraccion
                    ? (int) $ahora->diffInDays(Carbon::parse($ultimaInteraccion))
                    : 365;

                $totalRecibidos = (int) $stats->total_recibidos;
                $totalAperturas = (int) $stats->total_aperturas;
                $totalClics     = (int) ($clics->total_clics ?? 0);
                $engagementRate = $totalRecibidos > 0
                    ? round(($totalClics / $totalRecibidos) * 100, 2)
                    : 0;

                $clientsData[] = [
                    'client_id'       => $contacto->id,
                    'recency_days'    => $recencyDays,
                    'frequency'       => $totalAperturas,
                    'monetary'        => $totalClics,
                    'avg_order_value' => $engagementRate,
                    'total_orders'    => $totalRecibidos,
                ];
            }

            // ── Marcar "Nuevos" sin ML ───────────────────────────────────────
            if (!empty($nuevosIds)) {
                DB::table('contactos')
                    ->whereIn('id', $nuevosIds)
                    ->update(['segmento_ia' => 'Nuevos']);
            }

            // ── K-Means para contactos con historial ───────────────────────
            $distribucion = [];
            $segmentados  = [];

            if (!empty($clientsData)) {
                // Usamos id=0 porque esta segmentación no pertenece a una campaña
                $result = $mlService->segmentClients(0, $clientsData);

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

            if (!empty($nuevosIds)) {
                $distribucion['Nuevos'] = ($distribucion['Nuevos'] ?? 0) + count($nuevosIds);
            }

            Log::info('Segmentación Email-RFM (lista directa) completada', [
                'lista_id'      => $lista->id,
                'nuevos'        => count($nuevosIds),
                'con_historial' => count($clientsData),
                'distribucion'  => $distribucion,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Segmentación completada con éxito',
                'data'    => [
                    'total_contactos' => $contactos->count(),
                    'nuevos'          => count($nuevosIds),
                    'con_historial'   => count($clientsData),
                    'distribucion'    => $distribucion,
                ],
            ]);
        } catch (\Exception $e) {
            Log::error('Error en segmentación lista: ' . $e->getMessage());
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }
}
