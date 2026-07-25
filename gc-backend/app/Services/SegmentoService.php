<?php
namespace App\Services;

use App\Models\Contacto;
use App\Models\Segmento;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class SegmentoService
{
    public function __construct(
        private readonly Segmento $segmentoModel,
        private readonly Contacto $contactoModel
    ) {}

    public function getAllPaginated(array $filters = [], int $perPage = 50): LengthAwarePaginator
    {
        return $this->segmentoModel
            ->when(isset($filters['search']), function ($query) use ($filters) {
                $query->where('nombre', 'like', "%{$filters['search']}%");
            })
            ->when(isset($filters['estado']), fn($q) => $q->where('estado', $filters['estado']))
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    public function findById(int $id): ?Segmento
    {
        return $this->segmentoModel->find($id);
    }

    public function create(array $data): Segmento
    {
        return DB::transaction(function () use ($data) {
            return $this->segmentoModel->create($data);
        });
    }

    public function update(Segmento $segmento, array $data): Segmento
    {
        return DB::transaction(function () use ($segmento, $data) {
            $segmento->update($data);
            return $segmento->fresh();
        });
    }

    public function delete(Segmento $segmento): bool
    {
        return DB::transaction(function () use ($segmento) {
            return $segmento->delete();
        });
    }

    public function aplicarSegmento(Segmento $segmento)
    {
        return $this->contactoModel
            ->where(function ($query) use ($segmento) {
                foreach ($segmento->reglas_json as $regla) {
                    $this->aplicarRegla($query, $regla);
                }
            })
            ->get();
    }

    private function aplicarRegla($query, array $regla)
    {
        return match ($regla['tipo']) {
            'condicion' => $this->aplicarCondicion($query, $regla),
            'grupo'     => $this->aplicarGrupo($query, $regla),
            default     => $query
        };
    }

    private function aplicarCondicion($query, array $regla)
    {
        $campo    = $regla['campo'];
        $operador = $regla['operador'];
        $valor    = $regla['valor'];

        return match ($operador) {
            'igual'    => $query->where($campo, $valor),
            'contiene' => $query->where($campo, 'like', "%{$valor}%"),
            'mayor_que' => $query->where($campo, '>', $valor),
            'menor_que' => $query->where($campo, '<', $valor),
            'entre'     => $query->whereBetween($campo, $valor),
            default     => $query
        };
    }

    private function aplicarGrupo($query, array $grupo)
    {
        return $query->where(function ($q) use ($grupo) {
            foreach ($grupo['condiciones'] as $condicion) {
                if ($grupo['operador'] === 'y') {
                    $this->aplicarRegla($q, $condicion);
                } else {
                    $this->aplicarRegla($q->orWhere(function ($q2) use ($condicion) {
                        $this->aplicarRegla($q2, $condicion);
                    }), $condicion);
                }
            }
        });
    }

    //´previsualizar
    public function previsualizarSegmento(array $reglas)
    {
        $query = $this->contactoModel->newQuery();

        $query->where(function ($q) use ($reglas) {
            foreach ($reglas as $regla) {
                $this->aplicarRegla($q, $regla);
            }
        });

        return $query->get();
    }

}
