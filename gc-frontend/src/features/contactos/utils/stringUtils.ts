export function getIniciales(nombre: string, apellido: string) {
    return `${nombre?.[0] || ''}${apellido?.[0] || ''}`.toUpperCase();
};
