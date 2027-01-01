# Stage 1: build the site
FROM node:24-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL
RUN npm run build

# Stage 2: serve with non-root Nginx
FROM nginxinc/nginx-unprivileged:alpine
USER root
RUN apk upgrade --no-cache \
    && printf 'server {\n  listen 5173;\n  root /usr/share/nginx/html;\n  location / {\n    try_files $uri $uri/ /index.html;\n  }\n}\n' > /etc/nginx/conf.d/default.conf
USER 101
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 5173