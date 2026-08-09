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
import {
  Mail,
  MousePointer,
  Eye,
  AlertTriangle,
  ChartNoAxesCombined,
  Users,
  TrendingUp,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { useEffect, useState } from "react";
import reporteService from "./service/reporte.service";

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [rango, setRango] = useState("7dias");
  const [datos, setDatos] = useState({
    metricasGenerales: [],
    datosEnviosPorDia: [],
    datosTendenciaMensual: [],
    datosRendimientoCampañas: [],
    datosClicsPorEnlace: [],
    resumenRapido: [],
  });

  // 👇 NUEVOS ESTADOS
  const [listaCampanias, setListaCampanias] = useState<{ id: number; nombre: string }[]>([]);
  const [campaniaIdClics, setCampaniaIdClics] = useState<number | null>(null);
  const [loadingClics, setLoadingClics] = useState(false);

  // Cargar datos al montar el componente y cuando cambie el rango
  useEffect(() => {
    cargarDatos();
  }, [rango]);

  // 👇 CARGAR LISTA DE CAMPAÑAS AL MONTAR
  useEffect(() => {
    reporteService.obtenerListaCampanias().then((campanias) => {
      setListaCampanias(campanias);
      if (campanias.length > 0) {
        setCampaniaIdClics(campanias[0].id); // selecciona la última por default
      }
    });
  }, []);

  // 👇 RECARGAR SOLO EL GRÁFICO DE CLICS CUANDO CAMBIA LA CAMPAÑA
  useEffect(() => {
    if (campaniaIdClics === null) return;
    const recargarClics = async () => {
      setLoadingClics(true);
      try {
        const datosClicsPorEnlace = await reporteService.obtenerClicsPorEnlace(6, campaniaIdClics);
        setDatos((prev) => ({ ...prev, datosClicsPorEnlace }));
      } catch (error) {
        console.error("Error recargando clics:", error);
      } finally {
        setLoadingClics(false);
      }
    };
    recargarClics();
  }, [campaniaIdClics]);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const [
        metricasGenerales,
        datosEnviosPorDia,
        datosTendenciaMensual,
        datosRendimientoCampañas,
        // datosClicsPorEnlace,
        resumenRapido,
      ] = await Promise.all([
        reporteService.obtenerMetricasGenerales(),
        reporteService.obtenerEnviosPorDia(rango === "7dias" ? 7 : rango === "30dias" ? 30 : 7),
        reporteService.obtenerTendenciaMensual(),
        reporteService.obtenerRendimientoCampanias(),
        // reporteService.obtenerClicsPorEnlace(),
        reporteService.obtenerResumenRapido(),
      ]);
      console.log("clicl por enlace", resumenRapido);
      // setDatos({
      //   metricasGenerales,
      //   datosEnviosPorDia,
      //   datosTendenciaMensual,
      //   datosRendimientoCampañas,
      //   datosClicsPorEnlace,
      //   resumenRapido,
      // });
      setDatos((prev) => ({
        ...prev,
        metricasGenerales,
        datosEnviosPorDia,
        datosTendenciaMensual,
        datosRendimientoCampañas,
        resumenRapido,
      }));
    } catch (error) {
      console.error("Error cargando datos del dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ["#01D69D", "#38BDF8", "#0FB9B1", "#FACC15", "#FB7185", "#C4B5FD"];

  // Mapear nombres de iconos a componentes
  const iconMap = {
    Mail,
    MousePointer,
    Eye,
    AlertTriangle,
    Clock,
    TrendingUp,
    ChartNoAxesCombined,
    Users,
  };

  // Componentes de gráficos
  const EnviosPorDiaChart = () => (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datos.datosEnviosPorDia}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="dia" stroke="#6B7280" />
          <YAxis stroke="#6B7280" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1F2933",
              border: "none",
              borderRadius: "8px",
              color: "white",
            }}
            formatter={(value, name) => {
              const names = {
                enviados: "Emails Enviados",
                abiertos: "Emails Abiertos",
                clics: "Clics Realizados",
              };
              return [value, names[name] || name];
            }}
          />
          <Legend />
          <Bar dataKey="enviados" fill="#01D69D" name="Emails Enviados" radius={[4, 4, 0, 0]} />
          <Bar dataKey="abiertos" fill="#38BDF8" name="Emails Abiertos" radius={[4, 4, 0, 0]} />
          <Bar dataKey="clics" fill="#FACC15" name="Clics Realizados" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  const TendenciaMensualChart = () => (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={datos.datosTendenciaMensual}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="mes" stroke="#6B7280" />
          <YAxis stroke="#6B7280" />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1F2933",
              border: "none",
              borderRadius: "8px",
              color: "white",
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="enviados"
            stroke="#01D69D"
            strokeWidth={2}
            name="Emails Enviados"
            dot={{ fill: "#01D69D", r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="aperturas"
            stroke="#38BDF8"
            strokeWidth={2}
            name="Aperturas"
            dot={{ fill: "#38BDF8", r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="clics"
            stroke="#FACC15"
            strokeWidth={2}
            name="Clics"
            dot={{ fill: "#FACC15", r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  const RendimientoCampaniasChart = () => (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datos.datosRendimientoCampañas} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis type="number" stroke="#6B7280" />
          <YAxis
            type="category"
            dataKey="campaña"
            width={100}
            stroke="#6B7280"
            tickFormatter={(value) => (value.length > 15 ? value.substring(0, 15) + "..." : value)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1F2933",
              // backgroundColor: "#1F2933",
              border: "none",
              borderRadius: "8px",
              color: "white",
            }}
            formatter={(value, name) => {
              const names = {
                apertura: "Tasa Apertura",
                clics: "Tasa Clics",
                rebotes: "Tasa Rebotes",
              };
              return [`${value}%`, names[name] || name];
            }}
          />
          <Legend />
          <Bar dataKey="apertura" fill="#01D69D" name="Tasa Apertura (%)" radius={[0, 4, 4, 0]} />
          <Bar dataKey="clics" fill="#38BDF8" name="Tasa Clics (%)" radius={[0, 4, 4, 0]} />
          <Bar dataKey="rebotes" fill="#FB7185" name="Tasa Rebotes (%)" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  const ClicsPorEnlaceChart = () => (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={datos.datosClicsPorEnlace}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ nombre, porcentaje }) => `${nombre}: ${porcentaje}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="clics"
            nameKey="nombre"
          >
            {datos.datosClicsPorEnlace.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: any) => [`${value} clics`, "Clics"]}
            contentStyle={{
              backgroundColor: "#1F2933",
              border: "none",
              borderRadius: "8px",
              color: "white",
            }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );

  const MetricCard = ({ metrica }: { metrica: any }) => {
    const IconComponent = iconMap[metrica.icono] || Mail;
    return (
      <Card className="border-[#F3F4F6] hover:border-[#01D69D] hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#6B7280]">{metrica.titulo}</p>
              <p className="text-2xl font-bold text-[#1F2933] mt-1">{metrica.valor}</p>
              <div
                className={`flex items-center mt-2 text-sm ${metrica.tendencia === "up" ? "text-[#01D69D]" : "text-[#FB7185]"}`}
              >
                <TrendingUp
                  className={`w-4 h-4 mr-1 ${metrica.tendencia === "down" ? "rotate-180" : ""}`}
                />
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
    const IconComponent = iconMap[item.icono] || Mail;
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#01D69D] mx-auto"></div>
          <p className="mt-4 text-[#6B7280]">Cargando datos del dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#01D69D]/10 to-[#0FB9B1]/10 rounded-2xl p-6 border border-[#01D69D]/20">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-[#0F172A]">Dashboard</h1>
            <p className="text-[#1F2933] mt-1">Resumen general del rendimiento de tus campañas</p>
          </div>
          <div className="flex gap-3">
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
      </div>

      {/* Métricas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {datos.metricasGenerales.map((metrica, index) => (
          <MetricCard key={index} metrica={metrica} />
        ))}
      </div>

      {/* Gráficos Principales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-[#0F172A]">
              <ChartNoAxesCombined className="w-5 h-5 text-[#01D69D]" />
              Actividad de Envíos por Día
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <EnviosPorDiaChart />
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
            <TendenciaMensualChart />
          </CardContent>
        </Card>
      </div>

      {/* Gráficos Secundarios */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-[#0F172A]">
              <Users className="w-5 h-5 text-[#38BDF8]" />
              Rendimiento por Campaña
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <RendimientoCampaniasChart />
          </CardContent>
        </Card>

        {/* <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <CardTitle className="flex items-center gap-2 text-[#0F172A]">
              <MousePointer className="w-5 h-5 text-[#FACC15]" />
              Distribución de Clics por Enlace
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <ClicsPorEnlaceChart />
          </CardContent>
        </Card> */}

        {/* 👇 CARD ACTUALIZADO CON SELECT DE CAMPAÑA */}
        <Card className="border-[#F3F4F6]">
          <CardHeader className="bg-gradient-to-r from-[#F3F4F6] to-white rounded-t-xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="flex items-center gap-2 text-[#0F172A]">
                <MousePointer className="w-5 h-5 text-[#FACC15]" />
                Distribución de Clics por Enlace
              </CardTitle>
              <select
                className="px-3 py-1.5 border border-[#9CA3AF] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#01D69D] text-[#1F2933]"
                value={campaniaIdClics ?? ""}
                onChange={(e) => setCampaniaIdClics(Number(e.target.value))}
              >
                {listaCampanias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {loadingClics ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#01D69D]"></div>
              </div>
            ) : datos.datosClicsPorEnlace.length === 0 ? (
              <div className="h-80 flex items-center justify-center text-[#6B7280] text-sm">
                Sin datos de clics para esta campaña
              </div>
            ) : (
              <ClicsPorEnlaceChart />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Resumen Rápido */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {datos.resumenRapido.map((item, index) => (
          <ResumenCard key={index} item={item} />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
