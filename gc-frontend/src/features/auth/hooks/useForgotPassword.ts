import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import type { ForgotPasswordFormData } from '../types/auth.types';

export const useForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<ForgotPasswordFormData>({
    email: '',
  });

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;
    setFormData((prev: ForgotPasswordFormData) => ({
      ...prev,
      [name]: value,
    }));

    if (error) setError('');
  }, [error]);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      if (!formData.email.trim()) {
        setError('Por favor ingresa tu correo electrónico');
        return;
      }
      // await authService.forgotPassword(formData.email);
      
      // Simulando éxito
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      toast.success('Se ha enviado un enlace de recuperación a tu correo');
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setError(err?.response?.data?.message || 'Ocurrió un error inesperado');
      toast.error('Error al enviar el enlace de recuperación');
    } finally {
      setIsLoading(false);
    }
  }, [formData]);

  const resetForm = useCallback(() => {
    setFormData({ email: '' });
    setError('');
    setSuccess(false);
  }, []);

  return {
    // States
    isLoading,
    error,
    success,
    formData,
    
    // Handlers
    handleChange,
    handleSubmit,
    resetForm,
    
    // Setters
    setError,
  };
};