# syntax=docker/dockerfile:1

# Bun runs TypeScript directly, so there is no build step: the image holds the
# source and the production dependencies. Keep the version in step with
# "packageManager" in package.json.
FROM oven/bun:1.4.5-slim AS deps
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
# --ignore-scripts skips "prepare" (husky), which is a dev tool and not installed here.
RUN bun install --frozen-lockfile --production --ignore-scripts

FROM oven/bun:1.4.5-slim
ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json ./
COPY src ./src
# Needed to apply migrations from the image: docker run <image> bun scripts/migrate.ts
COPY scripts/migrate.ts ./scripts/migrate.ts

# A writable place for a SQLite file. Mount a volume here and set DATABASE_URL=/data/app.sqlite.
RUN mkdir -p /data && chown bun:bun /data

USER bun
EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD ["bun", "-e", "fetch(`http://localhost:${process.env.PORT}/health`).then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

CMD ["bun", "src/index.ts"]
