import { useState, useEffect } from "react";
import { X, UserPlus, Save } from "lucide-react";
import { contactoService } from "../../../services/contactoService";
import type { Contacto } from "../../../interfaces";
import type { ContactoFormData } from "../../../interfaces/ContactoForm";
import { notify } from "../../../utils/notify";

interface FormModalContactoProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    contacto?: Contacto | null;
}

const FormModalContacto = ({ isOpen, onClose, onSuccess, contacto }: FormModalContactoProps) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<ContactoFormData>({
        nombre: "",
        apellido: "",
        correo: "",
        telefono: "",
        pais: "",
        ciudad: "",
        estado: 'activo'
    });

    useEffect(() => {
        if (isOpen) {
            if (contacto) {
                setFormData({
                    nombre: contacto.nombre || "",
                    apellido: contacto.apellido || "",
                    correo: contacto.correo || "",
                    telefono: contacto.telefono || "",
                    pais: contacto.pais || "",
                    ciudad: contacto.ciudad || "",
                    estado: contacto.estado || "activo"
                });
            } else {
                setFormData({
                    nombre: "",
                    apellido: "",
                    correo: "",
                    telefono: "",
                    pais: "",
                    ciudad: "",
                    estado: "activo"
                });
            }
        }
    }, [isOpen, contacto]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (contacto) {
                await contactoService.update(contacto.id, formData);
                notify('success', "Contacto actualizado correctamente");
            } else {
                await contactoService.create(formData);
                notify("success","Contacto creado correctamente");
            }
            onSuccess();
            onClose();
        } catch (error) {
            notify("error",`Error al ${contacto ? 'actualizar' : 'crear'} el contacto`);
            console.error("Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) onClose();
    };

    if (!isOpen) return null;

    return (
        <div 
            onClick={handleBackdropClick}
            className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
        >
            <div className="bg-surface rounded-2xl shadow-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                            <UserPlus className="w-4 h-4 text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-text">
                                {contacto ? 'Editar Contacto' : 'Nuevo Contacto'}
                            </h2>
                            <p className="text-sm text-text-secondary">
                                {contacto ? 'Actualiza la información del contacto' : 'Agrega un nuevo contacto a tu lista'}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-text-secondary hover:bg-border-light rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {/* Nombre */}
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                                Nombre *
                            </label>
                            <input
                                type="text"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                placeholder="Juan"
                                required
                                className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                            />
                        </div>

                        {/* Apellido */}
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                                Apellido *
                            </label>
                            <input
                                type="text"
                                name="apellido"
                                value={formData.apellido}
                                onChange={handleChange}
                                placeholder="Pérez"
                                required
                                className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">
                            Email *
                        </label>
                        <input
                            type="email"
                            name="correo"
                            value={formData.correo}
                            onChange={handleChange}
                            placeholder="juan@ejemplo.com"
                            required
                            className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                        />
                    </div>

                    {/* Teléfono */}
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">
                            Teléfono
                        </label>
                        <input
                            type="text"
                            name="telefono"
                            value={formData.telefono}
                            onChange={handleChange}
                            placeholder="+1 234 567 8900"
                            className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* País */}
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                                País
                            </label>
                            <input
                                type="text"
                                name="pais"
                                value={formData.pais}
                                onChange={handleChange}
                                placeholder="México"
                                className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                            />
                        </div>

                        {/* Ciudad */}
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-text-secondary mb-1">
                                Ciudad
                            </label>
                            <input
                                type="text"
                                name="ciudad"
                                value={formData.ciudad}
                                onChange={handleChange}
                                placeholder="Ciudad de México"
                                className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                            />
                        </div>
                    </div>

                    {/* Estado */}
                    <div>
                        <label className="block text-sm font-medium text-text-secondary mb-1">
                            Estado
                        </label>
                        <select
                            name="estado"
                            value={formData.estado}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-input-border bg-input-bg text-text rounded-lg outline-none focus:border-input-focus focus:ring-2 focus:ring-primary-light transition-all duration-200"
                        >
                            <option value="activo">Activo</option>
                            <option value="inactivo">Inactivo</option>
                            <option value="excluido">Excluido</option>
                        </select>
                    </div>

                    {/* Botones */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 px-4 py-2 border border-border text-text-secondary rounded-lg hover:bg-border-light hover:text-text disabled:opacity-50 transition-all duration-200"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-hover hover:shadow-md disabled:opacity-50 transition-all duration-200 flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            {contacto ? 'Actualizar' : 'Guardar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FormModalContacto;