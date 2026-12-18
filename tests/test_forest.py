import unittest,copy,json
from adventure import domain as d
from adventure.test_slice import at,deck,apply
class ForestTest(unittest.TestCase):
    def test_old_checkpoint(self):
        s=at("12");s["status"]="checkpoint"
        self.assertEqual(d.screen(s)["state"]["status"],"active")
    def test_crossroads(self):
        s=at("12",deck()[:6])
        with self.assertRaises(ValueError):apply(s,"right-path",destination="14")
        x=apply(s,"left-path",destination="13")
        self.assertEqual((x["location"],x["elapsed"]),("13",1))
    def test_crossroads_retreat(self):
        s=at("12");s["inventory"]["information"]=4
        x=apply(s,"retreat",destination="10")
        self.assertEqual((x["location"],x["elapsed"]),("10",1))
        self.assertEqual(x["inventory"],s["inventory"])
        self.assertEqual(x["party"],s["party"])
    def test_dice(self):
        s=at("12");s["inventory"]["information"]=12
        x=apply(s,"unmarked-trail",count=3)
        self.assertEqual(x["inventory"]["information"],0)
        self.assertEqual(len(x["last"]["rolls"]),3)
        self.assertEqual(x,apply(json.loads(json.dumps(s)),"unmarked-trail",count=3))
        self.assertEqual(d.activities(x),[])
        z=d.continuation(x,[len(x["pending"]["choices"])-1],x["revision"])
        self.assertEqual((z["location"],z["elapsed"]),("12",1))
    def test_escape_and_exit(self):
        s=at("13",deck()[:5]);s["inventory"].update(weapon=3,information=9)
        with self.assertRaises(ValueError):apply(s,"escape",selection=s["party"][:2])
        x=apply(s,"escape",selection=s["party"][:3])
        self.assertEqual((len(x["party"]),len(x["removed"]),x["inventory"]["weapon"],x["inventory"]["information"]),(2,3,1,12))
        self.assertEqual(d.activities(x),[])
        z=d.continuation(x,[0],x["revision"])
        self.assertEqual((z["status"],z["location"],z["elapsed"],z["inventory"]["information"]),("segment_complete","15",1,0))
    def test_brew(self):
        s=at("13");s["inventory"]["potion"]=6;s["elapsed"]=14
        x=apply(s,"sleeping-brew")
        z=d.continuation(x,[0],x["revision"])
        self.assertEqual((z["location"],z["elapsed"]),("11",14))
    def test_toll(self):
        s=at("11",deck()[:5]);s["inventory"]["gold"]=6
        with self.assertRaises(ValueError):apply(s,"toll",selection=s["party"][:3],destination="15")
        x=apply(s,"toll",selection=s["party"][:2],destination="15")
        self.assertEqual((len(x["party"]),len(x["removed"]),x["inventory"]["gold"],x["status"]),(2,3,0,"segment_complete"))
    def test_ritual(self):
        s=at("14",deck()[:3]);s["inventory"].update(information=14)
        x=apply(s,"ritual",selection=s["party"][:2],recruit=[s["pool"][0]])
        self.assertTrue(x["deeds"]["bad"])
        self.assertEqual(len(x["party"]),2)
        with self.assertRaises(ValueError):apply(x,"ritual",selection=x["party"],recruit=[x["pool"][0]])
        z=apply(x,"find-river",destination="15")
        self.assertEqual(z["status"],"segment_complete")
    def test_bargain(self):
        s=at("14");s["inventory"]["information"]=14
        with self.assertRaises(ValueError):apply(s,"bargain")
        s["deeds"]["good"]=True
        x=apply(s,"bargain")
        self.assertEqual(x["inventory"]["information"],9)
        self.assertEqual(x["inventory"]["potion"],4)
        with self.assertRaises(ValueError):apply(x,"bargain")
    def test_battles(self):
        for loc,aid in [("11","fight-bandits"),("13","fight-spiders"),("14","fight-witch")]:
            s=at(loc,deck()[3:6]);s["inventory"]["weapon"]=30
            x=apply(s,aid,deploy=s["party"],potions=[])
            self.assertEqual(x["last"]["battle"]["outcome"],"WIN")
            result=x["last"]["battle"]
            self.assertEqual(result["weapon_bonus"],[90,0])
            self.assertEqual(result["subtotal"],[sum(c["power"] for c in team) for team in result["teams"]])
            self.assertEqual([c["original_raw"] for c in result["teams"][0]],[d.CAT[i].raw_power for i in s["party"]])
            self.assertEqual(d.screen(json.loads(json.dumps(x)))["state"]["last"]["battle"],result)
            if loc=="11":self.assertEqual(x["status"],"segment_complete")
            if loc=="13":self.assertEqual(x["pending"]["kind"],"route")
            if loc=="14":self.assertEqual(x["location"],"14")
    def test_time_first(self):
        s=at("11");s["inventory"]["gold"]=9;s["elapsed"]=14
        x=apply(s,"toll",selection=s["party"][:1],destination="15")
        self.assertEqual(x["status"],"game_over")
        self.assertEqual(x["party"],s["party"])
        self.assertEqual(x["inventory"],s["inventory"])
