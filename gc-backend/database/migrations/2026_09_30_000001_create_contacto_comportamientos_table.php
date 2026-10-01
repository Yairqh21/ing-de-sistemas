<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabla de historial de comportamiento por contacto.
 *
 * Se actualiza cada vez que se ejecuta una segmentación.
 * Acumula señales de engagement para que el modelo K-Means
 * tenga datos ricos y precisos.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contacto_comportamientos', function (Blueprint $table) {
            $table->id();

            $table->foreignId('contacto_id')
                ->constrained('contactos')
                ->cascadeOnDelete();

            // ── Señales de envío ─────────────────────────────────────────────
            $table->unsignedInteger('total_emails_recibidos')->default(0)
                ->comment('Total de correos enviados a este contacto');
            $table->unsignedInteger('total_emails_entregados')->default(0)
                ->comment('Emails que llegaron (no rebotaron)');
            $table->unsignedInteger('total_rebotes')->default(0);

            // ── Señales de apertura ──────────────────────────────────────────
            $table->unsignedInteger('total_aperturas')->default(0)
                ->comment('Eventos de apertura únicos por campaña');
            $table->unsignedInteger('campanias_con_apertura')->default(0)
                ->comment('Cuántas campañas distintas abrió');
            $table->decimal('tasa_apertura', 5, 4)->default(0)
                ->comment('aperturas_unicas / total_recibidos');

            // ── Señales de clic ──────────────────────────────────────────────
            $table->unsignedInteger('total_clics')->default(0)
                ->comment('Total de clics (incluyendo múltiples por email)');
            $table->unsignedInteger('clics_unicos')->default(0)
                ->comment('Clics en enlaces únicos (es_primer_click = true)');
            $table->unsignedInteger('campanias_con_clic')->default(0)
                ->comment('Cuántas campañas distintas tuvo al menos un clic');
            $table->decimal('tasa_clics', 5, 4)->default(0)
                ->comment('campanias_con_clic / total_recibidos');

            // ── Señales de recencia ──────────────────────────────────────────
            $table->timestamp('ultima_apertura')->nullable();
            $table->timestamp('ultimo_clic')->nullable();
            $table->timestamp('ultimo_email_recibido')->nullable();
            $table->unsignedInteger('dias_desde_ultima_interaccion')->default(999)
                ->comment('días desde el último clic o apertura');

            // ── Señales de valor (RFM adaptado a email) ──────────────────────
            $table->unsignedInteger('frecuencia_interaccion')->default(0)
                ->comment('Número de campañas en las que interactuó (abrió o hizo clic)');
            $table->decimal('score_engagement', 8, 4)->default(0)
                ->comment('Score ponderado: aperturas*1 + clics*2 + primer_clic*1');

            // ── Clasificación IA ─────────────────────────────────────────────
            $table->string('segmento_ia', 50)->nullable()
                ->comment('Resultado del último K-Means');
            $table->timestamp('ultima_segmentacion')->nullable();

            $table->timestamps();

            // Índices
            $table->unique('contacto_id', 'uq_contacto_comportamiento');
            $table->index('segmento_ia', 'idx_segmento');
            $table->index('score_engagement', 'idx_score');
            $table->index('dias_desde_ultima_interaccion', 'idx_recencia');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contacto_comportamientos');
    }
};
