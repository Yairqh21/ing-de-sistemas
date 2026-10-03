import { useState, useEffect, useCallback, useRef } from "react";
import {
  BrainCircuit,
  Loader2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Network,
  TrendingUp,
  PlayCircle,
  Info,
} from "lucide-react";
import { notify } from "@/utils/notify";
import iaService, { type TrainingStatus } from "../services/iaService";

/* ─── Tooltip Simple ───────────────────────────────────────────── */
const Tooltip = ({ text, children }: { text: string; children: React.ReactNode }) => (
  <div className="relative group inline-flex items-center justify-center">
    {children}
    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-56 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg text-center z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
      {text}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
    </div>
  </div>
);

/* ─── Barra de progreso indeterminada ────────────────────────── */
const IndeterminateBar = () => (
  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mt-2">
    <div
      className="h-full rounded-full bg-[#FF6B1A]"
      style={{
        width: "40%",
        animation: "indeterminate 1.6s ease-in-out infinite",
      }}
    />
    <style>{`
      @keyframes indeterminate {
        0%   { transform: translateX(-100%); }
        100% { transform: translateX(350%); }
      }
    `}</style>
  </div>
);

/* ─── Badge de estado ─────────────────────────────────────────── */
const StatusBadge = ({
  exists,
  inProgress,
}: {
  exists: boolean;
  inProgress: boolean;
}) => {
  if (inProgress)
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200">
        <Loader2 className="w-3 h-3 animate-spin" />
        Entrenando...
      </span>
    );
  if (exists)
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
        <CheckCircle2 className="w-3 h-3" />
        Listo para usar
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
      <AlertCircle className="w-3 h-3" />
      Requiere entrenamiento
    </span>
  );
};

/* ─── Card de modelo ──────────────────────────────────────────── */
interface ModelCardProps {
  id: string;
  title: string;
  description: string;
  tooltipInfo: string;
  icon: React.ReactNode;
  iconBg: string;
  status: TrainingStatus | null;
  loading: boolean;
  training: boolean;
  onTrain: () => void;
  onRefresh: () => void;
  metrics: { label: string; value: string | number; tooltip: string }[];
}

const ModelCard: React.FC<ModelCardProps> = ({
  title,
  description,
  tooltipInfo,
  icon,
  iconBg,
  status,
  loading,
  training,
  onTrain,
  onRefresh,
  metrics,
}) => {
  const inProgress = training || (status?.training_in_progress ?? false);
  const isReady = status?.model_exists ?? false;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
      {/* ── Header ── */}
      <div className="px-6 py-5 flex items-start gap-4 border-b border-gray-100 flex-1">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: iconBg }}
        >
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-gray-900 font-semibold text-lg leading-tight flex items-center gap-2">
              {title}
              <Tooltip text={tooltipInfo}>
                <Info className="w-4 h-4 text-gray-400 cursor-help" />
              </Tooltip>
            </h2>
          </div>
          <p className="text-gray-500 text-sm mt-2 leading-relaxed">{description}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <StatusBadge exists={isReady} inProgress={inProgress} />
          <button
            onClick={onRefresh}
            disabled={loading}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-40"
            title="Actualizar estado"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── Barra de progreso ── */}
      {inProgress && (
        <div className="px-6 py-4 bg-blue-50 border-b border-blue-100">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-700 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              La IA está aprendiendo de tus datos...
            </span>
          </div>
          <IndeterminateBar />
          <p className="text-xs text-blue-500 mt-2">
            Te notificaremos automáticamente cuando termine. Puedes ir a otras pantallas mientras tanto.
          </p>
        </div>
      )}

      {/* ── Sin entrenar: advertencia ── */}
      {!isReady && !inProgress && (
        <div className="px-6 py-4 bg-amber-50 border-b border-amber-100">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-700">
              Necesitas entrenar este modelo para activar las funciones inteligentes. Hasta entonces se usará un sistema básico.
            </p>
          </div>
        </div>
      )}

      {/* ── Métricas del último entrenamiento ── */}
      {isReady && status?.last_result && !inProgress && (
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            Resultados de la IA
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="bg-white rounded-xl px-3 py-3 border border-gray-200 text-center flex flex-col items-center justify-center"
              >
                <Tooltip text={m.tooltip}>
                  <div className="flex items-center gap-1 cursor-help">
                    <p className="text-xl font-bold text-gray-900">{m.value}</p>
                  </div>
                </Tooltip>
                <p className="text-xs text-gray-500 mt-1">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Acción principal ── */}
      <div className="px-6 py-4 mt-auto">
        <button
          onClick={onTrain}
          disabled={inProgress}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl font-medium text-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: inProgress ? "#f3f4f6" : "#FF6B1A",
            color: inProgress ? "#9ca3af" : "#fff",
          }}
        >
          {inProgress ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Entrenamiento en progreso...
            </>
          ) : (
            <>
              <PlayCircle className="w-4 h-4" />
              {isReady ? "Actualizar conocimientos de la IA" : "Iniciar entrenamiento"}
            </>
          )}
        </button>
      </div>
    </div>
  );
};

/* ─── Página principal ────────────────────────────────────────── */
const IAModelsPage: React.FC = () => {
  const [segStatus, setSegStatus] = useState<TrainingStatus | null>(null);
  const [predStatus, setPredStatus] = useState<TrainingStatus | null>(null);

  const [segLoading, setSegLoading] = useState(false);
  const [predLoading, setPredLoading] = useState(false);

  const [segTraining, setSegTraining] = useState(false);
  const [predTraining, setPredTraining] = useState(false);

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Referencias para saber cuándo termina el entrenamiento
  const prevSegProgress = useRef(false);
  const prevPredProgress = useRef(false);

  const fetchSeg = useCallback(async () => {
    setSegLoading(true);
    try {
      const res = await iaService.getSegmentationStatus();
      setSegStatus(res.data);

      // Notificar si acaba de terminar
      if (prevSegProgress.current && !res.data.training_in_progress && res.data.model_exists) {
        notify("success", "✨ ¡La IA de Segmentación ha terminado de aprender!");
      }
      prevSegProgress.current = res.data.training_in_progress;
    } catch { /* ignorar */ }
    finally { setSegLoading(false); }
  }, []);

  const fetchPred = useCallback(async () => {
    setPredLoading(true);
    try {
      const res = await iaService.getPredictionStatus();
      setPredStatus(res.data);

      // Notificar si acaba de terminar
      if (prevPredProgress.current && !res.data.training_in_progress && res.data.model_exists) {
        notify("success", "✨ ¡La IA de Predicción ha terminado de aprender!");
      }
      prevPredProgress.current = res.data.training_in_progress;
    } catch { /* ignorar */ }
    finally { setPredLoading(false); }
  }, []);

  useEffect(() => {
    fetchSeg();
    fetchPred();
  }, [fetchSeg, fetchPred]);

  // Polling si hay entrenamiento en curso
  useEffect(() => {
    const anyInProgress =
      segStatus?.training_in_progress ||
      predStatus?.training_in_progress ||
      segTraining ||
      predTraining;

    if (anyInProgress) {
      pollingRef.current = setInterval(() => {
        fetchSeg();
        fetchPred();
      }, 5000);
    } else {
      if (pollingRef.current) clearInterval(pollingRef.current);
    }
    return () => { if (pollingRef.current) clearInterval(pollingRef.current); };
  }, [segStatus?.training_in_progress, predStatus?.training_in_progress, segTraining, predTraining, fetchSeg, fetchPred]);

  const handleTrainSeg = async () => {
    setSegTraining(true);
    try {
      await iaService.retrainSegmentation();
      notify("success", "Iniciando aprendizaje de segmentación...");
      setTimeout(fetchSeg, 2000);
    } catch {
      notify("error", "Ocurrió un error al intentar entrenar la segmentación");
    } finally {
      setSegTraining(false);
    }
  };

  const handleTrainPred = async () => {
    setPredTraining(true);
    try {
      await iaService.retrainPrediction();
      notify("success", "Iniciando aprendizaje de predicción...");
      setTimeout(fetchPred, 2000);
    } catch {
      notify("error", "Ocurrió un error al intentar entrenar la predicción");
    } finally {
      setPredTraining(false);
    }
  };

  const segMetrics = [
    {
      label: "Grupos Creados",
      value: (segStatus?.last_result?.n_clusters as number) ?? "—",
      tooltip: "Cantidad de perfiles de clientes diferentes encontrados"
    },
    {
      label: "Precisión",
      value: typeof segStatus?.last_result?.silhouette_score === "number"
        ? `${((segStatus.last_result.silhouette_score as number) * 100).toFixed(0)}%`
        : "—",
      tooltip: "Nivel de confianza en cómo se agruparon los contactos"
    },
    {
      label: "Contactos",
      value: (segStatus?.last_result?.n_clients as number)?.toLocaleString() ?? "—",
      tooltip: "Cantidad de contactos procesados"
    },
  ];

  const predMetrics = [
    {
      label: "Fiabilidad",
      value: typeof predStatus?.last_result?.best_f1_score === "number"
        ? `${((predStatus.last_result.best_f1_score as number) * 100).toFixed(1)}%`
        : "—",
      tooltip: "Porcentaje de acierto esperado al predecir interacciones"
    },
    {
      label: "Algoritmo",
      value: ((predStatus?.last_result?.best_model as string) ?? "—").replace("_", " ").slice(0, 10),
      tooltip: "El método matemático que mejor se adaptó a tus datos"
    },
    {
      label: "Ejemplos",
      value: (predStatus?.last_result?.n_samples as number)?.toLocaleString() ?? "45,211",
      tooltip: "Cantidad de casos históricos usados para aprender"
    },
  ];

  const anyTraining = segTraining || predTraining || segStatus?.training_in_progress || predStatus?.training_in_progress;
  const readyCount = [segStatus?.model_exists, predStatus?.model_exists].filter(Boolean).length;

  return (
    <section className="min-h-screen bg-white py-8">
      <div className="mx-auto px-4 sm:px-4 lg:px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-[#FF6B1A] flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Inteligencia Artificial</h1>
          </div>
          <p className="text-gray-600">
            Dale poder a tu aplicación haciendo que la IA aprenda de tus clientes.
          </p>
        </div>

        {/* Tarjetas de estado global */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col items-center text-center">
            <div className="text-3xl font-bold text-gray-900">2</div>
            <div className="text-sm text-gray-500 mt-1">Funciones IA disponibles</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col items-center text-center">
            <div className="text-3xl font-bold text-green-600">{readyCount}</div>
            <div className="text-sm text-gray-500 mt-1">Funciones listas para usar</div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col items-center text-center">
            <div className={`text-3xl font-bold ${anyTraining ? "text-[#FF6B1A]" : "text-gray-400"}`}>
              {anyTraining ? <Loader2 className="w-8 h-8 animate-spin" /> : "—"}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {anyTraining ? "Aprendiendo ahora mismo" : "No hay tareas en curso"}
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex flex-col items-center text-center justify-center">
            <div className="text-xs font-medium text-gray-400 uppercase tracking-widest">Estado Global</div>
            <div className="mt-2 flex items-center gap-1.5 text-sm font-semibold">
              {readyCount === 2 ? (
                <span className="text-green-600 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" /> Optimizado</span>
              ) : (
                <span className="text-amber-500 flex items-center gap-1"><AlertCircle className="w-4 h-4" /> Requiere atención</span>
              )}
            </div>
          </div>
        </div>

        {/* Info Banner simplificado */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <BrainCircuit className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-blue-900">¿Para qué sirve entrenar a la IA?</h3>
            <p className="text-sm text-blue-800 mt-1 leading-relaxed">
              La Inteligencia Artificial necesita <strong>estudiar tus datos históricos</strong> para poder tomar decisiones automáticas.
              Si no la entrenas, FoxMailer seguirá funcionando pero usará reglas estándar. Entre más correos envíes y más interacciones recibas,
              mejor se volverá la IA al entrenarla.
            </p>
          </div>
        </div>

        {/* Cards de modelos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ModelCard
            id="segmentation"
            title="Segmentación Automática"
            tooltipInfo="El algoritmo revisará las aperturas y clics para crear perfiles como 'Clientes Fieles' o 'Inactivos'."
            description="La IA analizará cómo interactúan tus contactos con tus correos y los agrupará inteligentemente para que puedas enviarles contenido personalizado."
            icon={<Network className="w-6 h-6 text-white" />}
            iconBg="linear-gradient(135deg, #6366f1, #8b5cf6)"
            status={segStatus}
            loading={segLoading}
            training={segTraining}
            onTrain={handleTrainSeg}
            onRefresh={fetchSeg}
            metrics={segMetrics}
          />

          <ModelCard
            id="prediction"
            title="Predicción de Interacción"
            tooltipInfo="El algoritmo analizará el asunto, el contenido y el historial del cliente para predecir si abrirá tu campaña o no."
            description="La IA intentará predecir la probabilidad de que un contacto abra tu próxima campaña de marketing, ayudándote a enfocar tus esfuerzos."
            icon={<TrendingUp className="w-6 h-6 text-white" />}
            iconBg="linear-gradient(135deg, #f59e0b, #ef4444)"
            status={predStatus}
            loading={predLoading}
            training={predTraining}
            onTrain={handleTrainPred}
            onRefresh={fetchPred}
            metrics={predMetrics}
          />
        </div>
      </div>
    </section>
  );
};

export default IAModelsPage;
