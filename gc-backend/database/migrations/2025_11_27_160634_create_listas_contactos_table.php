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
        Schema::create('listas_contactos', function (Blueprint $table) {
            $table->id();
            //$table->foreignId('cliente_empresa_id');
            $table->string('nombre',255);
            $table->text('descripcion')->nullable();
            $table->enum('estado',['activa', 'inactiva'])->default('activa');
            $table->json('condiciones_filtro')->nullable();
            $table->integer('total_contactos')->default(0);

            //relacion
            //$table->foreign('cliente_empresa_id')->references('id')->on('clientes_empresa')->onDelete('cascade');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('listas_contactos');
    }
};
