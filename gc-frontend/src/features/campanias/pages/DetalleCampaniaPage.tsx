/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import type { Campania } from "../../../interfaces";
import { campaniasService } from "../../../services/campaniasService";
import {
  ArrowLeft,
  Mail,
  Send,
  BarChart3,
  Settings,
  Calendar,
  Target,
  Users,
  Clock,
  CheckCircle,
  PauseCircle,
  PlayCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import reporteService from "@/features/dashboard/service/reporte.service";
import SeccionContactos from "../components/SeccionContactos";

interface CampaniaDetailProps {
  campania: Campania;
  onCambiarEstado: (campañaId: number, estado: Campania["estado"]) => void;
  onBack: () => void;
}

interface ContactoClicDetalle {
  contacto_id: number;
  url_original: string;
  fecha_click: string;
}

interface ContactoMetrica {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  estado: string;
  fecha_envio: string;
  fecha_apertura: string | null;
  fecha_primer_click: string | null;
  total_clics: number;
}

interface Metricas {
  emails_enviados: number;
  aperturas: number;
  clics: number;
  rebotes: number;
  quejas: number;
  tasa_apertura: number;
  tasa_clics: number;
  tasa_rebotes: number;
  contactos: ContactoMetrica[];
  clics_detalle: Record<string, ContactoClicDetalle[]>;
}

const DetalleCampaniaPage: React.FC<CampaniaDetailProps> = ({
  campania,
  onCambiarEstado,
  onBack,
}) => {
  const [metricas, setMetricas] = useState<Metricas | null>(null);
  const [loadingMetricas, setLoadingMetricas] = useState(false);
  const [showConfig, setShowConfig] = useState(false);

  const hoy = new Date().toISOString().split("T")[0];
  const primerDiaMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
    .toISOString()
    .split("T")[0];

  const [desde, setDesde] = useState<string>(primerDiaMes);
  const [hasta, setHasta] = useState<string>(hoy);
  const [loadingEnviosDia, setLoadingEnviosDia] = useState(false);
  const [enviosPorDia, setEnviosPorDia] = useState<any[]>([]);

  useEffect(() => {
    const cargar = async () => {
      setLoadingEnviosDia(true);
      try {
        const data = await reporteService.obtenerGraficasCampania(campania.id, desde, hasta);
        setEnviosPorDia(data.enviosPorDia);
      } finally {
        setLoadingEnviosDia(false);
      }
    };
    cargar();
  }, [desde, hasta, campania.id]);

  useEffect(() => {
    cargarMetricas();
  }, [campania.id]);

  const cargarMetricas = async () => {
    try {
      setLoadingMetricas(true);
      const response = await campaniasService.getMetricas(campania.id);
      console.log(response.data.data, "datos de las metricas");
      setMetricas(response.data.data);
    } catch (error) {
      console.error("Error cargando métricas:", error);
    } finally {
      setLoadingMetricas(false);
    }
  };

  const [graficas, setGraficas] = useState<any>(null);
  const [loadingGraficas, setLoadingGraficas] = useState(false);

  useEffect(() => {
    const cargarGraficas = async () => {
      setLoadingGraficas(true);
      try {
        const data = await reporteService.obtenerGraficasCampania(campania.id);
        setGraficas(data);
      } catch (e) {
        console.error("Error cargando gráficas:", e);
      } finally {
        setLoadingGraficas(false);
      }
    };
    cargarGraficas();
  }, [campania.id]);

  useEffect(() => {
    console.log({ debugData: metricas });
  }, [metricas]);

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "programada":
        return "bg-[#38BDF8]/10 text-[#38BDF8] border border-[#38BDF8]/20";
      case "en_proceso":
        return "bg-[#FACC15]/10 text-[#FACC15] border border-[#FACC15]/20";
      case "completada":
        return "bg-[#01D69D]/10 text-[#01D69D] border border-[#01D69D]/20";
      case "pausada":
        return "bg-[#FDBA74]/10 text-[#FDBA74] border border-[#FDBA74]/20";
      case "cancelada":
        return "bg-[#FB7185]/10 text-[#FB7185] border border-[#FB7185]/20";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getEstadoIcon = (estado: string) => {
    switch (estado) {
      case "programada":
        return <Calendar className="w-4 h-4" />;
      case "en_proceso":
        return <PlayCircle className="w-4 h-4" />;
      case "completada":
        return <CheckCircle className="w-4 h-4" />;
      case "pausada":
        return <PauseCircle className="w-4 h-4" />;
      case "cancelada":
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getAccionesDisponibles = () => {
    const acciones: Array<{
      label: string;
      estado: Campania["estado"];
      color: string;
      icon: React.ReactNode;
    }> = [];

    if (campania.estado === "programada") {
      acciones.push({
        label: "Iniciar",
        estado: "en_proceso",
        color: "bg-[#01D69D] hover:bg-[#00c38a]",
        icon: <PlayCircle className="w-4 h-4" />,
      });
      acciones.push({
        label: "Cancelar",
        estado: "cancelada",
        color: "bg-[#FB7185] hover:bg-[#f96578]",
        icon: <XCircle className="w-4 h-4" />,
      });
    } else if (campania.estado === "en_proceso") {
      acciones.push({
        label: "Pausar",
        estado: "pausada",
        color: "bg-[#FDBA74] hover:bg-[#fcb35b]",
        icon: <PauseCircle className="w-4 h-4" />,
      });
      acciones.push({
        label: "Completar",
        estado: "completada",
        color: "bg-[#38BDF8] hover:bg-[#28b1f3]",
        icon: <CheckCircle className="w-4 h-4" />,
      });
    } else if (campania.estado === "pausada") {
      acciones.push({
        label: "Reanudar",
        estado: "en_proceso",
        color: "bg-[#01D69D] hover:bg-[#00c38a]",
        icon: <PlayCircle className="w-4 h-4" />,
      });
    }

    return acciones;
  };

  const progreso =
    campania.total_emails > 0 ? (campania.emails_enviados / campania.total_emails) * 100 : 0;

  const acciones = getAccionesDisponibles();

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors text-[#1F2933]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#38BDF8] flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1F2933]">{campania.nombre}</h1>
              <p className="text-[#6B7280] text-sm mt-0.5">
                {campania.descripcion || "Sin descripción"}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full ${getEstadoColor(campania.estado)}`}
          >
            {getEstadoIcon(campania.estado)}
            {campania.estado.replace("_", " ")}
          </span>
        </div>
      </div>

      {/* Estadísticas Principales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#38BDF8]/10 flex items-center justify-center">
              <Mail className="w-4 h-4 text-[#38BDF8]" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Total Emails</div>
              <div className="text-lg font-bold text-[#1F2933]">{campania.total_emails}</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#01D69D]/10 flex items-center justify-center">
              <Send className="w-4 h-4 text-[#01D69D]" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Enviados</div>
              <div className="text-lg font-bold text-[#1F2933]">{campania.emails_enviados}</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#FACC15]/10 flex items-center justify-center">
              <BarChart3 className="w-4 h-4 text-[#FACC15]" />
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Progreso</div>
              <div className="text-lg font-bold text-[#1F2933]">{progreso.toFixed(0)}%</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-[#F3F4F6] p-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#C4B5FD]/10 flex items-center justify-center">
              <div className="w-4 h-4 flex items-center justify-center text-[#C4B5FD] font-bold">
                5
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-[#6B7280]">Prioridad</div>
              <div className="text-lg font-bold text-[#1F2933]">5/10</div>
            </div>
          </div>
        </div>
      </div>

      {/* Barra de Progreso */}
      <div className="bg-white rounded-lg border border-[#F3F4F6] p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-[#1F2933]">Progreso de Envío</span>
          <span className="text-xs text-[#6B7280]">
            {campania.emails_enviados} / {campania.total_emails} emails
          </span>
        </div>
        <div className="w-full bg-[#F3F4F6] rounded-full h-2">
          <div
            className="bg-[#01D69D] h-2 rounded-full transition-all duration-300"
            style={{ width: `${progreso}%` }}
          ></div>
        </div>
      </div>

      {/* Métricas de Rendimiento */}
      <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
        <div className="p-4 border-b border-[#F3F4F6]">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#1F2933]" />
            <h2 className="text-sm font-semibold text-[#1F2933]">Métricas de Rendimiento</h2>
          </div>
        </div>
        <div className="p-4">
          {loadingMetricas ? (
            <div className="flex justify-center py-6">
              <div className="w-6 h-6 border-2 border-[#01D69D] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : metricas ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-3 bg-[#F9FAFB] rounded-lg border border-[#F3F4F6]">
                <div className="text-lg font-bold text-[#38BDF8]">
                  {metricas.tasa_apertura ?? 0}%
                </div>
                <div className="text-xs text-[#6B7280] mt-1">Tasa de Apertura</div>
                <div className="text-[10px] text-[#9CA3AF] mt-1">
                  {metricas.aperturas ?? 0} aperturas
                </div>
              </div>
              <div className="text-center p-3 bg-[#F9FAFB] rounded-lg border border-[#F3F4F6]">
                <div className="text-lg font-bold text-[#01D69D]">{metricas.clics ?? 0}</div>
                <div className="text-xs text-[#6B7280] mt-1"> Clics</div>
                {/* <div className="text-[10px] text-[#9CA3AF] mt-1">{metricas.clics ?? 0} clics</div> */}
              </div>
              <div className="text-center p-3 bg-[#F9FAFB] rounded-lg border border-[#F3F4F6]">
                <div className="text-lg font-bold text-[#FB7185]">
                  {metricas.tasa_rebotes ?? 0}%
                </div>
                <div className="text-xs text-[#6B7280] mt-1">Tasa de Rebotes</div>
                <div className="text-[10px] text-[#9CA3AF] mt-1">
                  {metricas.rebotes ?? 0} rebotes
                </div>
              </div>
              <div className="text-center p-3 bg-[#F9FAFB] rounded-lg border border-[#F3F4F6]">
                <div className="text-lg font-bold text-[#FDBA74]">{metricas.quejas ?? 0}</div>
                <div className="text-xs text-[#6B7280] mt-1">Quejas SPAM</div>
                <div className="text-[10px] text-[#9CA3AF] mt-1">reportes</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-sm text-[#6B7280]">
              No hay métricas disponibles
            </div>
          )}
        </div>
      </div>

      {/* Gráficas de la Campaña */}
      {/* <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
        <div className="p-4 border-b border-[#F3F4F6]">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#1F2933]" />
            <h2 className="text-sm font-semibold text-[#1F2933]">Análisis Gráfico</h2>
          </div>
        </div>

        {loadingGraficas ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-[#01D69D] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : graficas ? (
          <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-semibold text-[#6B7280] mb-3">
                Actividad de Envíos por Día
              </p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={graficas.enviosPorDia}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="dia" stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F2933",
                        border: "none",
                        borderRadius: "8px",
                        color: "white",
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="enviados" fill="#01D69D" name="Enviados" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="abiertos" fill="#38BDF8" name="Abiertos" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="clics" fill="#FACC15" name="Clics" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#6B7280] mb-3">Tendencia Mensual</p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={graficas.tendenciaMensual}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="mes" stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F2933",
                        border: "none",
                        borderRadius: "8px",
                        color: "white",
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line
                      type="linear" // 👈 cambia "monotone" por "linear"
                      dataKey="enviados"
                      stroke="#01D69D"
                      strokeWidth={2}
                      name="Enviados"
                      dot={{ r: 4, fill: "#01D69D", strokeWidth: 0 }}
                      activeDot={{ r: 6 }}
                      connectNulls={true} // 👈 conecta aunque haya nulls
                    />
                    <Line
                      type="linear"
                      dataKey="aperturas"
                      stroke="#38BDF8"
                      strokeWidth={2}
                      name="Aperturas"
                      dot={{ r: 4, fill: "#38BDF8", strokeWidth: 0 }}
                      activeDot={{ r: 6 }}
                      connectNulls={true}
                    />
                    <Line
                      type="linear"
                      dataKey="clics"
                      stroke="#FACC15"
                      strokeWidth={2}
                      name="Clics"
                      dot={{ r: 4, fill: "#FACC15", strokeWidth: 0 }}
                      activeDot={{ r: 6 }}
                      connectNulls={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#6B7280] mb-3">Rendimiento de la Campaña</p>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={graficas.rendimiento} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis type="number" stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="campaña"
                      width={80}
                      stroke="#6B7280"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F2933",
                        border: "none",
                        borderRadius: "8px",
                        color: "white",
                        fontSize: 12,
                      }}
                      formatter={(value) => [`${value}%`]}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar
                      dataKey="apertura"
                      fill="#01D69D"
                      name="Tasa Apertura (%)"
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar
                      dataKey="clics"
                      fill="#38BDF8"
                      name="Tasa Clics (%)"
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar
                      dataKey="rebotes"
                      fill="#FB7185"
                      name="Tasa Rebotes (%)"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#6B7280] mb-3">
                Distribución de Clics por Enlace
              </p>
              <div className="h-60">
                {graficas.clicsPorEnlace.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-[#6B7280] text-xs">
                    Sin datos de clics para esta campaña
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={graficas.clicsPorEnlace}
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        dataKey="clics"
                        nameKey="nombre"
                        labelLine={false}
                        label={({ nombre, porcentaje }: any) => `${nombre}: ${porcentaje}%`}
                      >
                        {graficas.clicsPorEnlace.map((_: any, index: number) => (
                          <Cell
                            key={index}
                            fill={
                              ["#01D69D", "#38BDF8", "#0FB9B1", "#FACC15", "#FB7185", "#C4B5FD"][
                                index % 6
                              ]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => [`${value} clics`, "Clics"]}
                        contentStyle={{
                          backgroundColor: "#1F2933",
                          border: "none",
                          borderRadius: "8px",
                          color: "white",
                          fontSize: 12,
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div> */}

      {/* Gráficas de la Campaña */}
      <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
        <div className="p-4 border-b border-[#F3F4F6]">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-[#1F2933]" />
            <h2 className="text-sm font-semibold text-[#1F2933]">Análisis Gráfico</h2>
          </div>
        </div>

        {loadingGraficas ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-[#01D69D] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : graficas ? (
          <div className="p-4 space-y-6">
            {/* FILA 1 — Rendimiento ocupa todo el ancho */}
            <div>
              <p className="text-xs font-semibold text-[#6B7280] mb-3">Rendimiento de la Campaña</p>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={graficas.rendimiento} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis type="number" stroke="#6B7280" tick={{ fontSize: 11 }} />
                    <YAxis
                      type="category"
                      dataKey="campaña"
                      width={80}
                      stroke="#6B7280"
                      tick={{ fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F2933",
                        border: "none",
                        borderRadius: "8px",
                        color: "white",
                        fontSize: 12,
                      }}
                      formatter={(value) => [`${value}%`]}
                    />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar
                      dataKey="apertura"
                      fill="#01D69D"
                      name="Tasa Apertura (%)"
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar
                      dataKey="clics"
                      fill="#38BDF8"
                      name="Tasa Clics (%)"
                      radius={[0, 4, 4, 0]}
                    />
                    <Bar
                      dataKey="rebotes"
                      fill="#FB7185"
                      name="Tasa Rebotes (%)"
                      radius={[0, 4, 4, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* FILA 2 — Clics por enlace + Actividad por día */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Clics por Enlace */}
              <div>
                <p className="text-xs font-semibold text-[#6B7280] mb-3">
                  Distribución de Clics por Enlace
                </p>
                <div className="h-60">
                  {graficas.clicsPorEnlace.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-[#6B7280] text-xs">
                      Sin datos de clics para esta campaña
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={graficas.clicsPorEnlace}
                          cx="50%"
                          cy="50%"
                          outerRadius={70}
                          dataKey="clics"
                          nameKey="nombre"
                          labelLine={false}
                          label={({ nombre, porcentaje }: any) => `${nombre}: ${porcentaje}%`}
                        >
                          {graficas.clicsPorEnlace.map((_: any, index: number) => (
                            <Cell
                              key={index}
                              fill={
                                ["#01D69D", "#38BDF8", "#0FB9B1", "#FACC15", "#FB7185", "#C4B5FD"][
                                  index % 6
                                ]
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => [`${value} clics`, "Clics"]}
                          contentStyle={{
                            backgroundColor: "#1F2933",
                            border: "none",
                            borderRadius: "8px",
                            color: "white",
                            fontSize: 12,
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Actividad por Día con rango */}
              <div>
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <p className="text-xs font-semibold text-[#6B7280]">Actividad por Día</p>
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={desde}
                      onChange={(e) => setDesde(e.target.value)}
                      className="px-2 py-1 border border-[#9CA3AF] rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#01D69D] text-[#1F2933]"
                    />
                    <span className="text-xs text-[#9CA3AF]">—</span>
                    <input
                      type="date"
                      value={hasta}
                      onChange={(e) => setHasta(e.target.value)}
                      className="px-2 py-1 border border-[#9CA3AF] rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#01D69D] text-[#1F2933]"
                    />
                  </div>
                </div>
                <div className="h-60">
                  {loadingEnviosDia ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-[#01D69D] border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : enviosPorDia.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-[#6B7280] text-xs">
                      Sin datos en este rango de fechas
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={enviosPorDia}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis dataKey="dia" stroke="#6B7280" tick={{ fontSize: 10 }} />
                        <YAxis stroke="#6B7280" tick={{ fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#1F2933",
                            border: "none",
                            borderRadius: "8px",
                            color: "white",
                            fontSize: 12,
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar
                          dataKey="enviados"
                          fill="#01D69D"
                          name="Enviados"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar
                          dataKey="abiertos"
                          fill="#38BDF8"
                          name="Abiertos"
                          radius={[4, 4, 0, 0]}
                        />
                        <Bar dataKey="clics" fill="#FACC15" name="Clics" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* {metricas && metricas.contactos && metricas.contactos.length > 0 && (
        <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
          <div className="p-4 border-b border-[#F3F4F6]">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1F2933]" />
              <h2 className="text-sm font-semibold text-[#1F2933]">Contactos</h2>
              <span className="text-xs text-[#6B7280] bg-[#F3F4F6] px-2 py-0.5 rounded-full">
                {metricas.contactos.length}
              </span>
            </div>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {metricas.contactos.map((contacto) => {
              const clics = metricas.clics_detalle?.[contacto.id] ?? [];
              const urlsUnicas = [...new Map(clics.map((c) => [c.url_original, c])).values()].slice(
                0,
                4,
              );

              return (
                <div
                  key={contacto.id}
                  className="bg-[#F9FAFB] rounded-lg border border-[#F3F4F6] p-3 space-y-2.5"
                >
                  <div className="truncate text-xs font-semibold text-[#1F2933]">
                    {contacto.correo}
                  </div>
                  <div className="text-[11px] text-[#6B7280]">
                    {contacto.nombre} {contacto.apellido}
                  </div>

                  <div>
                    <div className="text-[10px] text-[#9CA3AF] mb-2">Enlaces abiertos:</div>
                    {urlsUnicas.length === 0 ? (
                      <div className="text-[10px] text-[#9CA3AF] italic">Sin clics registrados</div>
                    ) : (
                      <div className="flex flex-col gap-1.5 w-full">
                        {urlsUnicas.map((clic, idx) => (
                          <a
                            key={idx}
                            href={clic.url_original}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={clic.url_original}
                            className="flex items-center gap-1.5 text-[10px] text-[#38BDF8] hover:text-[#0FB9B1] transition-colors group"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0 group-hover:bg-[#0FB9B1] transition-colors"></span>
                            <span className="truncate">{clic.url_original}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )} */}

      {/* {metricas && metricas.contactos && metricas.contactos.length > 0 && (
        <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
          <div className="p-4 border-b border-[#F3F4F6]">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1F2933]" />
              <h2 className="text-sm font-semibold text-[#1F2933]">Contactos</h2>
              <span className="text-xs text-[#6B7280] bg-[#F3F4F6] px-2 py-0.5 rounded-full">
                {metricas.contactos.length}
              </span>
            </div>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {metricas.contactos.map((contacto) => {
              const clics = metricas.clics_detalle?.[contacto.id] ?? [];
              const urlsUnicas = [...new Map(clics.map((c) => [c.url_original, c])).values()].slice(
                0,
                4,
              );

              return (
                <div
                  key={contacto.id}
                  className="rounded-lg border p-3 space-y-2.5"
                  style={{
                    backgroundColor: contacto.fecha_apertura ? "#06D7A0" : "#F9FAFB",
                    borderColor: contacto.fecha_apertura ? "#05c490" : "#F3F4F6",
                  }}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                    <span className="truncate text-sm font-semibold text-[#1F2933]">
                      {contacto.correo}
                    </span>
                  </div>
                  <div className="text-xs text-[#6B7280]">
                    {contacto.nombre} {contacto.apellido}
                  </div>

                  <div>
                    <div className="text-xs text-[#9CA3AF] mb-2">Enlaces abiertos:</div>
                    {urlsUnicas.length === 0 ? (
                      <div className="text-xs text-[#9CA3AF] italic">Sin clics registrados</div>
                    ) : (
                      <div className="flex flex-col gap-1.5 w-full">
                        {urlsUnicas.map((clic, idx) => (
                          <a
                            key={idx}
                            href={clic.url_original}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={clic.url_original}
                            className="flex items-center gap-1.5 text-xs text-[#38BDF8] hover:text-[#0FB9B1] transition-colors group"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0 group-hover:bg-[#0FB9B1] transition-colors"></span>
                            <span className="truncate">{clic.url_original}</span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )} */}

      {metricas && <SeccionContactos metricas={metricas} />}

      {/* Información de la Campaña */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Información Básica */}
        <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
          <div className="p-4 border-b border-[#F3F4F6]">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#1F2933]" />
              <h2 className="text-sm font-semibold text-[#1F2933]">Información</h2>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#6B7280]">Objetivo</label>
              <p className="mt-1 text-sm text-[#1F2933]">
                {campania.objetivo || "No especificado"}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280]">
                Fuente de Contactos
              </label>
              <p className="mt-1 text-sm text-[#1F2933] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#9CA3AF]" />
                {campania.lista_contactos_id ? "Lista de Contactos" : "Segmento"}
              </p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280]">Plantilla</label>
              <p className="mt-1 text-sm text-[#1F2933]">ID: {campania.plantilla_id}</p>
            </div>
          </div>
        </div>

        {/* Programación */}
        <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
          <div className="p-4 border-b border-[#F3F4F6]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#1F2933]" />
              <h2 className="text-sm font-semibold text-[#1F2933]">Programación</h2>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-[#6B7280]">Inicio Programado</label>
              <p className="mt-1 text-sm text-[#1F2933] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#9CA3AF]" />
                {new Date(campania.fecha_programada_inicio).toLocaleDateString("es-ES", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            {campania.fecha_programada_fin && (
              <div>
                <label className="block text-xs font-medium text-[#6B7280]">Fin Programado</label>
                <p className="mt-1 text-sm text-[#1F2933] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#9CA3AF]" />
                  {new Date(campania.fecha_programada_fin).toLocaleDateString("es-ES", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            )}
            {campania.fecha_real_inicio && (
              <div>
                <label className="block text-xs font-medium text-[#6B7280]">Inicio Real</label>
                <p className="mt-1 text-sm text-[#1F2933] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#9CA3AF]" />
                  {new Date(campania.fecha_real_inicio).toLocaleDateString("es-ES", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Configuración Avanzada */}
      <div className="bg-white rounded-lg border border-[#F3F4F6] overflow-hidden">
        <div className="p-4 border-b border-[#F3F4F6]">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#1F2933]" />
              <h2 className="text-sm font-semibold text-[#1F2933]">Configuración Avanzada</h2>
            </div>
            <button
              onClick={() => setShowConfig(!showConfig)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F3F4F6] text-[#1F2933] rounded-lg hover:bg-[#E5E7EB] transition-colors text-xs font-medium"
            >
              {showConfig ? (
                <>
                  <span>Ocultar</span>
                </>
              ) : (
                <>
                  <span>Ver Config</span>
                </>
              )}
            </button>
          </div>
        </div>

        {showConfig && (
          <div className="p-4 border-t border-[#F3F4F6]">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#6B7280]">
                  Velocidad de Envío
                </label>
                <p className="mt-1 text-sm text-[#1F2933]">100 emails/hora</p>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280]">Prioridad</label>
                <p className="mt-1 text-sm text-[#1F2933]">5/10</p>
              </div>
              <div className="lg:col-span-2">
                <label className="block text-xs font-medium text-[#6B7280]">
                  Configuración de Envío
                </label>
                <div className="mt-1 text-sm text-[#1F2933] bg-[#F9FAFB] p-3 rounded-lg border border-[#F3F4F6] overflow-auto">
                  <pre className="text-xs">
                    {JSON.stringify(campania.configuracion_envio || {}, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer con Acciones */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="text-xs text-[#6B7280] space-y-1">
          <div className="flex items-center gap-2">
            <span>
              Creada:{" "}
              {new Date(campania.created_at).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
          {campania.updated_at && (
            <div className="flex items-center gap-2">
              <span>
                Actualizada:{" "}
                {new Date(campania.updated_at).toLocaleDateString("es-ES", {
                  day: "numeric",
                  month: "short",
                })}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {acciones.map((accion, index) => (
            <button
              key={index}
              onClick={() => onCambiarEstado(campania.id, accion.estado)}
              className={`flex items-center gap-1.5 px-3 py-2 text-white rounded-lg transition-colors text-xs font-medium ${accion.color}`}
            >
              {accion.icon}
              {accion.label}
            </button>
          ))}
          <button className="flex items-center gap-1.5 px-3 py-2 text-[#FB7185] border border-[#FB7185] rounded-lg hover:bg-[#FB7185]/10 transition-colors text-xs font-medium">
            <XCircle className="w-4 h-4" />
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
};

export default DetalleCampaniaPage;
