<?php
namespace App\Services;

use App\Models\Plantilla;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PlantillaService
{
    public function __construct(
    ) {
    }

    public function listarPlantillas(array $filtros = []): LengthAwarePaginator
    {
        $query = Plantilla::query();

        // Filtro por estado
        if (!empty($filtros['estado'])) {
            $query->where('estado', $filtros['estado']);
        }

        // Búsqueda por nombre
        if (!empty($filtros['term'])) {
            $query->where('nombre', 'like', '%' . $filtros['term'] . '%');
        }

        // Ordenamiento con valores seguros
        $ordenPor = $filtros['orden_por'] ?? 'created_at';
        $orden = $filtros['orden'] ?? 'desc';

        // Validar columnas permitidas para evitar inyección
        $columnasPermitidas = ['id', 'nombre', 'created_at', 'updated_at', 'estado'];
        if (!in_array($ordenPor, $columnasPermitidas)) {
            $ordenPor = 'created_at';
        }

        $query->orderBy($ordenPor, in_array($orden, ['asc', 'desc']) ? $orden : 'desc');

        // Paginación
        $perPage = (int) ($filtros['per_page'] ?? 50);
        $perPage = max(1, min(100, $perPage));

        return $query->paginate($perPage);
    }

    public function obtenerPlantilla(int $id): ?Plantilla
    {
        return Plantilla::find($id);
    }

    public function crearPlantilla(array $datos): Plantilla
    {
        return DB::transaction(function () use ($datos) {
            // Asegurar que las variables y configuración sean arrays
            if (isset($datos['variables_personalizadas'])) {
                $datos['variables_personalizadas'] = is_string($datos['variables_personalizadas'])
                    ? json_decode($datos['variables_personalizadas'], true)
                    : $datos['variables_personalizadas'];
            }

            if (isset($datos['configuracion'])) {
                $datos['configuracion'] = is_string($datos['configuracion'])
                    ? json_decode($datos['configuracion'], true)
                    : $datos['configuracion'];
            }

            return Plantilla::create($datos);
        });
    }

    public function actualizarPlantilla(int $id, array $datos): Plantilla
    {
        return DB::transaction(function () use ($id, $datos) {
            $plantilla = Plantilla::findOrFail($id);

            // Incrementar versión si se modifica el contenido HTML
            if (isset($datos['contenido_html']) && $datos['contenido_html'] !== $plantilla->contenido_html) {
                $datos['version'] = $plantilla->version + 1;
            }

            // Procesar variables y configuración
            if (isset($datos['variables_personalizadas'])) {
                $datos['variables_personalizadas'] = is_string($datos['variables_personalizadas'])
                    ? json_decode($datos['variables_personalizadas'], true)
                    : $datos['variables_personalizadas'];
            }

            if (isset($datos['configuracion'])) {
                $datos['configuracion'] = is_string($datos['configuracion'])
                    ? json_decode($datos['configuracion'], true)
                    : $datos['configuracion'];
            }

            $plantilla->update($datos);

            return $plantilla->fresh();
        });
    }

    public function eliminarPlantilla(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            $plantilla = Plantilla::findOrFail($id);
            return $plantilla->delete();
        });
    }

    public function cambiarEstado(int $id, string $estado): Plantilla
    {
        $plantilla = Plantilla::findOrFail($id);
        $plantilla->cambiarEstado($estado);

        return $plantilla->fresh();
    }

    public function duplicarPlantilla(int $id): Plantilla
    {
        $plantilla = Plantilla::findOrFail($id);
        return $plantilla->duplicar();
    }

    public function previsualizarPlantilla(string $contenidoHtml, array $variables = []): string
    {
        // Reemplazar variables en el contenido HTML
        $htmlProcesado = $contenidoHtml;

        foreach ($variables as $key => $value) {
            $htmlProcesado = str_replace("{{$key}}", $value, $htmlProcesado);
            $htmlProcesado = str_replace("{{ $key }}", $value, $htmlProcesado);
        }

        return $htmlProcesado;
    }

    public function contarPlantillasPorEstado(): array
    {
        return [
            'total' => Plantilla::count(),
            'activas' => Plantilla::where('estado', 'activa')->count(),
            'inactivas' => Plantilla::where('estado', 'inactiva')->count(),
        ];
    }
}
