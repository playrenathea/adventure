import unittest, copy, json
from adventure import domain as d
from adventure.content import LOC
def get(name):return next(i for i,c in d.CAT.items() if c.class_name==name)
def deck():
    names=["Anchor","Arbitrator","Immortal","Ronin","Deflector","Blue Mage","Bard","Proctor","Technomancer"]
    return [get(x) for x in names]
def apply(s,a,i=0,**kw):return d.commit(s,a,i,kw,s["revision"])
def at(loc,party=None):
    s=d.new(deck(),42);s["location"]=loc
    if party:
        s["party"]=party;s["pool"]=[x for x in s["deck"] if x not in party]
    return s
class SliceTest(unittest.TestCase):
    def test_setup(self):
        s=d.new(deck(),1);self.assertEqual((len(s["party"]),len(s["pool"]),s["elapsed"],s["location"]),(3,6,0,"01"));self.assertEqual(d.new(deck(),1),s)
    def test_catalog(self):self.assertEqual(len(d.catalog()),188)
    def test_topology(self):
        self.assertEqual(len(LOC),15)
        self.assertEqual(sum(len(LOC[k][2]) for k in list(LOC)[:10]),44)
        for k in LOC:
            for a in LOC[k][2]:
                for v in a["variants"]:
                    self.assertTrue(set(v.get("move",[]))<=LOC.keys())
    def test_move_rush(self):
        s=apply(d.new(deck(),1),"move",destination="02")
        self.assertEqual(s["elapsed"],0)
        s=apply(s,"study");self.assertGreaterEqual(s["inventory"]["information"],3)
        s=apply(s,"move",destination="01")
        self.assertEqual(s["elapsed"],1);self.assertEqual(s["visit"]["attempts"],{})
        s=apply(s,"move",destination="02");s=apply(s,"move",destination="05")
        self.assertEqual(s["elapsed"],2)
    def test_paid_rush(self):
        s=at("02");s["inventory"]["information"]=1
        s=apply(s,"move",destination="05",rush=True);self.assertEqual((s["elapsed"],s["inventory"]["information"]),(0,0))
    def test_chief_requires_target(self):
        ids=deck();s=at("01",ids[:5]);self.assertTrue(d.screen(s)["activities"][0]["variants"][0]["available"])
        target=next(i for i in s["pool"] if d.match(d.CAT[i],{"skill":"Law"}))
        s=apply(s,"chief",recruit=[target]);self.assertEqual((len(s["party"]),s["inventory"]["information"]),(6,3))
    def test_chief_missing(self):
        law=[i for i,c in d.CAT.items() if d.match(c,{"skill":"Law"})][:5]
        other=[i for i,c in d.CAT.items() if not d.match(c,{"skill":"Law"})][:4]
        s=d.new(law+other,1);s["party"]=law;s["pool"]=other
        self.assertFalse(d.screen(s)["activities"][0]["variants"][0]["available"])
    def test_hire_bound(self):
        s=at("03",deck()[:8]);s["inventory"]["gold"]=10
        before=copy.deepcopy(s)
        with self.assertRaises(ValueError):apply(s,"hire",count=2)
        self.assertEqual(s,before)
        x=apply(s,"hire",count=1);self.assertEqual((len(x["party"]),x["inventory"]["gold"]),(9,8))
    def test_dice_replay(self):
        s=at("03");s["inventory"]["gold"]=10
        a=apply(s,"gamble",count=3);b=apply(json.loads(json.dumps(s)),"gamble",count=3)
        self.assertEqual(a,b);self.assertEqual(len(a["last"]["rolls"]),3)
        self.assertEqual(a["inventory"]["gold"],4+min(sum(a["last"]["rolls"]),10))
        with self.assertRaises(ValueError):d.commit(a,"gamble",0,{"count":1},s["revision"])
    def test_exchange_net(self):
        s=at("04");s["inventory"]["weapon"]=1
        x=apply(s,"trade",exchange=[2,0,0,1,0]);self.assertEqual((x["inventory"]["weapon"],x["inventory"]["gold"],x["inventory"]["potion"]),(0,1,2))
    def test_optional(self):
        s=at("05");s["inventory"]["information"]=1
        x=apply(s,"brew",bonus=True);self.assertEqual(x["inventory"]["information"],0);self.assertGreaterEqual(x["inventory"]["potion"],2)
    def test_terminal(self):
        s=at("02");s["elapsed"]=14
        x=apply(s,"study");self.assertEqual(x["status"],"game_over");self.assertEqual(x["inventory"],s["inventory"])
    def test_duel_real(self):
        s=at("09",deck()[:3]);s["elapsed"]=4
        x=apply(s,"duel",deploy=s["party"],potions=[])
        self.assertIn(x["last"]["battle"]["outcome"],("WIN","DRAW","LOSE"))
        self.assertEqual(x["location"],"09")
    def test_reward_pending(self):
        s=at("09",deck()[:3]);s["elapsed"]=4;s["inventory"]["weapon"]=30
        # two Laws cancel and Anchor on player side overrides subtotal, so use Ronin + Deflector instead.
        s["party"]=deck()[3:6];s["pool"]=[i for i in s["deck"] if i not in s["party"]]
        x=apply(s,"duel",deploy=s["party"],potions=[])
        self.assertEqual(x["last"]["battle"]["outcome"],"WIN")
        if x["pending"]:
            p=x["pending"];z=d.continuation(json.loads(json.dumps(x)),p["choices"][:p["count"]],x["revision"])
            self.assertEqual(z["location"],"09");self.assertIsNone(z["pending"])
    def test_debug(self):
        for kind in ("woods","witch"):
            s=d.new(deck(),4,kind);inspect=d.inspect(s,"debug-fight",0,s["party"][:3])
            x=apply(s,"debug-fight",deploy=s["party"][:3],potions=[])
            self.assertEqual(x["status"],"debug_complete");self.assertEqual(x["party"],s["party"])
            self.assertEqual(len(inspect["enemy"]),5 if kind=="woods" else 4)
    def test_escort(self):
        s=at("10");s["inventory"]["gold"]=10
        x=apply(s,"escort");self.assertIn(x["location"],("11","15"));self.assertIn(x["status"],("active","segment_complete"))
    def test_checkpoint(self):
        s=at("10");x=apply(s,"move",destination="12")
        self.assertEqual(x["status"],"active");self.assertEqual({a["id"] for a in d.activities(x)},{"left-path","right-path","unmarked-trail","retreat"})
if __name__=="__main__":unittest.main()

