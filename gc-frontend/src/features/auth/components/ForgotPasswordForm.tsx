import React from 'react';
import type { ForgotPasswordFormData } from '../types/auth.types';

interface ForgotPasswordFormProps {
  isLoading: boolean;
  error: string;
  success: boolean;
  formData: ForgotPasswordFormData;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => Promise<void>;
  onBackToLogin?: () => void;
}

export const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  isLoading,
  error,
  success,
  formData,
  onChange,
  onSubmit,
  onBackToLogin,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">Recuperar Contraseña</h2>
        <p className="text-gray-600 text-sm sm:text-base mb-4">
          Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
        </p>
      </div>

      {error && (
        <div className="p-3 sm:p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {success ? (
        <div className="p-3 sm:p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          <p className="font-medium">¡Correo enviado!</p>
          <p className="mt-1">
            Se ha enviado un enlace de recuperación a <strong>{formData.email}</strong>.
            Revisa tu bandeja de entrada y sigue las instrucciones.
          </p>
        </div>
      ) : (
        <>
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
              Correo electrónico
            </label>
            <div className="relative">
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={onChange}
                disabled={isLoading}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#09C08F] focus:border-transparent transition-all duration-200 outline-none disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                placeholder="tu@email.com"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <svg className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#09C08F] hover:bg-[#078c6a] disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-200 focus:ring-2 focus:ring-[#09C08F] focus:ring-offset-2 focus:outline-none transform hover:scale-[1.02] active:scale-[0.98] disabled:transform-none disabled:cursor-not-allowed text-sm sm:text-base"
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Enviando...
              </div>
            ) : (
              'Enviar enlace de recuperación'
            )}
          </button>
        </>
      )}

      {onBackToLogin && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onBackToLogin}
            className="text-sm text-[#09C08F] hover:text-[#078c6a] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            ← Volver al inicio de sesión
          </button>
        </div>
      )}
    </form>
  );
};