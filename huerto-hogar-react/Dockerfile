# Etapa 1: Construir el proyecto React
FROM node:18-alpine as build
WORKDIR /app

# Allow setting the API base url at build time
ARG REACT_APP_API_BASE_URL
ENV REACT_APP_API_BASE_URL=${REACT_APP_API_BASE_URL}

COPY package.json .
# Si tienes package-lock.json, Docker lo usará para instalar versiones exactas
# COPY package-lock.json . 
RUN npm install
COPY . .
RUN npm run build

# Etapa 2: Servirlo con Nginx
FROM nginx:alpine
# IMPORTANTE: Si usas Vite la carpeta es /dist. Si usas Create React App es /build
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]