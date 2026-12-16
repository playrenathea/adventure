import json
from pathlib import Path
import unittest
from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parents[1]

class ContractTests(unittest.TestCase):
    def test_example(self):
        schema = json.loads((ROOT / "schemas/content-pack.schema.json").read_text())
        pack = json.loads((ROOT / "examples/minimal.json").read_text())
        Draft202012Validator.check_schema(schema)
        Draft202012Validator(schema).validate(pack)
        ids = [p["id"] for p in pack["pages"]]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertIn(pack["start_page"], ids)
        for p in pack["pages"]:
            aids = [a["id"] for a in p["activities"]]
            self.assertEqual(len(aids), len(set(aids)))
            for a in p["activities"]:
                for v in a["variants"]:
                    for e in v["effects"]:
                        if e["op"] == "move":
                            self.assertTrue(set(e["destinations"]) <= set(ids))

if __name__ == "__main__":
    unittest.main()
