<?php
namespace App\Http\Controllers;

use App\Http\Requests\StorePlantillaRequest as RequestsStorePlantillaRequest;
use App\Http\Requests\UpdatePlantillaRequest as RequestsUpdatePlantillaRequest;
use App\Services\PlantillaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class PlantillaController extends Controller
{
    public function __construct(
        private PlantillaService $plantillaService
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $filtros = $request->validate([
            'estado' => 'nullable|in:activa,inactiva',
            'term' => 'nullable|string|max:255',
            'orden' => 'nullable|in:asc,desc',
            'orden_por' => 'nullable|in:id,nombre,created_at,updated_at,estado',
            'per_page' => 'nullable|integer|min:1|max:100',
            'page' => 'nullable|integer|min:1',
        ]);

        try {
            $plantillas = $this->plantillaService->listarPlantillas($filtros);

            return response()->json([
                'success' => true,
                'data' => $plantillas->items(),
                'meta' => [
                    'total' => $plantillas->total(),
                    'per_page' => $plantillas->perPage(),
                    'current_page' => $plantillas->currentPage(),
                    'last_page' => $plantillas->lastPage(),
                    'from' => $plantillas->firstItem(),
                    'to' => $plantillas->lastItem(),
                ],
                'message' => 'Plantillas obtenidas correctamente',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener las plantillas',
                //'error'   => config('app.debug') ? $e->getMessage() : null,
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function store(RequestsStorePlantillaRequest $request): JsonResponse
    {
        try {
            $datos = $request->validated();
            $plantilla = $this->plantillaService->crearPlantilla($datos);

            return response()->json([
                'success' => true,
                'data' => $plantilla,
                'message' => 'Plantilla creada correctamente',
            ], Response::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear la plantilla',
                //'message' => 'Error al crear la plantilla: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function show(int $id): JsonResponse
    {
        try {
            $plantilla = $this->plantillaService->obtenerPlantilla($id);

            if (!$plantilla) {
                return response()->json([
                    'success' => false,
                    'message' => 'Plantilla no encontrada',
                ], Response::HTTP_NOT_FOUND);
            }

            return response()->json([
                'success' => true,
                'data' => $plantilla,
                'message' => 'Plantilla obtenida correctamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener la plantilla',
                //'message' => 'Error al obtener la plantilla: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function update(RequestsUpdatePlantillaRequest $request, int $id): JsonResponse
    {
        try {
            $datos = $request->validated();
            $plantilla = $this->plantillaService->actualizarPlantilla($id, $datos);

            return response()->json([
                'success' => true,
                'data' => $plantilla,
                'message' => 'Plantilla actualizada correctamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                //'message' => 'Error al actualizar la plantilla',
                'message' => 'Error al actualizar la plantilla: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function destroy(int $id): JsonResponse
    {
        try {
            $this->plantillaService->eliminarPlantilla($id);

            return response()->json([
                'success' => true,
                'message' => 'Plantilla eliminada correctamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar la plantilla',
                //'message' => 'Error al eliminar la plantilla: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function cambiarEstado(Request $request, int $id): JsonResponse
    {
        try {

            $validacion = $request->validate([
                'estado' => ['required', Rule::in(['activa', 'inactiva'])],
            ]);

            $estado = $validacion['estado'];

            $plantilla = $this->plantillaService->cambiarEstado($id, $estado);

            return response()->json([
                'success' => true,
                'data' => $plantilla,
                'message' => 'Estado de la plantilla actualizado correctamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                //'message' => 'Error al cambiar el estado de la plantilla',
                'message' => 'Error al cambiar el estado de la plantilla: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function duplicar(int $id): JsonResponse
    {
        try {
            $plantillaDuplicada = $this->plantillaService->duplicarPlantilla($id);

            return response()->json([
                'success' => true,
                'data' => $plantillaDuplicada,
                'message' => 'Plantilla duplicada correctamente',
            ], Response::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al duplicar la plantilla',
                //'message' => 'Error al duplicar la plantilla: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function previsualizar(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'contenido_html' => 'required|string',
                'variables' => 'nullable|array',
            ]);

            $contenidoHtml = $request->input('contenido_html');
            $variables = $request->input('variables', []);

            $htmlProcesado = $this->plantillaService->previsualizarPlantilla($contenidoHtml, $variables);

            return response()->json([
                'success' => true,
                'data' => [
                    'html_procesado' => $htmlProcesado,
                ],
                'message' => 'Previsualización generada correctamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al generar la previsualización',
                //'message' => 'Error al generar la previsualización: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    public function estadisticas(): JsonResponse
    {
        try {
            $estadisticas = $this->plantillaService->contarPlantillasPorEstado();

            return response()->json([
                'success' => true,
                'data' => $estadisticas,
                'message' => 'Estadísticas obtenidas correctamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener estadísticas',
                // 'message' => 'Error al obtener estadísticas: ' . $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }
}
