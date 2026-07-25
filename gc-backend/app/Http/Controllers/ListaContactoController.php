<?php
namespace App\Http\Controllers;

use App\Http\Requests\ListaContactoRequest;
use App\Models\ListaContacto;
use App\Services\ListaContactoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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

            $lista = $this->listaContactoService->agregarContactos($lista, $request->contactos);

            return response()->json([
                'success' => true,
                'message' => 'Contactos agregados exitosamente',
                'data' => $lista,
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
}
