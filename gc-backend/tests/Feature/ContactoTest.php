<?php

namespace Tests\Feature;

use App\Models\Contacto;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContactoTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_endpoint()
    {
        Contacto::factory()->count(3)->create();

        $response = $this->getJson('/api/contactos');

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'data' => [['id', 'nombre', 'correo', 'estado']],
                     'meta' => ['total', 'por_pagina', 'pagina_actual', 'ultima_pagina'],
                     'links' => ['first', 'last', 'prev', 'next']
                 ]);
    }

    public function test_store_endpoint()
    {
        $payload = [
            'nombre' => 'Juan Pérez',
            'correo' => 'juan@example.com',
            'estado' => 'activo',
        ];

        $response = $this->postJson('/api/contactos', $payload);

        $response->assertStatus(201)
                 ->assertJsonFragment(['nombre' => 'Juan Pérez']);
    }

    public function test_show_endpoint()
    {
        $contacto = Contacto::factory()->create();

        $response = $this->getJson("/api/contactos/{$contacto->id}");

        $response->assertStatus(200)
                 ->assertJsonFragment(['id' => $contacto->id]);
    }

    public function test_update_endpoint()
    {
        $contacto = Contacto::factory()->create();

        $payload = ['nombre' => 'Nombre actualizado'];

        $response = $this->putJson("/api/contactos/{$contacto->id}", $payload);

        $response->assertStatus(200)
                 ->assertJsonFragment(['nombre' => 'Nombre actualizado']);
    }

    public function test_destroy_endpoint()
    {
        $contacto = Contacto::factory()->create();

        $response = $this->deleteJson("/api/contactos/{$contacto->id}");

        $response->assertStatus(200)
                 ->assertJsonFragment(['message' => 'Contacto eliminado correctamente']);
    }
}

// endpoint de suscripción 

// endpoint de reactivar 

// endpoint excluir