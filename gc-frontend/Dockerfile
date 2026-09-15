# Etapa 1: Build
FROM node:22-alpine as build

# ARG permite que GitHub Actions inyecte la URL del API en tiempo de build.
# Vite la embebe en el bundle estático (VITE_* son accesibles con import.meta.env).
# En local, el .env del proyecto ya tiene VITE_API_URL=http://localhost:8000.
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

# Establecer directorio de trabajo
WORKDIR /app

# Copiar package.json y package-lock.json
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el código fuente
COPY . .

# Construir la aplicación para producción
RUN npm run build

# Etapa 2: Producción con Nginx
FROM nginx:alpine

# Copiar los archivos construidos de la etapa anterior
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar la configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer puerto 80
EXPOSE 80

# Iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]
