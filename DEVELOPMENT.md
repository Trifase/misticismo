# DEVELOPMENT.md — Observatorium Arcanum (`Trifase/misticismo`)

Technical guide for developers and AI agents maintaining the **Observatorium Arcanum** monorepo. For visual tokens, typography, Live Chroma-Sampling, and audio signature rules, see [DESIGN.md](./DESIGN.md).

## 1. Repository Layout

This repository contains three independent **Vite 6 + vanilla TypeScript** static web applications sharing a unified cyber-mystic design system:

| App | Path | Live Domain | Dev / Preview Ports | Key Modules |
|---|---|---|---|---|
| **Thema Caeleste** | `/` (root) | `https://megatema.trifase.online` | `5179` / `4179` | `src/astro/{ephemeris,cities,lore}.ts` (`astronomy-engine`), `src/pixel/{astrolabe,hires,sprites,backdrop,audio}.ts` |
| **Arcana Maiora** | `/tarocchi` | `https://tarocchi.trifase.online` | `5180` / `4180` | `tarocchi/src/tarot/{arcana,arcanaPart1,arcanaPart2,imageLoader}.ts`, `tarocchi/public/cards/*.jpg`, `tarocchi/src/ui/{deckView,inspectorView}.ts` |
| **Arbor Vitae** | `/arbor` | `https://arbor.trifase.online` | `5181` / `4181` | `arbor/src/kabbalah/treeData.ts`, `arbor/src/pixel/{treeCanvas,sephirahRelics,sigil,backdrop,audio}.ts` |

## 2. Local Development & Build

Each app has its own `package.json` and `node_modules/` and builds with `tsc --noEmit && vite build` to its local `dist/` folder:

```powershell
# Thema Caeleste (root)
npm install
npm run dev      # http://localhost:5179
npm run build

# Arcana Maiora (/tarocchi)
cd tarocchi
npm install
npm run dev      # http://localhost:5180
npm run build

# Arbor Vitae (/arbor)
cd arbor
npm install
npm run dev      # http://localhost:5181
npm run build
```

## 3. Static Deployment to Beelink (`192.168.1.95`)

All three observatories are served directly as static sites by **Caddy** (`file_server` + `encode gzip zstd`, no Basic Auth):

- `megatema.trifase.online` -> `/home/luca/www/html/megatema.trifase.online`
- `tarocchi.trifase.online` -> `/home/luca/www/html/tarocchi.trifase.online`
- `arbor.trifase.online` -> `/home/luca/www/html/arbor.trifase.online`

Deploy steps for any updated app:
1. Run `npm run build` in that app's directory.
2. Clean stale hashed assets and upload `dist/*`:
   ```powershell
   ssh luca@192.168.1.95 "rm -rf /home/luca/www/html/<sub.trifase.online>/assets && mkdir -p /home/luca/www/html/<sub.trifase.online>"
   scp -r dist/* luca@192.168.1.95:/home/luca/www/html/<sub.trifase.online>/
   ssh luca@192.168.1.95 "chmod -R a+rX /home/luca/www/html/<sub.trifase.online>"
   ```
3. Verify `curl.exe -s -o NUL -w "%{http_code}" https://<sub.trifase.online>` returns `200`.

## 4. Infrastructure & Cross-Site Alignment

- **Pantheon Portals**: Each app's `index.html` links to the other two observatories via `.pixel-btn.portal-link`.
- **Homelab Sync**: Keep `/home/luca/docker/caddy/Caddyfile`, `/home/luca/docker/dashy/dashy-config.yml`, `/home/luca/docker/homepage/config/services.yaml`, and `/home/luca/www/html/trifase.online/apps/index.html` aligned, commit/push `Trifase/docker-configs`, and log changes in Veritas.
