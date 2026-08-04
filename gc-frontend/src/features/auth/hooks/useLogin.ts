import { useState, useCallback } from "react";
import type { LoginFormData } from "../types/auth.types";
import { useLoginMutation } from "./useAuthQueries";

export const useLogin = () => {
  const loginMutation = useLoginMutation();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
    rememberMe: false,
  });

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>): void => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }, []);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>): void => {
      e.preventDefault();
      if (!formData.email.trim() || !formData.password.trim()) return;

      loginMutation.mutate({
        email: formData.email.trim(),
        password: formData.password,
        rememberMe: formData.rememberMe,
      });
    },
    [formData, loginMutation],
  );

  const resetForm = useCallback(() => {
    setFormData({ email: "", password: "", rememberMe: false });
    setShowPassword(false);
  }, []);

  const error = loginMutation.isError
    ? (loginMutation.error as any)?.response?.data?.mensaje || "Ocurrió un error al iniciar sesión"
    : "";

  return {
    isLoading: loginMutation.isPending,
    error,
    showPassword,
    formData,
    handleChange,
    handleSubmit,
    toggleShowPassword,
    resetForm,
  };
};
