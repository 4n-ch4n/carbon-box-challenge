# Dockerfile de DESARROLLO, no de produccion: docker-compose.yml monta el
# codigo fuente como bind mount y corre `pnpm dev` (next dev) para
# hot-reload. Esta imagen solo instala dependencias.
FROM node:22-alpine
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.30.3 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 3000

CMD ["pnpm", "dev"]
