import React from 'react';

export interface GridSkeletonTableProps {
  rows?: number;
  columns?: number;
  columnNames?: string[];
  columnWidths?: string[];
  rowHeight?: string;
  gap?: string;
}

export const GridSkeletonTable: React.FC<GridSkeletonTableProps> = ({
  rows = 5,
  columns = 7,
  columnNames,
  columnWidths,
  rowHeight = 'h-12',
  gap = 'gap-4'
}) => {
  const columnCount = columnNames ? columnNames.length : columns;
  
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-pulse p-6">
      {/* Encabezado */}
      <div 
        className={`grid mb-4 ${gap}`}
        style={{ 
          gridTemplateColumns: columnWidths 
            ? columnWidths.join(' ') 
            : `repeat(${columnCount}, minmax(0, 1fr))`
        }}
      >
        {Array.from({ length: columnCount }).map((_, col) => (
          <div key={`header-${col}`} className="h-4 bg-gray-200 rounded"></div>
        ))}
      </div>
      
      {/* Filas */}
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, row) => (
          <div
            key={`row-${row}`}
            className={`grid ${gap} ${rowHeight}`}
            style={{ 
              gridTemplateColumns: columnWidths 
                ? columnWidths.join(' ') 
                : `repeat(${columnCount}, minmax(0, 1fr))`
            }}
          >
            {Array.from({ length: columnCount }).map((_, col) => (
              <div key={`cell-${row}-${col}`} className="bg-gray-100 rounded flex items-center">
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};