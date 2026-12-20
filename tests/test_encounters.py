import copy
import json
import unittest
from unittest.mock import patch
from adventure import domain as d, events as e
from adventure.test_slice import deck, apply

def run_at(location="03"):
    ids=deck()
    s=d.new(ids,42,selected=ids[:3],encounters=True)
    s["location"]=location
    return s

def force(s,kind):
    enc=s["encounters"]
    a={"id":kind,"stage":"initial","used":[]}
    if kind in ("extortion","theft"):a["cards"]=d.eligible(s,e.PREMAN if kind=="extortion" else e.THIEF)[:3]
    if kind=="lost":a["loot"]={"gold":5}
    enc.update(active=a,seen=[kind],last=s["elapsed"],checked=s["elapsed"])
    return s

def variant(s,aid,i=0):return next(a for a in d.screen(s)["activities"] if a["id"]=="event."+aid)["variants"][i]

class EncounterTest(unittest.TestCase):
    def test_probability(self):
        for time,chance in enumerate(e.CHANCE):
            for roll in (0,9,10,29,30,59,60,99):
                s=run_at("02");s["elapsed"]=time
                with patch.object(d,"rng",side_effect=[roll,0]):
                    d.maybe_encounter(s)
                self.assertEqual(bool(e.active(s)),roll<chance)
    def test_no_candidate_and_single_roll(self):
        s=run_at("05");s["elapsed"]=5;before=copy.deepcopy(s["encounters"])
        d.maybe_encounter(s);self.assertEqual(s["encounters"],before)
        s["location"]="02";d.maybe_encounter(s)
        self.assertEqual(e.active(s)["id"],"repair")
        s=apply(s,"event.ignore");self.assertEqual(s["elapsed"],5);self.assertEqual(s["visit"]["attempts"],{"event.ignore":1})
        s["location"]="03";d.maybe_encounter(s);self.assertIsNone(e.active(s))
    def test_preman_battle_exact_cards_and_reward(self):
        s=force(run_at(),"extortion");ids=e.active(s)["cards"]
        self.assertEqual(len(ids),3);self.assertTrue(all(d.match(d.CAT[i],e.PREMAN) for i in ids))
        self.assertEqual([c["id"] for c in d.inspect(s,"event.preman-fight",0)["enemy"]],ids)
        s["inventory"]["weapon"]=100
        s=apply(s,"event.preman-fight",deploy=[s["party"][2]])
        self.assertEqual(s["last"]["battle"]["outcome"],"WIN")
        self.assertEqual(variant(s,"preman-recruit")["choices"],ids)
        for cid in ids:
            out=apply(s,"event.preman-recruit",recruit=[cid])
            self.assertIn(cid,out["party"]);self.assertEqual(out["identities"][cid],"Preman");self.assertIsNone(e.active(out))
        out=apply(s,"event.preman-release")
        self.assertTrue(out["deeds"]["good"]);self.assertFalse(out["deeds"]["bad"])
    def test_thief_catch_and_release(self):
        s=force(run_at(),"theft")
        self.assertFalse(variant(s,"catch",1)["available"])
        d.recruit(s,[s["pool"][0]])
        s=apply(s,"event.catch",1)
        self.assertTrue(all(d.match(d.CAT[i],e.THIEF) for i in variant(s,"thief-recruit")["choices"]))
        s=apply(s,"event.thief-release");self.assertTrue(s["deeds"]["good"]);self.assertEqual(s["elapsed"],1)
    def test_merchant_prices_and_unique_items(self):
        s=force(run_at("04"),"merchant");s["inventory"]["gold"]=10
        for kind,price in (("potion",2),("weapon",5)):
            v=variant(s,"merchant-"+kind);self.assertEqual(v["cost"],{"gold":price})
            s=apply(s,"event.merchant-"+kind,special_skill=v["special"]["choices"][0]["id"],special_owner=s["party"][0])
        self.assertEqual(s["inventory"]["gold"],3);self.assertEqual(set(s["special"]),{"potion","weapon"})
        self.assertFalse(s["deeds"]["bad"]);self.assertIsNone(e.active(apply(s,"event.ignore")))
    def test_lost_and_reload(self):
        s=force(run_at("04"),"lost")
        restored=json.loads(json.dumps(s));self.assertEqual(d.screen(s),d.screen(restored))
        out=apply(s,"event.lost-keep");self.assertEqual(out["inventory"]["gold"],5);self.assertFalse(out["deeds"]["bad"])
        out=apply(s,"event.lost-return");self.assertTrue(out["deeds"]["good"]);self.assertEqual(out["inventory"]["gold"],0)
    def test_repair_and_traveller(self):
        s=force(run_at("02"),"repair")
        for f in e.STRENGTH+[{"raw_min":3}]:
            if not d.cond(s,f):d.recruit(s,[d.eligible(s,f)[0]])
        s=apply(s,"event.repair-work")
        self.assertEqual(apply(s,"event.repair-gold")["inventory"]["gold"],5)
        self.assertTrue(apply(s,"event.repair-good")["deeds"]["good"])
        s=force(run_at("10"),"traveller")
        self.assertFalse(variant(s,"directions")["available"])
        s["inventory"]["information"]=1
        informed=apply(s,"event.directions");self.assertTrue(informed["deeds"]["good"]);self.assertEqual(informed["inventory"]["information"],0)
        out=apply(s,"event.traveller-recruit",recruit=variant(s,"traveller-recruit")["choices"][:1],destination="12")
        self.assertEqual((out["location"],out["elapsed"]),("12",0));self.assertIsNone(e.active(out))
    def test_existing_save_unchanged(self):
        s=d.new(deck(),42,selected=deck()[:3])
        self.assertNotIn("encounters",d.screen(s)["state"])
    def test_timeout_and_no_rewind_mid_event(self):
        s=force(run_at("02"),"repair");s["elapsed"]=14
        self.assertFalse(d.stable(s))
        for f in e.STRENGTH+[{"raw_min":3}]:
            if not d.cond(s,f):d.recruit(s,[d.eligible(s,f)[0]])
        s=apply(s,"event.repair-work");self.assertEqual(s["status"],"game_over");self.assertIsNone(e.active(s))


    def test_dead_end_on_arrival_and_free_exit(self):
        s=run_at("01")
        # No gold, no Agility: the market's remaining ordinary activities are locked.
        s=apply(s,"move",destination="04")
        self.assertTrue(e.active(s))
        self.assertEqual(s["elapsed"],0)
        self.assertEqual(s["encounters"]["forced"],["04"])
        seen=e.active(s)["id"]
        s=apply(s,"event.ignore")
        self.assertFalse(e.active(s))
        self.assertEqual(next(a for a in d.screen(s)["activities"] if a["id"]=="move")["variants"][0]["time"],0)
        s=apply(s,"move",destination="01")
        # Returning to the same dead end cannot force another event there.
        if e.active(s):s=apply(s,"event.ignore")
        s=apply(s,"move",destination="04")
        self.assertIsNone(e.active(s))
        self.assertIn(seen,s["encounters"]["seen"])
    def test_seen_survives_rewind(self):
        s=run_at("01")
        s=apply(s,"move",destination="04")
        kind=e.active(s)["id"]
        s=apply(s,"event.ignore")
        s=apply(s,"move",destination="01")
        if e.active(s):s=apply(s,"event.ignore")
        s=apply(s,"move",destination="02")
        if e.active(s):s=apply(s,"event.ignore")
        out=d.rewind(s,0,s["revision"])
        self.assertIn(kind,out["encounters"]["seen"])
        self.assertIn("04",out["encounters"]["forced"])
        self.assertEqual(out["elapsed"],0)
    def test_stay_and_potion_bundles(self):
        for location,title in (("01","Tinggal di Balai"),("08","Tinggal di Pondok"),("10","Tinggal di Gerbang")):
            s=run_at(location)
            a=next(a for a in d.screen(s)["activities"] if a["id"]=="stay")
            self.assertEqual(a["title"],title)
            v=a["variants"][0]
            self.assertEqual((v["time"],v["can_rush"],v["selection"]["max"]),(1,False,2))
            with self.assertRaises(ValueError):apply(s,"stay",selection=s["party"])
            s["visit"]["attempts"]["previous"]=1
            selected=s["party"][:2]
            out=apply(s,"stay",selection=selected)
            self.assertEqual(out["elapsed"],s["elapsed"])
            self.assertEqual(len(out["party"]),1)
            self.assertEqual(out["last"]["removed"],selected)
            self.assertEqual(out["deeds"],s["deeds"])
            self.assertEqual(out["inventory"],s["inventory"])
            if e.active(out):out=apply(out,"event.ignore")
            self.assertFalse(next(a for a in d.screen(out)["activities"] if a["id"]=="stay")["variants"][0]["available"])
        s=run_at("05");s["inventory"]["gold"]=10
        out=apply(s,"buy",exchange=[1,2])
        self.assertEqual((out["inventory"]["gold"],out["inventory"]["potion"],out["elapsed"]),(0,7,1))
        with self.assertRaises(ValueError):apply(s,"buy",exchange=[0,3])
    def test_removed_fixed_activities(self):
        self.assertNotIn("catch",[a["id"] for a in d.LOC["04"][2]])
        self.assertNotIn("fellow",[a["id"] for a in d.LOC["10"][2]])
        for loc in ("11","12","13","14","15"):
            self.assertNotIn("stay",[a["id"] for a in d.LOC[loc][2]])
