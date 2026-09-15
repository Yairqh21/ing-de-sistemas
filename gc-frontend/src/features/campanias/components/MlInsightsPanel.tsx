import React, { useState, useCallback } from "react";
import { campaniasService } from "../../../services/campaniasService";
import {
  BrainCircuit,
  Loader2,
  Users,
  TrendingUp,
  Zap,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// ─── Colores por segmento ──────────────────────────────────────────────────────
const SEGMENT_COLORS: Record<string, string> = {
  "Frecuentes":  "#01D69D",
  "Esporádicos": "#FACC15",
  "Inactivos":   "#F87171",
  "VIP":         "#818CF8",
  "Nuevos":      "#38BDF8",
  "En Riesgo":   "#FB923C",
};
const FALLBACK_COLORS = ["#6366F1", "#EC4899", "#14B8A6", "#F59E0B", "#84CC16"];

function getColor(label: string, idx: number): string {
  return SEGMENT_COLORS[label] ?? FALLBACK_COLORS[idx % FALLBACK_COLORS.length];
}

interface MlInsightsData {
  segmentos: Record<string, number>;
  score_promedio: number | null;
  emails_omitidos_ia: number;
  emails_enviados: number;
  total_emails: number;
  contactos_segmentados: number;
}

interface Props {
  campaniaId: number;
  campaniaEstado: string;
}

const MlInsightsPanel: React.FC<Props> = ({ campaniaId, campaniaEstado }) => {
  const [insights, setInsights] = useState<MlInsightsData | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [loadingSegmentar, setLoadingSegmentar] = useState(false);
  const [segmentMsg, setSegmentMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = useCallback(async () => {
    setLoadingInsights(true);
    setError(null);
    try {
      const res = await campaniasService.getMlInsights(campaniaId);
      if (res.success) setInsights(res.data);
      else setError("No se pudieron cargar los insights de IA");
    } catch {
      setError("Error conectando con el servidor");
    } finally {
      setLoadingInsights(false);
    }
  }, [campaniaId]);

  const handleSegmentar = async () => {
    setLoadingSegmentar(true);
    setSegmentMsg(null);
    setError(null);
    try {
      const res = await campaniasService.segmentar(campaniaId);
      if (res.success) {
        setSegmentMsg(
          `✅ ${res.data.total_contactos} contactos analizados — ` +
          `${res.data.nuevos} nuevos (sin historial) | ` +
          `${res.data.con_historial} clasificados por engagement en ${Object.keys(res.data.distribucion).length} segmentos`
        );
        await fetchInsights();
      } else {
        setError(res.message ?? "Error en segmentación");
      }
    } catch {
      setError("Error conectando con el microservicio de IA. ¿Está activo en el puerto 9000?");
    } finally {
      setLoadingSegmentar(false);
    }
  };

  React.useEffect(() => { fetchInsights(); }, [fetchInsights]);

  const pieData = insights
    ? Object.entries(insights.segmentos).map(([label, total]) => ({ name: label, value: total }))
    : [];

  const puedeSegmentar = !["completada", "cancelada"].includes(campaniaEstado);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-lg font-semibold text-text flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-[#01D69D]" />
            Inteligencia Artificial — Insights
          </h3>
          <p className="text-sm text-text-secondary mt-0.5">
            Segmentación K-Means RFM y predicción de conversión
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchInsights}
            disabled={loadingInsights}
            className="flex items-center gap-2 px-3 py-1.5 border border-border text-text-secondary rounded-lg hover:bg-border-light transition-all text-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingInsights ? "animate-spin" : ""}`} />
            Actualizar
          </button>
          {puedeSegmentar && (
            <button
              onClick={handleSegmentar}
              disabled={loadingSegmentar}
              className="flex items-center gap-2 px-4 py-1.5 bg-[#01D69D] text-white rounded-lg hover:bg-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed transition-all text-sm font-medium"
            >
              {loadingSegmentar
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <BrainCircuit className="w-4 h-4" />}
              {loadingSegmentar ? "Analizando..." : "Analizar con IA"}
            </button>
          )}
        </div>
      </div>

      {/* Mensajes */}
      {segmentMsg && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {segmentMsg}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {loadingInsights && !insights ? (
        <div className="flex items-center justify-center py-16 text-text-secondary gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#01D69D]" />
          <span>Cargando insights de IA...</span>
        </div>
      ) : insights ? (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: <Users className="w-4 h-4 text-[#01D69D]" />,
                bg: "bg-[#01D69D]/10",
                label: "Segmentados",
                value: insights.contactos_segmentados,
                sub: "contactos clasificados",
              },
              {
                icon: <TrendingUp className="w-4 h-4 text-purple-500" />,
                bg: "bg-purple-500/10",
                label: "Score Conversión",
                value: insights.score_promedio !== null ? `${insights.score_promedio}%` : "—",
                sub: "probabilidad promedio",
              },
              {
                icon: <Zap className="w-4 h-4 text-amber-500" />,
                bg: "bg-amber-500/10",
                label: "Omitidos IA",
                value: insights.emails_omitidos_ia,
                sub: "modo ahorro activo",
              },
              {
                icon: <CheckCircle2 className="w-4 h-4 text-blue-500" />,
                bg: "bg-blue-500/10",
                label: "Ahorro IA",
                value: insights.total_emails > 0
                  ? `${Math.round((insights.emails_omitidos_ia / insights.total_emails) * 100)}%`
                  : "—",
                sub: "de envíos optimizados",
              },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-surface border border-border rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-8 h-8 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                    {kpi.icon}
                  </div>
                  <span className="text-xs text-text-secondary font-medium uppercase tracking-wide">{kpi.label}</span>
                </div>
                <p className="text-2xl font-bold text-text">{kpi.value}</p>
                <p className="text-xs text-text-muted mt-1">{kpi.sub}</p>
              </div>
            ))}
          </div>

          {/* Donut Chart de segmentos */}
          {pieData.length > 0 ? (
            <div className="bg-surface border border-border rounded-xl p-6">
              <h4 className="text-sm font-semibold text-text mb-4">Distribución de Segmentos</h4>
              <div className="flex flex-col lg:flex-row items-center gap-6">
                <div className="w-full lg:w-64 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={3} dataKey="value">
                        {pieData.map((entry, idx) => (
                          <Cell key={entry.name} fill={getColor(entry.name, idx)} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(v: number, n: string) => [`${v} contactos`, n]}
                        contentStyle={{ background: "var(--color-surface)", border: "1px solid var(--color-border)", borderRadius: "8px" }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex-1 w-full space-y-3">
                  {pieData.map((entry, idx) => {
                    const total = pieData.reduce((s, e) => s + e.value, 0);
                    const pct = total ? Math.round((entry.value / total) * 100) : 0;
                    return (
                      <div key={entry.name} className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: getColor(entry.name, idx) }} />
                        <span className="flex-1 text-sm text-text">{entry.name}</span>
                        <span className="text-sm font-semibold text-text">{entry.value}</span>
                        <span className="text-xs text-text-muted w-10 text-right">{pct}%</span>
                        <div className="w-24 h-1.5 bg-border rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, background: getColor(entry.name, idx) }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-surface border border-dashed border-border rounded-xl p-8 text-center">
              <BrainCircuit className="w-12 h-12 text-text-muted mx-auto mb-3" />
              <p className="text-text-secondary font-medium">Sin segmentos aún</p>
              <p className="text-sm text-text-muted mt-1">
                Haz clic en <strong>"Analizar con IA"</strong> para ejecutar la segmentación K-Means RFM.
              </p>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
};

export default MlInsightsPanel;
