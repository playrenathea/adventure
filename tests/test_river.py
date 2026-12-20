import copy,json,unittest
from adventure import domain as d, river
from adventure.test_slice import deck

def pick(roles):
    return next(i for i,c in d.CAT.items() if set(map(str,c.roles))==set(roles))

def fixture(roles, potion=4, information=10, elapsed=8, legacy=False):
    party=[pick(r.split("+")) for r in roles]
    ids=party+[i for i in d.CAT if i not in party][:9-len(party)]
    s=d.new(ids,1,selected=party[:3])
    s["party"]=party;s["pool"]=[i for i in d.CAT if i not in party]
    s["location"]="15";s["elapsed"]=elapsed;s["inventory"].update(potion=potion,information=information)
    if legacy:s["status"]="segment_complete"
    return s

def step(s,kind,actor,target=None):
    return d.river_command(s,"river_step",s["revision"],{"kind":kind,"actor":actor,"target":target or actor})

class RiverTest(unittest.TestCase):
    def test_role_matrix(self):
        for r, expected in {"Tank":(0,0,False,3),"Melee":(0,None,True,3),"Agility":(0,None,True,3),"Magic":(1,1,True,3),"Support":(None,0,True,3),"Ranged":(None,None,True,1)}.items():
            self.assertEqual(river.role_options([r]),expected)
        self.assertEqual(river.role_options(["Magic","Support"]),(1,0,True,3))
        self.assertEqual(river.role_options(["Tank","Magic"]),(0,0,False,3))
        self.assertEqual(river.role_options(["Ranged","Agility"]),(0,None,True,2))
        self.assertEqual(river.role_options([]),(None,None,True,3))

    def test_carry_cross_refresh_undo_and_history(self):
        s=fixture(["Tank","Support","Ranged"])
        before=copy.deepcopy(s);tank,support,ranged=s["party"]
        a=step(s,"carry",tank,ranged)
        self.assertEqual(d.river_view(a)["crossed"],[ranged])
        self.assertEqual(d.river_view(a)["inventory"]["potion"],4)
        with self.assertRaises(ValueError):step(a,"carry",support,tank)
        b=step(a,"cross",tank)
        c=step(b,"carry",tank,support)
        self.assertEqual(d.river_view(c)["inventory"]["potion"],2)
        self.assertEqual(s,before)
        self.assertEqual(c["inventory"],before["inventory"])
        self.assertEqual(c["memory"],before["memory"])
        self.assertEqual(c["elapsed"],before["elapsed"])
        self.assertEqual(d.river_view(json.loads(json.dumps(c)))["crossed"],s["party"])
        u=d.river_command(c,"river_undo",c["revision"])
        self.assertEqual(d.river_view(u),d.river_view(b))
        u["rng"]=0
        committed=d.river_command(u,"river_commit",u["revision"])
        self.assertEqual(d.river_view(committed)["rolls"],{tank:2,ranged:2})
        ready=d.river_command(committed,"river_ack",committed["revision"])
        for route in ("16","17","18","19"):
            z=d.river_command(ready,"river_finish",ready["revision"],destination=route)
            self.assertEqual((z["location"],z["elapsed"],z["status"]),(route,9,"active" if route in ("17","18","19") else "checkpoint"))
            self.assertEqual(z["party"],[tank,ranged]);self.assertEqual(z["removed"],[support])
            self.assertEqual(z["inventory"]["potion"],3)
            self.assertEqual(len(z["memory"]["events"]),1)
            e=z["memory"]["events"][0]
            self.assertEqual((e["crossed"],e["removed"],e["delta"]["potion"]),([tank,ranged],[support],-1))
            self.assertEqual(z["deeds"],s["deeds"])
            self.assertNotIn("river_plan",z)

    def test_magic_and_information(self):
        s=fixture(["Magic","Ranged","Agility+Ranged"])
        magic,ranged,hybrid=s["party"]
        a=step(s,"cross",magic);self.assertEqual(d.river_view(a)["inventory"]["potion"],3)
        b=step(a,"carry",magic,ranged);self.assertEqual(d.river_view(b)["inventory"]["potion"],1)
        c=step(b,"information",hybrid);self.assertEqual(d.river_view(c)["inventory"]["information"],8)
        self.assertEqual(d.river_view(step(s,"information",ranged))["inventory"]["information"],9)
        self.assertEqual(d.river_view(step(s,"information",magic))["inventory"]["information"],7)
        with self.assertRaises(ValueError):step(c,"cross",hybrid)

    def test_invalid_and_timeout(self):
        s=fixture(["Magic","Ranged","Support"],potion=0,information=0,elapsed=14)
        magic,ranged,support=s["party"]
        with self.assertRaises(ValueError):step(s,"cross",magic)
        with self.assertRaises(ValueError):step(s,"cross",ranged)
        with self.assertRaises(ValueError):d.river_command(s,"river_finish",0,destination="16")
        a=step(s,"carry",support,magic)
        self.assertEqual(d.river_view(a)["crossed"],[magic])
        with self.assertRaises(ValueError):d.river_command(a,"river_finish",1,destination="16")
        with self.assertRaises(ValueError):d.river_command(a,"river_finish",0,destination="20")
        z=d.river_command(a,"river_commit",0)
        self.assertEqual((z["elapsed"],z["status"],z["location"]),(15,"game_over","15"))
        self.assertEqual(z["party"],s["party"]);self.assertEqual(z["inventory"],s["inventory"])

    def test_resume_old_checkpoint(self):
        s=fixture(["Tank","Ranged","Support"],legacy=True)
        a=d.screen(s)
        self.assertEqual(a["state"]["status"],"active")
        self.assertEqual(a["river"]["waiting"],s["party"])
        self.assertEqual(a["state"]["memory"],s["memory"])
        self.assertEqual(a["state"]["elapsed"],s["elapsed"])

    def test_rescue_never_rolls_and_preserves_actions(self):
        s=fixture(["Tank","Ranged","Support"],potion=2,information=2)
        tank,ranged,support=s["party"];s["rng"]=3
        p=step(step(s,"cross",tank),"information",ranged)
        c=d.river_command(p,"river_commit",p["revision"])
        self.assertEqual(c["elapsed"],9)
        self.assertEqual(c["inventory"]["information"],1)
        self.assertEqual(d.river_view(c)["rolls"],{tank:6,ranged:1})
        self.assertEqual(d.river_view(c)["safe"],[tank])
        self.assertEqual(d.river_view(c)["drifting"],[ranged])
        self.assertEqual(len(c["memory"]["events"]),0)
        with self.assertRaises(ValueError):d.river_command(c,"river_commit",p["revision"])
        with self.assertRaises(ValueError):d.river_command(c,"river_undo",c["revision"])
        a=d.river_command(json.loads(json.dumps(c)),"river_ack",c["revision"])
        self.assertEqual(d.river_view(a)["phase"],"rescue")
        self.assertEqual(d.river_view(a)["options"][tank]["carry_cost"],1)
        with self.assertRaises(ValueError):step(a,"information",support)
        b=step(a,"carry",support,ranged)
        self.assertEqual(d.river_view(b)["planned"],[ranged])
        self.assertEqual(d.river_view(b)["inventory"]["potion"],2)
        b=d.river_command(b,"river_undo",b["revision"])
        b=step(b,"carry",tank,ranged)
        out=d.river_command(b,"river_rescue",b["revision"])
        self.assertEqual(out["rng"],c["rng"])
        self.assertEqual(out["elapsed"],9)
        self.assertEqual(out["inventory"]["potion"],1)
        self.assertEqual(d.river_view(out)["rescued"],[ranged])
        self.assertEqual(d.river_view(out)["safe"],[tank,ranged])
        with self.assertRaises(ValueError):d.river_command(out,"river_rescue",out["revision"])
        result=d.river_command(out,"river_finish",out["revision"],destination="17")
        self.assertEqual(result["party"],[tank,ranged])
        e=result["memory"]["events"][0]
        self.assertEqual(e["river"]["rescued"],[ranged])
        self.assertEqual(e["river"]["left_behind"],[support])
        self.assertEqual(e["river"]["swept_away"],[])
        self.assertEqual(e["elapsed_before"],8)
        self.assertEqual(e["delta"]["information"],-1)
        self.assertEqual(e["delta"]["potion"],-1)

    def test_decline_rescue_and_all_fail(self):
        s=fixture(["Tank","Ranged","Support"],potion=0,information=0)
        tank,ranged,support=s["party"];s["rng"]=3
        p=step(step(s,"cross",tank),"carry",support,ranged)
        c=d.river_command(p,"river_commit",p["revision"])
        a=d.river_command(c,"river_ack",c["revision"])
        self.assertEqual(d.river_view(a)["phase"],"ready")
        z=d.river_command(a,"river_finish",a["revision"],destination="16")
        self.assertEqual(z["last"]["river"]["swept_away"],[ranged])
        self.assertEqual(z["last"]["river"]["left_behind"],[support])
        s=fixture(["Tank","Ranged","Support"],potion=0,information=0)
        tank=s["party"][0]
        s["rng"]=next(i for i in range(100) if d.rng({"rng":i},6)==0)
        p=step(s,"cross",tank)
        c=d.river_command(p,"river_commit",p["revision"])
        a=d.river_command(c,"river_ack",c["revision"])
        self.assertEqual(d.river_view(a)["phase"],"ready")
        z=d.river_command(a,"river_finish",a["revision"])
        self.assertEqual(z["status"],"game_over")
        self.assertEqual(z["party"],[])
        self.assertEqual(z["last"]["river"]["swept_away"],[tank])

    def test_cancel_plan_does_not_charge(self):
        s=fixture(["Tank","Ranged","Support"])
        a=step(s,"cross",s["party"][0])
        self.assertEqual(d.river_command(a,"river_cancel",a["revision"]),s)

    def test_impossible_initial_plan_can_end(self):
        s=fixture(["Ranged","Magic","Magic+Ranged"],potion=0,information=0)
        self.assertFalse(d.river_view(s)["can_progress"])
        c=d.river_command(s,"river_commit",s["revision"])
        self.assertEqual(d.river_view(c)["rolls"],{})
        a=d.river_command(c,"river_ack",c["revision"])
        z=d.river_command(a,"river_finish",a["revision"])
        self.assertEqual((z["status"],z["elapsed"]),("game_over",9))

