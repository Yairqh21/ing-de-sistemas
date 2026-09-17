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
        Schema::table('contactos', function (Blueprint $table) {
            $table->string('segmento_ia')->nullable()->after('etiquetas')->comment('Clasificación generada por K-Means (RFM)');
            $table->decimal('probabilidad_conversion_ia', 5, 4)->nullable()->after('segmento_ia')->comment('Score generado por Regresión/XGBoost');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('contactos', function (Blueprint $table) {
            $table->dropColumn(['segmento_ia', 'probabilidad_conversion_ia']);
        });
    }
};
