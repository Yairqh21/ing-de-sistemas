import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";
import { GrupoContactosDetallePage } from "@/features/grupo-contactos";
import CampaniaDetallePage from "@/features/campanias/pages/CampaniaDetallePage";
import { LoaderInternal } from "@/components/common/Loaders/LoaderInternal";

// Lazy loading de todas las páginas del admin
const Dashboard = lazy(() => import("@/features/dashboard/Dashboard"));
const ContactosPage = lazy(() => import("@/features/contactos/pages/ContactosPage"));
const GrupoContactosPage = lazy(
  () => import("@/features/grupo-contactos/pages/GrupoContactosPage"),
);
//const Segmentos = lazy(() => import("@/features/segmentos/pages/SegmentosPage"));
const CampaniasPage = lazy(() => import("@/features/campanias/pages/CampaniasPage"));
const PlantillasPage = lazy(() => import("@/features/plantillas/pages/PlantillasPage"));
const IAModelsPage = lazy(() => import("@/features/ia/pages/IAModelsPage"));

const LoadingFallback = () => (
  <div className="flex items-center justify-center h-96">
    <LoaderInternal/>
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
        <Route path="campanias-detalle/:id" element={<CampaniaDetallePage />} />

        <Route path="plantillas" element={<PlantillasPage />} />
        <Route path="ia-modelos" element={<IAModelsPage />} />

        <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AdminRoutes;
