<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Contacto;
use App\Services\ML\MLIntegrationService;
use Illuminate\Support\Facades\DB;

class SincronizarMLContactosCommand extends Command
{
    protected $signature = 'ml:sincronizar-contactos';
    protected $description = 'Clasifica y segmenta contactos usando el microservicio ML de Python (K-Means RFM)';

    public function handle(MLIntegrationService $mlService)
    {
        $this->info('Iniciando sincronización de contactos con ML Service...');

        // Solo traemos contactos activos
        $contactos = Contacto::activos()->get();

        if ($contactos->isEmpty()) {
            $this->warn('No hay contactos activos para sincronizar.');
            return;
        }

        $clientsData = [];
        $idMap = [];

        foreach ($contactos as $c) {
            // Extraer métricas RFM de campos_personalizados o valores por defecto
            $rfm = $c->campos_personalizados['rfm'] ?? [];
            
            $clientsData[] = [
                'client_id' => $c->id,
                'total_purchases' => $rfm['total_purchases'] ?? 0,
                'avg_ticket' => $rfm['avg_ticket'] ?? 0,
                'recency_days' => $rfm['recency_days'] ?? 365,
                'frequency' => $rfm['frequency'] ?? 0,
                'monetary_value' => $rfm['monetary_value'] ?? 0,
                'email_open_rate' => $rfm['email_open_rate'] ?? 0.0,
                'click_through_rate' => $rfm['click_through_rate'] ?? 0.0,
            ];
            
            $idMap[$c->id] = $c;
        }

        $this->info(count($clientsData) . ' contactos preparados. Enviando a Python...');

        // Llamamos al microservicio (el ID 99 es de prueba para el clustering general)
        $response = $mlService->segmentClients(99, $clientsData);

        if (empty($response['predictions'])) {
            $this->error('No se recibió respuesta o falló la predicción del ML Service.');
            return;
        }

        $this->info('Predicciones recibidas. Actualizando base de datos...');

        DB::transaction(function () use ($response, $idMap) {
            foreach ($response['predictions'] as $prediction) {
                $clientId = $prediction['client_id'];
                $segmento = $prediction['cluster_label'];

                if (isset($idMap[$clientId])) {
                    $idMap[$clientId]->update(['segmento_ia' => $segmento]);
                }
            }
        });

        $this->info('¡Sincronización completada exitosamente!');
    }
}
