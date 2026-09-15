<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ContactoFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nombre' => fake()->firstName(),
            'apellido' => fake()->lastName(),
            'correo' => fake()->unique()->safeEmail(),
            'telefono' => fake()->phoneNumber(),
            'pais' => substr(fake()->country(), 0, 50),
            'ciudad' => fake()->city(),
            'fuente_registro' => 'formulario_web',
            'estado' => 'activo',
            'subscribed' => true,
        ];
    }
}