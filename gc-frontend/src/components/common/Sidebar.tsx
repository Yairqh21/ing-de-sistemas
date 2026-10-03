import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  List,
  Mail,
  LogOut,
  ChevronLeft,
  ChevronRight,
  LayoutTemplate,
  BrainCircuit,
} from "lucide-react";
import { useMemo, useCallback } from "react";
import LogoEscritorio from "@/assets/image.png";
import LogoMovil from "@/assets/image.png";
import { useCurrentUser } from "@/features/auth/store/authStore";
import { useLogoutMutation } from "@/features/auth/hooks/useAuthQueries";
import { useSidebarStore } from "@/store/useSidebarStore";

const Sidebar: React.FC = () => {
  const location = useLocation();
  const user = useCurrentUser();
  const logoutMutation = useLogoutMutation();

  const isMobileOpen = useSidebarStore((s) => s.isMobileOpen);
  const closeMobile = useSidebarStore((s) => s.closeMobile);
  const isCollapsed = useSidebarStore((s) => s.isCollapsed);
  const toggleCollapse = useSidebarStore((s) => s.toggleCollapse);

  const showCollapsedUI = isCollapsed && !isMobileOpen;

  const menuItems = useMemo(
    () => [
      {
        id: "dashboard",
        label: "Dashboard",
        path: "dashboard",
        icon: LayoutDashboard,
      },
      { id: "campanias", label: "Campañas", path: "campanias", icon: Mail },
      { id: "contactos", label: "Contactos", path: "contactos", icon: Users },
      { id: "listas", label: "Grupos", path: "listas", icon: List },
      {
        id: "plantillas",
        label: "Plantillas",
        path: "plantillas",
        icon: LayoutTemplate,
      },
      {
        id: "ia-modelos",
        label: "Modelos de IA",
        path: "ia-modelos",
        icon: BrainCircuit,
      },
    ],
    [],
  );

  const userInitials = useMemo(() => {
    if (!user?.name) return "U";
    const names = user.name.trim().split(" ");
    if (names.length === 0) return "U";
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (
      names[0].charAt(0) + names[names.length - 1].charAt(0)
    ).toUpperCase();
  }, [user?.name]);


  const isActive = useCallback(
    (path: string) => {
      const currentPath = location.pathname;
      if (path === "") {
        return currentPath === "/admin" || currentPath === "/admin/";
      }
      return (
        currentPath === `/admin/${path}` ||
        currentPath.startsWith(`/admin/${path}/`)
      );
    },
    [location.pathname],
  );

  const handleLogout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

    const sidebarClasses = `
    fixed lg:static inset-y-0 left-0 z-50
    h-screen lg:h-screen
    w-[280px] ${showCollapsedUI ? "lg:w-[72px]" : "lg:w-[280px]"}
    bg-[#0F1E3A] text-white
    flex-shrink-0
    transition-[width,transform] duration-300 ease-in-out
    will-change-transform
    ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
  `;

  const MenuItem = ({ item }: { item: (typeof menuItems)[0] }) => {
    const IconComponent = item.icon;
    const active = isActive(item.path);

    return (
      <li>
        <Link
          to={`/admin/${item.path}`}
          onClick={() => window.innerWidth < 1024 && closeMobile()}
          className={`
            relative flex items-center rounded-xl transition-all duration-200 group
            ${showCollapsedUI ? "justify-center px-0 py-2.5" : "px-2.5 py-2.5"}
            ${
              active
                ? "bg-gradient-to-r from-[#FF6B1A]/[0.14] via-[#FF6B1A]/[0.06] to-transparent text-white"
                : "text-white/65 hover:text-white hover:bg-white/[0.06]"
            }
          `}
          title={showCollapsedUI ? item.label : ""}
        >
          <div
            className={`
              flex items-center justify-center flex-shrink-0 rounded-lg
              w-9 h-9 transition-all duration-300
              ${showCollapsedUI ? "" : "mr-3"}
              ${
                active
                  ? "bg-gradient-to-br from-[#FF8A26] to-[#E65A00] shadow-[0_3px_10px_-1px_rgba(255,107,26,0.55)]"
                  : "bg-transparent group-hover:bg-white/[0.06]"
              }
            `}
          >
            <IconComponent
              className={`
                w-[18px] h-[18px] transition-all duration-300
                ${active ? "text-white scale-105" : "text-white/55 group-hover:text-white"}
              `}
              strokeWidth={2}
            />
          </div>

          {!showCollapsedUI && (
            <span
              className={`
                flex-1 text-[14.5px] tracking-wide truncate transition-all duration-200
                ${active ? "font-semibold text-white" : "font-medium text-white/80"}
              `}
            >
              {item.label}
            </span>
          )}

          {!showCollapsedUI && (
            <span
              className={`
                w-1.5 h-1.5 rounded-full bg-[#FF6B1A] transition-all duration-300 flex-shrink-0
                ${active ? "opacity-100 scale-100" : "opacity-0 scale-0"}
              `}
            />
          )}

          {showCollapsedUI && (
            <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#0F1E3A] text-white text-[13px] font-medium rounded-md border border-white/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-opacity duration-150 whitespace-nowrap z-50 pointer-events-none">
              {item.label}
            </div>
          )}
        </Link>
      </li>
    );
  };

  return (
    <>
      {/* Overlay mobile */}
      {isMobileOpen && (
        <div
          onClick={closeMobile}
          onTouchMove={(e) => e.preventDefault()}
          className="lg:hidden fixed inset-0 bg-black/60 z-[45] transition-opacity duration-300"
        />
      )}

      {/* Sidebar */}
      <div className={sidebarClasses.trim()}>
        <div className="flex flex-col h-full">
          {/* Header con logo */}
          <div className="relative flex-shrink-0">
            <div
              className={`
                flex items-center justify-center
                ${showCollapsedUI ? "py-5" : "py-6"}
                border-b border-white/[0.06]
              `}
            >
              {showCollapsedUI ? (
                <div className="relative">
                  <div className="absolute inset-0 bg-[#FF6B1A]/25 blur-lg rounded-full" />
                  <img
                    src={LogoMovil}
                    alt="Logo"
                    className="relative w-10 h-10 object-contain"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3 px-2">
                  <div className="relative flex-shrink-0">
                    <div className="absolute inset-0 bg-[#FF6B1A]/25 blur-lg rounded-full" />
                    <img
                      src={LogoEscritorio}
                      alt="Logo"
                      className="relative h-12 w-12 lg:h-14 lg:w-14 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-[17px] font-bold text-white tracking-tight leading-tight truncate">
                      ING Sistemas
                    </h1>
                    <p className="text-[10px] text-white/35 tracking-widest uppercase">
                      Dashboard
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Botón colapsar/expandir */}
            <button
              onClick={toggleCollapse}
              className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 items-center justify-center w-6 h-6 bg-[#0F1E3A] border border-white/15 rounded-full hover:border-[#FF6B1A]/60 hover:bg-[#162A52] transition-colors duration-200 z-10 group"
              title={isCollapsed ? "Expandir menú" : "Colapsar menú"}
            >
              {isCollapsed ? (
                <ChevronRight className="w-3.5 h-3.5 text-white/60 group-hover:text-[#FF6B1A] transition-colors" />
              ) : (
                <ChevronLeft className="w-3.5 h-3.5 text-white/60 group-hover:text-[#FF6B1A] transition-colors" />
              )}
            </button>
          </div>

          {/* Menú de navegación */}
          <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5 scrollbar-thin">
            <div className="mb-3 px-2.5">
              <p
                className={`
                  text-[10px] font-semibold tracking-widest uppercase text-white/25
                  ${showCollapsedUI ? "text-center" : ""}
                `}
              >
                {showCollapsedUI ? "—" : "Menú Principal"}
              </p>
            </div>

            <ul className="space-y-1">
              {menuItems.map((item) => (
                <MenuItem key={item.id} item={item} />
              ))}
            </ul>
          </nav>

          {/* Perfil de usuario */}
          <div
            className={`
              flex-shrink-0 p-3 border-t border-white/[0.06]
              ${showCollapsedUI ? "px-2" : "px-3"}
            `}
          >
            {showCollapsedUI ? (
              /* Colapsado: el avatar se transforma en botón de logout al hover */
              <button
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="relative w-full flex items-center justify-center py-2 group disabled:opacity-40"
                title="Cerrar sesión"
              >
                <div className="relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 bg-[#FF6B1A] group-hover:bg-[#1B2A41] group-hover:ring-2 group-hover:ring-[#FF6B1A]/40">
                  <span className="absolute font-semibold text-sm text-white transition-all duration-200 group-hover:opacity-0 group-hover:scale-75">
                    {userInitials}
                  </span>
                  <LogOut className="absolute w-4 h-4 text-[#FF6B1A] opacity-0 scale-75 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100" />
                </div>
              </button>
            ) : (
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] transition-colors duration-200">
                {/* Avatar */}
                <div className="w-9 h-9 bg-[#FF6B1A] rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                  {userInitials}
                </div>

                {/* Info usuario */}
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-white truncate">
                    {user?.name || "Usuario"}
                  </p>
                  <p className="text-[11.5px] text-white/40 truncate">
                    {user?.email || "usuario@email.com"}
                  </p>
                </div>

                {/* Botón logout */}
                <button
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-white/40 hover:text-[#FF6B1A] hover:bg-[#FF6B1A]/10 transition-colors duration-200 disabled:opacity-40"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Versión */}
          <div className="flex-shrink-0 text-center pb-3 text-[10px] text-white/15 select-none">
            v1.0.0
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;