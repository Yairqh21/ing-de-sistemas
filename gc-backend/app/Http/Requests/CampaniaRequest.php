<?php
namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CampaniaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            'nombre'                  => 'required|string|max:255',
            'descripcion'             => 'nullable|string|max:1000',
            'objetivo'                => 'nullable|string|max:500',
            'plantilla_id'            => 'required|exists:plantillas,id',
            'lista_contactos_id'      => 'required|exists:listas_contactos,id',

            'fecha_programada_inicio' => [
                'nullable',
                'date',
                Rule::requiredIf(fn() => ! $this->boolean('enviar_inmediato')),
                //'after_or_equal:now',
                'after_or_equal:today',

            ],

            'fecha_programada_fin'    => 'nullable|date|after:fecha_programada_inicio',

            'estado'                  => $isUpdate
                ? 'nullable|in:programada,en_proceso,pausada,completada,cancelada'
                : 'nullable|in:programada',

            'prioridad'               => 'nullable|integer|min:1|max:10',
            'velocidad_envio'         => 'nullable|integer|min:1|max:1000',
            'configuracion_envio'     => 'nullable|array',
            'enviar_inmediato'        => 'nullable|boolean',
        ];
    }

    public function messages(): array
    {
        return [
            'nombre.required'                        => 'El nombre de la campaña es obligatorio',
            'nombre.max'                             => 'El nombre no puede exceder 255 caracteres',
            'plantilla_id.required'                  => 'Debes seleccionar una plantilla para la campaña',
            'plantilla_id.exists'                    => 'La plantilla seleccionada no existe',
            'lista_contactos_id.required'            => 'Debes seleccionar una lista de contactos',
            'lista_contactos_id.exists'              => 'La lista de contactos seleccionada no existe',
            'fecha_programada_inicio.after_or_equal' => 'La fecha de inicio debe ser actual o futura',
            'fecha_programada_fin.after'             => 'La fecha de fin debe ser posterior a la de inicio',
            'prioridad.min'                          => 'La prioridad mínima es 1',
            'prioridad.max'                          => 'La prioridad máxima es 10',
            'velocidad_envio.min'                    => 'La velocidad mínima es 1 email por minuto',
            'velocidad_envio.max'                    => 'La velocidad máxima es 1000 emails por minuto',
        ];
    }

    /**
     * Preparar datos antes de validación
     */
    protected function prepareForValidation(): void
    {
        // Establecer estado por defecto si no viene
        if (! $this->has('estado')) {
            $this->merge(['estado' => 'programada']);
            // }

            // // Convertir enviar_inmediato a boolean
            // if ($this->has('enviar_inmediato')) {
            //     $this->merge([
            //         'enviar_inmediato' => filter_var($this->enviar_inmediato, FILTER_VALIDATE_BOOLEAN),
            //     ]);
            //
        }
    }
}
