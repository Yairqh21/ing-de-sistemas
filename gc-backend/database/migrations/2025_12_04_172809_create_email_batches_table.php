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
        Schema::create('email_batches', function (Blueprint $table) {
            $table->id();

            // Relaciones
            $table->foreignId('campania_id')->constrained('campanias')->cascadeOnDelete();
            //$table->foreignId('plantilla_id')->constrained('plantillas')->cascadeOnDelete();

            // Campos principales
            $table->string('nombre_batch', 255)->nullable();
            $table->integer('batch_number');
            $table->integer('total_emails')->default(0);
            $table->integer('emails_procesados')->default(0);
            $table->integer('emails_enviados')->default(0);
            $table->integer('emails_fallidos')->default(0);

            $table->string('asunto_base', 510)->nullable();
            $table->longText('contenido_html_base')->nullable();
            $table->text('contenido_texto_base')->nullable();

            $table->string('provider', 50)->default('ses');
            $table->string('provider_batch_id', 255)->nullable();

            $table->enum('estado', ['preparando', 'enviando', 'completado', 'fallido', 'pausado'])->default('preparando');

            $table->integer('velocidad_envio')->default(100);
            $table->integer('prioridad')->default(5);

            $table->dateTime('fecha_inicio')->nullable();
            $table->dateTime('fecha_fin')->nullable();

            $table->timestamps();

            // Índices
            $table->index(['campania_id', 'estado'], 'idx_campania_estado');
            $table->index('provider_batch_id', 'idx_provider_batch');

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('email_batches');
    }
};
