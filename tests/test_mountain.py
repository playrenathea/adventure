import copy, json, unittest
from adventure import mountain
from adventure import domain as d
from test_river import fixture

class MountainTest(unittest.TestCase):
    def test_impact(self):
        normal=mountain.capability(3,["Melee"],[])
        self.assertEqual(mountain.impact(normal,5),{"incoming":5,"power":3,"remaining":0,"residual":2,"alive":False,"mode":"normal"})
        self.assertTrue(mountain.impact(normal,3)["alive"])
        self.assertTrue(mountain.impact(normal,4,True)["alive"])
        for role in ("Magic","Support","Ranged"):
            fragile=mountain.capability(3,[role],[])
            self.assertFalse(mountain.impact(fragile,3)["alive"])
            self.assertTrue(mountain.impact(fragile,3,True)["alive"])
            self.assertEqual(mountain.impact(fragile,3)["residual"],0)
        self.assertTrue(mountain.impact(mountain.capability(3,["Tank"],[]),3)["alive"])
        self.assertFalse(mountain.impact(mountain.capability(3,["Support"],["Protect"]),3)["alive"])
        shield=mountain.capability(0,["Agility","Magic"],["Protect"])
        self.assertEqual((shield["mode"],shield["magic"]),("hold",True))
        self.assertFalse(mountain.impact(shield,1)["alive"])
        self.assertEqual(mountain.impact(shield,6)["residual"],0)
        self.assertTrue(mountain.impact(shield,0)["alive"])
        dodge=mountain.capability(2,["Agility"],[])
        self.assertEqual(mountain.impact(dodge,6)["residual"],6)
        self.assertTrue(mountain.impact(dodge,6)["alive"])

    def test_replay(self):
        specs={"a":mountain.capability(5,["Tank","Magic"],[]),"b":mountain.capability(0,[],[])}
        inv={"potion":2,"information":1}
        ops=[{"kind":"scout","col":0},{"kind":"form"},{"kind":"move","a":1,"b":5},{"kind":"boost","id":"a"},{"kind":"roll"}]
        v=mountain.replay(["a","b"],inv,3,specs,ops,d.rng)
        self.assertEqual(v["inventory"],{"potion":1,"information":0})
        self.assertTrue(v["preview"]["b"]["alive"])
        self.assertEqual(v["preview"]["b"]["incoming"],0)
        swap={"kind":"swap","id":"a","col":1}
        w=mountain.replay(["a","b"],inv,3,specs,ops+[swap],d.rng)
        self.assertEqual(w["dice"][0],v["dice"][1]);self.assertEqual(w["rng"],v["rng"])
        w=mountain.replay(["a","b"],inv,3,specs,ops+[swap,{"kind":"undo"}],d.rng)
        self.assertEqual(w["dice"],v["dice"]);self.assertEqual(w["inventory"],v["inventory"])
        with self.assertRaises(ValueError):mountain.replay(["a","b"],inv,3,specs,ops+[{"kind":"scout","col":0}],d.rng)

    def test_integration(self):
        s=fixture(["Tank","Magic","Agility"],potion=6,information=2)
        s["location"]="16";s["status"]="checkpoint"
        s=d.screen(s)["state"];self.assertEqual(s["status"],"active")
        initial=copy.deepcopy(s)
        def act(kind,**kw):
            nonlocal s
            s=d.mountain_command(s,s["revision"],dict(kind=kind,**kw))
            s=json.loads(json.dumps(s))
            return d.screen(s)
        act("start");self.assertEqual(s["elapsed"],initial["elapsed"]+1)
        act("scout",col=0);known=d.mountain_view(s)["dice"][0]
        with self.assertRaises(ValueError):act("scout",col=0)
        act("form");act("move",a=1,b=5);act("boost",id=s["party"][0])
        act("roll");self.assertEqual(d.mountain_view(s)["dice"][0],known)
        act("resolve");self.assertEqual(d.mountain_view(s)["phase"],"result")
        act("next")
        self.assertEqual(d.mountain_view(s)["round"],2)
        self.assertEqual(d.mountain_view(s)["boosts"],[])
        act("form");act("roll");act("resolve");act("next")
        self.assertTrue(s["mountain_complete"])
        self.assertNotIn("mountain_session",s)
        self.assertEqual(s["elapsed"],initial["elapsed"]+1)
        self.assertEqual(s["memory"]["events"][-1]["activity_id"],"mountain-slide")
        self.assertEqual(len(s["memory"]["events"][-1]["mountain"]["rounds"]),2)
        self.assertIn(s["status"],("checkpoint","game_over"))
        self.assertEqual(s["location"],"20" if s["party"] else "16")
        self.assertIsNone(d.screen(s)["mountain"])

    def test_timeout(self):
        s=fixture(["Tank","Magic","Agility"],elapsed=14)
        s["location"]="16"
        out=d.mountain_command(s,s["revision"],{"kind":"start"})
        self.assertEqual(out["status"],"game_over");self.assertEqual(out["rng"],s["rng"])
        self.assertEqual(out["inventory"],s["inventory"])
