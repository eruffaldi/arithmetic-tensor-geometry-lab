FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json tsconfig.json CHANGELOG.md ./
RUN npm ci
COPY src/ ./src/
COPY scripts/ ./scripts/

# Test stage: type-check + unit tests (build halts on failure)
FROM base AS test
RUN npm test

# Builder stage
FROM base AS builder
RUN npm test && npm run build

# Dev stage: rebuild and serve dist/ on :3000
FROM base AS dev
EXPOSE 3000
CMD ["npm", "run", "dev"]
