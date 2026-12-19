import unittest
from adventure import domain as d
from unittest.mock import patch

class GlobalRecruitment(unittest.TestCase):
    def setUp(self):
        self.offered=list(d.CAT)[:9]
        self.s=d.new(self.offered,42,selected=self.offered[2:5])
        self.s["inventory"].update(gold=30,information=30,potion=30)
    def variant(self,aid,index=0):
        return next(a for a in d.activities(self.s) if a["id"]==aid)["variants"][index]
    def options(self,aid,index=0):
        return d.options(self.s,self.variant(aid,index),aid)
    def test_start_and_pool(self):
        self.assertEqual(self.s["party"],self.offered[2:5])
        self.assertEqual(set(self.s["pool"]),set(d.CAT)-set(self.s["party"]))
        self.assertEqual(self.s["elapsed"],0)
        with self.assertRaises(ValueError):d.new(self.offered,42,selected=self.offered[:2])
    def test_filters_entire_content(self):
        for loc,p in d.PAGES.items():
            self.s["location"]=loc
            for a in p.get("activities",[]):
                for v in a["variants"]:
                    if "recruit" not in v:continue
                    o=d.options(self.s,v,a["id"])
                    expected=5 if a["id"] in ("hire","ritual") else 3
                    self.assertEqual(len(o["choices"]),expected,(loc,a["id"],v))
                    self.assertFalse(o["random"])
                    self.assertTrue(all(d.match(d.CAT[i],v["recruit"]) for i in o["choices"]))
                    self.assertEqual(o["choices"],d.options(self.s,v,a["id"])["choices"])
    def test_hire_counts_and_return(self):
        self.s["location"]="03"
        o=self.options("hire")
        with self.assertRaises(ValueError):d.commit(self.s,"hire",0,{"count":2,"recruit":o["choices"][3:5]},0)
        picked=o["choices"][:2]
        out=d.commit(self.s,"hire",0,{"count":2,"recruit":picked},0)
        self.assertEqual(out["party"][-2:],picked)
        self.assertEqual(out["inventory"]["gold"],26)
        self.assertEqual(set(out["pool"]),set(d.CAT)-set(out["party"]))
        d.remove_cards(out,picked)
        self.assertTrue(set(picked)<=set(out["pool"]))
        d.recruit(out,picked)
        d.validate(out)
    def test_ritual(self):
        self.s["location"]="14"
        o=self.options("ritual")
        picked=o["choices"][0];removed=self.s["party"][:2]
        out=d.commit(self.s,"ritual",0,{"selection":removed,"recruit":[picked]},0)
        self.assertEqual(len(out["party"]),2)
        self.assertTrue(set(removed)<=set(out["pool"]))
        self.assertEqual(out["inventory"]["information"],22)
    def test_capacity(self):
        d.recruit(self.s,self.s["pool"][:6]);self.s["location"]="03"
        self.assertFalse(self.options("hire")["available"])
        self.s["location"]="14";self.assertTrue(self.options("ritual")["available"])
    def test_visit_changes_and_return(self):
        self.s["location"]="03";original=self.options("hire")["choices"]
        d.move(self.s,"01");d.move(self.s,"03")
        self.assertNotEqual(original,self.options("hire")["choices"])
    def test_special_weapon_stays_lost(self):
        i=self.s["party"][0]
        self.s["special"]={"weapon":{"id":d.special_choices(self.s,"weapon")[0],"target":i}}
        d.remove_cards(self.s,[i]);d.recruit(self.s,[i])
        self.assertTrue(d.item_view(self.s,"weapon")["lost"])
        self.assertEqual(d.party_class(self.s,i),d.CAT[i])
    def test_training_and_captive(self):
        from adventure.test_slice import deck,apply
        ids=deck()
        s=d.new(ids,42,selected=ids[3:6])
        s["location"]="09";s["inventory"]["weapon"]=30
        d.recruit(s,s["pool"][:1])
        x=apply(s,"duel",deploy=s["party"][:3],potions=[])
        self.assertEqual(x["last"]["battle"]["outcome"],"WIN")
        self.assertEqual((x["pending"]["count"],len(x["pending"]["choices"])),(2,6))
        z=d.continuation(x,x["pending"]["choices"][:2],x["revision"])
        self.assertEqual(len(z["party"]),6)
        s=d.new(ids,42,selected=ids[3:6])
        s["location"]="11";s["inventory"].update(weapon=30,potion=1)
        x=apply(s,"fight-bandits",deploy=s["party"],potions=[["Protect",[1,3]]])
        self.assertEqual(x["last"]["battle"]["outcome"],"WIN")
        self.assertEqual((x["pending"]["count"],len(x["pending"]["choices"])),(1,3))
        z=d.continuation(x,x["pending"]["choices"][:1],x["revision"])
        self.assertEqual(z["location"],"15")
        self.assertTrue(z["deeds"]["good"])
