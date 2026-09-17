import { useState, useEffect } from "react";

/**
 * Hook para debouncing un valor
 * @param value - El valor que quieres debouncear (ej: input de búsqueda)
 * @param delay - Tiempo en ms para esperar antes de actualizar (ej: 500)
 * @returns El valor debounced
 */
function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Actualizar el valor después del delay
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Limpiar el timeout si el value cambia antes o si el componente se desmonta
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]); // Solo se vuelve a ejecutar si value o delay cambian

  return debouncedValue;
}

export default useDebounce;
