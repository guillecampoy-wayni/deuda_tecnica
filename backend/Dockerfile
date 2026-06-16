FROM node:20-alpine AS builder
WORKDIR /app/backend
COPY package*.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src/ ./src/
RUN npm run build

FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache dumb-init
COPY --from=builder /app/backend/dist /app/backend/dist
COPY --from=builder /app/backend/node_modules /app/backend/node_modules
COPY --from=builder /app/backend/package.json /app/backend/package.json
COPY public /app/public
ENV NODE_ENV=production
ENV DB_PATH=/app/backend/data/deuda.db
EXPOSE 3000
VOLUME ["/app/backend/data"]
CMD ["dumb-init", "node", "backend/dist/index.js"]
