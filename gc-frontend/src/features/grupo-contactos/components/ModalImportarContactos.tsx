import React, { useState } from 'react';
import { X, Upload, FileText, Download, Save } from 'lucide-react';

interface ModalImportarContactosProps {
  onImport: (listaId: number, file: File) => void;
  onClose: () => void;
  listas: Array<{ id: number; nombre: string; total_contactos: number }>;
}

const ModalImportarContactos: React.FC<ModalImportarContactosProps> = ({
  onImport,
  onClose,
  listas
}) => {
  const [listaId, setListaId] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !listaId) return;

    setLoading(true);
    try {
      await onImport(parseInt(listaId), file);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.add('border-[#01D69D]', 'bg-green-50');
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-[#01D69D]', 'bg-green-50');
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-[#01D69D]', 'bg-green-50');

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type.includes('sheet') || droppedFile.name.includes('.csv')) {
        setFile(droppedFile);
      }
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#01D69D] flex items-center justify-center">
              <Upload className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Importar Contactos
              </h2>
              <p className="text-sm text-gray-600">
                Agrega contactos desde un archivo CSV o Excel
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Selección de Lista */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Seleccionar Lista *
            </label>
            <select
              required
              value={listaId}
              onChange={(e) => setListaId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg 
                       text-gray-900 bg-white
                       focus:outline-none focus:ring-2 focus:ring-[#01D69D] 
                       focus:border-transparent transition-all"
            >
              <option value="">Selecciona una lista</option>
              {listas.map(lista => (
                <option key={lista.id} value={lista.id}>
                  {lista.nombre} ({lista.total_contactos} contactos)
                </option>
              ))}
            </select>
          </div>

          {/* Subida de Archivo */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Archivo de Contactos *
            </label>

            {/* Zona de Drag & Drop */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed border-gray-300 rounded-lg p-6 text-center transition-all
                        hover:border-[#01D69D] hover:bg-green-50 cursor-pointer
                        ${file ? 'border-[#01D69D] bg-green-50' : ''}`}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <input
                id="file-input"
                type="file"
                required
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                className="hidden"
              />

              {file ? (
                <div className="space-y-2">
                  <FileText className="w-8 h-8 text-[#01D69D] mx-auto" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">
                    Haz clic para cambiar el archivo
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      Arrastra tu archivo aquí
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      o haz clic para seleccionar
                    </p>
                  </div>
                  <p className="text-xs text-gray-400">
                    CSV, Excel (.xlsx, .xls) hasta 10MB
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Información de Formato */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-start gap-3">
              <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                <Download className="w-3 h-3 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 mb-1">
                  Formato requerido
                </p>
                <p className="text-xs text-gray-600 mb-2">
                  Tu archivo debe incluir las columnas: <strong>email</strong>, <strong>nombre</strong>, <strong>apellido</strong>
                </p>
                <button
                  type="button"
                  className="text-xs text-[#01D69D] hover:text-[#00c38a] font-medium"
                  onClick={() => {
                    // Aquí podrías generar un CSV de ejemplo
                    const csvContent = "email,nombre,apellido,telefono,pais,ciudad\njuan@ejemplo.com,Juan,Pérez,+1234567890,México,Ciudad de México\nmaria@ejemplo.com,Maria,García,+0987654321,España,Madrid";
                    const blob = new Blob([csvContent], { type: 'text/csv' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'plantilla-contactos.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Descargar plantilla CSV
                </button>
              </div>
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg 
                       hover:bg-gray-50 disabled:opacity-50 transition-colors font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!file || !listaId || loading}
              className="flex-1 px-4 py-2 bg-[#01D69D] text-white rounded-lg 
                       hover:bg-[#00c38a] disabled:opacity-50 disabled:cursor-not-allowed 
                       transition-colors font-medium flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {loading ? 'Importando...' : 'Importar Contactos'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalImportarContactos;