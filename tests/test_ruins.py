import json
import unittest
from adventure import domain as d
from adventure.battle_adapter import SPIRITS, battle, plain, detail
from adventure.test_slice import deck, at, apply, get

class RuinsTest(unittest.TestCase):
    def fixture(self):
        required=[next(i for i,c in d.CAT.items() if d.match(c,f)) for f in ({"role":"Magic"},{"role":"Support"},{"skill":"Protect"},{"skill":"Silence"})]
        ids=list(dict.fromkeys(required));ids+=( [i for i in d.CAT if i not in ids][:9-len(ids)] )
        s=d.new(ids,42);s["location"]="19";s["party"]=ids;s["pool"]=[];s["elapsed"]=8
        s["deeds"]["good"]=True;s["inventory"].update(potion=1,information=2)
        self.assertTrue(all(d.cond(s,f) for f in ({"role":"Magic"},{"role":"Support"},{"skill":"Protect"},{"skill":"Silence"})))
        return s
    def available(self,s,aid):
        return next(a["variants"][0]["available"] for a in d.screen(s)["activities"] if a["id"]==aid)
    def test_routes_and_replay(self):
        s=self.fixture()
        self.assertFalse(self.available(s,"ruins-main"))
        self.assertFalse(self.available(s,"ruins-secret"))
        with self.assertRaises(ValueError):apply(s,"ruins-secret",destination="21")
        a=apply(s,"ruins-altar");self.assertEqual(a["inventory"]["potion"],0)
        self.assertEqual(a["elapsed"],9);self.assertTrue(self.available(a,"ruins-main"))
        self.assertFalse(self.available(a,"ruins-secret"))
        self.assertFalse(self.available(a,"ruins-altar"))
        with self.assertRaises(ValueError):apply(a,"ruins-altar")
        main=apply(a,"ruins-main",destination="20")
        self.assertEqual((main["location"],main["status"],main["elapsed"]),("20","checkpoint",9))
        b=apply(json.loads(json.dumps(a)),"ruins-inscription")
        self.assertEqual(b["inventory"]["information"],0)
        self.assertTrue(self.available(b,"ruins-secret"))
        secret=apply(b,"ruins-secret",destination="21")
        self.assertEqual((secret["location"],secret["status"],secret["elapsed"]),("21","checkpoint",10))
        self.assertEqual(secret["deeds"],s["deeds"])
    def test_requirements(self):
        s=self.fixture();s["deeds"]["bad"]=True
        self.assertFalse(self.available(s,"ruins-altar"))
        s["deeds"]["bad"]=False;s["inventory"]["potion"]=0
        self.assertFalse(self.available(s,"ruins-altar"))
        s["inventory"]["information"]=1
        self.assertFalse(self.available(s,"ruins-inscription"))
        s=at("19",[get("Ronin")]);s["inventory"]["information"]=2
        self.assertFalse(self.available(s,"ruins-inscription"))
    def test_legacy_and_deadline(self):
        s=self.fixture();s["status"]="checkpoint"
        s=d.screen(s)["state"];self.assertEqual(s["status"],"active")
        s["elapsed"]=14
        a=apply(s,"ruins-altar");self.assertEqual(a["status"],"game_over")
        self.assertEqual(a["inventory"]["potion"],1)
    def test_arwah_engine(self):
        a,t=battle([plain("test",30)],SPIRITS)
        self.assertEqual(t,[30,30])
        self.assertEqual([c.raw_power for c in SPIRITS],[0,0,0])
        self.assertEqual(detail(a,t)["teams"][1][2]["status"],"Protected")
        a,t=battle([plain("test",0)],SPIRITS,potions=[("Silence",(1,0)),("Silence",(1,1)),("Silence",(1,2))])
        self.assertEqual(t[1],30)
    def test_battle_win_lose_draw(self):
        s=at("19",[get("Ronin")]);s["elapsed"]=8
        for weapons,expected in [(0,"LOSE"),(20,"WIN")]:
            s["inventory"]["weapon"]=weapons
            a=apply(s,"ruins-spirits",deploy=s["party"])
            self.assertEqual(a["last"]["battle"]["outcome"],expected)
            self.assertIsNone(a["pending"])
            self.assertEqual(a["status"],"active" if expected=="WIN" else "game_over")
            if expected=="WIN":self.assertTrue(self.available(a,"ruins-main"))
        # Find a real catalog card whose normal battle total plus weapon reaches 30.
        for cid in deck():
            for weapons in range(11):
                if battle([d.CAT[cid]],SPIRITS,weapons)[1] != [30,30]:continue
                s=at("19",[cid]);s["inventory"]["weapon"]=weapons
                a=apply(s,"ruins-spirits",deploy=s["party"])
                self.assertEqual(a["last"]["battle"]["outcome"],"DRAW")
                self.assertEqual(a["status"],"game_over");self.assertIsNone(a["pending"])
                return
        self.fail("No deterministic draw fixture")
