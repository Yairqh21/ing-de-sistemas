// features/dashboard/components/DashboardCharts.tsx
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const COLORS = ["#01D69D", "#38BDF8", "#0FB9B1", "#FACC15", "#FB7185", "#C4B5FD"];

export const EnviosPorDiaChart = ({ data }: { data: any[] }) => (
  <div className="h-80 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis dataKey="dia" stroke="#6B7280" />
        <YAxis stroke="#6B7280" />
        <Tooltip
          contentStyle={{ backgroundColor: "#1F2933", border: "none", borderRadius: "8px", color: "white" }}
          formatter={(value, name) => {
            const names: Record<string, string> = {
              enviados: "Emails Enviados",
              abiertos: "Emails Abiertos",
              clics: "Clics Realizados",
            };
            return [value, names[name as string] || name];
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

export const TendenciaMensualChart = ({ data }: { data: any[] }) => (
  <div className="h-80 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
        <XAxis dataKey="mes" stroke="#6B7280" />
        <YAxis stroke="#6B7280" />
        <Tooltip contentStyle={{ backgroundColor: "#1F2933", border: "none", borderRadius: "8px", color: "white" }} />
        <Legend />
        <Line type="monotone" dataKey="enviados" stroke="#01D69D" strokeWidth={2} name="Emails Enviados" dot={{ fill: "#01D69D", r: 4 }} />
        <Line type="monotone" dataKey="aperturas" stroke="#38BDF8" strokeWidth={2} name="Aperturas" dot={{ fill: "#38BDF8", r: 4 }} />
        <Line type="monotone" dataKey="clics" stroke="#FACC15" strokeWidth={2} name="Clics" dot={{ fill: "#FACC15", r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export const RendimientoCampaniasChart = ({ data }: { data: any[] }) => (
  <div className="h-80 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical">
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
          contentStyle={{ backgroundColor: "#1F2933", border: "none", borderRadius: "8px", color: "white" }}
          formatter={(value, name) => {
            const names: Record<string, string> = {
              apertura: "Tasa Apertura",
              clics: "Tasa Clics",
              conversion: "Tasa Conversión",
              rebotes: "Tasa Rebotes",
            };
            return [`${value}%`, names[name as string] || name];
          }}
        />
        <Legend />
        <Bar dataKey="apertura" fill="#01D69D" name="Tasa Apertura (%)" radius={[0, 4, 4, 0]} />
        <Bar dataKey="clics" fill="#38BDF8" name="Tasa Clics (%)" radius={[0, 4, 4, 0]} />
        <Bar dataKey="conversion" fill="#8B5CF6" name="Tasa Conversión (%)" radius={[0, 4, 4, 0]} />
        <Bar dataKey="rebotes" fill="#FB7185" name="Tasa Rebotes (%)" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export const ClicsPorEnlaceChart = ({ data }: { data: any[] }) => (
  <div className="h-80 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ nombre, porcentaje }: any) => `${nombre}: ${porcentaje}%`}
          outerRadius={80}
          dataKey="clics"
          nameKey="nombre"
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: any) => [`${value} clics`, "Clics"]}
          contentStyle={{ backgroundColor: "#1F2933", border: "none", borderRadius: "8px", color: "white" }}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  </div>
);