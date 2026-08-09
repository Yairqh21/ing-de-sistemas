<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContactoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        return [
            'id'                   => $this->id,
            'correo'               => $this->correo,
            'nombre'               => $this->nombre,
            'apellido'             => $this->apellido,
            'telefono'             => $this->telefono,
            'pais'                 => $this->pais,
            'ciudad'               => $this->ciudad,
            'estado'               => $this->estado,

            'subscribed'           => $this->subscribed,
            'fecha_baja'           => $this->fecha_baja,
            'motivo_baja'          => $this->motivo_baja,

            'motivo_exclusion'     => $this->motivo_exclusion,
            'fecha_exclusion'      => $this->fecha_exclusion,

            'etiquetas'            => $this->etiquetas,
            'campos_personalizados' => $this->campos_personalizados,

            'created_at'           => $this->created_at,
            'updated_at'           => $this->updated_at,
        ];
    }
}
