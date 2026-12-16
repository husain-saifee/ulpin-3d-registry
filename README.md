<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.png" />
  <img alt="3D ULPIN Registry banner illustrating the 18-character vertical identifier schema" src="assets/hero-dark.png" width="100%" />
</picture>

# 3D ULPIN — Vertical Property Registry

**Deterministic 18-character floor and room identifiers over an offline-first 2D cadastral plan and orthographic 3D stack.**

[![CI](https://img.shields.io/github/actions/workflow/status/husain-saifee/ulpin-3d-registry/ci.yml?branch=main&style=flat-square&labelColor=161b22)](https://github.com/husain-saifee/ulpin-3d-registry/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/github/license/husain-saifee/ulpin-3d-registry?style=flat-square&color=9c3d2e&labelColor=161b22)](LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/husain-saifee/ulpin-3d-registry?style=flat-square&color=58a6ff&labelColor=161b22)](https://github.com/husain-saifee/ulpin-3d-registry/commits/main)
[![Repo Size](https://img.shields.io/github/repo-size/husain-saifee/ulpin-3d-registry?style=flat-square&color=8b949e&labelColor=161b22)](https://github.com/husain-saifee/ulpin-3d-registry)
<br />
![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776ab?style=flat-square&logo=python&logoColor=white&labelColor=161b22)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115.6-009688?style=flat-square&logo=fastapi&logoColor=white&labelColor=161b22)
![React 19](https://img.shields.io/badge/React-19.1-20232a?style=flat-square&logo=react&logoColor=61dafb&labelColor=161b22)
![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-5.6-396cb0?style=flat-square&labelColor=161b22)
![CesiumJS](https://img.shields.io/badge/CesiumJS-1.126-6cad37?style=flat-square&labelColor=161b22)

</div>

## Contents

- [What and Why](#what-and-why)
- [Product Preview](#product-preview)
- [Features](#features)
- [Architecture](#architecture)
- [Quickstart](#quickstart)
- [Usage and Identifier Format](#usage-and-identifier-format)
- [Configuration](#configuration)
- [Repository Layout](#repository-layout)
- [Testing](#testing)
- [Honest Roadmap and Limitations](#honest-roadmap-and-limitations)
- [Tech Stack and Attribution](#tech-stack-and-attribution)
- [Contributing and License](#contributing-and-license)

## What and Why

India's 14-character ULPIN (Bhu-Aadhaar) identifies a 2D land parcel but stops at the building footprint, leaving multi-storey flats and commercial suites without a shared vertical address. This prototype extends the base parcel code by four digits (`floor` + `room`) to deterministically subdivide cached OpenStreetMap buildings into tiled unit volumes with synthetic ownership ledgers[^1]. Every identifier is computed offline from local geometry and administrative bounds, requiring no Cesium ion token or live geocoder on the request path.

> [!IMPORTANT]
> **Simulated demonstration data only.** Official ULPINs are issued by state revenue departments from surveyed cadastral records under DILRMP. All identifiers, owner names, masked Aadhaar references (`XXXX-XXXX-NNNN`), encumbrances, and transactions in this repository are fabricated for prototyping and tagged with `is_simulated: true`.

## Product Preview

| 2D Cadastral Plan Sheet (`MapViewer`) | 3D Orthographic Axonometric (`CesiumViewer`) |
| :---: | :---: |
| ![2D cadastral plan view over Bengaluru showing 50 cached building footprints and ULPIN lookup panel](assets/plan-view.png) | ![3D orthographic exploded stack of One Trade Tower highlighting Floor 04 Room 01 and its 18-character ownership card](assets/axonometric-view.png) |
| *50 cached Bengaluru footprints rendered immediately over paper ground, with optional OpenFreeMap street linework underneath.* | *Exploded isometric floor stack with lifted unit callout, dimensioned 18-character ULPIN plate, and synthetic title ledger.* |

<div align="center">
  <img src="assets/demo-explode.gif" alt="Interactive walkthrough of looking up a 3D ULPIN, exploding the orthographic stack, and re-assembling floors" width="90%" />
  <br />
  <sub>Real browser capture: looking up <code>KA05015FJQRH2Q0401</code> switches to the 3D orthographic stack and toggles exploded/assembled levels.</sub>
</div>

## Features

- **Offline-first 2D parcel picking**: `POST /api/building/select` resolves map clicks against a Shapely `STRtree` spatial index over [buildings.geojson](backend/data/demo_city/buildings.geojson) with a ~30 m fingertip tolerance.
- **Deterministic 18-character ULPIN v2**: hashes rounded building centroids (`COORD_PRECISION = 6`) via `blake2b` into an 8-character ambiguity-safe alphabet (`34^8` combinations) plus 2-digit floor and room extensions.
- **Exact floor-plate tiling**: projects footprints into local metre space, subdivides into `~80 m²` grids (capped at 6 units per floor), and absorbs undersized slivers (`< 15 m²`) into adjacent neighbours without gaps or overlaps.
- **14- and 18-character validation & lookup**: `GET /api/validate/{ulpin}` distinguishes malformed strings from valid-but-unregistered IDs and registered 2D/3D parcels, opening matched buildings and units directly in the UI.
- **Zero-token 3D orthographic viewer**: renders staggered exploded floor volumes and per-unit extrusions in CesiumJS with the globe disabled and keyboard/reduced-motion preferences respected.

## Architecture

```mermaid
flowchart LR
  subgraph Client["Frontend (React 19 + Vite)"]
    MV["MapViewer (MapLibre GL)<br/>Offline paper + parcels"]
    CV["CesiumViewer (CesiumJS)<br/>Orthographic exploded stack"]
    UI["UlpinLookup · FloorSelector<br/>UnitGrid · OwnershipCard"]
  end

  subgraph API["Backend (FastAPI + SQLAlchemy)"]
    RT["Routers<br/>buildings · floors · units"]
    UG["ulpin_generator.py<br/>blake2b 2D/3D IDs + parser"]
    FS["floor_segmenter.py<br/>Metre-space grid + sliver merge"]
    OS["osm_service.py<br/>STRtree over cached GeoJSON"]
  end

  subgraph OfflineData["Offline Data & Seed"]
    GJ["buildings.geojson<br/>(50 buildings)"]
    AR["admin_regions.json<br/>(LGD-shaped demo codes)"]
    DB[("SQLite Register<br/>4,899 units · 7,547 tx")]
    PF["scripts/prefetch_osm.py<br/>(Dev-only Overpass fetch)"]
  end

  MV -->|Click lat/lon| RT
  UI -->|Lookup / Select| RT
  RT -->|Floors & Units| CV
  RT --> UG
  RT --> OS
  FS --> UG
  OS --> GJ
  UG --> AR
  RT --> DB
  PF -.->|Pre-fetched once| GJ
```

<details>
<summary>What changed in the ULPIN v2 repair & hardening pass (see <a href="CHANGELOG.md">CHANGELOG.md</a>)</summary>

```diff
- KA 05 ... (v1 4-digit plot hash, 10,000-slot collision risk + unit type in ID)
+ KA 05 01 5FJQRH2Q 04 01   (v2 8-char blake2b building code + 2-digit floor + 2-digit room)

- MapLibre waited on external OpenFreeMap TileJSON before loading clickable footprints
+ Offline paper style mounts parcels & click handlers first; street tiles attach asynchronously
```

</details>

## Quickstart

**Prerequisites**: Python `3.11+` (tested on `3.13.1`), Node.js `20+` (tested on `v22.13.1`).

1. **Create a virtual environment and install backend dependencies**:
   ```powershell
   # Windows PowerShell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\python -m pip install -r requirements.txt
   ```
   ```bash
   # Linux / macOS
   cd backend
   python3 -m venv .venv
   .venv/bin/python -m pip install -r requirements.txt
   ```

2. **Start the API server** (auto-initializes and seeds the SQLite register on first boot if empty, or run `.venv\Scripts\python -m database.seed_data` explicitly):
   ```powershell
   .\.venv\Scripts\python -m uvicorn main:app --port 8000
   ```

3. **Install frontend dependencies and start the Vite dev server** (in a second terminal):
   ```powershell
   cd frontend
   npm ci
   npm run dev
   ```

4. Open <http://127.0.0.1:5173> (the dev server proxies `/api` to `127.0.0.1:8000`; interactive Swagger docs live at <http://127.0.0.1:8000/docs>).

> [!TIP]
> To inspect CLI options for curating a different Overpass bounding box during development, run `.\.venv\Scripts\python scripts\prefetch_osm.py --help` inside `backend/`.

## Usage and Identifier Format

Every 3D ULPIN concatenates six contiguous segments (18 characters total) with an alphabet of $34$ symbols (`0-9`, `A-Z` omitting `I` and `O`) for the building hash, yielding:

$$34^8 = 1{,}785{,}793{,}904{,}896 \approx 1.79 \times 10^{12} \text{ building codes}$$

| Segment | Width | Charset | Example | Meaning |
| :--- | :---: | :--- | :--- | :--- |
| State | 2 | `A-Z` | `KA` | Alpha state code from [admin_regions.json](backend/data/admin_regions.json) |
| District | 2 | `0-9` | `05` | District/taluk code (`05` = Bengaluru Urban demo region) |
| Area | 2 | `0-9` | `01` | Area/zone code (`99` outside mapped demo bounding boxes) |
| Building | 8 | `0-9A-HJ-NP-Z` | `5FJQRH2Q` | `blake2b` digest of centroid rounded to 6 decimals |
| Floor | 2 | `0-9` | `04` | 0-indexed level (`00` = Ground, `00`–`99`) |
| Room | 2 | `0-9` | `01` | 1-based sequence within the floor (`01`–`99`) |

Use the **ULPIN Lookup** input in the right-hand panel or call the REST API directly (press <kbd>Enter</kbd> after typing an ID to submit):

```powershell
# PowerShell — validate an 18-character registered unit ULPIN
Invoke-RestMethod http://127.0.0.1:8000/api/validate/KA05015FJQRH2Q0401
```

```bash
# POSIX — same check with curl
curl -s http://127.0.0.1:8000/api/validate/KA05015FJQRH2Q0401
```

![Terminal verification showing deterministic database seeding, passing backend/frontend tests, and live JSON output from /api/validate](assets/cli-verify.png)

![Measured dataset breakdown across 50 cached Bengaluru buildings, 4,899 seeded units, and 7,547 ownership transactions](assets/dataset-distribution.png)

## Configuration

Copy [.env.example](.env.example) to `.env` if you need non-default ports or storage paths.

| Variable | Default | Scope | Purpose |
| :--- | :--- | :--- | :--- |
| `ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Backend | Comma-separated CORS origins permitted by FastAPI |
| `ULPIN_DB_PATH` | `backend/data/database.db` | Backend | Optional override path for the SQLite ownership register |
| `VITE_API_URL` | `""` (dev proxy `http://127.0.0.1:8000`) | Frontend | Optional API base URL when serving frontend outside Vite proxy |

## Repository Layout

```text
.
├── .github/                  # CI workflow, Dependabot, and issue/PR templates
├── assets/                   # Verified screenshots, dataset chart, CLI capture, and branding
├── backend/
│   ├── data/                 # Static admin_regions.json and pre-fetched buildings.geojson
│   ├── database/             # SQLAlchemy models, configurable db.py, and deterministic seed_data.py
│   ├── routers/              # FastAPI routes: buildings, floors, units (+ /api/validate)
│   ├── scripts/              # Dev-only Overpass curation script (prefetch_osm.py)
│   ├── services/             # Core ULPIN generator, floor/unit segmenter, and OSM STRtree lookup
│   ├── tests/                # Pytest suite (54 tests across API, segmenter, ULPIN, prefetch)
│   ├── main.py               # FastAPI app + auto-seeding lifespan
│   └── requirements.txt      # Pinned backend dependencies
├── docs/superpowers/specs/   # ULPIN v2 format design specification
├── frontend/
│   ├── src/
│   │   ├── components/       # MapViewer, CesiumViewer, UlpinLookup, UlpinDimension, OwnershipCard, etc.
│   │   ├── api.js            # Origin-relative REST client wrappers
│   │   ├── theme.js          # Survey palette, hatch mappings, and ULPIN helpers
│   │   └── App.jsx           # Sheet state & sequence-guarded async transitions
│   └── tests/                # Node native test suite (node --test)
├── .env.example
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── SECURITY.md
```

## Testing

All verification commands below were executed on a clean clone after final edits:

```powershell
# Backend (54 tests)
cd backend && .\.venv\Scripts\python -m pytest -v

# Frontend unit tests (6 tests) & production bundle
cd frontend && npm test && npm run build
```

<details>
<summary>Trimmed clean-room verification output (54 backend tests + 6 frontend tests + Vite build)</summary>

```text
Seeded 4899 parcels across 50 buildings.
......................................................                   [100%]
54 passed, 1 warning in 7.11s

# Subtest: theme ULPIN & formatting helpers (3/3 ok)
# Subtest: api helpers (2/2 ok)
# Subtest: ULPIN validation status classification (1/1 ok)
# tests 6 | # pass 6 | # fail 0

vite v7.3.6 building client environment for production...
✓ 44 modules transformed.
✓ built in 18.14s
```

</details>

## Honest Roadmap and Limitations

> [!NOTE]
> **Known operational limits**: street basemap tiles (`tiles.openfreemap.org`) and `Satoshi` / `JetBrains Mono` fonts require internet access; when offline or blocked, the app falls back to system fonts and renders all 50 clickable building footprints over the warm paper ground.

Deferred minor items logged for future releases:

- [ ] Fix `formatDate` in [theme.js](frontend/src/theme.js#L53-L60) to pass `timeZone: 'UTC'` so ISO date strings do not shift by one day in negative-UTC browser timezones (`m1`).
- [ ] Switch `CesiumViewer` explode/assemble loop in [CesiumViewer.jsx](frontend/src/components/CesiumViewer.jsx#L147-L155) from fixed 60 fps stepping to elapsed-delta timing (`m2`).
- [ ] Defer orthographic `frustum.width` tightening on `Assemble` until the 1.1 s collapse sequence finishes (`m3`).
- [ ] Update stale `"<base>-Fnn"` docstrings in [models.py](backend/database/models.py#L27) and [floors.py](backend/routers/floors.py#L20) (`m4`).
- [ ] Split Cesium vendor bundle via Vite `manualChunks` to resolve the >500 kB chunk-size advisory (`m5`).
- [ ] Pluralize `"character"` caption in [UlpinDimension.jsx](frontend/src/components/UlpinDimension.jsx#L43) and tighten `room_number` / `parse_ulpin` type guards (`m6`, `m7`).
- [ ] Filter floor-0 footprint area in [buildings.py](backend/routers/buildings.py#L38-L42) by `osm_id` instead of `parent_ulpin_2d` (`m8`).

## Tech Stack and Attribution

- **Backend**: Python 3.13, FastAPI 0.115.6, SQLAlchemy 2.0.36, Pydantic 2.10.4, Shapely 2.0.6, SQLite, Pytest 8.3.4
- **Frontend**: React 19.1, Vite 7.0, MapLibre GL 5.6, CesiumJS 1.126, Node `node:test`
- **Data Attribution**: Building footprints © OpenStreetMap contributors (ODbL); street basemap tiles by OpenFreeMap (© OpenMapTiles); 3D rendering by CesiumJS (Apache 2.0).

## Contributing and License

See [CONTRIBUTING.md](CONTRIBUTING.md) for development workflow guidelines and [SECURITY.md](SECURITY.md) for reporting vulnerabilities. Released under the [MIT License](LICENSE).

[^1]: Format details and v2 collision analysis are documented in [docs/superpowers/specs/2026-08-28-ulpin-v2-format-design.md](docs/superpowers/specs/2026-08-28-ulpin-v2-format-design.md).
