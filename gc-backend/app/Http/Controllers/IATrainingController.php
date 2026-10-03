<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class IATrainingController extends Controller
{
    private string $mlBaseUrl;

    public function __construct()
    {
        $this->mlBaseUrl = config('services.ml_service.url', 'http://127.0.0.1:9000');
    }

    /* ── Segmentación ──────────────────────────────────────────────── */

    public function retrainSegmentation(): JsonResponse
    {
        try {
            $response = Http::timeout(10)->post("{$this->mlBaseUrl}/api/v1/training/segmentation/retrain");

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('[IATraining] Error segmentation retrain: ' . $response->body());
            return response()->json(['error' => 'Error al iniciar entrenamiento'], 502);
        } catch (\Exception $e) {
            Log::error('[IATraining] Exception segmentation retrain: ' . $e->getMessage());
            return response()->json(['error' => 'ML Service no disponible'], 503);
        }
    }

    public function segmentationStatus(): JsonResponse
    {
        try {
            // Intentar obtener status del ML service
            $response = Http::timeout(5)->get("{$this->mlBaseUrl}/api/v1/training/segmentation/status");
            
            if ($response->successful()) {
                return response()->json($response->json());
            }

            // Fallback
            $result = [
                'training_in_progress' => false,
                'model_exists'         => false,
                'model_path'           => '',
                'last_result'          => null,
            ];

            return response()->json($result);
        } catch (\Throwable $e) {
            Log::error('[IATraining] segmentationStatus error: ' . $e->getMessage());
            return response()->json([
                'training_in_progress' => false,
                'model_exists'         => false,
                'model_path'           => '',
                'last_result'          => null,
            ]);
        }
    }

    /* ── Predicción ────────────────────────────────────────────────── */

    public function retrainPrediction(): JsonResponse
    {
        try {
            $response = Http::timeout(10)->post("{$this->mlBaseUrl}/api/v1/training/prediction/retrain");

            if ($response->successful()) {
                return response()->json($response->json());
            }

            Log::error('[IATraining] Error prediction retrain: ' . $response->body());
            return response()->json(['error' => 'Error al iniciar entrenamiento'], 502);
        } catch (\Exception $e) {
            Log::error('[IATraining] Exception prediction retrain: ' . $e->getMessage());
            return response()->json(['error' => 'ML Service no disponible'], 503);
        }
    }

    public function predictionStatus(): JsonResponse
    {
        try {
            $response = Http::timeout(5)->get("{$this->mlBaseUrl}/api/v1/training/prediction/status");

            if ($response->successful()) {
                return response()->json($response->json());
            }

            return response()->json([
                'training_in_progress' => false,
                'model_exists'         => false,
                'model_path'           => '',
                'last_result'          => null,
            ]);
        } catch (\Throwable $e) {
            Log::error('[IATraining] predictionStatus error: ' . $e->getMessage());
            return response()->json([
                'training_in_progress' => false,
                'model_exists'         => false,
                'model_path'           => '',
                'last_result'          => null,
            ]);
        }
    }
}
