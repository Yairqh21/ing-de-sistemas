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
        Schema::create('lista_contacto_miembros', function (Blueprint $table) {
            $table->id();

            $table->foreignId('lista_contactos_id')
                ->constrained('listas_contactos')//tabla
                ->onDelete('cascade');

            $table->foreignId('contacto_id')
                ->constrained('contactos')//tabla
                ->onDelete('cascade');

            $table->timestamp('fecha_insercion')->useCurrent();
            $table->unique(['lista_contactos_id', 'contacto_id'], 'unique_lista_contacto');

            $table->timestamps();//quitar
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('lista_contacto_miembros');
    }
};
