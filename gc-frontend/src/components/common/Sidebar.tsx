import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  List,
  Mail,
  LogOut,
  ChevronLeft,
  ChevronRight,
  LayoutTemplate,
  X,
} from "lucide-react";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import LogoEscritorio from "@/assets/logoperu.png";
import LogoMovil from "@/assets/image.png";

interface SidebarProps {
  isMobileOpen: boolean;
  closeSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, closeSidebar }) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Memoizar menuItems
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
    ],
    [],
  );

  // Memoizar cálculo de iniciales
  const userInitials = useMemo(() => {
    if (!user?.name) return "U";
    const names = user.name.trim().split(" ");
    if (names.length === 0) return "U";
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (
      names[0].charAt(0) + names[names.length - 1].charAt(0)
    ).toUpperCase();
  }, [user?.name]);

  // Cerrar sidebar en móvil cuando cambia la ruta
  // useEffect(() => {
  //     if (isMobileOpen) {
  //         closeSidebar();
  //     }
  // }, [location.pathname, isMobileOpen, closeSidebar]);

  // Prevenir scroll del body cuando sidebar está abierto
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isMobileOpen]);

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

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate("/auth/login");
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  }, [logout, navigate]);

  const sidebarClasses = `
        fixed lg:static inset-y-0 left-0 z-50
        bg-white text-gray-800 shadow-lg border-r border-gray-100
        transition-all duration-200 ease-out h-full
        will-change-transform
        ${isCollapsed ? "lg:w-20" : "w-64"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
    `;

  // Componente de ítem del menú para mejor performance
  const MenuItem = ({ item }: { item: (typeof menuItems)[0] }) => {
    const IconComponent = item.icon;
    const active = isActive(item.path);

    return (
      <li>
        <Link
          to={`/admin/${item.path}`}
          onClick={() => window.innerWidth < 1024 && closeSidebar()}
          className={`
                        flex items-center rounded-xl transition-all duration-200 group
                        ${isCollapsed ? "justify-center px-3 py-3" : "px-4 py-3"}
                        ${
                          active
                            ? "bg-[#01D69D] text-white shadow-md"
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900 border border-transparent hover:border-gray-200"
                        }
                    `}
          title={isCollapsed ? item.label : ""}
        >
          <div
            className={`
                        transition-colors flex-shrink-0
                        ${isCollapsed ? "w-0 mr-0" : "w-1 h-6 mr-4"}
                        ${active ? "bg-white" : "bg-gray-300"}
                    `}
          />
          <IconComponent
            className={`w-5 h-5 flex-shrink-0 ${isCollapsed ? "" : "mr-3"}`}
          />
          {!isCollapsed && (
            <span className="font-medium truncate">{item.label}</span>
          )}
        </Link>
      </li>
    );
  };

  return (
    <>
      {/* Mobile overlay optimizado */}
      {isMobileOpen && (
        <div
          onClick={closeSidebar}
          className="lg:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-200"
        />
      )}

      {/* Sidebar optimizado */}
      <div className={sidebarClasses.trim()}>
        <div className="flex flex-col h-full">
          <div className="relative flex lg:hidden items-center justify-between px-3 py-3 border-b border-gray-200 bg-white">
            <div className="absolute left-1/2 -translate-x-1/2">
              <img
                src={LogoEscritorio}
                alt="Logo"
                className="h-12 w-auto sm:h-9"
              />
            </div>

            {/* Espaciador izquierdo (opcional) */}
            <div className="w-8" />

            {/* Botón cerrar */}
            <button
              onClick={closeSidebar}
              aria-label="Cerrar menú"
              className="p-2 rounded-lg active:bg-gray-200 transition-colors"
            >
              <X className="w-6 h-6 text-gray-700" />
            </button>
          </div>

          {/* Logo para desktop */}
          <div
            className={`hidden lg:flex items-center justify-center mb-8 pt-6 transition-all duration-300 ${
              isCollapsed ? "px-2" : "px-6"
            }`}
          >
            {isCollapsed ? (
              // Logo LP (sidebar colapsado)
              <img
                src={LogoMovil}
                alt="Logo"
                className="w-8 h-8 object-contain"
              />
            ) : (
              // Logo Escritorio (sidebar expandido)
              <img
                src={LogoEscritorio}
                alt="Logo"
                className="h-15 w-auto object-contain"
              />
            )}
          </div>

          {/* Collapse button para desktop */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex absolute -right-3 top-20 bg-white border border-gray-200 rounded-full p-1 shadow-md hover:shadow-lg transition-all z-10 hover:border-[#01D69D] hover:text-[#01D69D]"
            title={isCollapsed ? "Expandir menú" : "Colapsar menú"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>

          {/* Navigation optimizada */}
          <nav className="flex-1 px-3 py-4 lg:py-0">
            <ul className="space-y-1">
              {menuItems.map((item) => (
                <MenuItem key={item.id} item={item} />
              ))}
            </ul>
          </nav>

          {/* User Profile */}
          <div
            className={`p-3 border-t border-gray-200 ${isCollapsed ? "px-2" : "px-3"}`}
          >
            <div
              className={`flex items-center ${isCollapsed ? "justify-center" : ""} p-3 bg-gray-50 rounded-xl border border-gray-200 hover:border-[#01D69D]/30 transition-colors`}
            >
              {/* Avatar del usuario */}
              <div className="w-8 h-8 bg-[#01D69D] rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                {userInitials}
              </div>

              {/* Información del usuario (solo cuando no está colapsado) */}
              {!isCollapsed && (
                <>
                  <div className="flex-1 min-w-0 ml-3">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {user?.name || "Usuario"}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {user?.email || "usuario@email.com"}
                    </p>
                  </div>

                  {/* Botón de logout */}
                  <button
                    onClick={handleLogout}
                    className="text-gray-500 hover:text-red-500 transition-colors flex-shrink-0 ml-2 p-1 hover:bg-red-50 rounded-lg"
                    title="Cerrar sesión"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </>
              )}

              {/* Botón de logout colapsado */}
              {isCollapsed && (
                <button
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-500 transition-colors"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
