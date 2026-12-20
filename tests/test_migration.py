import unittest, json, runpy
from pathlib import Path
from adventure.content import LOC, TRAINING, NEXT, PAGES, narrative_pack
from adventure import domain as d
ROOT = Path(__file__).resolve().parents[1]
class MigrationTest(unittest.TestCase):
    def test_exact_declarations(self):
        b=runpy.run_path(str(ROOT/"tests/fixtures/baseline_content.py"))
        self.assertEqual(set(list(LOC)[:10]),set(list(b["LOC"])[:10])) # v0.6.0 intentionally changes village declarations; exact topology tested separately
        self.assertEqual(TRAINING,b["TRAINING"])
        self.assertNotIn("15",NEXT)
        self.assertEqual(set(NEXT),{"17","18","20","21"})
        self.assertEqual(PAGES["16"]["kind"],"location")
        self.assertEqual(PAGES["19"]["kind"],"location")
    def test_narrative_coverage(self):
        n=narrative_pack()["locations"]
        self.assertEqual(len(PAGES),21)
        self.assertEqual(sum(len(a[2]) for a in list(LOC.values())[:10]),44)
        self.assertEqual(sum(len(a["variants"]) for _,_,acts in list(LOC.values())[:10] for a in acts),49)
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



