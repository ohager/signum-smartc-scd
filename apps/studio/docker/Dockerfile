# syntax=docker/dockerfile:1
#
# SmartC Studio, self-hosted. Build from the repository root:
#
#   docker build -f apps/studio/docker/Dockerfile -t smartc-studio .
#   docker run --rm -p 127.0.0.1:6880:8080 smartc-studio
#
# The Studio is a static app: everything (projects, keys you enter, settings) stays in
# the browser. The container only serves the files.

# The build output is static files, the same on every platform: build once, natively.
FROM --platform=$BUILDPLATFORM oven/bun:1.4 AS build
WORKDIR /repo

# Manifests first, so the dependency layer is cached until they change.
# Every workspace's manifest must be present for --frozen-lockfile.
COPY package.json bun.lock ./
COPY apps/studio/package.json apps/studio/
COPY apps/docs/package.json apps/docs/
COPY packages/assistant-protocol/package.json packages/assistant-protocol/
COPY packages/climates/package.json packages/climates/
COPY packages/studio-mcp/package.json packages/studio-mcp/
COPY packages/studio-local/package.json packages/studio-local/
# --ignore-scripts: no git for husky here, and the docs' native deps are not needed.
RUN bun install --frozen-lockfile --ignore-scripts

COPY packages packages
COPY apps/studio apps/studio
RUN bun run --cwd apps/studio build

FROM caddy:2-alpine
COPY apps/studio/docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/studio/dist /srv
EXPOSE 8080
