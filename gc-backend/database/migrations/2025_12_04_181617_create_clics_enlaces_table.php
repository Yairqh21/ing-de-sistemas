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
        Schema::create('clics_enlaces', function (Blueprint $table) {
            $table->id();

            // Relaciones
            $table->foreignId('enlace_id')
                ->constrained('enlaces_rastreados')
                ->cascadeOnDelete();

            $table->foreignId('email_id')
                ->constrained('emails')
                ->cascadeOnDelete();

            $table->foreignId('contacto_id')
                ->constrained('contactos')
                ->cascadeOnDelete();

            //para reportes
            $table->integer('campania_id');

            // Otros campos
            $table->string('ip_cliente', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('fecha_click')->useCurrent();
            $table->boolean('es_primer_click')->default(true);

            // Índices
            $table->index(['enlace_id', 'fecha_click'], 'idx_enlace_fecha');
            $table->index(['contacto_id', 'enlace_id'], 'idx_contacto_enlace');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('clics_enlaces');
    }
};
