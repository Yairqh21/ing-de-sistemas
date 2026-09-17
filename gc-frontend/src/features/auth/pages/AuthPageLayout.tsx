import GridShape from "@/components/ui/GridShape";
import React from "react";
import { Link } from "react-router";
import LogoApp from "../../../assets/image.png";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative p-6 bg-white sm:p-0">
      <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row sm:p-0">
        {children}
        
        {/* Panel derecho con gradiente de tu tema */}
        <div className="items-center hidden w-full h-full lg:w-1/2 bg-gradient-to-br from-[#0F1E3A] to-[#162A52] lg:grid">
          <div className="relative flex items-center justify-center z-1">
            {/* <!-- ===== Common Grid Shape Start ===== --> */}
            <GridShape />
            <div className="flex flex-col items-center max-w-xs">
              <Link to="/" className="block mb-4">
                <img
                  width={231}
                  height={48}
                  src={LogoApp}
                  alt="Logo"
                />
              </Link>
              <p className="text-center text-white/80">
                Plataforma de gestión de campañas
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}