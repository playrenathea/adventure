"""Server-authoritative HTTP transport for the existing Adventure domain.
Only static UI and scoped presentation data leave the server.
Run from repository root with PYTHONPATH=src:. python -m online.server.
"""
import copy
import json
import os
import secrets
import sqlite3
import time
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from adventure import domain as d
from adventure.content import PAGES

ROOT = Path(__file__).resolve().parent
DB = os.environ.get("ADVENTURE_DB", "adventure-sessions.sqlite3")
TTL = 7 * 86400
MAX_BODY = 16384
MAX_SESSIONS = 10000

def connect():
    conn = sqlite3.connect(DB, timeout=10)
    conn.execute("CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY, state TEXT NOT NULL, updated INTEGER NOT NULL)")
    return conn

def narrative_at(location, aid):
    return next((a["narrative"] for a in PAGES[location]["activities"] if a["id"] == aid), {})

def presentation(state):
    v = d.screen(state)
    v["state"] = {k:copy.deepcopy(state[k]) for k in (
        "revision","party","pool","inventory","deeds","elapsed","location","status","last","pending","identities") if k in state}
    v["state"]["debug"] = None
    if v["state"]["pending"]:
        v["state"]["pending"].pop("destination",None)
    visible = {}
    destinations = {state["location"]}
    for a in v["activities"]:
        n = narrative_at(state["location"],a["id"])
        visible[a["id"]] = {k:n.get(k) for k in ("opportunity","action","obstacle")}
        for o in a["variants"]:
            destinations.update(o.get("move") or [])
            # Display UI dice prompt without disclosing destination probabilities.
            o["dice_route"] = bool(o.get("dice_route"))
            if o.get("battle"):
                o["battle"] = True
    v["locations"] = {k:d.LOC[k][0] for k in destinations}
    v["narrative"] = visible
    last=state.get("last") or {}
    n=narrative_at(last["origin"],last["activity_id"]).get("outcome",{}) if last.get("origin") in PAGES and last.get("activity_id") else {}
    key=(last.get("battle") or {}).get("outcome","").lower()
    if last.get("activity_id")=="duel" and last.get("recruited"): key="recruitment_complete"
    if last.get("activity_id")=="escort": key="river" if state["location"]=="15" else "bandit"
    v["outcome"]=n.get(key,n.get("default",""))
    return v

class RequestError(Exception):
    def __init__(self,message,status=400):
        super().__init__(message); self.status=status

def execute(p,sid):
    if not isinstance(p,dict): raise RequestError("Request tidak valid.")
    cmd=p.get("cmd")
    if cmd=="catalog":
        # All currently selectable cards are public display data, not canonical definitions.
        return d.catalog(),None
    if cmd not in ("new","screen","inspect","commit","continue"):
        raise RequestError("Command tidak tersedia.")
    with connect() as conn:
        conn.execute("BEGIN IMMEDIATE")
        now=int(time.time())
        if cmd=="new":
            deck=p.get("deck")
            if not isinstance(deck,list) or len(deck)!=9 or any(not isinstance(i,str) for i in deck):
                raise RequestError("Pilih 9 Class unik.")
            if p.get("debug") is not None or "state" in p:
                raise RequestError("Debug dan client state tidak tersedia.")
            state=d.new(deck,secrets.randbits(32))
            conn.execute("DELETE FROM sessions WHERE updated < ?",(now-TTL,))
            if conn.execute("SELECT count(*) FROM sessions").fetchone()[0]>=MAX_SESSIONS:
                raise RequestError("Server penuh.",503)
            sid=secrets.token_urlsafe(32)
            conn.execute("INSERT INTO sessions VALUES (?,?,?)",(sid,json.dumps(state),now))
            return presentation(state),sid
        row=conn.execute("SELECT state FROM sessions WHERE sid=? AND updated>=?",(sid or "",now-TTL)).fetchone()
        if not row: raise RequestError("Sesi tidak tersedia. Mulai permainan baru.",404)
        if "state" in p or "seed" in p or "debug" in p: raise RequestError("Client state tidak diterima.")
        state=json.loads(row[0])
        if cmd=="screen": return presentation(state),None
        if cmd=="inspect":
            index=p.get("index")
            a=d.get_activity(state,p["aid"])
            if type(index)!=int or not 0<=index<len(a["variants"]): raise RequestError("Opsi tidak valid.")
            return d.inspect(state,p["aid"],index,p.get("deploy")),None
        if p.get("revision")!=state["revision"]: raise RequestError("State sudah berubah. Muat ulang.",409)
        if cmd=="commit":
            inputs=p.get("inputs",{})
            if not isinstance(inputs,dict): raise RequestError("Pilihan tidak valid.")
            # Bound numeric input sizes before invoking domain.
            for k in ("count",):
                if k in inputs and (type(inputs[k])!=int or not 1<=inputs[k]<=1000): raise RequestError("Jumlah tidak valid.")
            if "exchange" in inputs and inputs["exchange"] is not None:
                if not isinstance(inputs["exchange"],list) or len(inputs["exchange"])>20 or any(type(x)!=int or not 0<=x<=999 for x in inputs["exchange"]): raise RequestError("Transaksi tidak valid.")
            state=d.commit(state,p["aid"],p["index"],inputs,p["revision"])
        else:
            state=d.continuation(state,p["ids"],p["revision"])
        conn.execute("UPDATE sessions SET state=?, updated=? WHERE sid=?",(json.dumps(state),now,sid))
        return presentation(state),None

class Handler(BaseHTTPRequestHandler):
    def reply(self,status,body,ctype,cookie=None):
        self.send_response(status)
        self.send_header("Content-Type",ctype)
        self.send_header("Content-Length",str(len(body)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'")
        if cookie: self.send_header("Set-Cookie",cookie)
        self.end_headers();self.wfile.write(body)
    def json_reply(self,status,value,cookie=None):
        self.reply(status,json.dumps(value,ensure_ascii=False).encode(),"application/json; charset=utf-8",cookie)
    def do_GET(self):
        path=self.path.split("?",1)[0]
        files={"/":("index.html","text/html"),"/app.js":("app.js","text/javascript")}
        if path=="/health":
            self.json_reply(200,{"status":"ok","version":"0.3.0"});return
        if path not in files:
            self.json_reply(404,{"error":"Not found"});return
        filename,ctype=files[path]
        self.reply(200,(ROOT/"static"/filename).read_bytes(),ctype+"; charset=utf-8")
    def do_POST(self):
        if self.path!="/api": self.json_reply(404,{"error":"Not found"});return
        if self.headers.get("Sec-Fetch-Site") not in (None,"same-origin","none"):
            self.json_reply(403,{"error":"Cross-origin request denied"});return
        origin=self.headers.get("Origin")
        host=self.headers.get("Host")
        if origin and origin not in ("https://"+host,"http://"+host):
            self.json_reply(403,{"error":"Origin tidak valid."});return
        if self.headers.get_content_type()!="application/json":
            self.json_reply(415,{"error":"JSON required"});return
        try:
            length=int(self.headers.get("Content-Length","0"))
            if not 0<length<=MAX_BODY: raise RequestError("Request terlalu besar.",413)
            p=json.loads(self.rfile.read(length))
            cookies=SimpleCookie(self.headers.get("Cookie",""))
            sid=cookies["adventure_sid"].value if "adventure_sid" in cookies else None
            result,newid=execute(p,sid)
            secure="" if os.environ.get("ADVENTURE_LOCAL_HTTP")=="1" else "; Secure"
            cookie=("adventure_sid="+newid+"; Path=/; HttpOnly; SameSite=Strict; Max-Age="+str(TTL)+secure) if newid else None
            self.json_reply(200,result,cookie)
        except RequestError as e: self.json_reply(e.status,{"error":str(e)})
        except (ValueError,KeyError,TypeError,IndexError,AttributeError,OverflowError):
            self.json_reply(400,{"error":"Pilihan tidak valid atau aktivitas tidak tersedia."})
        except Exception:
            self.log_error("Internal request failure")
            self.json_reply(500,{"error":"Server gagal memproses permintaan."})

if __name__=="__main__":
    with connect(): pass
    ThreadingHTTPServer((os.environ.get("ADVENTURE_BIND","127.0.0.1"),int(os.environ.get("PORT","8765"))),Handler).serve_forever()
