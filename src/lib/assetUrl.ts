/**
 * Resolves a public asset path against the app's deployment base.
 *
 * The build uses a relative base (`base: './'` in `vite.config.ts`, and
 * `VITE_BASE_PATH=./` in CI) so one artefact works at a domain root, on Vercel
 * or Netlify, and under a GitHub Pages project subpath such as
 * `/persona-3-reload-portfolio/`. Absolute `/assets/...` URLs ignore that base
 * and 404 on subpath deployments, so public assets are referenced through this
 * helper instead of being hardcoded. See `public/` for the served files.
 */
const BASE = import.meta.env.BASE_URL || '/';

export function assetUrl(path: string): string {
  return `${BASE}${path.replace(/^\/+/, '')}`;
}
