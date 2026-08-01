<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the migrations.
     */
    public function run(): void
    {
        // Datos de usuarios predefinidos
        $users = [
            [
                'name' => 'Administrador',
                'email' => 'admin@mailer.com',
                'password' => 'admin123',
                'is_admin' => true,
            ],
            [
                'name' => 'Editor',
                'email' => 'editor@mailer.com',
                'password' => 'editor123',
                'is_admin' => false,
            ],
            [
                'name' => 'Invitado',
                'email' => 'invitado@mailer.com',
                'password' => 'invitado123',
                'is_admin' => false,
            ],
        ];

        foreach ($users as $userData) {
            $user = User::where('email', $userData['email'])->first();

            if (!$user) {
                User::create([
                    'name' => $userData['name'],
                    'email' => $userData['email'],
                    'email_verified_at' => now(),
                    'password' => Hash::make($userData['password']),
                ]);

                $this->command->info("Usuario {$userData['name']} creado exitosamente.");
            } else {
                $this->command->info("Usuario {$userData['email']} ya existe, omitiendo...");
            }
        }

        // Crear usuarios aleatorios para pruebas
        if ($this->command->confirm('¿Deseas crear usuarios de prueba adicionales?', true)) {
            $count = $this->command->ask('¿Cuántos usuarios de prueba quieres crear?', 10);
            User::factory($count)->create();
            $this->command->info("{$count} usuarios de prueba creados.");
        }
    }
}
