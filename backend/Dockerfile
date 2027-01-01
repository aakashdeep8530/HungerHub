# Stage 1: install production packages
FROM node:24-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .

# Stage 2: run without npm
FROM node:24-slim
RUN apt-get update && apt-get upgrade -y \
    && rm -rf /var/lib/apt/lists/* \
    && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
WORKDIR /app
RUN chown node:node /app
COPY --from=builder --chown=node:node /app .
EXPOSE 4000
USER node
CMD ["node", "server.js"]