# Orbit

Orbit is an Open Source and Developer Activity Explorer built with React, TypeScript, Vite, TanStack Query, and Vitest.

## Local Development

```bash
npm install
npm run dev
```

Useful commands:

```bash
npm run test -- --run
npm run test:coverage
npm run lint
npm run build
```

## Deploy To Cloudflare Pages

This project is preconfigured for Cloudflare Pages with:

- `wrangler.toml`
- `public/_redirects` for SPA routing
- deploy scripts in `package.json`

### One-time setup

1. Create a Cloudflare Pages project named `orbit`.
2. Authenticate locally:

```bash
npx wrangler login
```

3. (Optional) add environment variables in Cloudflare Pages settings:
   - `VITE_GITHUB_TOKEN` (optional, increases GitHub API rate limits)

### Deploy from local machine

```bash
npm run build:pages
npm run pages:deploy
```

### Preview dist with Cloudflare runtime locally

```bash
npm run build:pages
npm run pages:dev
```

## Notes

- Client-side routes are handled by `public/_redirects`.
- Build output directory is `dist`.
