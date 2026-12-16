# Renathea Adventure — internal playtest

Private repository. Current migration target: Village v0.2.1 (40 activities). Forest is still a checkpoint.

## Play
[Create or resume a private Codespace](https://codespaces.new/playrenathea/adventure?quickstart=1).
Click Create/Resume. The devcontainer builds and starts the preview automatically on port 8765. Open **Adventure playtest** from the Ports panel, ensuring Visibility is **Private**. Do not make it public. Bookmark the forwarded URL. When a Codespace stops, resume it; GitHub may charge beyond the account quota. No GitHub Pages or Vercel.

To refresh an existing Codespace after approved changes, use its terminal: `git pull --ff-only && bash scripts/start-preview.sh`, then reload the game. Saves are browser/origin local; standalone HTML saves do not automatically transfer.

## Content
- `content/the-last-tribute/manifest.json`: pack metadata.
- `content/the-last-tribute/pages/01.json` … `15.json`: locations, activities, narrative and mechanics.
- `adventure/content.py`: compatibility adapter; `adventure/domain.py`: resolver.
- `src/renathea/arena_core/`: pinned canonical battle implementation.
- `web/`: existing v0.2.1 UI.
- `schemas/content-pack.schema.json`: future proposed generic contract, NOT current runtime format.
- `tests/fixtures/`: frozen baseline for parity tests.
- `docs/migration-v021.md`: migration provenance and limitations.

Local setup: `bash scripts/start-preview.sh` then open localhost:8765.
Native tests: `PYTHONPATH=src:. python3 -m unittest adventure.test_slice && PYTHONPATH=src:. python3 -m unittest discover -s tests`.
