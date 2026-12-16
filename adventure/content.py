"""Compatibility adapter: authored page JSON is the only runtime content source."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent / "content" / "the-last-tribute"
MANIFEST = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
PAGES = {i: json.loads((ROOT / "pages" / (i + ".json")).read_text(encoding="utf-8"))
         for i in MANIFEST["pages"]}
def runtime_activity(a):
    return {k: v for k, v in a.items() if k not in ("narrative", "variants")} | {
        "variants": [{k: v for k, v in variant.items() if k != "id"} for variant in a["variants"]]}
LOC = {i: (p["title"], p["narrative"], [runtime_activity(a) for a in p["activities"]])
       for i, p in PAGES.items()}
TRAINING = MANIFEST["training_filter"]
NEXT = {i: p["checkpoint_notes"] for i, p in PAGES.items() if "checkpoint_notes" in p}
def narrative_pack():
    return MANIFEST["narrative_metadata"] | {"locations": {
        i: {"activities": {a["id"]: a["narrative"] for a in p["activities"]}}
        for i, p in PAGES.items() if p["activities"]}}
