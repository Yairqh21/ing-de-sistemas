import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { GrupoContactosDetallePage } from "@/features/grupo-contactos";

// Lazy loading de todas las páginas del admin
const Dashboard = lazy(() => import("@/features/dashboard/Dashboard"));
const ContactosPage = lazy(() => import("@/features/contactos/pages/ContactosPage"));
const GrupoContactosPage = lazy(
  () => import("@/features/grupo-contactos/pages/GrupoContactosPage"),
);
//const Segmentos = lazy(() => import("@/features/segmentos/pages/SegmentosPage"));
const CampaniasPage = lazy(() => import("@/features/campanias/pages/CampaniasPage"));
const PlantillasPage = lazy(() => import("@/features/plantillas/pages/PlantillasPage"));

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-96">
    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-[#01D69D]" />
  </div>
);

const AdminRoutes = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        {/* Dashboard por defecto */}
        <Route index element={<Dashboard />} />
        <Route path="dashboard" element={<Dashboard />} />

        {/* Otras rutas */}
        <Route path="contactos" element={<ContactosPage />} />
        <Route path="listas" element={<GrupoContactosPage />} />
        <Route path="listas-detalle/:id" element={<GrupoContactosDetallePage />} />
        {/* <Route path="segmentos" element={<Segmentos />} /> */}
        <Route path="campanias" element={<CampaniasPage />} />
        <Route path="campanias-detalle/:id" element={<CampaniasPage />} />
        <Route path="plantillas" element={<PlantillasPage />} />

        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AdminRoutes;
