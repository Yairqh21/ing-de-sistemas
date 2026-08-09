<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('contactos', function (Blueprint $table) {
            $table->id();

            // // FK empresa
            // $table->foreignId('cliente_empresa_id')
            //     ->constrained('clientes_empresas')
            //     ->onDelete('cascade');

            // Datos
            $table->string('correo', 255)->unique();
            $table->string('nombre', 100)->nullable();
            $table->string('apellido', 100)->nullable();
            $table->string('telefono', 20)->nullable();
            $table->string('pais', 50)->nullable();
            $table->string('ciudad', 50)->nullable();

            // Fuente
            $table->enum('fuente_registro', [
                'importacion_excel',
                'importacion_csv',
                'importacion_archivo',
                'formulario_web',
            ])->default('formulario_web');

            // Estado
            $table->enum('estado', ['activo', 'inactivo', 'excluido'])
                ->default('activo');

            // Exclusión permanente (hard bounce, spam complaint, bloqueo manual)
            $table->string('motivo_exclusion', 255)->nullable();
            $table->dateTime('fecha_exclusion')->nullable();

            // Token único para enlace de desuscripción seguro
            $table->string('unsubscribe_token', 100)->unique()->nullable();

            // Personalizado
            $table->json('etiquetas')->nullable();
            $table->json('campos_personalizados')->nullable();

            // GDPR / opt-in / opt-out / Baja voluntaria
            $table->boolean('subscribed')->default(true);
            $table->dateTime('fecha_baja')->nullable();
            $table->string('motivo_baja', 255)->nullable();

            // Índices
            $table->index('correo', 'idx_correo');
            $table->index(['estado', 'created_at'], 'idx_estado_created');
            $table->index(['subscribed'], 'idx_subscribed');
            $table->index('unsubscribe_token', 'idx_unsubscribe_token');

            $table->timestamps();
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contactos');
    }
};
