import React from 'react';
import { Mail } from 'lucide-react';

export const CardCampaniasSkeleton = () => {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Skeleton para 3 cards (puedes cambiar el número) */}
      {[...Array(3)].map((_, index) => (
        <div 
          key={index} 
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-4"
        >
          {/* Encabezado con nombre y estado */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-start gap-3 flex-1">
              {/* Icono skeleton */}
              <div className="shrink-0 w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-gray-300" />
              </div>
              
              {/* Texto skeleton */}
              <div className="flex-1 min-w-0 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-100 rounded w-full"></div>
                <div className="h-3 bg-gray-100 rounded w-2/3"></div>
              </div>
            </div>
            
            {/* Estado skeleton */}
            <div className="flex-shrink-0 ml-2">
              <div className="h-6 bg-gray-200 rounded-full w-20"></div>
            </div>
          </div>

          {/* Información en formato de lista */}
          <div className="space-y-4 mb-4">
            {/* Programación skeleton */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
              <div className="text-right space-y-1">
                <div className="h-3 bg-gray-200 rounded w-20"></div>
                <div className="h-2 bg-gray-100 rounded w-16"></div>
              </div>
            </div>

            {/* Progreso skeleton */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
                <div className="h-3 bg-gray-200 rounded w-12"></div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                <div className="bg-gray-300 h-2 rounded-full w-1/2"></div>
              </div>
              <div className="h-2 bg-gray-100 rounded w-24 ml-auto"></div>
            </div>

            {/* Fuente skeleton */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
              <div className="h-3 bg-gray-200 rounded w-12"></div>
            </div>
          </div>

          {/* Línea divisoria y acciones skeleton */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex flex-col gap-3">
              {/* Botón Ver Detalle skeleton */}
              <div className="w-full h-10 bg-gray-200 rounded-lg"></div>

              {/* Primera fila de acciones skeleton */}
              <div className="grid grid-cols-2 gap-2">
                <div className="h-9 bg-gray-200 rounded-lg"></div>
                <div className="h-9 bg-gray-200 rounded-lg"></div>
              </div>

              {/* Segunda fila de acciones skeleton (si hay) */}
              <div className="grid grid-cols-2 gap-2">
                <div className="h-9 bg-gray-200 rounded-lg"></div>
                <div className="h-9 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CardCampaniasSkeleton;