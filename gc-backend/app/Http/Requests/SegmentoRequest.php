<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SegmentoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nombre' => 'required|string|max:100',
            'descripcion' => 'nullable|string',
            'reglas_json' => 'required|array',
            'estado' => 'nullable|in:activo,inactivo',
        ];
    }

    public function messages(): array
    {
        return [
            'reglas_json.required' => 'Las reglas del segmento son obligatorias',
            'reglas_json.array' => 'Las reglas deben ser un array válido',
        ];
    }
}
