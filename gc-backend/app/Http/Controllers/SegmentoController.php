<?php
namespace App\Http\Controllers;

use App\Http\Requests\SegmentoRequest;
use App\Models\Segmento;
use App\Services\SegmentoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SegmentoController extends Controller
{
    public function __construct(
        private readonly SegmentoService $segmentoService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search'   => 'nullable|string|max:255',
            'estado'   => 'nullable|string|in:activo,inactivo',
            'per_page' => 'nullable|integer|min:5|max:100',
            'page'     => 'nullable|integer|min:1',

        ]);

        try {

             $perPage = $request->integer('per_page', 50);

            $segmentos = $this->segmentoService->getAllPaginated($filters, $perPage);

            return response()->json([
                'success' => true,
                'data'    => $segmentos->items(),
                'meta'    => [
                    'current_page' => $segmentos->currentPage(),
                    'last_page'    => $segmentos->lastPage(),
                    'per_page'     => $segmentos->perPage(),
                    'total'        => $segmentos->total(),
                    'from'         => $segmentos->firstItem(),
                    'to'           => $segmentos->lastItem(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener segmentos: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function store(SegmentoRequest $request): JsonResponse
    {
        try {
            $segmento = $this->segmentoService->create($request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Segmento creado exitosamente',
                'data'    => $segmento,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al crear segmento: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(Segmento $segmento): JsonResponse
    {
        try {
            return response()->json([
                'success' => true,
                'data'    => $segmento,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al obtener segmento: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function update(SegmentoRequest $request, Segmento $segmento): JsonResponse
    {
        try {
            $segmento = $this->segmentoService->update($segmento, $request->validated());

            return response()->json([
                'success' => true,
                'message' => 'Segmento actualizado exitosamente',
                'data'    => $segmento,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al actualizar segmento: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function destroy(Segmento $segmento): JsonResponse
    {
        try {
            $this->segmentoService->delete($segmento);

            return response()->json([
                'success' => true,
                'message' => 'Segmento eliminado exitosamente',
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al eliminar segmento: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function aplicarSegmento(Segmento $segmento): JsonResponse
    {
        try {
            $contactos = $this->segmentoService->aplicarSegmento($segmento);

            return response()->json([
                'success' => true,
                'data'    => [
                    'segmento'        => $segmento,
                    'contactos'       => $contactos,
                    'total_contactos' => $contactos->count(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al aplicar segmento: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function previsualizar(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'reglas'         => 'required|array',
                'reglas.*.tipo'  => 'required|string',
                'reglas.*.valor' => 'sometimes|required',
            ]);

            $contactos = $this->segmentoService->previsualizarSegmento($request->reglas);

            return response()->json([
                'success' => true,
                'data'    => [
                    'contactos'       => $contactos,
                    'total_contactos' => $contactos->count(),
                ],
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error al previsualizar segmento: ' . $e->getMessage(),
            ], 500);
        }
    }
}
