<?php

namespace App\Services;

use App\Models\ListaContacto;
use App\Models\Contacto;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class ListaContactoService
{
    public function __construct(
        private readonly ListaContacto $listaContactoModel,
        private readonly Contacto $contactoModel
    ) {
    }

    public function getAllPaginated(array $filters = [], int $perPage = 50): LengthAwarePaginator
    {
        return $this->listaContactoModel
            ->when(isset($filters['term']), function ($query) use ($filters) {
                $query->where('nombre', 'like', "%{$filters['term']}%");
            })
            ->when(isset($filters['estado']), fn($q) => $q->where('estado', $filters['estado']))
            ->withCount('contactos')
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    public function findById(int $id): ?ListaContacto
    {
        return $this->listaContactoModel->with('contactos')->find($id);
    }

    public function create(array $data): ListaContacto
    {
        return DB::transaction(function () use ($data) {
            $lista = $this->listaContactoModel->create($data);

            if (isset($data['contactos'])) {
                $lista->contactos()->sync($data['contactos']);
                $lista->actualizarTotalContactos();
            }

            return $lista->load('contactos');
        });
    }

    public function update(ListaContacto $listas_contacto, array $data)
    {
        return DB::transaction(function () use ($listas_contacto, $data) {
            if (!$listas_contacto->exists)
                return null;

            $listas_contacto->update($data);

            if (isset($data['contactos'])) {
                $listas_contacto->contactos()->sync($data['contactos']);
                $listas_contacto->actualizarTotalContactos();
            }

            return $listas_contacto->fresh(['contactos']);
        });
    }




    public function delete(int $id): bool
    {
        return DB::transaction(function () use ($id) {
            $lista = $this->listaContactoModel->find($id);

            if (!$lista) {
                return false;
            }
            $lista->contactos()->detach();//relaciones
            return (bool) $lista->delete();
        });
    }


    public function agregarContactos(ListaContacto $lista, array $contactoIds): array
    {
        return DB::transaction(function () use ($lista, $contactoIds) {
            $changes = $lista->contactos()->syncWithoutDetaching($contactoIds);
            $lista->actualizarTotalContactos();
            return [
                'lista' => $lista->fresh(['contactos']),
                'nuevos' => count($changes['attached'] ?? [])
            ];
        });
    }

    public function removerContactos(ListaContacto $lista, array $contactoIds): ListaContacto
    {
        return DB::transaction(function () use ($lista, $contactoIds) {
            $lista->contactos()->detach($contactoIds);
            $lista->actualizarTotalContactos();
            return $lista->fresh(['contactos']);
        });
    }

    public function aplicarCondicionesFiltro(ListaContacto $lista): void
    {
        // Lógica para aplicar condiciones de filtro automáticas
        // Esto se ejecutaría cuando las condiciones_filtro estén definidas
        if (!empty($lista->condiciones_filtro)) {
            $contactosFiltrados = $this->aplicarFiltros($lista->condiciones_filtro);
            $lista->contactos()->sync($contactosFiltrados->pluck('id'));
            $lista->actualizarTotalContactos();
        }
    }

    private function aplicarFiltros(array $condiciones)
    {
        $query = $this->contactoModel->newQuery();

        foreach ($condiciones as $condicion) {
            $query = $this->aplicarCondicion($query, $condicion);
        }

        return $query->get();
    }

    private function aplicarCondicion($query, array $condicion)
    {
        // Implementar lógica de filtrado basada en condiciones
        // Ejemplo básico - expandir según necesidades
        return match ($condicion['tipo']) {
            'pais' => $query->where('pais', $condicion['valor']),
            'estado' => $query->where('estado', $condicion['valor']),
            'subscribed' => $query->where('subscribed', $condicion['valor']),
            default => $query
        };
    }
}
