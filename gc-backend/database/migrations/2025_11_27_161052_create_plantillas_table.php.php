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
        Schema::create('plantillas', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 255)->nullable(false);
            $table->string('asunto', 510)->nullable();
            $table->longText('contenido_html')->nullable(false);
            $table->text('contenido_texto')->nullable();
            $table->json('variables_personalizadas')->nullable();
            $table->json('configuracion')->nullable();
            $table->enum('estado', ['activa', 'inactiva'])->default('activa');
            $table->integer('version')->default(1);
            $table->timestamps();
            //$table->softDeletes();

            // Índices
            $table->index(['estado']);
            $table->index('nombre');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('plantillas');
    }
};
