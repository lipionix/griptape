# Deploy

Hosting undecided. `dist/` is plain static files and must run on any static host: InfinityFree (FTP), Vercel, Cloudflare Pages, a VPS. Deploying needs owner approval.

## Build
```
SITE_URL=https://<final-origin> RELEASE=1 pnpm verify
# Project subpath (e.g. GitHub Pages):
SITE_URL=https://lipionix.github.io BASE_PATH=/griptape RELEASE=1 pnpm verify
```
- `SITE_URL` enables canonical, hreflang, `og:url`, `og:image`, `twitter:image`, JSON-LD and `sitemap.xml`. Unset = omitted (fine locally); `sitemap.xml` is then an empty urlset.
- `BASE_PATH` prefixes all routes, fonts and static assets for subpath hosts (e.g. `/griptape`); if unset, any non-root pathname in `SITE_URL` is used.
- `RELEASE=1` makes leftover `TODO(owner)` fail `check:dist`.

## Host requirements (all hosts)
- Serve `dist/` as the web root. Directory URLs end in `/` (`/en/` -> `/en/index.html`).
- `/404.html` as the not-found page (most hosts pick it up automatically).
- No redirects, headers, `.htaccess` or functions are required. `/` is a static picker page.
- HTTPS required (brief).

## Per host
| Host | Steps |
|---|---|
| GitHub Pages | enable Settings -> Pages -> Source: GitHub Actions; `.github/workflows/deploy.yml` builds with `SITE_URL` + `BASE_PATH` from `configure-pages` and deploys `dist/` |
| InfinityFree | upload the contents of `dist/` into `htdocs/` (File Manager or FTP client). Never commit FTP credentials |
| Vercel / Cloudflare Pages | build command `pnpm build`, output `dist`, Node >= 22.23.4, env `SITE_URL` |
| VPS | copy `dist/` to the web root of Caddy/nginx |

## After deploy (manual)
- Open `/`, `/en/`, `/kk/`, `/ru/`, a bad URL: correct page, HTTPS lock, fonts load, Kazakh letters render.
- No host-injected scripts break the console (free hosts sometimes inject).
- Record URL, commit, date in `docs/release.md` (at v1.0.0).

## Rollback
Re-upload the `dist/` built from the previous tag (`git checkout vX.Y.Z && pnpm build`).
