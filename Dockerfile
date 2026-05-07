FROM oven/bun:1.3.12-debian AS builder

WORKDIR /app

COPY package.json package-lock.json bun.lockb* ./
RUN bun install --frozen-lockfile 2>/dev/null || bun install

COPY . .
RUN bun run build

FROM node:20-bookworm-slim

RUN apt-get update && \
    apt-get install -y --no-install-recommends git ca-certificates && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=builder /app/bin /app/bin
COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/package.json /app/package.json

RUN npm install --production --ignore-scripts 2>/dev/null || true && \
    chmod +x /app/bin/cnb.js

ENTRYPOINT ["node", "/app/bin/cnb.js"]
