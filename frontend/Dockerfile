# Stage 1: Builder
FROM node:24-slim AS builder
WORKDIR /app
RUN apt-get update && apt-get upgrade -y \
    && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm install
COPY . .

# Stage 2: Final
FROM node:24-slim
WORKDIR /app
RUN apt-get update && apt-get upgrade -y \
    && rm -rf /var/lib/apt/lists/*
RUN chown -R node:node /app
COPY --from=builder --chown=node:node /app .
EXPOSE 5173
USER node
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]