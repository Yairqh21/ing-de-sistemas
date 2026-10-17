import { useState } from "react";
import { Mail, MousePointer, Eye, AlertTriangle, ChartNoAxesCombined, Users, TrendingUp, Clock, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import {
  useMetricasGenerales,
  useEnviosPorDia,
  useTendenciaMensual,
  useRendimientoCampanias,
  useResumenRapido,
  useListaCampanias,
  useClicsPorEnlace,
} from "./hooks/useDashboard";
import {
  EnviosPorDiaChart,
  TendenciaMensualChart,
  RendimientoCampaniasChart,
  ClicsPorEnlaceChart,
} from "./components/DashboardCharts";
import { LoaderInternal } from "@/components/common/Loaders/LoaderInternal";

const iconMap = { Mail, MousePointer, Eye, AlertTriangle, Clock, TrendingUp, ChartNoAxesCombined, Users, Target };

const Dashboard = () => {
  const [rango, setRango] = useState("7dias");
  const [campaniaIdClics, setCampaniaIdClics] = useState<number | null>(null);

  const { data: metricasGenerales = [], isLoading: loadingMetricas } = useMetricasGenerales(rango);
  const { data: datosEnviosPorDia = [] } = useEnviosPorDia(rango);
  const { data: datosTendenciaMensual = [] } = useTendenciaMensual();
  const { data: datosRendimientoCampañas = [] } = useRendimientoCampanias();
  const { data: resumenRapido = [] } = useResumenRapido();
  const { data: listaCampanias = [] } = useListaCampanias();

  const campaniaSeleccionada = campaniaIdClics ?? listaCampanias[0]?.id ?? null;

  const { data: datosClicsPorEnlace = [], isLoading: loadingClics } = useClicsPorEnlace(campaniaSeleccionada);

  const MetricCard = ({ metrica }: { metrica: any }) => {
    const IconComponent = iconMap[metrica.icono as keyof typeof iconMap] || Mail;
    return (
      <Card className="border-[#F3F4F6] hover:border-[#01D69D] hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#6B7280]">{metrica.titulo}</p>
              <p className="text-2xl font-bold text-[#1F2933] mt-1">{metrica.valor}</p>
              <div className={`flex items-center mt-2 text-sm ${metrica.tendencia === "up" ? "text-[#01D69D]" : "text-[#FB7185]"}`}>
                <TrendingUp className={`w-4 h-4 mr-1 ${metrica.tendencia === "down" ? "rotate-180" : ""}`} />
                {metrica.cambio} vs último período
              </div>
            </div>
            <div className={`p-3 rounded-xl ${metrica.bgColor} border border-current/20`}>
              <IconComponent className={`w-6 h-6 ${metrica.color}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const ResumenCard = ({ item }: { item: any }) => {
    const IconComponent = iconMap[item.icono as keyof typeof iconMap] || Mail;
    return (
      <Card className="border-[#F3F4F6] hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className={`p-3 ${item.bgColor} rounded-xl border border-current/20`}>
              <IconComponent className={`w-6 h-6 ${item.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-[#6B7280]">{item.titulo}</p>
              <p className="text-2xl font-bold text-[#1F2933]">{item.valor}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loadingMetricas) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <LoaderInternal/>
          <p className="mt-4 text-[#6B7280]">Cargando datos del dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-[#01D69D]/10 to-[#0FB9B1]/10 rounded-2xl p-6 border border-[#01D69D]/20">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#0F172A]">Dashboard</h1>
            <p className="text-[#1F2933] mt-1">Resumen general del rendimiento de tus campañas</p>
          </div>
          <select
            className="px-3 py-2 border border-[#9CA3AF] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#01D69D] text-[#1F2933]"
            value={rango}
            onChange={(e) => setRango(e.target.value)}
          >
            <option value="hoy">Hoy</option>
            <option value="7dias">Últimos 7 días</option>
            <option value="30dias">Últimos 30 días</option>
            <option value="3meses">Últimos 3 meses</option>
            <option value="anio">Este año</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-6">
        {metricasGenerales.map((metrica: any, index: number) => (
          <MetricCard key={index} metrica={metrica} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-[#0F172A]">
              <ChartNoAxesCombined className="w-5 h-5 text-[#01D69D]" />
              Actividad de Envíos por Día
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <EnviosPorDiaChart data={datosEnviosPorDia} />
          </CardContent>
        </Card>

        <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-[#0F172A]">
              <TrendingUp className="w-5 h-5 text-[#0FB9B1]" />
              Tendencia Mensual
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <TendenciaMensualChart data={datosTendenciaMensual} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-[#0F172A]">
              <Users className="w-5 h-5 text-[#38BDF8]" />
              Rendimiento por Campaña
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <RendimientoCampaniasChart data={datosRendimientoCampañas} />
          </CardContent>
        </Card>

        <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="flex items-center gap-2 text-[#0F172A]">
                <MousePointer className="w-5 h-5 text-[#FACC15]" />
                Distribución de Clics por Enlace
              </CardTitle>
              <select
                className="px-3 py-1.5 border border-[#9CA3AF] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#01D69D] text-[#1F2933]"
                value={campaniaSeleccionada ?? ""}
                onChange={(e) => setCampaniaIdClics(Number(e.target.value))}
              >
                {listaCampanias.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {loadingClics ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#01D69D]"></div>
              </div>
            ) : datosClicsPorEnlace.length === 0 ? (
              <div className="h-80 flex items-center justify-center text-[#6B7280] text-sm">
                Sin datos de clics para esta campaña
              </div>
            ) : (
              <ClicsPorEnlaceChart data={datosClicsPorEnlace} />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {resumenRapido.map((item: any, index: number) => (
          <ResumenCard key={index} item={item} />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;