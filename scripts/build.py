from pathlib import Path
import json, shutil, sys, zipfile
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from adventure.content import narrative_pack
runtime = Path(sys.argv[1]).resolve()
dist = ROOT / "dist"
(dist / "runtime").mkdir(parents=True, exist_ok=True)
for name in ("pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"):
    shutil.copyfile(runtime / name, dist / "runtime" / name)
for name in ("app.js", "worker.js", "knowledge.js"):
    shutil.copyfile(ROOT / "web" / name, dist / name)
shutil.copytree(ROOT / "web/maps", dist / "maps", dirs_exist_ok=True)
html = (ROOT / "web/index.html").read_text(encoding="utf-8")
encoded = json.dumps(narrative_pack(), ensure_ascii=False).replace("<", "\\u003c")
(dist / "index.html").write_text(html.replace("__NARRATIVE_JSON__", encoded), encoding="utf-8")
with zipfile.ZipFile(dist / "adventure.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for base in ("src", "data/classes", "adventure", "content"):
        for p in (ROOT / base).rglob("*"):
            if p.is_file() and p.suffix in (".py", ".json") and not p.name.startswith("test_"):
                z.write(p, p.relative_to(ROOT))
print("Built private browser preview:", dist)
