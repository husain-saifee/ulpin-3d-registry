# Contributing

Contributions that keep the offline prototype deterministic, verifiable, and faithful to the cadastral survey-sheet design are welcome.

## Development Setup

### Backend (Python 3.11+)

```powershell
# PowerShell
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python -m pytest -v
```

```bash
# POSIX (Linux/macOS)
cd backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -v
```

### Frontend (Node 20+)

```bash
cd frontend
npm ci
npm test
npm run build
```

## Guidelines

1. **Test first**: add or update a backend `pytest` or frontend `node --test` case before modifying implementation code.
2. **Preserve offline determinism**: request paths must never call external APIs. Any OpenStreetMap curation stays isolated to `backend/scripts/prefetch_osm.py`.
3. **Keep simulated provenance explicit**: every ULPIN response and view must preserve the simulated-data disclaimer.
4. **Pull requests**: target `main`, keep commits scoped and conventional (`fix:`, `feat:`, `docs:`), and verify both backend and frontend test/build commands pass before opening a PR.
