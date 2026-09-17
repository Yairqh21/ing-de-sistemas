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
        Schema::create('campanias', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 255);
            $table->text('descripcion')->nullable();
            $table->text('objetivo')->nullable();

            $table->foreignId('plantilla_id')
                ->nullable()
                ->constrained('plantillas')
                ->nullOnDelete();


            $table->foreignId('lista_contactos_id')
                ->constrained('listas_contactos')
                ->cascadeOnDelete();

            $table->dateTime('fecha_programada_inicio')->nullable();
            $table->dateTime('fecha_programada_fin')->nullable();
            $table->dateTime('fecha_real_inicio')->nullable();
            $table->dateTime('fecha_real_fin')->nullable();

            $table->enum('estado', ['programada', 'en_proceso', 'pausada', 'completada', 'cancelada'])
                ->default('programada');

            $table->integer('prioridad')->default(5);         // --
            $table->integer('velocidad_envio')->default(100); // --
            $table->integer('total_emails')->default(0);
            $table->integer('emails_enviados')->default(0);

            $table->json('configuracion_envio')->nullable();
            //
           $table->boolean('enviar_inmediato')->default(false);

            $table->timestamps();

            // Índices
            $table->index(['estado', 'fecha_programada_inicio'], 'idx_estado_fecha');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('campanias');
    }
};
