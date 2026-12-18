import copy,json,unittest
from adventure import domain as d
from adventure.test_slice import at,deck,apply
from adventure.battle_adapter import battle

def option(s,kind):
    return next(a["variants"][0] for a in d.screen(s)["activities"] if a["id"]=="special-"+kind)
def buy(s,kind,key=None,owner=None):
    return apply(s,"special-"+kind,special_skill=key or d.special_choices(s,kind)[0],special_owner=owner or s["party"][0])

class SpecialItems(unittest.TestCase):
    def test_catalog_stable_unique_and_outside_deck(self):
        for kind,n in (("potion",5),("weapon",9)):
            s=at(d.SPECIAL[kind]["location"])
            before=copy.deepcopy(s)
            choices=d.special_choices(s,kind)
            self.assertEqual(len(choices),n)
            keys={d.skill_key(d.SKILLS[k]) for k in choices}
            self.assertEqual(len(keys),n)
            self.assertFalse(keys & {d.skill_key(sk) for cid in s["deck"] for sk in d.CAT[cid].skills})
            self.assertEqual(choices,d.special_choices(json.loads(json.dumps(s)),kind))
            self.assertEqual(s,before)
            s["rng"]+=1
            self.assertEqual(choices,d.special_choices(s,kind))

    def test_paid_and_lifetime_limit(self):
        for kind,price in (("potion",7),("weapon",6)):
            s=at(d.SPECIAL[kind]["location"]);s["inventory"]["gold"]=price
            keys=d.special_choices(s,kind)
            with self.assertRaises(ValueError):buy(s,kind,"bad")
            if kind=="weapon":
                with self.assertRaises(ValueError):buy(s,kind,owner=s["pool"][0])
            x=buy(s,kind)
            self.assertEqual(x["inventory"]["gold"],0);self.assertEqual(x["elapsed"],1)
            self.assertEqual(x["inventory"]["weapon"],0);self.assertEqual(x["inventory"]["potion"],0)
            self.assertEqual(x["special"][kind]["id"],keys[0])
            self.assertFalse(option(x,kind)["available"])
            x["inventory"]["gold"]=100
            with self.assertRaises(ValueError):buy(x,kind)

    def test_free_and_revisit_and_no_theft(self):
        ids=deck();ids[0]=next(cid for cid,c in d.CAT.items() if d.match(c,{"role":"Agility"}) and cid not in ids)
        for kind,act,inputs in (("potion","brew",{}),("weapon","weapons",{"exchange":[1,0,0,0]})):
            s=d.new(ids,42);s["location"]=d.SPECIAL[kind]["location"];s["party"]=ids[:];s["pool"]=[];s["inventory"]["gold"]=15
            self.assertFalse(option(s,kind)["special"]["free"])
            self.assertTrue(all(c["met"] for c in option(s,kind)["special"]["checks"][:-1]))
            x=apply(s,act,**inputs)
            d.move(x,"04");d.move(x,s["location"])
            self.assertTrue(option(x,kind)["special"]["free"])
            y=buy(x,kind);self.assertEqual(x["inventory"]["gold"],y["inventory"]["gold"])
        s=d.new(ids,42);s["location"]="06";s["party"]=ids[:];s["pool"]=[];s["visit"]["successes"]["steal"]=1
        self.assertFalse(option(s,"weapon")["special"]["free"])

    def test_weapon_skill_exploration_witch_lost(self):
        s=at("06",deck());s["inventory"]["gold"]=6
        key=next(k for k in d.special_choices(s,"weapon") if str(d.SKILLS[k].skill_type)=="Powerup")
        owner=next(cid for cid in s["party"] if not d.match(d.CAT[cid],{"skill":"Powerup"}))
        x=buy(s,"weapon",key,owner);self.assertTrue(d.match(d.party_class(x,owner),{"skill":"Powerup"}))
        self.assertNotEqual(d.party_class(x,owner),d.CAT[owner])
        p,en=d.formation(x,"witch",[cid for cid in x["party"] if cid!=owner][:3])
        self.assertIn(d.party_class(x,owner),en)
        d.remove_cards(x,[owner]);self.assertTrue(d.item_view(x,"weapon")["lost"])
        self.assertEqual(d.party_class(x,owner),d.CAT[owner]);self.assertFalse(option(x,"weapon")["available"])

    def test_potion_applied_to_law_before_arena_and_consumed(self):
        s=at("05",deck()[:3]);s["inventory"]["gold"]=7
        key=next(k for k in d.special_choices(s,"potion") if str(d.SKILLS[k].skill_type)=="Law")
        x=buy(s,"potion",key);d.move(x,"14")
        deploy=x["party"][:1];pos=[1,0]
        preview=d.inspect(x,"fight-witch",0,deploy,pos)
        self.assertEqual(preview["targets"][1]["card"]["skills"][-1],d.SKILLS[key].text)
        p,en=d.formation(x,"witch",deploy)
        d.apply_special_potion(x,p,en,pos)
        arena,_=battle(p,en)
        self.assertIsNone(arena.special_environment)
        y=apply(x,"fight-witch",deploy=deploy,special_target=pos)
        self.assertTrue(y["special"]["potion"]["used"])
        self.assertFalse(x["special"]["potion"]["used"])
        self.assertEqual(y["last"]["battle_evidence"]["special_potion"]["target"],"Penyihir")
        self.assertEqual(y["inventory"]["potion"],0)

    def test_retry_no_refund_rewind_and_old_save(self):
        s=at("05",deck()[:3]);s["inventory"]["gold"]=7
        del s["special_seed"]
        self.assertIsNone(d.screen(s)["special"]["potion"])
        x=buy(s,"potion");d.move(x,"13")
        deploy=x["party"][:1]
        y=apply(x,"fight-spiders",deploy=deploy,special_target=[0,0])
        self.assertEqual(y["last"]["battle"]["outcome"],"LOSE")
        self.assertTrue(y["special"]["potion"]["used"])
        z=d.retry_decision(y,True,y["revision"])
        with self.assertRaises(ValueError):apply(z,"fight-spiders",deploy=deploy,special_target=[0,0])
        q=apply(z,"fight-spiders",deploy=deploy)
        self.assertTrue(q["special"]["potion"]["used"])
        # A separate active timeline verifies restoring ownership before/after acquisition.
        x=buy(s,"potion");d.move(x,"02")
        r=d.rewind(x,0,x["revision"])
        self.assertIsNone(d.special_item(r,"potion"))
        self.assertEqual(r["inventory"]["gold"],7)
        self.assertEqual(d.special_choices(r,"potion"),d.special_choices(s,"potion"))

    def test_timeout_and_malicious_targets(self):
        s=at("05");s["inventory"]["gold"]=7;s["elapsed"]=14
        x=buy(s,"potion");self.assertNotIn("special",x);self.assertEqual(x["inventory"]["gold"],7)
        s["elapsed"]=0;x=buy(s,"potion");d.move(x,"09")
        for pos in ([2,0],[0,99],[-1,0],[0,-1]):
            with self.assertRaises(ValueError):apply(x,"duel",deploy=x["party"][:1],special_target=pos)

    def test_rewind_preview_special_and_legacy(self):
        s=at("05",deck()[:3]);s["inventory"]["gold"]=7
        x=buy(s,"potion");d.move(x,"02")
        # One more actual action creates a checkpoint with the item acquired.
        x=apply(x,"study")
        views=d.rewind_choices(x)
        self.assertIsNone(next(c for c in views if c["revision"]==0)["special"]["potion"])
        self.assertEqual(next(c for c in views if c["revision"]==1)["special"]["potion"]["id"],x["special"]["potion"]["id"])
        self.assertFalse(x["special"]["potion"]["used"])
