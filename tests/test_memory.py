import copy, json, unittest
from adventure import domain as d

class MemoryTest(unittest.TestCase):
    def setUp(self):
        self.s=d.new(list(d.CAT)[:9],123)
    def test_new_and_move(self):
        s=self.s
        self.assertFalse(s["memory"]["partial"])
        self.assertEqual(s["memory"]["events"],[])
        before=copy.deepcopy(s)
        o=d.commit(s,"move",0,{"destination":"02"},s["revision"])
        self.assertEqual(s,before)
        self.assertEqual(len(o["memory"]["events"]),1)
        e=o["memory"]["events"][0]
        self.assertEqual((e["origin"],e["destination"],e["activity_id"]),("01","02","move"))
        self.assertEqual(e["elapsed"],o["elapsed"])
        self.assertEqual(d.screen(json.loads(json.dumps(o)))["state"]["memory"],o["memory"])
    def test_legacy_and_timeout(self):
        s=self.s
        del s["memory"]
        s["elapsed"]=14
        s["location"]="02"
        m=d.screen(s)["state"]
        self.assertTrue(m["memory"]["partial"])
        self.assertNotIn("memory",s)
        self.assertEqual(m["memory"]["events"],[])
        o=d.commit(s,"move",0,{"destination":"01"},s["revision"])
        e=o["memory"]["events"][0]
        self.assertEqual(e["kind"],"timeout")
        self.assertEqual(o["location"],"02")
        self.assertEqual(e["delta"],dict.fromkeys(d.RES,0))
        self.assertEqual(o["status"],"game_over")
    def test_pending_route_delta(self):
        s=self.s
        s["location"]="13"
        s["inventory"]["information"]=12
        s["pending"]={"kind":"route","title":"Exit the Woods","count":1,"choices":[{"destination":"15","cost":{"information":12}}]}
        s["last"]={"activity_id":"escape","title":"Escape","cost":{}}
        o=d.continuation(s,[0],s["revision"])
        e=o["memory"]["events"][0]
        self.assertEqual((e["kind"],e["destination"],e["delta"]["information"]),("route","15",-12))
        self.assertEqual(e["recruited"],[])
    def test_pending_recruit_not_double_counted(self):
        s=self.s
        i=s["pool"][0]
        s["pending"]={"kind":"recruit","count":1,"choices":[i],"destination":"10"}
        s["last"]={"title":"Friendly Duel","activity_id":"duel","cost":{}}
        o=d.continuation(s,[i],s["revision"])
        self.assertEqual(o["memory"]["events"][0]["recruited"],[i])
        self.assertEqual(o["identities"][i],"Trainee")
