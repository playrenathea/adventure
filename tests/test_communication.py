import unittest, copy
from adventure import domain as d
from adventure.content import LOC
from adventure.test_slice import at, deck
class CommunicationTest(unittest.TestCase):
    def test_every_variant(self):
        seen=set()
        for loc in LOC:
            for n in (1,3,5,6,9):
                s=at(loc,deck()[:n])
                for rich in (False,True):
                    s["inventory"]={k:20 if rich else 0 for k in s["inventory"]}
                    for elapsed in (0,4,14):
                        s["elapsed"]=elapsed
                        before=copy.deepcopy(s)
                        for a in d.screen(s)["activities"]:
                            for i,v in enumerate(a["variants"]):
                                seen.add((loc,a["id"],i))
                                c=v["communication"]
                                self.assertEqual(len(c["checks"]),len(v["condition_checks"]))
                                self.assertEqual(len(c["bonuses"]),len(v["bonuses"]))
                                self.assertTrue(all(x["text"] for x in c["checks"]))
                                self.assertEqual(c["bonuses"] and [b["met"] for b in c["bonuses"]] or [],[b["met"] for b in v["bonuses"]])
                        self.assertEqual(s,before)
        self.assertEqual(len(seen),73)
        self.assertIn(("12","retreat",0),seen)

    def test_condition_language(self):
        s=at("01",deck()[:5])
        s["elapsed"]=2
        self.assertEqual(d.communication_check(s,{"size":["==",6]})["actual"],"Sekarang 5")
        self.assertEqual(d.communication_check(s,{"elapsed":4}),{"text":"Time 4","met":False,"actual":"Sekarang 2"})
        self.assertEqual(d.communication_label(s,{"not":{"role":"Tank"}}),"Tidak punya Tank")
        self.assertEqual(d.communication_label(s,{"role":"Magic"}),"Punya Magic")
        self.assertEqual(d.communication_label(s,{"all":[{"any":[{"role":"Agility"},{"role":"Melee"}]},{"skill":"Silence"}]},True),"(Punya Agility atau Punya Melee) dan Punya Silence")


