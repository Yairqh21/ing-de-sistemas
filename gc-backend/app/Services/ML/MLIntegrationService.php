<?php

namespace App\Services\ML;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Exception;

class MLIntegrationService
{
    private string $baseUrl;

    public function __construct()
    {
        $this->baseUrl = config('services.ml_service.url', 'http://127.0.0.1:9000');
    }

    /**
     * Predice la probabilidad de conversión para un listado de clientes.
     */
    public function predictConversion(int $campaignId, array $clientsData): array
    {
        try {
            $response = Http::timeout(30)->post("{$this->baseUrl}/api/v1/prediction/score", [
                'campaign_id' => $campaignId,
                'clients' => $clientsData,
            ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('Error en MLService predictConversion: ' . $response->body());
            return [];
        } catch (Exception $e) {
            Log::error('Excepción en MLService predictConversion: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Segmenta clientes usando K-Means basado en métricas RFM.
     */
    public function segmentClients(int $campaignId, array $clientsData): array
    {
        try {
            $response = Http::timeout(60)->post("{$this->baseUrl}/api/v1/segmentation/predict", [
                'campaign_id' => $campaignId,
                'clients' => $clientsData,
            ]);

            if ($response->successful()) {
                return $response->json();
            }

            Log::error('Error en MLService segmentClients: ' . $response->body());
            return [];
        } catch (Exception $e) {
            Log::error('Excepción en MLService segmentClients: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Genera texto persuasivo utilizando el LLM de Groq.
     */
    public function optimizeText(string $segmentDescription, string $baseSubject, string $baseHtml): ?array
    {
        try {
            $response = Http::timeout(45)->post("{$this->baseUrl}/api/v1/text-optimization/generate", [
                'segment_description' => $segmentDescription,
                'base_subject' => $baseSubject,
                'base_html' => $baseHtml
            ]);

            if ($response->successful()) {
                return $response->json(); // Returns array with 'optimized_subject' and 'optimized_html'
            }

            Log::error('Error del microservicio ML (Text Optimization): ' . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error('Error conectando con ML Service: ' . $e->getMessage());
            return null;
        }
    }
}
