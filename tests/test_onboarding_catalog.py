import unittest
from adventure import domain as d
class OnboardingCatalog(unittest.TestCase):
    def test_skill_types(self):
        cards=d.catalog()
        self.assertEqual(len(cards),188)
        self.assertEqual({t for c in cards for t in c["skill_types"]},{"Powerup","Silence","Protect","Law","Copy","Passive"})
        for c in cards:
            self.assertEqual(len(c["skills"]),len(c["skill_types"]))
            self.assertLessEqual(len(c["roles"]),3)
            self.assertLessEqual(len(c["skill_types"]),2)
    def test_deterministic_initial_party(self):
        ids=list(d.CAT)[:9]
        a=d.new(ids,123);b=d.new(ids,123)
        self.assertEqual(a,b)
        self.assertEqual((len(a["party"]),len(a["pool"]),a["elapsed"],a["location"]),(3,6,0,"01"))
        self.assertEqual(set(a["party"]+a["pool"]),set(ids))
