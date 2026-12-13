# Orilla documentation

This independent Astro and Starlight project contains the guides and API reference for [Orilla Core](https://github.com/orilla-video/orilla). The [landing page](https://github.com/orilla-video/site) lives in its own repository. Building the documentation requires only this checkout.

## Run locally

Use Node.js 22.23.1 and pnpm 11.26.0. With Node installed, you can install the pinned package manager with `npm install --global pnpm@11.26.0`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local guides](http://127.0.0.1:5181). Edit English content in `src/content/docs/`. Existing filenames may be in Spanish. Preserve public slugs and redirects when moving pages. Sidebar entries live in `astro.config.mjs`.

Run `pnpm check` and `pnpm build` before submitting changes. Stop the development server and run `pnpm preview` to inspect the generated pages, search and API reference.

## Search and stable URLs

After `pnpm build`, run `pnpm test` to check canonical links, metadata, redirects, sitemaps and the published schema. The site serves `/robots.txt`, `/sitemap-index.xml` and a plain-text guide directory at `/llms.txt`. Set `PUBLIC_DOCS_URL` to the production origin before building.

Keep the public slugs in guide frontmatter stable. Record older paths in `src/lib/guide-redirects.json`. API pages use the method and path, such as `/api/operations/get-v1-quotas/`. The legacy URL table in `src/lib/legacy-api-urls.json` preserves the original paths. If an operation is retired, map its former URLs to a relevant replacement before removing it from the table.

The build generates static redirect pages with `noindex` and a matching Nginx map in `.local/redirects.map`. The container issues HTTP 301 redirects. When using a different host, configure permanent redirects there as well.

## Update the API reference

The reference builds from [schema/openapi.json](schema/openapi.json). Core owns the server and exporter. When updating this snapshot, use the generated schema for the corresponding Core revision. Review the diff for private data and verify the generated pages. A live API and database are unnecessary for this build.

The [sync workflow](.github/workflows/sync-api.yml) checks Core's `main` branch hourly and supports **Run workflow** in GitHub Actions. When `docs/openapi.json` changes, the workflow checks and builds the guides before committing only the updated snapshot. The commit references the exact Core revision. A failed check leaves the previous reference intact.

## Set public links

Copy [.env.example](.env.example) to `.env` for local overrides. Use public origins without paths or trailing slashes. Astro embeds these URLs at build time. Never place credentials in them. Rebuild after changing a URL.

| Build variable | Destination |
| --- | --- |
| `PUBLIC_DOCS_URL` | This documentation site |
| `PUBLIC_SITE_URL` | Landing page |

The documentation serves its own `/openapi.json` from the checked-in schema. Keep dashboard and API addresses specific to each installation out of public links.

## Deploy

Changes on `main` deploy independently to [orilla-docs.orbicloud.app](https://orilla-docs.orbicloud.app/) through a signed GitHub push webhook to Coolify. Forks need their own deployment configuration.

Publish `dist/` at the domain root or build the Nginx image. In Coolify, use the Dockerfile build pack, repository root as the build context, `/Dockerfile`, and container port 80. Supply both origins as **build arguments**. The container build ignores local environment files.

```sh
docker build --target public-site -t orilla-docs \
  --build-arg PUBLIC_DOCS_URL=https://docs.example.com \
  --build-arg PUBLIC_SITE_URL=https://www.example.com .
docker run --rm -p 127.0.0.1:8081:80 orilla-docs
```

Replace the example origins before deploying. Test the home page, search, a nested guide and the API reference.

## Licensing

[AGPL-3.0-only](LICENSE). The [Orilla marks](TRADEMARKS.md) are reserved. See [third-party notices](NOTICES.md).
