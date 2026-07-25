import React from 'react';

export interface SkeletonTableProps {
  /**
   * Número de filas a mostrar
   */
  rows?: number;
  /**
   * Número de columnas a mostrar
   */
  columns?: number;
  /**
   * Nombres de las columnas (opcional)
   * Si se proporciona, define el número de columnas
   */
  columnNames?: string[];
  /**
   * Configuración personalizada para cada columna
   */
  columnConfig?: {
    width?: string;
    showSubtitle?: boolean;
    showBadge?: boolean;
    showAvatar?: boolean;
  }[];
  /**
   * Si se muestra el encabezado de la tabla
   */
  showHeader?: boolean;
  /**
   * Altura de cada fila
   */
  rowHeight?: string;
}

export const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 5,
  columns = 7,
  columnNames,
  columnConfig,
  showHeader = true,
  rowHeight = 'py-4'
}) => {
  // Determinar el número de columnas basado en columnNames si está presente
  const columnCount = columnNames ? columnNames.length : columns;
  
  // Crear arrays para filas y columnas
  const skeletonRows = Array.from({ length: rows }, (_, i) => i);
  const skeletonColumns = Array.from({ length: columnCount }, (_, i) => i);

  // Función para obtener el ancho de una columna
  const getColumnWidth = (index: number) => {
    if (columnConfig && columnConfig[index]) {
      return columnConfig[index].width || 'w-32';
    }
    // Anchos predeterminados variados para mejor apariencia
    const widths = ['w-32', 'w-28', 'w-24', 'w-20', 'w-16', 'w-12', 'w-10'];
    return widths[index % widths.length];
  };

  // Función para renderizar el contenido de una celda
  const renderCellContent = (colIndex: number) => {
    const config = columnConfig && columnConfig[colIndex];
    
    if (config?.showAvatar) {
      return (
        <div className="flex items-center space-x-3">
          <div className="h-8 w-8 bg-gray-200 rounded-lg"></div>
          <div className="space-y-1">
            <div className={`h-3 bg-gray-200 rounded ${getColumnWidth(colIndex)}`}></div>
            {config.showSubtitle && (
              <div className="h-2.5 bg-gray-100 rounded w-20"></div>
            )}
          </div>
        </div>
      );
    }

    if (config?.showSubtitle) {
      return (
        <div className="space-y-2">
          <div className={`h-3 bg-gray-200 rounded ${getColumnWidth(colIndex)}`}></div>
          <div className="h-2.5 bg-gray-100 rounded w-24"></div>
        </div>
      );
    }

    if (config?.showBadge) {
      return (
        <div className="h-6 bg-gray-200 rounded-full w-20"></div>
      );
    }

    return (
      <div className={`h-4 bg-gray-200 rounded ${getColumnWidth(colIndex)}`}></div>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-pulse">
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          {showHeader && (
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {skeletonColumns.map((col) => (
                  <th
                    key={`header-${col}`}
                    className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {columnNames && columnNames[col] ? (
                      columnNames[col]
                    ) : (
                      <div className={`h-3 bg-gray-200 rounded ${getColumnWidth(col)}`}></div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="bg-white divide-y divide-gray-200">
            {skeletonRows.map((row) => (
              <tr key={`row-${row}`} className="hover:bg-gray-50 transition-colors">
                {skeletonColumns.map((col) => (
                  <td key={`cell-${row}-${col}`} className={`px-6 ${rowHeight} whitespace-nowrap`}>
                    {renderCellContent(col)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SkeletonTable;