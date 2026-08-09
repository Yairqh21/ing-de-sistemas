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
        Schema::create('emails', function (Blueprint $table) {
            $table->id();

            // Relaciones
            $table->foreignId('campania_id')
                ->constrained('campanias')
                ->cascadeOnDelete();

            $table->foreignId('contacto_id')
                ->constrained('contactos')
                ->cascadeOnDelete();

                //nuevo batch
            $table->foreignId('batch_id')
                ->constrained('email_batches');

            $table->string('email_destinatario', 255);
            $table->string('message_id_ses', 255)->nullable();

            // Estado e intentos
            $table->enum('estado', ['pendiente', 'en_cola', 'enviando', 'enviado', 'fallido'])
                ->default('pendiente');

            $table->integer('intentos_envio')->default(0);

            // Fechas
            $table->dateTime('fecha_envio')->nullable();
            $table->dateTime('fecha_entrega')->nullable();
            $table->dateTime('fecha_apertura')->nullable();
            $table->dateTime('fecha_primer_click')->nullable();
            //errores
            $table->string('codigo_error', 255)->nullable();
            $table->text('mensaje_error')->nullable();

            $table->string('tracking_token',64)->unique();

            $table->timestamps();

            // Índices
            $table->index('message_id_ses', 'idx_message_id');
            $table->index(['estado', 'fecha_envio'], 'idx_estado_envio');
            $table->index(['campania_id', 'contacto_id'], 'idx_campania_contacto');

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('emails');
    }
};
