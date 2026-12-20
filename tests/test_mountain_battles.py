import copy
import json
import random
import unittest
from adventure import domain as d
from adventure.battle_adapter import mountain_enemies, battle, plain, GIANT_ROLES, DWARF_ROLES
from adventure.test_slice import at, apply, deck

class MountainBattlesTest(unittest.TestCase):
    def test_generation(self):
        giant_roles=set()
        dwarf_roles=set()
        for seed in range(300):
            rand=random.Random(seed).randrange
            g=mountain_enemies("giant",rand)[0]
            rp=g.raw_power
            passive=g.skills[0].value
            boost=g.skills[1].value
            small=20-rp-passive
            self.assertTrue(rp>=passive>=small>=0)
            self.assertEqual(boost,(3*small+1)//2)
            self.assertEqual(battle([plain("test",0)],[g])[1][1],rp+passive+boost)
            self.assertEqual(battle([plain("test",0)],[g],potions=[("Silence",(1,0))])[1][1],rp+passive)
            giant_roles.add(tuple(map(str,g.roles)))
            ds=mountain_enemies("dwarves",rand)
            self.assertEqual(len(set(c.class_id for c in ds)),6)
            self.assertEqual(sum(c.raw_power for c in ds),8)
            self.assertEqual(sum(c.skills[0].value for c in ds),24)
            self.assertEqual(battle([plain("test",0)],ds)[1][1],32)
            self.assertEqual(battle([plain("test",0)],ds,potions=[("Silence",(1,i)) for i in range(6)])[1][1],8)
            dwarf_roles.update(tuple(map(str,c.roles)) for c in ds)
        self.assertEqual(giant_roles,set(GIANT_ROLES))
        self.assertEqual(dwarf_roles,set(DWARF_ROLES))

    def test_preview_and_reload(self):
        for loc,aid in (("17","fight-giant"),("18","fight-dwarves")):
            s=at(loc);s["status"]="checkpoint";s["elapsed"]=8
            s=d.screen(s)["state"];self.assertEqual(s["status"],"active")
            before=copy.deepcopy(s)
            enemy=d.inspect(s,aid,0)["enemy"]
            self.assertEqual(enemy,d.inspect(json.loads(json.dumps(s)),aid,0,s["party"][:1])["enemy"])
            self.assertEqual(enemy,d.inspect(s,aid,0,s["party"])["enemy"])
            self.assertEqual(s,before)

    def test_all_outcomes(self):
        for loc,aid,kind,reward in (("17","fight-giant","giant",{"weapon":1}),("18","fight-dwarves","dwarves",{"gold":6})):
            for expected in ("WIN","DRAW","LOSE"):
                for cid in deck():
                    for weapons in range(25):
                        s=at(loc,[cid]);s["elapsed"]=8;s["inventory"]["weapon"]=weapons
                        p,en=d.formation(s,kind,s["party"])
                        left,right=battle(p,en,weapons)[1]
                        outcome="WIN" if left>right else "DRAW" if left==right else "LOSE"
                        if outcome==expected:break
                    else:continue
                    break
                else:self.fail(f"No fixture for {kind} {expected}")
                out=apply(s,aid,deploy=s["party"])
                success=expected=="WIN" or (kind=="giant" and expected=="DRAW")
                self.assertEqual(out["last"]["battle"]["outcome"],expected)
                self.assertEqual(out["status"],"checkpoint" if success else "game_over")
                self.assertEqual(out["location"],"20" if success else loc)
                self.assertEqual(out["last"]["gain"],reward if success else {})
                self.assertEqual(out["elapsed"],9)
                self.assertEqual(out["party"],s["party"])
                self.assertEqual(out["deeds"],s["deeds"])
                self.assertIsNone(out["pending"])
                self.assertEqual(out["last"]["battle"]["totals"],[left,right])
                for key in d.RES:
                    self.assertEqual(out["inventory"][key],s["inventory"][key]+(reward.get(key,0) if success else 0))
                self.assertEqual(out["memory"]["events"][-1]["destination"],out["location"])
                with self.assertRaises(ValueError):apply(out,aid,deploy=out["party"])

    def test_timeout(self):
        for loc,aid in (("17","fight-giant"),("18","fight-dwarves")):
            s=at(loc);s["elapsed"]=14;s["inventory"]["weapon"]=20
            out=apply(s,aid,deploy=s["party"])
            self.assertEqual(out["status"],"game_over")
            self.assertEqual(out["inventory"],s["inventory"])
            self.assertNotIn("battle",out["last"])
