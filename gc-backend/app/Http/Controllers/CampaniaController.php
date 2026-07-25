<?php
namespace App\Http\Controllers;

use App\Http\Requests\CampaniaRequest;
use App\Models\Campania;
use App\Services\Campanias\CampaniaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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

    //acciones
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

}
