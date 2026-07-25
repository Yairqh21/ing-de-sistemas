<?php

namespace App\Jobs;

use App\Services\Campanias\ProcesarBatch;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcesarBatchJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;
    public $timeout = 300;
    public $maxExceptions = 3;

    public function __construct(
        public int $batchId
    ) {
    }

    public function handle(ProcesarBatch $batchProcessor): void
    {
        try {

            $batchProcessor->procesar($this->batchId);
        } catch (\Exception $e) {
            Log::error("Error en ProcesarBatchJob", [
                'batch_id' => $this->batchId,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            if ($this->attempts() >= $this->tries) {
                $batchProcessor->marcarLoteFallido($this->batchId);
            }

            throw $e;
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("Job fallado permanentemente", [
            'batch_id' => $this->batchId,
            'error' => $exception->getMessage(),
        ]);
    }
}
