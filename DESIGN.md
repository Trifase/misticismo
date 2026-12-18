# DESIGN.md — Observatorium Arcanum (Cyber-Mistico 3099)

> **Design System, Creative-Technical Blueprint & Playbook Operativo** per la famiglia di siti **Observatorium Arcanum** (`*.trifase.online`), aggiornato con tutte le lezioni apprese costruendo **Thema Caeleste**, **Arcana Maiora** e **Arbor Vitae**.

---

## 1. Identità Visiva, Naming Latino & Manifesto

- **Mondo Visivo**: **Esoterismo Megalitico × Cyber-Misticismo × Pixel Art d'autore (anno 3099)**. Un tempio di basalto scolpito nello spazio profondo dove l'archeologia sacra incontra un terminale quantistico-astrale (*Antikythera Mechanism × Hyper Light Drifter × Qabbalah Ermetica*).
- **Convenzione Naming (OBBLIGATORIA)**:
  - **Titolo principale in Latino arcano** in `'Cinzel Decorative'` (es. `THEMA CAELESTE`, `ARCANA MAIORA`, `ARBOR VITAE`, `ORACULUM MUTATIONUM`, `RUNAE BOREALES`, `ARS ALCHEMICA`, `HOROLOGIUM LUNARE`).
  - **Sottotitolo coerente**: `OBSERVATORIUM ARCANUM · <SPECIFICA IN LATINO>` (evitare "Osservatorio Megalitico 3D" o nomi moderni/geografici nel brand header).
  - **Navigazione incrociata (Pantheon Portals)**: ogni sito include nell'header HUD i bottoni `.pixel-btn.portal-link` (in `--abyss-blue`) verso gli altri siti della serie.
- **Cosa RIFIUTA categoricamente**:
  - Nessun gradiente viola/rosa "AI slop" standard.
  - Nessuna emoji Unicode o pack di icone generiche al posto di sprite pixel-art originali.
  - Nessuna card rettangolare piatta da dashboard SaaS generica.
  - Nessun nodo generico ("solo palle colorate"): ogni entità ha una **reliquia scolpita unica**.
  - Nessun effetto decorativo statico: ogni elemento reagisce al cursore, al suono e alla frequenza cromatica attiva.

---

## 2. Palette & Live Chroma-Sampling

### Token Base (`:root`)
```css
:root {
  --bg-void: #060708;         /* Abyssal Basalt Void — sfondo assoluto */
  --stone-deep: #0c0f11;      /* Ossidiana profonda */
  --stone-mid: #13181b;       /* Pietra scolpita */
  --stone-edge: #283236;      /* Bordo pietra */
  --stone-hi: #425258;        /* Bordo pietra attivo/hover */

  --bone: #e8e3d7;            /* Pergamena d'osso — testo primario (alto contrasto) */
  --ash: #b8c2be;             /* Lichene cenere — testo secondario (>= 7:1 su #0c0f11) */
  --jade: #3bf5b0;            /* Giada Astrale Ossidiana — accento cyber/armonico */
  --gold: #e8b84b;            /* Oro Alchemico — titoli sacri, gradi, cornici interne */
  --cinnabar: #e84a3c;        /* Cinabro / Marte — tensioni, ombre, rigore */
  --abyss-blue: #5da9e9;      /* Blu Abissale — acqua, portali cross-site, mistero */

  --active-chroma: #e8b84b;   /* LIVE CHROMA-SAMPLING: muta in tempo reale su hover/click */
}
```

### Regola del Live Chroma-Sampling
Su hover o click di qualsiasi entità (Pianeta, Arcano, Simbolo, Sephirah, Sentiero, Runa, Esagramma), `document.documentElement.style.setProperty('--active-chroma', color)` aggiorna simultaneamente:
- Il sigillo brand dell'header, la whisper bar, i bordi attivi e la barra HUD di zoom.
- La tinta della nebulosa/aurora Bayer 4×4 dello sfondo e dei raggi dei monoliti.
- Il colore dello sciame di particelle (`Hyper-Swarm`).

---

## 3. Tipografia & Gerarchia

Google Fonts (4 voci con ruoli rigidi):
1. **Display Monumentale**: `'Cinzel Decorative', Georgia, serif` (700/900)
   - `h1.brand-title`: `clamp(1.7rem, 3.1vw, 2.6rem)` con micro-split cromatico:
     `text-shadow: -2px 0 rgba(232, 74, 60, 0.35), 2px 0 rgba(59, 245, 176, 0.35);`
   - Titoli di dossier/sezione: `clamp(1.5rem, 2.4vw, 2.1rem)` in `--gold`.
2. **Pixel Header**: `'Silkscreen', monospace` — solo header di lastra (`>= 0.78rem`) e bottoni d'azione primari (`ESTRAI`, `RIVELA DA'AT`, `← TORNA`). **Mai sotto `0.75rem`** (altrimenti `C` e `O` si confondono).
3. **Telemetria / Badge / Controlli**: `'JetBrains Mono', monospace` (600/700) con `font-variant-numeric: tabular-nums` per coordinate, numeri romani, filtri, pillole e didascalie su una sola riga (`white-space: nowrap`).
4. **Corpo Editoriale / Letture Esoteriche**: `'Space Grotesk', system-ui, sans-serif` (`0.88rem–0.94rem`, `line-height: 1.55`, colore `#dcd6ca` / `--bone`).

---

## 4. Superfici, Geometria & Effetti Browser

- **Lastre Megalitiche Smussate (`.stone-slab`)**: niente `border-radius` tondo sui pannelli UI! Usare sempre `clip-path` ottagonale smussato (`12px` agli angoli):
  ```css
  clip-path: polygon(
    12px 0%, calc(100% - 12px) 0%, 100% 12px, 100% calc(100% - 12px),
    calc(100% - 12px) 100%, 12px 100%, 0% calc(100% - 12px), 0% 12px
  );
  ```
- **Regola `[hidden]` OBBLIGATORIA**: mettere sempre in cima a `src/styles.css`:
  ```css
  [hidden] { display: none !important; }
  ```
  Altrimenti `.deck-view { display: flex }` o `.inspector-view { display: flex }` sovrascrivono l'attributo HTML `hidden` bloccando i cambi vista!
- **Overlay CRT Toggleable (`#crt-overlay`)**: scanline sottili `2px/4px` (`rgba(0,0,0,0.14)`) + vignetta radiale, toggle `CRT: ON/OFF` in header.
- **Browser Surfaces**: `::selection` in `--jade` su `--bg-void`, `scrollbar-color: var(--stone-hi) var(--bg-void)`, `canvas { image-rendering: pixelated; }`.

---

## 5. Regola Ibrida: Opere Reali High-Res × Pixel Art & Carte 3D

Lezioni chiave apprese su **`Arcana Maiora`**:
1. **Faccia dell'opera MAI pixellata**: quando si mostrano carte, incisioni o opere storiche (es. *Nicolas Conver 1760* `862×1535`), impostare esplicitamente `image-rendering: auto` sull'`<img>`, lasciando pixel-art tutto ciò che circonda l'opera (sfondo, anelli, mirini, particelle, UI).
2. **Nessun bordo neon e nessun badge sopra i disegni**:
   - Rimuovere bordi colorati accesi attorno alle carte (`border: none`) e non sovrapporre mai box/numeri agli angoli dell'illustrazione (coprono i simboli!).
   - Mettere numero romano + nome sotto la carta su una sola riga (`white-space: nowrap`).
3. **Spessore fisico 3D + angoli leggermente smussati**:
   - Smussare **poco** gli angoli delle carte (`border-radius: 5px` nel mazzo, `7px` in vista zoomata) e propagare `border-radius: inherit` all'`<img>` e al retro `.card-back-slab`.
   - **CRITICO**: i 4 lati estrusi dello spessore 3D (`.card-edge-left/right/top/bottom`, texture cartoncino antico stratificato `8px` nel mazzo / `16px` in zoom) devono essere **accorciati esattamente del `border-radius`** (`top: 7px; height: calc(100% - 14px)` per i lati verticali, `left: 7px; width: calc(100% - 14px)` per quelli orizzontali), altrimenti sporgono gli angoli a 90°!
   - **Parallasse decisa in vista zoomata**: usare `perspective: 900px`, tracking su `window`, inclinazione ampia (`±20°..±27°`) e parallasse inversa sugli anelli pixel-art dietro la carta per rendere palpabile lo spessore fisico.
4. **Disposizione mazzi / collezioni**: evitare caroselli 3D orizzontali stretti dove le carte si compenetrano; preferire **stese cerimoniali visibili tutte insieme** (es. `11 + 11` leggermente arcuate) dove ogni carta è un `<button>` nativo che si inclina individualmente in 3D.
5. **Cache immagini & `.loaded`**: se un loader usa una cache delle URL risolte, aggiungere sempre `img.classList.add('loaded')` anche nel ramo cache-hit (altrimenti la carta zoomata resta a `opacity: 0`).

---

## 6. Motore 3D Pixel-Buffer, Reliquie Scolpite & OOMPHF

Lezioni chiave apprese su **`Thema Caeleste`** e **`Arbor Vitae`**:
- **Offscreen Pixel-Buffer (`scale = 2x`)**: renderizzare tutto il 3D su `bufCanvas` a metà risoluzione e compositare sul canvas visibile con `imageSmoothingEnabled = false`.
- **Mai nodi generici ("solo palle colorate")**:
  - Ogni nodo del grafo/ruota (Pianeta, Sephirah, Runa, Metallo) deve avere una **Reliquia Hi-Res `48×48` Bayer 4×4 procedurale** scolpita ad hoc (medaglione ottagonale con bordo chroma, solco nero, intarsio oro, tacche runiche e simbolo sacro unico).
  - La reliquia è visibile già sui nodi in panoramica E ingrandita croccante (`96×96` su buffer 2× = `192px` reali) nello **Zoom 3D Persistente**.
- **Formula dell'OOMPHF al click**:
  1. **`70ms` di hitstop** (freeze-frame d'anticipazione).
  2. **Micro screen-shake** (`±5..6px` a decadimento rapido).
  3. **RGB Chromatic Aberration burst** (`globalCompositeOperation = 'screen'`, offset `±3..6px`).
  4. **Doppia onda d'urto pixelata** radiale + **esplosione dello sciame Hyper-Swarm** (`96–140` boid 3D con scie di 4 frame).
  5. **Zoom 3D Persistente (`2.45×`)** con camera centrata sulla Reliquia gigante circondata da **due anelli / geometrie sacre controrotanti** (es. Esagramma di Salomone + anello runico) + barra HUD flottante **`← TORNA [ESC]`** e **`◀ PREC` / `SUCC ▶`** (frecce `←`/`→` + click fuori per uscire).

---

## 7. Sfondo Cosmico Bayer 4×4 & Silhouette Organiche

Canvas full-screen fisso a `pixelSize = 4`:
- Nebulosa radiale + tende d'aurora quantizzate via matrice **Bayer 4×4**, tinte in tempo reale da `--active-chroma`.
- Stelle con cross-glint, costellazioni, comete diagonali, braci ascendenti, monoliti di basalto.
- **Silhouette / personaggi sullo sfondo** (es. Cartomante col mantello della Morte in *Arcana Maiora*): **mai usare rettangoli grezzi per volti o cappucci**; scolpire contorni organici (cappuccio gotico a ogiva, bordo interno 3D, lineamenti velati appena accennati nella penombra, occhi luminosi che seguono il cursore).

---

## 8. Colonna Sonora Generativa Unica per Ogni Sito (Web Audio API)

Zero MP3 esterni — **100% Web Audio API**, **ON di default** (sbloccato al primo `pointerdown`/`keydown`).
**Regola d'oro: ogni sito della serie ha la propria firma musicale distinta** (mai copiare la stessa melodia!):
- **`Thema Caeleste`**: *Re Dorico / Frigio* — drone tempio `D2/A2` + campane FM + echo `540ms`.
- **`Arcana Maiora`**: *La Minore Armonico / Eolio* — pad cattedrale con LFO lento + arpeggi pizzicati di arpa/liuto + cello profondo + soffio d'aria + eco doppio.
- **`Arbor Vitae`**: *Do Lidio* — coro celeste `C2/G2/E3` + campane di cristallo con armonica `2.756×` (una nota per Sephirah) + sub-bass impact sullo zoom.
- **Futuri capitoli**:
  - *I Ching*: scala pentatonica Guqin + tintinnio metallico realistico delle 3 monete.
  - *Rune*: bordone grave stile Tagelharpa / corno nordico + colpi secchi su pietra incisa.
  - *Alchimia*: armonici vitrei d'alambicco + gong bronzeo.

---

## 9. Stack, Deploy & Checklist Homelab (`*.trifase.online`)

- **Stack**: **Vite + TypeScript vanilla** (zero framework pesanti, build in `200–450ms`, bundle `15–60 KB` gzipped).
- **Asset locali**: servire immagini high-res direttamente da `public/` (ottimizzate JPEG q86% / WebP) per caricamento istantaneo senza rate-limit esterni.
- **Deploy statico su Beelink (`192.168.1.95`)**:
  1. `npm run build`
  2. Pulire vecchi asset prima di caricare: `ssh luca@192.168.1.95 "rm -rf /home/luca/www/html/<sub.trifase.online>/assets && mkdir -p /home/luca/www/html/<sub.trifase.online>"`
  3. `scp -r dist/* luca@192.168.1.95:/home/luca/www/html/<sub.trifase.online>/`
  4. **Permessi Caddy obbligatori**: `ssh luca@192.168.1.95 "chmod -R a+rX /home/luca/www/html/<sub.trifase.online>"`
  5. Blocco Caddy in `/home/luca/docker/caddy/Caddyfile` (`root *`, `file_server`, `encode gzip zstd`), poi `/usr/bin/caddy fmt --overwrite` e `/usr/bin/caddy reload --config ... --force` (mai `caddy validate` da `luca`).
  6. Verifica HTTPS: `curl.exe -s -o NUL -w "%{http_code}" https://<sub.trifase.online>`.
  7. **Allineamento completo**: aggiornare link cross-site negli header dei siti fratelli, **Dashy** (`docker restart Dashy`), **Homepage**, `trifase.online/apps/index.html`, committare/pushare `Trifase/docker-configs` e registrare in **Veritas** (`stage.ps1`).

---

## 10. Catalogo Vivo — Observatorium Arcanum

| Sito | Dominio | Cartella (`Misticismo/`) | Focus & Meccanica 3D | Firma Audio | Stato |
|---|---|---|---|---|---|
| **THEMA CAELESTE** | `megatema.trifase.online` | `/` (root) | Astrolabio 3D effemeridi reali VSOP87 + Dual-Relic zoom + Stele PNG | Re Dorico FM Bells | LIVE |
| **ARCANA MAIORA** | `tarocchi.trifase.online` | `/tarocchi` | Stesa 11+11 + Carte high-res Conver 1760 3D con spessore + simbolismo hover + Cartomante | La Minore Arpa & Pad | LIVE |
| **ARBOR VITAE** | `arbor.trifase.online` | `/arbor` | Albero della Vita 3D (X Sephiroth + Da'at + XXII Sentieri), 11 Reliquie Hi-Res, Folgore/Serpente | Do Lidio Campane Cristallo | LIVE |
| **ORACULUM MUTATIONUM** | `iching.trifase.online` | `/iching` | 64 Esagrammi binari, lancio 3D di 3 monete bronzo, linee mobili, ruota Bagua, sfondo Azzurro Imperiale | Re Pentatonico Guqin + Monete | LIVE |
| **ARS ALCHEMICA** | `alchimia.trifase.online` | `/alchimia` | Scrivania Alchemica 3D (VII Metalli, Athanor 4 Fasi, Alambicco, Tavola Smeraldina), Forgia Sigilli Kamea PNG, sfondo Cremisi Athanor | Mi Frigio Dominante Glass Armonica | LIVE |
| **RUNAE BOREALES** | `rune.trifase.online` | `/rune` *(prossimo)* | 24 pietre runiche 3D (Elder Futhark), 3 Norne, Forgia Bindrune PNG | Bordone Nordico & Pietra | IDEA |
| **HOROLOGIUM LUNARE** | `luna.trifase.online` | `/luna` *(prossimo)* | Luna 3D in fase live al minuto, Ore Planetarie, eclissi & transiti | Notturno Lunare | IDEA |
