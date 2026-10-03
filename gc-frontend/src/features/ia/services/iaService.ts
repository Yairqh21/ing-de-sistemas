import apiClient from "@/services/api/apiClient";

export interface TrainingStatus {
  training_in_progress: boolean;
  model_exists: boolean;
  model_path: string;
  last_result: Record<string, unknown> | null;
}

const iaService = {
  // ── Segmentación K-Means ────────────────────────────────────────
  retrainSegmentation: () =>
    apiClient.post<{ message: string }>("/ia/training/segmentation/retrain"),

  getSegmentationStatus: () =>
    apiClient.get<TrainingStatus>("/ia/training/segmentation/status"),

  // ── Predicción de Conversión ────────────────────────────────────
  retrainPrediction: () =>
    apiClient.post<{ message: string }>("/ia/training/prediction/retrain"),

  getPredictionStatus: () =>
    apiClient.get<TrainingStatus>("/ia/training/prediction/status"),
};

export default iaService;
