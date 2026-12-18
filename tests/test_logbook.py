import copy, itertools, unittest
from adventure.logbook import compose, normalize, event_text
def event(i,kind="activity",aid="move",origin="01",dest="02",**kw):
    return dict(revision=i,kind=kind,activity_id=aid,title=aid,origin=origin,destination=dest,elapsed_before=i-1,elapsed=i,status="active",pending=False,delta={},recruited=[],removed=[],deeds=[]) | kw
class LogbookTest(unittest.TestCase):
    def test_combinations(self):
        # Synthetic projections: exercise every ordered combination of action shapes.
        shapes=[("move","01","02"),("move","02","01"),("calling","02","02"),("brew","05","05"),("trade","04","04"),("fight-spiders","13","13"),("ritual","14","14")]
        count=0
        for sequence in itertools.product(shapes,repeat=4):
            es=[event(i+1,aid=a,origin=o,dest=d) for i,(a,o,d) in enumerate(sequence)]
            m={"events":es};before=copy.deepcopy(m)
            blocks=compose(m,{},{});self.assertEqual(m,before)
            self.assertEqual([r for b in blocks for r in b["revisions"]],list(range(1,5)))
            self.assertEqual(blocks,compose(m,{},{}))
            self.assertTrue(all(b["text"] for b in blocks));count+=1
        self.assertEqual(count,2401)
    def test_pending(self):
        a=event(1,aid="fight-spiders",origin="13",dest="13",pending=True,battle={"outcome":"WIN","totals":[61,18],"participants":["mage"],"potions":[{"effect":"Protect","side":0,"target":"mage"}]})
        b=event(2,kind="route",aid="fight-spiders",origin="13",dest="15",delta={"information":-12})
        es=normalize([a,b]);self.assertEqual(len(es),1);self.assertFalse(es[0]["pending"])
        txt=compose({"events":[a,b]},{"mage":"Temple Resident"},{"mage":"Blue Mage"})[0]["text"]
        self.assertIn("seorang diri",txt);self.assertIn("perlindungan pada penghuni kuil (Blue Mage)",txt);self.assertIn("Tepi Sungai",txt);self.assertNotIn("belum diselesaikan",txt)
    def test_timeout(self):
        a=event(1,kind="timeout",aid="calling",origin="02",dest="02",status="game_over")
        self.assertNotIn("bergabung",event_text(a,{},{}))
    def test_training_loss(self):
        a=event(1,aid="duel",origin="09",dest="10",battle={"outcome":"LOSE","totals":[1,9]})
        self.assertNotIn("berakhir di",event_text(a,{},{}))
    def test_caught(self):
        a=event(1,aid="pickpocket",origin="04",dest="04",status="game_over",caught=True,rolls=[1])
        text=event_text(a,{},{})
        self.assertIn("tertangkap",text)
        self.assertNotIn("kantong",text)
    def test_toll_without_loss(self):
        a=event(1,aid="toll",origin="11",dest="15")
        self.assertNotIn("meninggalkan",event_text(a,{},{}))

    def test_route_chain(self):
        es=[event(1,origin="01",dest="02"),event(2,origin="02",dest="05")]
        blocks=compose({"events":es,"start":{"location":"01"}},{},{})
        self.assertEqual(len(blocks),1);self.assertIn("melalui Kuil",blocks[0]["text"])
