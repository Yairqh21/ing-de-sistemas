import React from 'react';

export const CardSkeletonContacto = () => {
  return (
    <div className="space-y-4 animate-pulse">
      {/* Skeleton para 3 cards (puedes cambiar el número) */}
      {[...Array(3)].map((_, index) => (
        <div 
          key={index} 
          className="bg-white rounded-xl p-4 shadow-sm border border-gray-200"
        >
          {/* Encabezado con avatar y nombre */}
          <div className="flex items-center gap-3 mb-4">
            {/* Avatar skeleton */}
            <div className="bg-gray-200 w-12 h-12 rounded-xl flex items-center justify-center">
              <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
            </div>
            
            {/* Nombre y ID skeleton */}
            <div className="flex-1">
              <div className="h-5 bg-gray-200 rounded mb-2 w-3/4"></div>
              <div className="h-3 bg-gray-100 rounded w-1/4"></div>
            </div>
          </div>

          {/* Información en formato etiqueta:valor */}
          <div className="space-y-3 mb-4">
            {/* Correo skeleton */}
            <div className="flex items-start justify-between">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
            
            {/* Teléfono skeleton */}
            <div className="flex items-start justify-between">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
              <div className="h-4 bg-gray-200 rounded w-2/4"></div>
            </div>
            
            {/* Ubicación skeleton */}
            <div className="flex items-start justify-between">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="h-4 bg-gray-200 rounded w-2/4"></div>
            </div>
            
            {/* Estado skeleton */}
            <div className="flex items-start justify-between">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
              <div className="h-6 bg-gray-200 rounded-full w-20"></div>
            </div>
          </div>

          {/* Acciones skeleton */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex gap-2 w-full">
              <div className="flex-1 h-9 bg-gray-200 rounded-lg"></div>
              <div className="flex-1 h-9 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CardSkeletonContacto;