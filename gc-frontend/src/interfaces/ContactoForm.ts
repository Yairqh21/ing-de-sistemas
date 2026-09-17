export interface ContactoFormData {
    nombre: string;
    apellido: string;
    correo: string;
    telefono: string;
    pais: string;
    ciudad: string;
    estado: 'activo' | 'inactivo' | 'excluido';
}