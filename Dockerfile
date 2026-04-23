# Stage 1 — Install dependencies and compile TypeScript
FROM node:20-slim AS builder

WORKDIR /app

# Copy manifests first to leverage Docker layer caching for node_modules
COPY package*.json tsconfig.json ./
RUN npm ci

COPY src ./src
RUN npm run build

# ---

# Stage 2 — Lean runtime image, only compiled JS + production node_modules
FROM node:20-slim AS runner

WORKDIR /app

COPY package*.json ./
# Install only production deps — skips devDependencies (typescript, ts-node, etc.)
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/index.js"]
