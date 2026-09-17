<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ListaContactoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'estado' => 'nullable|in:activa,inactiva',
            'condiciones_filtro' => 'nullable|array',
            'contactos' => 'nullable|array',
            'contactos.*' => 'exists:contactos,id',
        ];
    }

    public function messages(): array
    {
        return [
            'nombre.required' => 'El nombre de la lista es obligatorio',
            'estado.in' => 'El estado debe ser activa o inactiva',
            'contactos.*.exists' => 'Uno o más contactos no existen',
        ];
    }
}
