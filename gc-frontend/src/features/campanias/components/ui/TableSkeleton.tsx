export const TableSkeleton = () => {
  const CampaniaSkeletonRow = () => (
    <tr className="animate-pulse">
      {/* Campaña */}
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className="shrink-0 w-10 h-10 bg-gray-200 rounded-lg mr-3" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-48" />
            <div className="h-3 bg-gray-200 rounded w-32" />
          </div>
        </div>
      </td>

      {/* Estado */}
      <td className="px-6 py-4">
        <div className="h-7 bg-gray-200 rounded-full w-28 mx-auto" />
      </td>

      {/* Programación */}
      <td className="px-6 py-4">
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-24" />
          <div className="h-3 bg-gray-200 rounded w-20" />
        </div>
      </td>

      {/* Progreso */}
      <td className="px-6 py-4">
        <div className="space-y-3">
          <div className="flex justify-between">
            <div className="h-3 bg-gray-200 rounded w-16" />
            <div className="h-3 bg-gray-200 rounded w-12" />
          </div>
          <div className="h-2 bg-gray-200 rounded-full w-full" />
          <div className="h-3 bg-gray-200 rounded w-32" />
        </div>
      </td>

      {/* Fuente */}
      <td className="px-6 py-4">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-gray-200 rounded mr-2" />
          <div className="h-4 bg-gray-200 rounded w-24" />
        </div>
      </td>

      {/* Acciones */}
      <td className="px-6 py-4">
        <div className="space-y-3">
          <div className="h-4 bg-gray-200 rounded w-24" />
          <div className="h-4 bg-gray-200 rounded w-20" />
          <div className="h-4 bg-gray-200 rounded w-20" />
          <div className="h-4 bg-gray-200 rounded w-24" />
        </div>
      </td>
    </tr>
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Campaña
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estado
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Programación
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Progreso
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Fuente
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Acciones
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {[...Array(6)].map((_, i) => (
            <CampaniaSkeletonRow key={i} />
          ))}
        </tbody>
      </table>
    </div>
  );
};