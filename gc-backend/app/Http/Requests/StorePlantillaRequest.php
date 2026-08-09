<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePlantillaRequest extends FormRequest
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
            'nombre'                           => ['required', 'string', 'max:255'],
            'asunto'                           => ['nullable', 'string', 'max:510'],
            'contenido_html'                   => ['required', 'string'],
            'contenido_texto'                  => ['nullable', 'string'],
            'variables_personalizadas'         => ['nullable', 'array'],
            'variables_personalizadas.*.key'   => ['required_with:variables_personalizadas', 'string'],
            'variables_personalizadas.*.value' => ['required_with:variables_personalizadas', 'string'],
            'configuracion'                    => ['nullable', 'array'],
            'configuracion.responsive'         => ['nullable', 'boolean'],
            'configuracion.preheader'          => ['nullable', 'string', 'max:255'],
            'configuracion.footer'             => ['nullable', 'string'],
            'configuracion.styles'             => ['nullable', 'array'],
            'estado'                           => ['nullable', Rule::in(['activa', 'inactiva'])],
        ];
    }

    public function messages(): array
    {
        return [
            'nombre.required'         => 'El nombre de la plantilla es obligatorio',
            'nombre.max'              => 'El nombre no puede exceder los 255 caracteres',
            'asunto.max'              => 'El asunto no puede exceder los 510 caracteres',
            'contenido_html.required' => 'El contenido HTML es obligatorio',
            'estado.in'               => 'El estado debe ser "activa" o "inactiva"',
        ];
    }

    public function attributes(): array
    {
        return [
            'nombre'                   => 'nombre de la plantilla',
            'contenido_html'           => 'contenido HTML',
            'variables_personalizadas' => 'variables personalizadas',
        ];
    }
}
