<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ContactoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    public function wantsJson()
    {
        return true;
    }


    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules()
    {
        $contactoId = $this->route('contacto')?->id;

        $isUpdate = $contactoId !== null;

        return [
            'correo' => 'required|string|email|max:255|unique:contactos,correo,'. $contactoId,
            'nombre' => 'nullable|string|max:100',
            'apellido' => 'nullable|string|max:100',
            'telefono' => 'nullable|string|max:20',
            'pais' => 'nullable|string|max:50',
            'ciudad' => 'nullable|string|max:50',

            'estado' => 'nullable|in:activo,inactivo,excluido',

            // Opt-in / Opt-out
            'subscribed'  => $isUpdate ? 'nullable|boolean' : 'prohibited',
            'fecha_baja'  => $isUpdate ? 'nullable|date'    : 'prohibited',
            'motivo_baja' => $isUpdate ? 'nullable|string|max:255' : 'prohibited',

            // Exclusiones
            'motivo_exclusion' => $isUpdate ? 'nullable|string|max:255' : 'prohibited',
            'fecha_exclusion'  => $isUpdate ? 'nullable|date' : 'prohibited',

            // Tags & personalizados
            'etiquetas'             => 'nullable|array',
            'etiquetas.*'           => 'string|max:50',
            'campos_personalizados' => 'nullable|array',
        ];
    }


    public function messages()
    {
        return [
            'correo.required' => 'El correo es obligatorio',
            'correo.email'    => 'El formato del correo no es válido',
            'correo.unique'   => 'Este correo ya está registrado',
            'estado.in'      => 'El estado debe ser: activo, inactivo o excluido',
        ];
    }
}
