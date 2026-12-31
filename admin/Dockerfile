# Stage 1: Builder
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Stage 2: Final
FROM node:24-alpine
WORKDIR /app
RUN chown -R node:node /app
COPY --from=builder --chown=node:node /app .
EXPOSE 5174
USER node
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5174"]