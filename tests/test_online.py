import unittest,tempfile,os
from online import server as s
from adventure import domain as d
class OnlineTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        s.DB=os.path.join(self.tmp.name,"sessions.sqlite")
        self.deck=list(d.CAT)[:9]
        self.view,self.sid=s.execute({"cmd":"new","deck":self.deck},None)
    def tearDown(self):self.tmp.cleanup()
    def test_scope(self):
        v=self.view
        self.assertEqual(v["state"]["location"],"01")
        self.assertFalse({"rng","deck","visit","removed"} & v["state"].keys())
        self.assertEqual(set(v["narrative"]),{a["id"] for a in v["activities"]})
        self.assertNotIn("10",v["locations"])
        self.assertTrue(all("outcome" not in x for x in v["narrative"].values()))
    def test_session_and_revision(self):
        with self.assertRaises(s.RequestError):s.execute({"cmd":"screen"},None)
        with self.assertRaises(s.RequestError):s.execute({"cmd":"screen","state":self.view["state"]},self.sid)
        cmd={"cmd":"commit","aid":"move","index":0,"inputs":{"destination":"02"},"revision":0}
        v,_=s.execute(cmd,self.sid)
        self.assertEqual(v["state"]["location"],"02")
        with self.assertRaises(s.RequestError):s.execute(cmd,self.sid)
        self.assertEqual(s.execute({"cmd":"screen"},self.sid)[0],v)
    def test_no_debug(self):
        with self.assertRaises(s.RequestError):s.execute({"cmd":"new","deck":self.deck,"debug":"witch"},None)
if __name__=="__main__":unittest.main()
