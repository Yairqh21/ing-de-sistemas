import { Menu } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';

interface HeaderProps {
  toggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ toggleSidebar }) => {
    const { user } = useAuth();

    // Función para obtener iniciales
    const getUserInitials = () => {
        if (!user?.name) return "U";
        const names = user.name.trim().split(' ');
        if (names.length === 0) return "U";
        if (names.length === 1) return names[0].charAt(0).toUpperCase();
        return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
    };

    return (
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
            <div className="flex justify-between items-center px-4 md:px-6 py-3 md:py-4">
                {/* Mobile menu button and title */}
                <div className="flex items-center gap-3 md:gap-4">
                    <button 
                        onClick={toggleSidebar}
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
                        {new Date().toLocaleDateString('es-ES', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </div>

                    {/* User profile */}
                    <div className="flex items-center space-x-2 md:space-x-3 bg-gray-50 rounded-lg px-2 md:px-3 py-1 md:py-2">
                        <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-br from-[#01D69D] to-[#2AA87A] rounded-full flex items-center justify-center text-white font-semibold text-xs md:text-sm">
                            {getUserInitials()}
                        </div>
                        <div className="hidden sm:block">
                            <p className="text-sm font-medium text-gray-900">
                                {user?.name || "Usuario"}
                            </p>
                            <p className="text-xs text-gray-500 truncate max-w-[150px]">
                                {user?.email || "usuario@email.com"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;