<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Contacto;

class ContactoSeeder extends Seeder
{
    public function run(): void
    {
        // El número 500 es la cantidad de contactos inventados que creará. ¡Puedes ponerle 1000 si quieres!
        Contacto::factory()->count(500)->create();

        $this->command->info('¡Se han creado 500 contactos inventados con éxito!');
    }
}