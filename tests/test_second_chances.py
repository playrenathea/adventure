import copy,json,unittest
from adventure import domain as d
from adventure.test_slice import at,deck,apply

class SecondChances(unittest.TestCase):
    def test_rewind_restores_full_state_and_one_shared_use(self):
        s=d.new(deck(),42)
        temple=apply(s,"move",destination="02")
        studied=apply(temple,"study")
        self.assertGreater(studied["inventory"]["information"],0)
        self.assertIn(temple["revision"],[c["revision"] for c in d.rewind_choices(studied)])
        rew=d.rewind(json.loads(json.dumps(studied)),temple["revision"],studied["revision"])
        for k in ("elapsed","rng","inventory","party","pool","removed","visit","location","identities"):
            self.assertEqual(rew[k],temple[k],k)
        self.assertEqual(rew["deeds"],{"good":True,"bad":True})
        self.assertEqual(d.allowed(rew),["Protect","Silence"])
        self.assertTrue(rew["memory"]["rewind_used"])
        self.assertEqual([e["kind"] for e in rew["memory"]["events"]],["activity","rewind"])
        self.assertEqual(d.activity_count(rew,"study"),0)
        self.assertEqual(d.rewind_choices(rew),[])
        rew["location"]="14"
        with self.assertRaises(ValueError):d.rewind(rew,0,rew["revision"])
    def test_legacy_no_fake_rewind_and_location_restriction(self):
        s=d.new(deck(),42)
        s["memory"].pop("checkpoints");s["memory"].pop("rewind_used")
        s=d.screen(s)["state"]
        self.assertEqual(d.rewind_choices(s),[])
        s=apply(s,"move",destination="02")
        self.assertEqual([x["revision"] for x in d.rewind_choices(s)],[0])
        s=apply(s,"move",destination="05")
        with self.assertRaises(ValueError):d.rewind(s,0,s["revision"])
    def losing(self,loc,aid):
        s=at(loc,deck()[:3]);s["inventory"]["potion"]=2
        for cid in s["party"]:
            for effect in ("Protect","Silence"):
                targets=d.inspect(s,aid,0,[cid])["targets"]
                target=next((t["pos"] for t in targets if effect in t["allowed"]),None)
                if target is None:continue
                x=apply(s,aid,deploy=[cid],potions=[[effect,target]])
                if x["last"]["battle"]["outcome"]=="LOSE":return s,x,[cid]
        self.fail("No deterministic losing formation")
    def test_retry_persists_cost_and_locks_encounter(self):
        for loc,aid in (("11","fight-bandits"),("13","fight-spiders"),("14","fight-witch")):
            s,x,formation=self.losing(loc,aid)
            self.assertEqual(x["inventory"]["potion"],1)
            self.assertEqual(x["pending"]["kind"],"retry")
            self.assertEqual(x["status"],"active")
            with self.assertRaises(ValueError):apply(x,aid,deploy=formation)
            declined=d.retry_decision(x,False,x["revision"])
            self.assertEqual(declined["status"],"game_over")
            y=d.retry_decision(json.loads(json.dumps(x)),True,x["revision"])
            with self.assertRaises(ValueError):d.retry_decision(y,False,y["revision"])
            with self.assertRaises(ValueError):apply(y,"move",destination="15")
            self.assertTrue(d.inspect(y,aid,0,formation)["enemy"])
            z=apply(y,aid,deploy=formation)
            self.assertEqual(z["elapsed"],s["elapsed"]+2)
            self.assertEqual(z["inventory"]["potion"],1)
            self.assertNotEqual((z["pending"] or {}).get("kind"),"retry")
            self.assertTrue(z["memory"]["events"][-1]["retry"])
    def test_timeout_no_retry(self):
        s,_,formation=self.losing("13","fight-spiders")
        s["elapsed"]=14
        x=apply(s,"fight-spiders",deploy=formation)
        self.assertEqual(x["status"],"game_over")
        self.assertIsNone(x["pending"])
