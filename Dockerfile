# [DOCKER] Stage 1: build the React frontend

FROM node:20-alpine AS web
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY public ./public
COPY src ./src
RUN npm run build

# [DOCKER] Stage 2: run the Express server, which also serves build/
FROM node:20-alpine
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server ./
COPY --from=web /app/build /app/build
EXPOSE 5000
CMD ["node","index.js"]