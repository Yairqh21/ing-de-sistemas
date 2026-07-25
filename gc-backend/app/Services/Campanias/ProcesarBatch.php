<?php

namespace App\Services\Campanias;

use App\Models\EmailBatch;
use App\Services\Mail\MailManager;
use App\Services\Mail\RateLimiter\EmailRateLimiter;
use Illuminate\Support\Facades\Log;
use App\Jobs\ProcesarBatchJob;
use App\Services\EmailSenderService;

class ProcesarBatch
{
    private EmailSenderService $servicioEnvioCorreo;
    private MailManager $gestorCorreo;
    private EmailRateLimiter $limitadorVelocidad;

    public function __construct(
        EmailSenderService $emailSender,
        MailManager $mailManager,
        EmailRateLimiter $rateLimiter
    ) {
        $this->servicioEnvioCorreo = $emailSender;
        $this->gestorCorreo = $mailManager;
        $this->limitadorVelocidad = $rateLimiter;
    }

    /**
     * Procesa un batch específico por ID
     */
    public function procesar(int $batchId): void
    {
        $lote = EmailBatch::with('campania')->find($batchId);

        if (!$lote) {
            Log::error("Lote no encontrado", ['lote_id' => $batchId]);
            return;
        }

        if (!in_array($lote->estado, ['enviando', 'preparando'])) {
            Log::warning("Lote no está en proceso", [
                'lote_id' => $lote->id,
                'estado' => $lote->estado,
            ]);
            return;
        }

        $velocidadEnvio = $lote->velocidad_envio ?? 100;
        $emailsPorSegundo = ceil($velocidadEnvio / 60);

        // validar rate limit del proveedor
        if (!$this->limitadorVelocidad->canSend($lote->provider, $emailsPorSegundo)) {
            Log::warning("Rate limit alcanzado, reagendando", [
                'lote_id' => $lote->id,
                'proveedor' => $lote->provider,
            ]);

            dispatch(new ProcesarBatchJob($lote->id))
                ->delay(now()->addMinute());

            return;
        }

        // si está preparando pasa a enviando
        if ($lote->estado === 'preparando') {
            $lote->update([
                'estado' => 'enviando',
                'fecha_inicio' => now(),
            ]);
        }

        // enviar correos
        $correosEnviados = $this->servicioEnvioCorreo->sendBatchEmails($lote, $velocidadEnvio);

        if ($correosEnviados === 0) {
            $this->finalizarLote($lote);
            return;
        }

        $this->actualizarProgresoLote($lote, $correosEnviados);

        if ($this->existenCorreosPendientes($lote)) {
            $this->programarSiguienteLote($lote, $velocidadEnvio);
        } else {
            $this->finalizarLote($lote);
        }
    }

    /**
     * Marca el lote como fallido
     */
    public function marcarLoteFallido(int $loteId): void
    {
        $lote = EmailBatch::find($loteId);
        if ($lote) {
            $lote->update(['estado' => 'fallido']);
            Log::error("Lote marcado como fallido", ['lote_id' => $loteId]);
        }
    }

    /**
     * Actualiza contador de correos enviados
     */
    private function actualizarProgresoLote(EmailBatch $lote, int $correosEnviados): void
    {
        $lote->increment('emails_procesados', $correosEnviados);
        // $lote->increment('emails_enviados', $correosEnviados);

        Log::info("Lote procesado", [
            'lote_id' => $lote->id,
            'enviados' => $correosEnviados,
        ]);
    }

    /**
     * Verifica si quedan correos pendientes
     */
    private function existenCorreosPendientes(EmailBatch $lote): bool
    {
        return $lote->emails()
            ->where('estado', 'pendiente')
            ->where('intentos_envio', '<', 3)
            ->exists();
    }

    /**
     * Programar próxima ejecución del lote
     */
    private function programarSiguienteLote(EmailBatch $lote, int $velocidadEnvio): void
    {
        $esperaSegundos = ceil(60 / ($velocidadEnvio / 100));
        $esperaSegundos = max(5, min($esperaSegundos, 60));

        dispatch(new ProcesarBatchJob($lote->id))
            ->delay(now()->addSeconds($esperaSegundos));
    }

    /**
     * Finalizar lote y campaña si corresponde
     */
    private function finalizarLote(EmailBatch $lote): void
    {
        $lote->update([
            'estado' => 'completado',
            'fecha_fin' => now(),
        ]);

        $lotesPendientes = EmailBatch::where('campania_id', $lote->campania_id)
            ->whereIn('estado', ['preparando', 'en_proceso', 'pausado'])
            ->exists();

        if (!$lotesPendientes) {
            $lote->campania->update([
                'estado' => 'completada',
                'fecha_real_fin' => now(),
            ]);
        }

        Log::info("Lote finalizado", [
            'lote_id' => $lote->id,
            'campania_id' => $lote->campania_id,
        ]);
    }
}
