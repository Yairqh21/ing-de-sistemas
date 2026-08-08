import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute";
import { GuestRoute } from "./GuestRoute";
import AdminLayout from "../layout/AdminLayout";
import SignIn from "@/features/auth/pages/SignIn";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Rutas para invitados (no autenticados) */}
      <Route
        path="/auth/login"
        element={
          <GuestRoute>
            <SignIn />
          </GuestRoute>
        }
      />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <SignIn />
          </GuestRoute>
        }
      />

      {/* Panel admin protegido */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      />

      {/* Redirecciones por defecto */}
      <Route
        path="/"
        element={
          <GuestRoute>
            <Navigate to="/auth/login" replace />
          </GuestRoute>
        }
      />

      <Route
        path="/auth"
        element={
          <GuestRoute>
            <Navigate to="/auth/login" replace />
          </GuestRoute>
        }
      />

      {/* Para rutas no encontradas */}
      <Route path="*" element={<Navigate to="/auth/login" replace />} />
    </Routes>
  );
};

export default AppRoutes;
