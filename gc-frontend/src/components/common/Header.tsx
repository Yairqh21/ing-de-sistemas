import { useEffect, useRef, useState } from "react";
import { Menu, ChevronDown, User, Settings, LogOut } from "lucide-react";
import { useCurrentUser } from "@/features/auth/store/authStore";
import { useSidebarStore } from "@/store/useSidebarStore";
import { useLogoutMutation } from "@/features/auth/hooks/useAuthQueries";

const Header: React.FC = () => {
  const user = useCurrentUser();
  const toggleMobile = useSidebarStore((s) => s.toggleMobile);
  const logout = useLogoutMutation();

  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Cerrar al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cerrar con Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  const getUserInitials = () => {
    if (!user?.name) return "U";
    const names = user.name.trim().split(" ");
    if (names.length === 0) return "U";
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
      <div className="flex justify-between items-center px-4 md:px-6 py-3 md:py-4">
        {/* Mobile menu button and title */}
        <div className="flex items-center gap-3 md:gap-4">
          <button
            onClick={toggleMobile}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-lg md:text-xl font-semibold text-gray-800">
              Sistema de Correos Masivos
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-3 md:space-x-4">
          {/* Date */}
          <div className="hidden sm:block text-sm text-gray-600 whitespace-nowrap">
            {new Date().toLocaleDateString("es-ES", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>

          {/* User profile dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setOpen((prev) => !prev)}
              aria-expanded={open}
              aria-haspopup="menu"
              className="flex items-center gap-2 md:gap-3 bg-gray-50 hover:bg-gray-100 rounded-lg px-2 md:px-3 py-1 md:py-2 transition-colors"
            >
              <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-br from-primary to-[#2AA87A] rounded-full flex items-center justify-center text-white font-semibold text-xs md:text-sm shrink-0">
                {getUserInitials()}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-gray-900 leading-tight">
                  {user?.name || "Usuario"}
                </p>
                <p className="text-xs text-gray-500 truncate max-w-[150px]">
                  {user?.email || "usuario@email.com"}
                </p>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? "rotate-180" : ""
                  }`}
              />
            </button>

            {/* Popover */}
            {open && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-50 animate-dropdown"
              >
                {/* Encabezado con datos del usuario, visible incluso en mobile donde el header los oculta */}
                <div className="px-3 py-2 border-b border-gray-100 sm:hidden">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user?.name || "Usuario"}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {user?.email || "usuario@email.com"}
                  </p>
                </div>

                <button
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  Mi perfil
                </button>

                <button
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors text-left"
                >
                  <Settings className="w-4 h-4 text-gray-400" />
                  Configuración
                </button>

                <div className="h-px bg-gray-100 my-1" />

                <button
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    logout.mutate();
                  }}
                  disabled={logout.isPending}
                  className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors text-left disabled:opacity-50"
                >
                  <LogOut className="w-4 h-4" />
                  {logout.isPending ? "Cerrando sesión..." : "Cerrar sesión"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;