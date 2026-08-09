// Login.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Send, CheckCircle, Users, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

import bgForm from '../../../assets/logoperu.png';
import bglg from '../../../assets/mail.png';
import { useLogin } from '../hooks/useLogin';
import { LoginForm } from '../components/LoginForm';

const Login = () => {
  const navigate = useNavigate();
  const {
    isLoading,
    error,
    showPassword,
    formData,
    handleChange,
    handleSubmit,
    toggleShowPassword,
  } = useLogin();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    try {
      await handleSubmit(e);
    } catch (error: any) {
      toast.error(error.message || 'Ocurrió un error al iniciar sesión');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#01D69D]/50 via-[#01D69D]/5 to-[#2AA87A]/10">
      <div className="w-full max-w-4xl flex flex-col lg:flex-row rounded-2xl overflow-hidden shadow-2xl">

        {/* Panel izquierdo - Formulario con gradiente más visible */}
        <div className="w-full lg:w-1/2 p-6 lg:p-8 flex flex-col justify-center bg-gradient-to-br from-gray-50 via-white to-[#01D69D]/10">
          <div className="mb-6">
            <div className="flex items-center justify-center mb-4">
              <div className="p-2 rounded-xl bg-gradient-to-br from-[#01D69D] to-[#2AA87A] shadow-lg">
                <div className="p-1.5 bg-white rounded-lg">
                  <img
                    src={bgForm}
                    alt="Logo"
                    className="w-10 h-10 object-contain"
                  />
                </div>
              </div>
            </div>

            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">
              Iniciar Sesión
            </h2>
            <p className="text-gray-600 text-center text-xs mb-1">
              Accede al panel de control
            </p>
            <div className="w-12 h-0.5 bg-gradient-to-r from-[#01D69D] to-[#2AA87A] rounded-full mx-auto"></div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">{error}</p>
            </div>
          )}

          <LoginForm
            formData={formData}
            isLoading={isLoading}
            showPassword={showPassword}
            handleChange={handleChange}
            toggleShowPassword={toggleShowPassword}
            onSubmit={onSubmit}
          />
        </div>

        {/* Panel derecho - Solo imagen con overlay mejorado */}
        <div
          className="w-full lg:w-1/2 flex flex-col justify-center relative overflow-hidden min-h-[380px] lg:min-h-auto"
          style={{
            backgroundImage: `linear-gradient(135deg, rgba(1, 214, 157, 0.4) 0%, rgba(42, 168, 122, 0.4) 100%), url(${bglg})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        >
          {/* Overlay con gradiente más fuerte */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/30 to-transparent"></div>

          {/* Contenido de características - Responsive */}
          <div className="relative z-10 p-4 lg:p-6">
            {/* Título solo visible en desktop */}
            <h2 className="hidden lg:block text-xl lg:text-2xl font-bold text-white text-center mb-6 px-4">
              Sistema de Envío de Correos Masivos
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
                <div className="p-1.5 rounded-lg bg-white/25">
                  <Send className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white mb-0.5">Envíos Masivos</h3>
                  <p className="text-xs text-white/90">Automático y eficiente</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
                <div className="p-1.5 rounded-lg bg-white/25">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white mb-0.5">Gestión de Contactos</h3>
                  <p className="text-xs text-white/90">Segmentación avanzada</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
                <div className="p-1.5 rounded-lg bg-white/25">
                  <BarChart3 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white mb-0.5">Análisis</h3>
                  <p className="text-xs text-white/90">Métricas detalladas</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20">
                <div className="p-1.5 rounded-lg bg-white/25">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white mb-0.5">Plantillas</h3>
                  <p className="text-xs text-white/90">Diseños profesionales</p>
                </div>
              </div>
            </div>

            {/* Título para móvil */}
            <h2 className="lg:hidden text-lg font-bold text-white text-center mt-4">
              Sistema de Correos Masivos
            </h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;