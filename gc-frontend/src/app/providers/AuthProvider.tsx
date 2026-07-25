import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import authService from '@/features/auth/services/authService';
import { toast } from 'sonner';
import type { User } from '@/features/auth/types/auth.types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  getUserRole: () => string | null;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = authService.getTokenFromStorage();
    const userData = authService.getUserFromStorage();

    if (token && userData) {
      setUser(userData);
    } else {
      setUser(null);
    }

    setIsLoading(false);
  }, []);


  // Login 
  // En la función login del AuthProvider
const login = useCallback(async (email: string, password: string, rememberMe: boolean = false) => {
  setIsLoading(true);
  try {
    const response = await authService.login({ email, password });

    if (!response.error) {
      // Guardar token y usuario según rememberMe
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('token', response.token);
      storage.setItem('user', JSON.stringify(response.usuario));

      setUser(response.usuario);
      toast.success(response.mensaje || '¡Inicio de sesión exitoso!');
      
      // Redirigir al dashboard por defecto
      navigate('/admin/dashboard', { replace: true });
    } else {
      throw new Error(response.mensaje || 'Error en el inicio de sesión');
    }
  } catch (error: any) {
    // ... manejo de errores (mantén tu código existente)
  } finally {
    setIsLoading(false);
  }
}, [navigate]);

  // Logout
  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      if (authService.isAuthenticated()) {
        await authService.logout();
      }
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Error al cerrar sesión');
    } finally {
      authService.clearAuthData();
      setUser(null);
      navigate('/auth/login');
      setIsLoading(false);
      toast.success('Sesión cerrada exitosamente');
    }
  }, [navigate]);

  const getUserRole = useCallback((): string | null => {
    return user?.rol || authService.getUserRole();
  }, [user]);

  const hasRole = useCallback((role: string): boolean => {
    return getUserRole() === role;
  }, [getUserRole]);

  const hasAnyRole = useCallback((roles: string[]): boolean => {
    const userRole = getUserRole();
    return roles.includes(userRole || '');
  }, [getUserRole]);

  return (
    <AuthContext.Provider value={{
      user,
      isLoading,
      isAuthenticated: !!user,
      login,
      logout,
      getUserRole,
      hasRole,
      hasAnyRole,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};