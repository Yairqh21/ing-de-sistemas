import { useState } from 'react';
import { listasService } from '@/services/listasService';
import { toast } from 'sonner';

interface UseImportContactosOptions {
  /** Callback opcional después de éxito (ej: refetch) */
  onSuccess?: () => void;
  /** Nombre de la lista para mostrar en mensajes más amigables */
  listaNombre?: string;
}

export function useImportContactos({ onSuccess, listaNombre }: UseImportContactosOptions = {}) {
  const [importLoading, setImportLoading] = useState(false);

  const importar = async (file: File, listaId?: number): Promise<boolean> => {
    // Validación de extensión
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
      toast.error('Formato no válido. Solo se permiten .xlsx, .xls o .csv');
      return false;
    }

    setImportLoading(true);
    const toastId = toast.loading(
      listaId
        ? `Importando contactos a "${listaNombre || 'la lista'}"...`
        : 'Importando contactos globales...'
    );

    try {
      const res = await listasService.importarContactos(file, listaId);

      const { insertados = 0, errores = [] } = res.data ?? {};

      // Mensaje de éxito con detalle real
      let mensaje = '';
      if (errores.length === 0) {
        mensaje = listaId
          ? `Se importaron ${insertados} contactos correctamente a "${listaNombre || 'la lista'}"`
          : `Se importaron ${insertados} contactos correctamente`;
      } else {
        mensaje = listaId
          ? `Importación parcial: ${insertados} agregados, ${errores.length} con errores (duplicados u otros)`
          : `Importación parcial: ${insertados} agregados, ${errores.length} con errores (duplicados u otros)`;
      }

      // Si hay muchos errores, mostramos advertencia en lugar de success
      if (errores.length > 0 && insertados === 0) {
        toast.warning(mensaje, { id: toastId });
      } else {
        toast.success(mensaje, { id: toastId });
      }

      onSuccess?.();
      return true;
    } catch (error: any) {
      console.error('Error al importar contactos:', error);

      const mensajeError =
        error.response?.data?.message ||
        error.message ||
        (listaId ? 'No se pudo importar a la lista' : 'No se pudo importar los contactos');

      toast.error(mensajeError, { id: toastId });
      return false;
    } finally {
      setImportLoading(false);
    }
  };

  return {
    importLoading,
    importar,
  };
}