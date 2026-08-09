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
        Schema::create('segmentos', function (Blueprint $table) {
            $table->id();
            //$table->unsignedBigInteger('cliente_empresa_id');
            $table->string('nombre', 100);
            $table->text('descripcion')->nullable();
            $table->json('reglas_json');
            $table->enum('estado',['activo','inactivo'])
                ->default('activo');
            $table->timestamps();

            $table->index('nombre');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('segmentos');
    }
};
