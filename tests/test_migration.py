import unittest, json, runpy
from pathlib import Path
from adventure.content import LOC, TRAINING, NEXT, PAGES, narrative_pack
from adventure import domain as d
ROOT = Path(__file__).resolve().parents[1]
class MigrationTest(unittest.TestCase):
    def test_exact_declarations(self):
        b=runpy.run_path(str(ROOT/"tests/fixtures/baseline_content.py"))
        self.assertEqual({k:LOC[k] for k in list(LOC)[:10]},{k:b["LOC"][k] for k in list(LOC)[:10]})
        self.assertEqual(TRAINING,b["TRAINING"])
        self.assertEqual(NEXT["15"],b["NEXT"]["15"])
    def test_narrative_coverage(self):
        n=narrative_pack()["locations"]
        self.assertEqual(len(PAGES),15)
        self.assertEqual(sum(len(a[2]) for a in list(LOC.values())[:10]),40)
        self.assertEqual(sum(len(a["variants"]) for _,_,acts in list(LOC.values())[:10] for a in acts),45)
        for i,p in PAGES.items():
            for a in p["activities"]:
                self.assertEqual(a["narrative"],n[i]["activities"][a["id"]])
                self.assertTrue(a["narrative"]["opportunity"])
                self.assertTrue(a["narrative"]["action"])
                self.assertIn("outcome",a["narrative"])
                self.assertEqual(len({v["id"] for v in a["variants"]}),len(a["variants"]))
    def test_guard(self):
        v=next(a for a in LOC["10"][2] if a["id"]=="guard")["variants"][0]
        self.assertEqual(v["bonuses"],[{"when":[{"role":"Tank"}],"gain":{"potion":1}},{"when":[{"skill":"Protect"}],"gain":{"potion":1}},{"when":[{"role":"Ranged"}],"gain":{"information":3}}])
        self.assertTrue(v["require_bonus"])
if __name__=="__main__":unittest.main()
