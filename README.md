# Observatorium Arcanum — Misticismo

A cohesive trilogy of 3D pixel-art cyber-mystic web observatories built with **Vite + vanilla TypeScript**, procedural **Bayer 4×4 pixel-art canvases**, **3D parallax engines**, and **100% Web Audio API generative soundscapes** — unified by [DESIGN.md](./DESIGN.md).

## Live Observatories

| Observatory | Live URL | Directory | Highlights |
|---|---|---|---|
| **THEMA CAELESTE** | https://megatema.trifase.online | `/` | 3D pixel-art Natal Chart Astrolabe with real VSOP87/ELP2000 ephemerides (`astronomy-engine`), Dual-Relic Hi-Res zoom, Alchemical Diagnosis, and PNG Stele export |
| **ARCANA MAIORA** | https://tarocchi.trifase.online | `/tarocchi` | Ceremonial 11+11 spread of the XXII Major Arcana (*Nicolas Conver 1760* high-res cards with physical 3D thickness, crisp un-pixelated faces, cursor-driven interactive symbolism, and hooded Death-cloak Cartomante backdrop) |
| **ARBOR VITAE** | https://arbor.trifase.online | `/arbor` | Interactive 3D Kabbalistic Tree of Life with 11 bespoke `48×48` pixel-art Sephiroth relics (including hidden Da'at), 22 Hebrew Paths bridging to *Arcana Maiora*, Lightning Flash & Serpent flows, and 3D relic zoom |
| **ORACULUM MUTATIONUM** | https://iching.trifase.online | `/iching` | 3D pixel-art I Ching with 3 spinning ancient bronze coins, all 64 King Wen Hexagrams, live moving-line transformation, 3D Bagua Wheel, Imperial Azure Bayer backdrop, and D Pentatonic Guqin Web Audio |
| **ARS ALCHEMICA** | https://alchimia.trifase.online | `/alchimia` | Interactive 3D Alchemist's Desk (7 Planetary Metal flasks, Athanor 4-stage Magnum Opus, Alembic, Tabula Smaragdina, Open Grimoire), Kamea Magic Square Sigil Forge with PNG export, Crimson Furnace backdrop, and Glass Armonica Web Audio |

## Local Development

Each observatory is an independent Vite + TypeScript app:

```bash
# Thema Caeleste (port 5179)
npm install && npm run dev

# Arcana Maiora (port 5180)
cd tarocchi && npm install && npm run dev

# Arbor Vitae (port 5181)
cd arbor && npm install && npm run dev
```

## Design System

See [DESIGN.md](./DESIGN.md) for the complete visual manifesto, palette tokens, Live Chroma-Sampling rules, 3D card thickness math, OOMPHF interaction patterns, Web Audio signatures, and Beelink/Caddy deploy checklist.
