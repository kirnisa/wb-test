FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./
COPY src/ ./src/

RUN npm ci
RUN npm run build

# Важно: переходим в папку src для миграций
WORKDIR /app/src

CMD sh -c "cd /app && npm run migrate && cd /app && node dist/index.js"