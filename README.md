# Orilla documentation

This independent Astro and Starlight project contains the guides and API reference for [Orilla Core](https://github.com/orilla-video/orilla). The [landing page](https://github.com/orilla-video/site) lives in its own repository. Building the documentation requires only this checkout.

## Run locally

Use Node.js 22.23.1 and pnpm 11.26.0. With Node installed, you can install the pinned package manager with `npm install --global pnpm@11.26.0`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local guides](http://127.0.0.1:5181). Edit English content in `src/content/docs/`. Existing filenames may be in Spanish. Preserve public slugs and redirects when moving pages. Sidebar entries and redirects live in `astro.config.mjs`.

Run `pnpm check` and `pnpm build` before submitting changes. Stop the development server and run `pnpm preview` to inspect the generated pages, search and API reference.

## Update the API reference

The reference builds from [schema/openapi.json](schema/openapi.json). Core owns the server and exporter. When updating this snapshot, use the generated schema for the corresponding Core revision. Review the diff for private data and verify the generated pages. A live API and database are unnecessary for this build.

The [sync workflow](.github/workflows/sync-api.yml) checks Core's `main` branch hourly and supports **Run workflow** in GitHub Actions. When `docs/openapi.json` changes, the workflow checks and builds the guides before committing only the updated snapshot. The commit references the exact Core revision. A failed check leaves the previous reference intact.

## Set public links

Copy [.env.example](.env.example) to `.env` for local overrides. Use public origins without paths or trailing slashes. Astro embeds these URLs at build time. Never place credentials in them. Rebuild after changing a URL.

| Build variable | Destination |
| --- | --- |
| `PUBLIC_DOCS_URL` | This documentation site |
| `PUBLIC_SITE_URL` | Landing page |
| `PUBLIC_APP_URL` | Core dashboard |
| `PUBLIC_API_URL` | Core API for Swagger and OpenAPI links |

The defaults target native development. For a default local Compose installation, set both dashboard and API origins to `http://127.0.0.1:18080`.

## Deploy

Changes on `main` deploy independently to [orilla-docs.orbicloud.app](https://orilla-docs.orbicloud.app/) through a signed GitHub push webhook to Coolify. Forks need their own deployment configuration.

Publish `dist/` at the domain root or build the Nginx image. In Coolify, use the Dockerfile build pack, repository root as the build context, `/Dockerfile`, and container port 80. Supply all four origins as **build arguments**. The container build ignores local environment files.

```sh
docker build --target public-site -t orilla-docs \
  --build-arg PUBLIC_DOCS_URL=https://docs.example.com \
  --build-arg PUBLIC_SITE_URL=https://www.example.com \
  --build-arg PUBLIC_APP_URL=https://video.example.com \
  --build-arg PUBLIC_API_URL=https://video.example.com .
docker run --rm -p 127.0.0.1:8081:80 orilla-docs
```

Replace the example origins before deploying. Test the home page, search, a nested guide and the API reference.

## Licensing

[AGPL-3.0-only](LICENSE). The [Orilla marks](TRADEMARKS.md) are reserved. See [third-party notices](NOTICES.md).
