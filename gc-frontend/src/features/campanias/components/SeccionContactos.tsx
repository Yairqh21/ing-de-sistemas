import React, { useState, useMemo } from "react";
import {
  Users,
  Mail,
  MousePointerClick,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Globe,
  MessageCircle,
  CheckCircle2,
  PlayCircle,
  XCircle,
  AlertCircle,
  Share2,
} from "lucide-react";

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
  subscribed?: boolean;
  contacto_estado?: string;
  fecha_baja?: string | null;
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

// ─── Clasificador ─────────────────────────────────────────────────
type TipoLink = "apertura" | "redes" | "web" | "whatsapp" | "otro";

const clasificarLink = (url: string): TipoLink => {
  const u = url.toLowerCase();
  if (
    u.includes("facebook.com") ||
    u.includes("fb.com") ||
    u.includes("fb.me") ||
    u.includes("instagram.com") ||
    u.includes("youtube.com") ||
    u.includes("youtu.be")
  )
    return "redes";
  if (u.includes("wa.me") || u.includes("whatsapp.com") || u.includes("api.whatsapp"))
    return "whatsapp";
  if (u.includes("miweb.com")) return "web";
  return "otro";
};

const detectarRedSocial = (url: string): string => {
  const u = url.toLowerCase();
  if (u.includes("facebook.com") || u.includes("fb.com") || u.includes("fb.me")) return "Facebook";
  if (u.includes("instagram.com")) return "Instagram";
  if (u.includes("youtube.com") || u.includes("youtu.be")) return "YouTube";
  return "Red Social";
};

const PRIORIDAD: Record<TipoLink, number> = {
  apertura: 0,
  redes: 1,
  web: 2,
  whatsapp: 3,
  otro: 4,
};

const BADGE_CONFIG: Record<
  TipoLink,
  { label: string; bg: string; text: string; icon: React.ReactNode }
> = {
  apertura: {
    label: "Apertura",
    bg: "bg-[#01D69D]/15",
    text: "text-[#009970]",
    icon: <Eye className="w-3 h-3" />,
  },
  redes: {
    label: "Redes Sociales",
    bg: "bg-[#8B5CF6]/10",
    text: "text-[#7C3AED]",
    icon: <Share2 className="w-3 h-3" />,
  },
  web: {
    label: "Web",
    bg: "bg-[#6366F1]/10",
    text: "text-[#6366F1]",
    icon: <Globe className="w-3 h-3" />,
  },
  whatsapp: {
    label: "WhatsApp",
    bg: "bg-[#25D366]/10",
    text: "text-[#25D366]",
    icon: <MessageCircle className="w-3 h-3" />,
  },
  otro: {
    label: "Link",
    bg: "bg-gray-100",
    text: "text-gray-500",
    icon: <Globe className="w-3 h-3" />,
  },
};

// ─── Badge de link ────────────────────────────────────────────────
const LinkBadge: React.FC<{ tipo: TipoLink; clics: ContactoClicDetalle[] }> = ({ tipo, clics }) => {
  const cfg = BADGE_CONFIG[tipo];

  const subItems: string[] = [];
  if (tipo === "redes") {
    const redesUnicas = [...new Set(clics.map((c) => detectarRedSocial(c.url_original)))];
    subItems.push(...redesUnicas);
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${cfg.bg} ${cfg.text}`}
    >
      {cfg.icon}
      {cfg.label}
      {subItems.length > 0 && (
        <div className="flex items-center gap-1 ml-0.5">
          <span className="opacity-40">·</span>
          {subItems.map((red) => (
            <span key={red} className="bg-white/40 px-1.5 py-0.5 rounded-full text-[9px] font-bold">
              {red}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Card ─────────────────────────────────────────────────────────
const ContactoCard: React.FC<{
  contacto: ContactoMetrica;
  clics: ContactoClicDetalle[];
}> = ({ contacto, clics }) => {
  const abierto = !!contacto.fecha_apertura;

  const clicsPorTipo: Partial<Record<TipoLink, ContactoClicDetalle[]>> = {};
  clics.forEach((c) => {
    const tipo = clasificarLink(c.url_original);
    if (!clicsPorTipo[tipo]) clicsPorTipo[tipo] = [];
    clicsPorTipo[tipo]!.push(c);
  });

  const tiposUnicos = (Object.keys(clicsPorTipo) as TipoLink[]).sort(
    (a, b) => PRIORIDAD[a] - PRIORIDAD[b],
  );

  return (
    <div
      className={`
        relative rounded-xl border p-4 flex flex-col gap-3 overflow-hidden
        transition-all duration-200 hover:shadow-md hover:-translate-y-0.5
        ${
          abierto
            ? "bg-gradient-to-br from-[#00f5b8]/10 via-[#01D69D]/5 to-[#00c38a]/10 border-[#01D69D]/30"
            : "bg-white border-[#E5E7EB]"
        }
      `}
    >
      {/* Badge abierto/no abierto */}
      <div
        className={`absolute top-3 right-3 flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full
        ${abierto ? "bg-[#01D69D]/20 text-[#009970]" : "bg-gray-100 text-gray-400"}`}
      >
        {abierto ? (
          <>
            <Eye className="w-3 h-3" />
            Abierto
          </>
        ) : (
          <>
            <EyeOff className="w-3 h-3" />
            No abierto
          </>
        )}
      </div>

      {/* Avatar + datos */}
      <div className="flex items-start gap-3 pr-16">
        <div
          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm font-bold
          ${abierto ? "bg-[#01D69D] text-white" : "bg-[#F3F4F6] text-[#9CA3AF]"}`}
        >
          {contacto.nombre?.[0]?.toUpperCase() || contacto.correo[0].toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[#1F2933] truncate">
            {contacto.nombre} {contacto.apellido}
          </div>
          <div className="flex items-center gap-1 text-xs text-[#6B7280] truncate mt-0.5">
            <Mail className="w-3 h-3 shrink-0" />
            <span className="truncate">{contacto.correo}</span>
          </div>
        </div>
      </div>

      {/* Stats pills */}
      <div className="flex items-center gap-2 flex-wrap">
        {contacto.fecha_apertura && (
          <div className="flex items-center gap-1 bg-[#01D69D]/10 text-[#009970] text-[10px] font-medium px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            {new Date(contacto.fecha_apertura).toLocaleDateString("es-ES", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        )}
        {contacto.total_clics > 0 && (
          <div className="flex items-center gap-1 bg-[#38BDF8]/10 text-[#0284c7] text-[10px] font-medium px-2 py-0.5 rounded-full">
            <MousePointerClick className="w-3 h-3" />
            {contacto.total_clics} clic{contacto.total_clics !== 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* Badges de links */}
      <div>
        <div className="text-[10px] font-medium text-[#9CA3AF] uppercase tracking-wide mb-1.5">
          Estado / Enlaces
        </div>
        
        {contacto.subscribed === false || contacto.contacto_estado === 'inactivo' ? (
          <div className="flex items-center gap-1.5 text-[11px] text-red-500 font-medium mb-1 bg-red-50 px-2 py-0.5 rounded-full inline-flex">
            <XCircle className="w-3 h-3" />
            Se desuscribió el {contacto.fecha_baja ? new Date(contacto.fecha_baja).toLocaleDateString() : 'fecha desconocida'}
          </div>
        ) : contacto.estado === 'rebote' || contacto.estado === 'queja' || contacto.estado === 'fallido' ? (
          <div className="flex items-center gap-1.5 text-[11px] text-orange-500 font-medium mb-1 bg-orange-50 px-2 py-0.5 rounded-full inline-flex">
            <AlertCircle className="w-3 h-3" />
            {contacto.estado.toUpperCase()}
          </div>
        ) : null}

        {tiposUnicos.length === 0 ? (
          contacto.subscribed !== false && contacto.estado !== 'rebote' && contacto.estado !== 'queja' && contacto.estado !== 'fallido' && (
            <div className="flex items-center gap-1.5 text-[11px] text-[#C4C9D4] italic">
              <XCircle className="w-3.5 h-3.5" />
              Sin clics registrados
            </div>
          )
        ) : (
          <div className="flex flex-wrap gap-1.5 mt-1">
            {tiposUnicos.map((tipo) => (
              <LinkBadge key={tipo} tipo={tipo} clics={clicsPorTipo[tipo]!} />
            ))}
          </div>
        )}
      </div>

      {abierto && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#01D69D] via-[#38BDF8] to-[#01D69D] opacity-60" />
      )}
    </div>
  );
};

// ─── Filtros ──────────────────────────────────────────────────────
type FiltroTipo = "todos" | TipoLink | "desuscritos";

const FILTROS: { valor: FiltroTipo; label: string }[] = [
  { valor: "todos", label: "Todos" },
  { valor: "apertura", label: "Apertura" },
  { valor: "desuscritos", label: "Desuscritos" },
  { valor: "redes", label: "Redes Sociales" },
  { valor: "web", label: "Web" },
  { valor: "whatsapp", label: "WhatsApp" },
];

const OPCIONES_PER_PAGE = [25, 50, 100];

// ─── Componente principal ─────────────────────────────────────────
const SeccionContactos: React.FC<{ metricas: Metricas }> = ({ metricas }) => {
  const [perPage, setPerPage] = useState<number>(25);
  const [page, setPage] = useState<number>(1);
  const [filtro, setFiltro] = useState<FiltroTipo>("todos");

  const contactos = metricas.contactos ?? [];
  const abiertos = contactos.filter((c) => c.fecha_apertura).length;

  const contactosFiltrados = useMemo(() => {
    if (filtro === "todos") return contactos;
    if (filtro === "apertura") return contactos.filter((c) => !!c.fecha_apertura);
    if (filtro === "desuscritos") return contactos.filter((c) => c.subscribed === false || c.contacto_estado === 'inactivo');
    return contactos.filter((c) => {
      const clics = metricas.clics_detalle?.[String(c.id)] ?? [];
      return clics.some((clic) => clasificarLink(clic.url_original) === filtro);
    });
  }, [contactos, filtro, metricas.clics_detalle]);

  const totalPages = Math.ceil(contactosFiltrados.length / perPage);

  const contactosPaginados = useMemo(() => {
    const start = (page - 1) * perPage;
    return contactosFiltrados.slice(start, start + perPage);
  }, [contactosFiltrados, page, perPage]);

  if (contactos.length === 0) return null;

  const contarPorFiltro = (f: FiltroTipo) => {
    if (f === "todos") return contactos.length;
    if (f === "apertura") return contactos.filter((c) => !!c.fecha_apertura).length;
    if (f === "desuscritos") return contactos.filter((c) => c.subscribed === false || c.contacto_estado === 'inactivo').length;
    return contactos.filter((c) =>
      (metricas.clics_detalle?.[String(c.id)] ?? []).some(
        (clic) => clasificarLink(clic.url_original) === f,
      ),
    ).length;
  };

  return (
    <div className="bg-white rounded-xl border border-[#F3F4F6] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#F3F4F6] flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#1F2933] flex items-center justify-center">
            <Users className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1F2933]">Contactos</h2>
            <p className="text-[11px] text-[#9CA3AF] mt-0.5">
              <span className="text-[#01D69D] font-semibold">{abiertos}</span> abrieron de{" "}
              <span className="font-semibold">{contactos.length}</span> enviados
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#9CA3AF]">Mostrar</span>
          <div className="flex rounded-lg border border-[#E5E7EB] overflow-hidden">
            {OPCIONES_PER_PAGE.map((n) => (
              <button
                key={n}
                onClick={() => {
                  setPerPage(n);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-medium transition-colors
                  ${perPage === n ? "bg-[#1F2933] text-white" : "bg-white text-[#6B7280] hover:bg-[#F9FAFB]"}`}
              >
                {n}
              </button>
            ))}
          </div>
          <span className="text-xs text-[#9CA3AF]">por página</span>
        </div>
      </div>

      {/* Filtros */}
      <div className="px-5 py-3 border-b border-[#F3F4F6] flex items-center gap-2 flex-wrap">
        {FILTROS.map((f) => {
          const cfg = f.valor !== "todos" && f.valor !== "desuscritos" ? BADGE_CONFIG[f.valor as TipoLink] : null;
          const activo = filtro === f.valor;
          const isDesuscrito = f.valor === "desuscritos";
          
          return (
            <button
              key={f.valor}
              onClick={() => {
                setFiltro(f.valor);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all border
                ${
                  activo
                    ? cfg
                      ? `${cfg.bg} ${cfg.text} border-current`
                      : isDesuscrito 
                        ? "bg-red-50 text-red-600 border-red-200" 
                        : "bg-[#1F2933] text-white border-[#1F2933]"
                    : "bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#9CA3AF]"
                }`}
            >
              {isDesuscrito && <XCircle className="w-3.5 h-3.5" />}
              {cfg?.icon}
              {f.label}
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold
                ${activo ? "bg-white/30" : "bg-[#F3F4F6] text-[#9CA3AF]"}`}
              >
                {contarPorFiltro(f.valor)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {contactosPaginados.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-[#9CA3AF]">
            <XCircle className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-sm">Sin contactos para este filtro</p>
          </div>
        ) : (
          contactosPaginados.map((contacto) => (
            <ContactoCard
              key={contacto.id}
              contacto={contacto}
              clics={metricas.clics_detalle?.[String(contacto.id)] ?? []}
            />
          ))
        )}
      </div>

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="px-5 py-4 border-t border-[#F3F4F6] flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-[#9CA3AF]">
            Mostrando{" "}
            <span className="font-semibold text-[#1F2933]">
              {(page - 1) * perPage + 1}–{Math.min(page * perPage, contactosFiltrados.length)}
            </span>{" "}
            de <span className="font-semibold text-[#1F2933]">{contactosFiltrados.length}</span>{" "}
            contactos
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce<(number | "...")[]>((acc, p, idx, arr) => {
                if (idx > 0 && (arr[idx - 1] as number) !== p - 1) acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === "..." ? (
                  <span
                    key={`dots-${idx}`}
                    className="w-8 h-8 flex items-center justify-center text-xs text-[#9CA3AF]"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setPage(item as number)}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-medium transition-colors
                      ${page === item ? "bg-[#1F2933] text-white shadow-sm" : "border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6]"}`}
                  >
                    {item}
                  </button>
                ),
              )}

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F3F4F6] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeccionContactos;
