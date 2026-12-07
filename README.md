# nestegg web

Web client for nestegg, a tracker for every kind of investment: stocks and ETFs, collectibles, real estate, or anything else worth keeping an eye on. Prices are entered by hand and their history is shown as a chart.

The REST API lives in [nestegg-backend](https://github.com/FabianSiffert/nestegg-backend).

## Tech stack

- React, TypeScript and Vite
- TanStack Router (file-based, type-safe routing)
- TanStack Query (server state)
- Tailwind CSS and shadcn/ui
- openapi-typescript, openapi-fetch and openapi-react-query (typed API access)
- ESLint, Prettier, husky and lint-staged
- pnpm

## Getting started

Requirements: Node.js, pnpm, and a running [nestegg-backend](https://github.com/FabianSiffert/nestegg-backend) on `http://localhost:8080`.

```sh
pnpm install
pnpm dev
```

The app runs on `http://localhost:5173`. The backend's CORS configuration allows this port.

The API base URL is set through `VITE_API_BASE_URL` in `.env.development`. To override it locally, put the variable in `.env.development.local`, which git ignores.

## Scripts

| Script              | Description                                       |
| ------------------- | ------------------------------------------------- |
| `pnpm dev`          | Start the dev server                              |
| `pnpm build`        | Type-check and build for production               |
| `pnpm preview`      | Serve the production build locally                |
| `pnpm lint`         | Run ESLint                                        |
| `pnpm format`       | Format all files with Prettier                    |
| `pnpm api:update`   | Download the latest OpenAPI spec from the backend |
| `pnpm api:generate` | Generate TypeScript types from the spec           |

## API types

The API types are generated from the backend's OpenAPI spec, not written by hand. When the backend changes its API, the TypeScript compiler shows which frontend code breaks, instead of the break surfacing as a runtime bug.

1. The backend commits its spec as `openapi.json` on `main`. A backend test keeps the file up to date.
2. `pnpm api:update` downloads it to `openapi/openapi.json`.
3. `pnpm api:generate` turns it into `src/api/schema.d.ts`.
4. `src/api/client.ts` creates a typed `fetch` client (`api`) and TanStack Query hooks (`$api`) from these types.

Both the spec and the generated types are committed, so every API change shows up in a diff. Prettier ignores both files, so they always match the generator output exactly.

The workflow `.github/workflows/api-spec-sync.yml` runs both steps daily and can also be started manually. When the spec has changed, it opens or updates the pull request "Update API spec". CI runs on that pull request, so a breaking API change shows up as a failing type check or build before it is merged.

The workflow authenticates with the repository secret `SPEC_SYNC_TOKEN`, a fine-grained personal access token with write access to contents and pull requests. Pull requests created with the default `GITHUB_TOKEN` do not trigger other workflows, so CI would not run on them. The token expires; when it does, the sync fails until a new token is stored in the secret.

## Planned

- Accounts with Google sign-in

## Project structure

```
openapi/            OpenAPI spec downloaded from the backend
src/api/            Generated schema and typed API client
src/components/ui/  shadcn/ui components (source owned by this repo)
src/lib/            Shared utilities
src/routes/         File-based routes; src/routeTree.gen.ts is generated from them
```

## License

[Apache License 2.0](LICENSE)
