<?php

namespace App\Services;

use App\Models\Contacto;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class ContactoService
{
    public function __construct(
        private readonly Contacto $contactoModel,
    ) {
    }

    public function getAllPaginated(array $filtros = []): LengthAwarePaginator
    {
        return $this->contactoModel
            ->when(isset($filtros['term']), function ($query) use ($filtros) {
                $query->where(function ($q) use ($filtros) {
                    $q->where('correo', 'like', "%{$filtros['term']}%")
                        ->orWhere('nombre', 'like', "%{$filtros['term']}%")
                        ->orWhere('apellido', 'like', "%{$filtros['term']}%");
                });
            })
            ->when(isset($filtros['estado']), fn($q) => $q->where('estado', $filtros['estado']))
            ->when(isset($filtros['subscribed']), fn($q) => $q->where('subscribed', $filtros['subscribed']))
            ->when(isset($filtros['pais']), fn($q) => $q->where('pais', $filtros['pais']))
            ->orderBy($filtros['orden'] ?? 'updated_at', $filtros['direccion'] ?? 'desc')
            ->paginate($filtros['per_page'] ?? 15);
    }

    public function findById(int $id): ?Contacto
    {
        return $this->contactoModel->find($id);
    }

    public function create(array $datos): Contacto
    {
        return DB::transaction(function () use ($datos) {
            return $this->contactoModel->create($datos);
        });
    }

    public function update(Contacto $contacto, array $datos): Contacto
    {
        return DB::transaction(function () use ($contacto, $datos) {
            $contacto->update($datos);
            return $contacto->fresh();
        });
    }

    /**
     * Eliminar un contacto.
     *
     * @param Contacto $contacto
     * @return bool
     */
    public function delete(Contacto $contacto): bool
    {
        return DB::transaction(function () use ($contacto) {
            return $contacto->delete();
        });
    }


    /** Dar de baja (unsubscribe) */
    public function darDeBaja(Contacto $contacto, ?string $motivo = null): Contacto
    {
        return DB::transaction(function () use ($contacto, $motivo) {
            $contacto->darDeBaja($motivo);
            return $contacto->fresh();
        });
    }

    /** Reactivar / Resuscribir */
    public function resuscribir(Contacto $contacto): Contacto
    {
        return DB::transaction(function () use ($contacto) {
            $contacto->resuscribir();
            return $contacto->fresh();
        });
    }

    /** Excluir definitivamente */
    public function excluir(Contacto $contacto, string $motivo): Contacto
    {
        return DB::transaction(function () use ($contacto, $motivo) {
            $contacto->excluir($motivo);
            return $contacto->fresh();
        });
    }

    /** reactivar contacto*/
    public function reactivar(Contacto $contacto): Contacto
    {
        return DB::transaction(function () use ($contacto) {
            $contacto->reactivar();
            return $contacto->fresh();
        });
    }

    //traer a metricas de contactos
    public function getEstadisticas(): array
    {
        return [
            'total' => $this->contactoModel->count(),
            'activos' => $this->contactoModel->where('estado', 'activo')->count(),
            'suscritos' => $this->contactoModel->where('subscribed', true)->count(),
            'excluidos' => $this->contactoModel->where('estado', 'excluido')->count(),
            'por_pais' => $this->contactoModel->whereNotNull('pais')
                ->groupBy('pais')
                ->selectRaw('pais, COUNT(*) as total')
                ->pluck('total', 'pais')
                ->toArray(),
        ];
    }
}
