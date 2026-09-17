import Header from "@/components/common/Header";
import Sidebar from "@/components/common/Sidebar";
import AdminRoutes from "../routes/AdminRoutes";
import { useSidebarSync } from "@/hooks/useSidebarSync";
import { useSidebarStore } from "@/store/useSidebarStore";

const AdminLayout = () => {
  
  useSidebarSync();

  const isMobileOpen = useSidebarStore((s) => s.isMobileOpen);

  return (
    <div className="flex h-screen w-full bg-gray-50 text-gray-900 overflow-hidden">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />

        <main
          className={`flex-1 bg-white p-4 md:p-6 ${
            isMobileOpen ? "overflow-hidden" : "overflow-y-auto"
          }`}
        >
          <AdminRoutes />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;