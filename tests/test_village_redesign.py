import copy,json,unittest
from unittest.mock import patch
from adventure import domain as d
from adventure.test_slice import at,deck,apply
from adventure.content import LOC,PAGES

def opt(s,aid,i=0):
    return next(a for a in d.screen(s)["activities"] if a["id"]==aid)["variants"][i]

class VillageRedesign(unittest.TestCase):
    def test_routes(self):
        expected=[["02","04","03","05"],["01","04","03","05"],["01","04","05","06","09","10"],["01","03","05","06","07","10"],["02","04","07","08"],["04","03","07","08","09"],["04","05","06","08","12"],["05","06","09","12"],["03","06","08","10"],["04","03","09","12"]]
        for i,ds in enumerate(expected,1):
            self.assertEqual(next(a for a in LOC[f"{i:02}"][2] if a["id"]=="move")["variants"][0]["move"],ds)
    def test_welcome_persist(self):
        s=at("03");x=apply(s,"welcome")
        self.assertEqual((x["inventory"]["gold"],x["inventory"]["information"]),(2,1))
        x=apply(x,"move",destination="01");x=apply(x,"move",destination="03")
        x=json.loads(json.dumps(x))
        self.assertFalse(opt(x,"welcome")["available"])
        self.assertEqual(opt(x,"welcome")["tracker"],{"used":1,"limit":1})
        self.assertTrue(opt(at("03"),"welcome")["available"])
        with self.assertRaises(ValueError):apply(x,"welcome")
    def test_time_and_duel(self):
        for t in (0,3,4,5):
            s=at("01");s["elapsed"]=t
            self.assertEqual(opt(s,"farewell")["available"],t>=4)
            s["location"]="09"
            self.assertEqual(opt(s,"duel")["available"],t<=4)
        s=at("09");s["elapsed"]=2
        x=apply(s,"duel",deploy=s["party"])
        self.assertEqual(x["location"],"09")
        if x["pending"]:
            p=x["pending"];x=d.continuation(x,p["choices"][:p["count"]],x["revision"])
        self.assertEqual(x["location"],"09")
        self.assertFalse(opt(x,"duel")["available"])
    def test_optional_exclusive(self):
        for loc,aid,res in (("05","brew","potion"),("07","farm","gold")):
            s=at(loc);s["inventory"]["information"]=1
            base=opt(s,aid)["gain"][res]
            x=apply(s,aid,free_bonus=True)
            self.assertEqual((x["inventory"][res],x["inventory"]["information"]),(base,2))
            y=apply(s,aid,bonus=True)
            self.assertEqual((y["inventory"][res],y["inventory"]["information"]),(base+1,0))
            with self.assertRaises(ValueError):apply(s,aid,bonus=True,free_bonus=True)
    def test_bonus_declarations(self):
        for loc,aid,base,amount,conds in (("02","study",3,1,[{"role":"Magic"},{"role":"Support"}]),("08","scout",4,2,[{"role":"Agility"},{"role":"Ranged"}])):
            v=next(a for a in LOC[loc][2] if a["id"]==aid)["variants"][0]
            self.assertEqual(v["gain"],{"information":base})
            self.assertEqual(v["bonuses"],[{"when":[c],"gain":{"information":amount}} for c in conds])
    def test_shared_crime(self):
        filters=[{"role":"Agility"},{"role":"Magic"},{"skill":"Silence"}]
        ids=list(dict.fromkeys(next(i for i,c in d.CAT.items() if d.match(c,f)) for f in filters))
        ids+=[i for i in d.CAT if i not in ids][:3-len(ids)]
        full=ids+[i for i in d.CAT if i not in ids][:9-len(ids)]
        s=d.new(full,42);s["party"]=ids;s["pool"]=[i for i in full if i not in ids];s["location"]="04"
        self.assertEqual(opt(s,"pickpocket")["crime_attempt"],1)
        with patch.object(d,"rng",return_value=1):x=apply(s,"pickpocket")
        self.assertEqual(x["inventory"]["gold"],5)
        x=apply(x,"move",destination="06")
        self.assertEqual(opt(x,"steal")["crime_attempt"],2)
        before=copy.deepcopy(x)
        with patch.object(d,"rng",return_value=1):y=apply(x,"steal")
        self.assertEqual(y["status"],"game_over");self.assertEqual(y["inventory"],before["inventory"]);self.assertTrue(y["last"]["caught"])
        self.assertEqual(x,before)
        with patch.object(d,"rng",return_value=2):z=apply(x,"steal")
        self.assertEqual(z["inventory"]["weapon"],1)
        self.assertEqual(d.crime_count(z),2)
    def test_legacy_partial(self):
        s=at("03");del s["memory"];s["visit"]["attempts"]["welcome"]=1
        self.assertFalse(opt(s,"welcome")["available"])
        self.assertNotIn("memory",s)
        x=apply(s,"move",destination="01")
        x=apply(x,"move",destination="03")
        self.assertFalse(opt(x,"welcome")["available"])
