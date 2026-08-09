<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePlantillaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nombre'                           => ['sometimes', 'string', 'max:255'],
            'asunto'                           => ['nullable', 'string', 'max:510'],
            'contenido_html'                   => ['sometimes', 'string'],
            'contenido_texto'                  => ['nullable', 'string'],
            'variables_personalizadas'         => ['nullable', 'array'],
            'variables_personalizadas.*.key'   => ['required_with:variables_personalizadas', 'string'],
            'variables_personalizadas.*.value' => ['required_with:variables_personalizadas', 'string'],
            'configuracion'                    => ['nullable', 'array'],
            'configuracion.responsive'         => ['nullable', 'boolean'],
            'configuracion.preheader'          => ['nullable', 'string', 'max:255'],
            'configuracion.footer'             => ['nullable', 'string'],
            'configuracion.styles'             => ['nullable', 'array'],
            'estado'                           => ['sometimes', Rule::in(['activa', 'inactiva'])],
        ];
    }
}
