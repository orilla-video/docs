---
title: Run Orilla locally
description: Prepare PostgreSQL, storage, API, workers, and dashboard for development.
slug: local-development
---

To run a video library with one command, follow the [Docker Compose guide](/deployment/). The steps below are for developing [Orilla Core](https://github.com/orilla-video/orilla) with native tools.

Start in a dedicated Core checkout. Use Node.js 22.23.1, pnpm 11.26.0, FFmpeg and FFprobe with libx264 and AAC, and Podman Compose or Docker Compose. Use disposable volumes and a unique project name. Clear database, storage and administration settings from your shell before starting.

## Prepare the environment

```sh
pnpm install --frozen-lockfile
pnpm setup:local
podman-compose --env-file .local/compose.env -p orilla-dev up -d
# Wait for PostgreSQL and SeaweedFS before continuing.
pnpm migrate
pnpm bootstrap
pnpm bootstrap:dashboard
```

With Docker, replace the infrastructure command with `docker compose --env-file .local/compose.env -p orilla-dev up -d`. Wait for PostgreSQL and SeaweedFS to be available before migrating.

Run `bootstrap` once for initial setup. Each call creates a new workspace. `bootstrap:dashboard` preserves an existing account and stores initial credentials under `.local/` with restricted permissions.

## Start the services

Open a terminal for each process in the Core root.

```sh
pnpm dev:api
```

```sh
pnpm dev:worker
```

```sh
pnpm dev:web
```

To deliver webhooks, also start `pnpm dev:webhooks`. The API and workers read the generated local configuration. Use the API origin on port 4321 for SDK requests.

## Local addresses

| Service | Address |
| --- | --- |
| Dashboard | `http://127.0.0.1:5178` |
| API | `http://127.0.0.1:4321` |
| API Swagger | `http://127.0.0.1:4321/docs` |

## Work on the public websites

The [landing page](https://github.com/orilla-video/site) and [documentation](https://github.com/orilla-video/docs) are separate Astro repositories. Both use Node.js 22.23.1 and pnpm 11.26.0. Each contains its own lockfile, assets and Dockerfile. You can build either project without running Core.

Clone the project you want to edit. Run the following commands in that repository's root.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm build
pnpm dev
```

The landing page uses `http://127.0.0.1:5180` and the documentation uses `http://127.0.0.1:5181`. The default links target a native Core checkout. To link to a different installation, copy that project's `.env.example` to `.env` and set the public origins. For a standard local Compose installation, use `http://127.0.0.1:18080` for both the dashboard and API.

## When finished

Stop processes with Ctrl+C. `podman-compose --env-file .local/compose.env -p orilla-dev down` stops the infrastructure and preserves volumes. Do not add `-v` if you need to keep the data.

Files under `.local/` contain private configuration and credentials. Do not include them in commits, screenshots, or public documentation.
