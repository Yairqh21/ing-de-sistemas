<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('eventos_email', function (Blueprint $table) {
            $table->id();

            // Relaciones
            $table->foreignId('email_id')
                ->constrained('emails')
                ->cascadeOnDelete();

            $table->foreignId('enlace_id')
                ->nullable()
                ->constrained('enlaces_rastreados')
                ->cascadeOnDelete();

            //campos para reportes
            $table->integer('campania_id');
            $table->integer('contacto_id');

            $table->enum('tipo_evento', [
                'envio',
                'entrega',
                'apertura',
                'clic',
                'rebote',
                'queja',
                'rechazo',
            ]);

            $table->timestamp('fecha_evento')->useCurrent();
            $table->json('metadata_json')->nullable();
            $table->string('ip_cliente', 45)->nullable();
            $table->text('user_agent')->nullable();

            // Campos específicos de rebote/queja
            $table->enum('tipo_rebote', ['Transient', 'Permanent'])->nullable();
            $table->enum('accion_rebote', ['failed', 'delivered'])->nullable();
            $table->string('motivo_rebote', 255)->nullable();
            $table->enum('tipo_queja', ['abuse', 'auth-failure', 'fraud', 'not-spam', 'other', 'virus'])->nullable();

            $table->timestamps();

            // Índices
            $table->index(['tipo_evento', 'fecha_evento'], 'idx_tipo_fecha');
            $table->index(['email_id', 'tipo_evento'], 'idx_email_tipo');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('eventos_email');
    }
};
