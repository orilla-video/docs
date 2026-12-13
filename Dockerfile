ARG NODE_IMAGE=docker.io/library/node:22.23.1-trixie-slim@sha256:4653dc205e772d0200f195ff333fe45157c5aa19385eab098f2af0517f982498
ARG NGINX_IMAGE=docker.io/library/nginx:1.28-alpine@sha256:a8b39bd9cf0f83869a2162827a0caf6137ddf759d50a171451b335cecc87d236

FROM ${NODE_IMAGE} AS build
ARG PNPM_VERSION=11.26.0
ENV CI=true ASTRO_TELEMETRY_DISABLED=1
WORKDIR /build
RUN npm install --global pnpm@${PNPM_VERSION}
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY astro.config.mjs tsconfig.json ./
COPY public ./public
COPY src ./src
COPY schema/openapi.json ./schema/openapi.json
ARG PUBLIC_SITE_URL=http://127.0.0.1:5180
ARG PUBLIC_DOCS_URL=http://127.0.0.1:5181
ARG PUBLIC_APP_URL=http://127.0.0.1:5178
ARG PUBLIC_API_URL=http://127.0.0.1:4321
RUN pnpm build

FROM ${NGINX_IMAGE} AS public-site
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /build/dist /usr/share/nginx/html
COPY LICENSE TRADEMARKS.md NOTICES.md /usr/share/doc/orilla/
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
