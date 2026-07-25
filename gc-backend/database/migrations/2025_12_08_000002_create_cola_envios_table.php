<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cola_envios', function (Blueprint $table) {
            $table->id();

            // Relaciones directas con foreignId
            $table->foreignId('batch_id')
                ->constrained('email_batches')
                ->cascadeOnDelete();

            $table->foreignId('email_id')
                ->constrained('emails')
                ->cascadeOnDelete();

            // Campos de control
            $table->integer('prioridad')->default(5);
            $table->integer('intentos')->default(0);
            $table->integer('max_intentos')->default(3);
            $table->string('estado', 20)->default('pendiente');
            $table->dateTime('fecha_programada')->default(DB::raw('CURRENT_TIMESTAMP'));
            $table->dateTime('fecha_procesamiento')->nullable();
            $table->dateTime('fecha_completado')->nullable();
            $table->text('mensaje_error')->nullable();

            $table->timestamps();

            // Índices
            $table->index(['estado', 'prioridad', 'fecha_programada'], 'idx_cola_procesamiento');
            $table->index(['batch_id', 'estado'], 'idx_batch_estado');
            $table->unique('email_id', 'idx_email_unique');

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cola_envios');
    }
};
