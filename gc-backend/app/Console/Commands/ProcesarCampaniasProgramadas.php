<?php
namespace App\Console\Commands;

use App\Models\Campania;
use App\Services\Campanias\CampaniaService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ProcesarCampaniasProgramadas extends Command
{
    protected $signature   = 'campanias:iniciar-programadas';
    protected $description = 'Procesa campañas programadas que deben iniciar';

    public function __construct(
        private readonly CampaniaService $campaniaService
    ) {
        return parent::__construct();
    }
    public function handle(): void
    {
        $campanias = Campania::where('estado', 'programada')
            ->whereNotNull('fecha_programada_inicio')
            ->where('fecha_programada_inicio', '<=', now())
            ->whereNotNull('lista_contactos_id')
            ->whereNotNull('plantilla_id')
            ->get();

        Log::info("Schedule corre iniciando campaña programada", $campanias->toArray());

        if ($campanias->isEmpty()) {
            $this->info('No hay campañas progamadas listas para iniciar');
            return;
        }

        foreach ($campanias as $campania) {
            try {
                $this->campaniaService->iniciarCampania($campania);
                $this->info("Campaña iniciada: {$campania->nombre} (ID: {$campania->id})");
                Log::info("Campaña programada iniciada automáticamente", ['campania_id' => $campania->id]);
            } catch (\Exception $e) {
                $this->error("Error al iniciar campaña {$campania->id}: " . $e->getMessage());
                Log::error("Error iniciando campaña programada", [
                    'campania_id' => $campania->id,
                    'error'       => $e->getMessage(),
                ]);
            }
        }

        // foreach ($campanias as $campania) {
        //     $this->info("Iniciando campaña: {$campania->nombre}");
        //     PrepararCampaniaJob::dispatch($campania->id);
        // }

        $this->info("Procesadas {$campanias->count()} campañas");

    }
}
