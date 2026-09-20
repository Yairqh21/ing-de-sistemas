<?php
namespace App\Http\Controllers;

use App\Http\Requests\ContactoRequest;
use App\Http\Resources\ContactoResource;
use App\Imports\ContactoImport;
use App\Models\Contacto;
use App\Services\ContactoService;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\Response;

class ContactoController extends Controller
{
    public function __construct(private ContactoService $contactoService)
    {
    }

    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): JsonResponse
    {
        $filtros = $request->validate([
            'estado' => 'nullable|in:activo,inactivo,excluido',
            'term' => 'nullable|string|max:255',
            'orden' => 'nullable|in:updated_at,correo,nombre,estado',
            'direccion' => 'nullable|in:asc,desc',
            'per_page' => 'nullable|integer|min:1|max:1000',
            'page' => 'nullable|integer|min:1',
        ]);

        try {

            $perPage = $request->integer('per_page', 50);

            $contactos = $this->contactoService->getAllPaginated($filtros, $perPage);

            return response()->json([
                'success' => true,
                'data' => ContactoResource::collection($contactos->items()),
                'meta' => [
                    'total' => $contactos->total(),
                    'per_page' => $contactos->perPage(),
                    'current_page' => $contactos->currentPage(),
                    'last_page' => $contactos->lastPage(),
                    'from' => $contactos->firstItem(),
                    'to' => $contactos->lastItem(),
                ],
            ]);

        } catch (Exception $e) {
            return response()->json([
                'message' => 'Error al obtener los contactos',
                //'error'   => config('app.debug') ? $e->getMessage() : null,
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(ContactoRequest $request): JsonResponse
    {
        try {
            $datos = $request->validated();

            $contacto = $this->contactoService->create($datos);

            return response()->json([
                'message' => 'Contacto creado correctamente',
                'data' => new ContactoResource($contacto),
            ], Response::HTTP_CREATED);

        } catch (Exception $e) {
            return response()->json([
                'message' => 'Error al crear el contacto',
                //'error'   => config('app.debug') ? $e->getMessage() : null,
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(Contacto $contacto): JsonResponse
    {
        try {
            return response()->json([
                'data' => new ContactoResource($contacto),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al obtener el contacto',
                //'error'   => config('app.debug') ? $e->getMessage() : null,
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(ContactoRequest $request, Contacto $contacto): JsonResponse
    {
        try {
            $datos = $request->validated();

            $contacto = $this->contactoService->update($contacto, $datos);

            return response()->json([
                'message' => 'Contacto actualizado correctamente',
                'data' => new ContactoResource($contacto),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al actualizar el contacto',
                //'error'   => config('app.debug') ? $e->getMessage() : null,
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Contacto $contacto): JsonResponse
    {
        try {
            $this->contactoService->delete($contacto);

            return response()->json([
                'message' => 'Contacto eliminado correctamente',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al eliminar el contacto',
                //'error'   => config('app.debug') ? $e->getMessage() : null,
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Importar contactos desde archivo
     */
    public function importar(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'file' => 'required|mimes:xlsx,csv,txt|max:10240',
                'listaId' => 'nullable|integer|exists:listas_contactos,id',
            ]);

            $extension = $request->file('file')->getClientOriginalExtension();
            $import = new ContactoImport($extension, $request->input('listaId'));
            //$import = new ContactoImport($extension);

            Excel::import($import, $request->file('file'));

            $errores = $import->getErrores();
            $insertados = $import->getRegistrosProcesados();

            return response()->json([
                'message' => empty($errores)
                    ? 'Archivo importado correctamente'
                    : 'Archivo importado con algunos errores',
                'insertados' => $insertados,
                'errores' => $errores,
            ]);

        } catch (\Exception $e) {
            Log::error('Error al importar contactos', [
                'exception' => $e,
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'request' => $request->all(),
            ]);
            return response()->json([
                'message' => 'Error al importar el archivo',
                //'error'   => config('app.debug') ? $e->getMessage() : null,
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

    // metodos spam
    public function unsubscribe(Contacto $contacto, Request $request)
    {
        $motivo = $request->input('motivo_baja');
        $contacto = $this->contactoService->darDeBaja($contacto, $motivo);

        return response()->json([
            'message' => 'Contacto dado de baja correctamente',
            'data' => new ContactoResource($contacto),
        ]);
    }

    public function reactivar(Contacto $contacto)
    {
        $contacto = $this->contactoService->resuscribir($contacto);

        return response()->json([
            'message' => 'Contacto reactivado correctamente',
            'data' => new ContactoResource($contacto),
        ]);
    }

    public function excluir(Contacto $contacto, Request $request)
    {
        $motivo = $request->validate([
            'motivo_exclusion' => 'required|string|max:255',
        ])['motivo_exclusion'];

        $contacto = $this->contactoService->excluir($contacto, $motivo);

        return response()->json([
            'message' => 'Contacto excluido correctamente',
            'data' => new ContactoResource($contacto),
        ]);
    }

    public function estadisticas(): JsonResponse
    {
        try {
            $estadisticas = $this->contactoService->getEstadisticas();
            
            // Adaptar las claves si el frontend espera inactivos en lugar de suscritos, o agregar inactivos
            $inactivos = Contacto::where('estado', 'inactivo')->count();
            $estadisticas['inactivos'] = $inactivos;

            return response()->json([
                'success' => true,
                'data' => $estadisticas,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al obtener estadisticas',
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
    }

}
