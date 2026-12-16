# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-16

### Added
- Automatic empty-database initialization and seeding inside FastAPI `lifespan`, plus `ULPIN_DB_PATH` configuration support in `backend/database/db.py` and `.env.example`.
- `UlpinLookup` validation bar in the frontend record margin wired to `GET /api/validate/{ulpin}`, distinguishing malformed, unregistered, and registered 2D/3D identifiers and opening matching parcels.
- Frontend unit test suite (`node --test`) in `frontend/tests/theme_and_api.test.js` covering ULPIN segmentation, formatting, GeoJSON conversion, and validation status classification.
- Edge-case tests for floor segmenter bounds (`test_floor_segmenter.py`), `prefetch_osm.py` CLI/tag validation (`test_prefetch_osm.py`), and 2D ULPIN registration lookup (`test_api.py`).
- Repository hygiene files (`.gitattributes`, `.editorconfig`, `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`, issue/PR templates, and CI workflow).

### Fixed
- **Offline / slow-network map deadlock**: separated MapLibre base `paper` style from remote OpenFreeMap vector tiles and loaded external font stylesheets asynchronously so cached building footprints render and respond to clicks even when external hosts hang.
- **Test DB isolation & stale assertions**: isolated `backend/tests/test_api.py` onto temporary SQLite databases via pytest fixtures so tests pass on fresh checkouts without touching `backend/data/database.db`, and tightened `test_unknown_unit_is_a_404` to reject HTTP 200 on unknown v2 ULPINs.
- **2D ULPIN registration lookup**: updated `GET /api/validate/{ulpin:path}` to verify 14-character building ULPINs against `parent_ulpin_2d` and return `osm_id` when registered.
- **Async UI race conditions**: cleared stale floor/unit state on building switches and guarded async fetches with monotonic sequence counters in `frontend/src/App.jsx`.
- **Floor segmenter & OSM prefetch boundaries**: raised explicit `SegmentationError` when levels exceed the 2-digit limit (`100`), sanitized invalid rings, enforced `MAX_UNITS_PER_FLOOR` on concave splits, and guarded `OverflowError` / invalid `--bbox` / `--limit` in `backend/scripts/prefetch_osm.py`.

## [0.1.0] - 2026-08-28

### Added
- Initial 3D ULPIN vertical property registry prototype with FastAPI backend, deterministic 18-character ULPIN v2 generator, floor/unit geometry segmenter, offline Bengaluru OSM demo dataset (50 buildings), and React + MapLibre GL + CesiumJS cadastral survey-sheet UI.
