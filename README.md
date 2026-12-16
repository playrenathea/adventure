# Renathea Adventure — The Last Tribute

**[Play Adventure](https://playrenathea.github.io/adventure/)**

GitHub Pages serves the tested browser build from main. No backend, account, database, or additional hosting required. Save games use browser localStorage. Source, runtime and content are public in this playtest arrangement.

Current game: Village and Forest v0.3.1, pages 01–15. River is the end of this playtest segment.

## Development
- `content/the-last-tribute/manifest.json`: content pack metadata.
- `content/the-last-tribute/pages/`: page JSON, activity mechanics and narrative.
- `adventure/content.py`: compatibility adapter.
- `adventure/domain.py`: resolver.
- `src/renathea/arena_core/`: pinned canonical battle implementation.
- `web/`: browser UI.
- `schemas/`: proposed generic contract, not current runtime format.
- `tests/`: regression and migration checks.
- `.github/workflows/qa.yml`: test, build and Pages deployment.

Local preview: `bash scripts/start-preview.sh` and open localhost:8765.
Native tests: `PYTHONPATH=src:. python3 -m unittest adventure.test_slice && PYTHONPATH=src:. python3 -m unittest discover -s tests`.
