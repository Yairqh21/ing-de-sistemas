import { Eye, EyeOff, Lock, Mail, Send } from 'lucide-react';
import React from 'react';
import type { LoginFormData } from '../types/auth.types';


interface LoginFormProps {
  formData: LoginFormData;
  isLoading: boolean;
  showPassword: boolean;
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  toggleShowPassword: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  formData,
  isLoading,
  showPassword,
  handleChange,
  toggleShowPassword,
  onSubmit,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Campo Email */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-700">
          Correo electrónico
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Mail className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#01D69D] focus:border-transparent outline-none transition-all duration-200 text-sm bg-white"
            placeholder="tu@empresa.com"
          />
        </div>
      </div>

      {/* Campo Contraseña */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="block text-xs font-medium text-gray-700">
            Contraseña
          </label>
          {/* Descomenta cuando implementes recuperación de contraseña */}
          {/* <button
            type="button"
            className="text-xs text-[#01D69D] hover:text-[#2AA87A] font-medium"
            onClick={() => navigate('/auth/forgot-password')}
          >
            ¿Olvidaste tu contraseña?
          </button> */}
        </div>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            {/* Si no tienes icono de candado puedes usar: LockClosedIcon */}
            <Lock className="h-4 w-4 text-gray-400" /> {/* ← placeholder */}
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="w-full pl-10 pr-12 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#01D69D] focus:border-transparent outline-none transition-all duration-200 text-sm bg-white"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={toggleShowPassword}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4 text-gray-400 hover:text-[#01D69D]" />
            ) : (
              <Eye className="h-4 w-4 text-gray-400 hover:text-[#01D69D]" />
            )}
          </button>
        </div>
      </div>

      {/* Checkbox Recordar sesión */}
      <div className="flex items-center">
        <input
          type="checkbox"
          id="rememberMe"
          name="rememberMe"
          checked={formData.rememberMe}
          onChange={handleChange}
          className="h-3.5 w-3.5 text-[#01D69D] focus:ring-[#01D69D] border-gray-300 rounded"
        />
        <label htmlFor="rememberMe" className="ml-2 text-xs text-gray-600">
          Recordar sesión
        </label>
      </div>

      {/* Botón de inicio de sesión */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-[#01D69D] to-[#2AA87A] hover:from-[#2AA87A] hover:to-[#01D69D] text-white py-2.5 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-sm shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
      >
        {isLoading ? (
          <>
            <Send className="h-4 w-4 animate-spin" />
            <span>Iniciando sesión...</span>
          </>
        ) : (
          <>
            <span>Acceder al sistema</span>
            {/* Si tienes icono de enviar, puedes usarlo aquí */}
            {/* <PaperAirplaneIcon className="w-3.5 h-3.5" /> */}
          </>
        )}
      </button>
    </form>
  );
};