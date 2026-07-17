# syntax=docker/dockerfile:1
FROM node:20-alpine AS base
RUN npm install -g pnpm@latest

# ── Install deps ─────────────────────────────────────────────────────────────
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY lib/db/package.json        lib/db/
COPY lib/api-zod/package.json   lib/api-zod/
COPY lib/api-spec/package.json  lib/api-spec/
COPY artifacts/discord-bot/package.json  artifacts/discord-bot/
COPY artifacts/api-server/package.json   artifacts/api-server/
RUN pnpm install --frozen-lockfile

# ── Build api-server ──────────────────────────────────────────────────────────
FROM deps AS build
WORKDIR /app
COPY . .
RUN pnpm --filter @workspace/api-server run build

# ── Final image ───────────────────────────────────────────────────────────────
FROM node:20-alpine AS runner
RUN npm install -g pnpm@latest tsx
WORKDIR /app

# Copy workspace config and node_modules
COPY --from=build /app/pnpm-workspace.yaml ./
COPY --from=build /app/node_modules        ./node_modules
COPY --from=build /app/lib                 ./lib
COPY --from=build /app/artifacts/discord-bot  ./artifacts/discord-bot
COPY --from=build /app/artifacts/api-server   ./artifacts/api-server

# Data directory (persisted via volume)
RUN mkdir -p artifacts/discord-bot/data

COPY start.sh ./
RUN chmod +x start.sh

ENV NODE_ENV=production
EXPOSE 3000
CMD ["bash", "start.sh"]
