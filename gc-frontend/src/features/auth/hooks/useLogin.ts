import { useState, useCallback } from 'react';
import type { LoginFormData } from '../types/auth.types';
import { useAuth } from '@/app/providers/AuthProvider';

export const useLogin = () => {
  const { login: authLogin } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
    rememberMe: false,
  });

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  }, [error]);

  const toggleShowPassword = useCallback(() => {
    setShowPassword(prev => !prev);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (!formData.email.trim() || !formData.password.trim()) {
        setError('Por favor, completa todos los campos');
        return;
      }

      await authLogin(formData.email.trim(), formData.password, formData.rememberMe);
    } catch (err: any) {
      setError(err?.message || 'Ocurrió un error inesperado');
    } finally {
      setIsLoading(false);
    }
  }, [formData, authLogin]);

  const resetForm = useCallback(() => {
    setFormData({
      email: '',
      password: '',
      rememberMe: false,
    });
    setError('');
    setShowPassword(false);
  }, []);

  return {
    // States
    isLoading,
    error,
    showPassword,
    formData,
    
    // Handlers
    handleChange,
    handleSubmit,
    toggleShowPassword,
    resetForm,
    
    // Setters
    setError,
  };
};