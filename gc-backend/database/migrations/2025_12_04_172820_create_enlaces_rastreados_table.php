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
        Schema::create('enlaces_rastreados', function (Blueprint $table) {
            $table->id();

            // Relación con campañas
            $table->foreignId('campania_id')
                ->constrained('campanias')
                ->cascadeOnDelete();

            $table->text('url_original');
            $table->string('url_rastreada', 500)->unique();
            $table->integer('total_clics')->default(0);
            $table->integer('clics_unicos')->default(0);
            $table->timestamp('fecha_creacion')->useCurrent();

            //$table->unique(['campania_id', 'url_original'], 'unique_campania_url_original');

            // Índice adicional
            $table->index('url_rastreada', 'idx_url_rastreada');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('enlaces_rastreados');
    }
};
