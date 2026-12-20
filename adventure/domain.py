"""Internal Adventure domain. UI sends only commands and input selections.
State snapshot is immutable to callers; commit copies, validates, resolves, returns.
Based on Batch 02 state contract; no arbitrary client-supplied effects.
"""
import copy,json,operator
from adventure import events as ev
from adventure import river, mountain
from dataclasses import replace
from functools import lru_cache
from hashlib import sha256
from renathea.arena_core.parser import load_class_catalog
from adventure.content import LOC,TRAINING,NEXT,MANIFEST,PAGES
from adventure.battle_adapter import ROSTERS,enemy_for,battle,accepts,detail,display_name,mountain_enemies
CAT={c.class_id:c for p in (1,2) for c in load_class_catalog(f"data/classes/pool{p}.json")}
RES=("gold","information","potion","weapon")
VERSION="slice-0.1:f8ad96d"
def req(test,msg):
    if not test:raise ValueError(msg)
def viewcard(c):
    return {"id":c.class_id,"name":display_name(c),"pool":c.class_pool,"raw":c.raw_power,"roles":[str(r) for r in c.roles],"skills":[x.text for x in c.skills],"skill_types":[type(x).__name__.removesuffix("Skill") for x in c.skills]}
def catalog():return [viewcard(c) for c in CAT.values()]

# Special items reference immutable official skills; no custom engine rules.
SPECIAL={
    "potion":{"title":"Ramuan Spesial","price":7,"count":5,"types":{"Law","Passive","Copy"},"roles":("Magic","Support"),"location":"05","activities":("lead","brew","buy")},
    "weapon":{"title":"Senjata Spesial","price":6,"count":9,"types":{"Powerup","Silence","Protect"},"roles":("Melee","Tank","Agility"),"location":"06","activities":("weapons","blacksmith")},
}
SKILLS={f"{cid}:{i}":skill for cid,c in CAT.items() for i,skill in enumerate(c.skills)}
def skill_key(skill):return replace(skill,text="")
def skill_view(key):
    skill=SKILLS[key]
    return {"id":key,"type":str(skill.skill_type),"text":skill.text}
@lru_cache(maxsize=256)
def special_catalog(deck,seed,kind):
    rules=SPECIAL[kind]
    seen={skill_key(skill) for cid in deck for skill in CAT[cid].skills}
    candidates=[]
    for key,skill in SKILLS.items():
        if str(skill.skill_type) not in rules["types"] or skill_key(skill) in seen:continue
        seen.add(skill_key(skill));candidates.append(key)
    # Independent of encounter RNG; opening a shop never changes a roll.
    candidates.sort(key=lambda key:sha256(f"{seed}:{kind}:{key}".encode()).digest())
    return tuple(candidates[:rules["count"]])
def special_choices(s,kind):
    return special_catalog(tuple(s["deck"]),s.get("special_seed",":".join(s["deck"])),kind)
def special_item(s,kind):return s.get("special",{}).get(kind)
def party_class(s,cid):
    c=CAT[cid];item=special_item(s,"weapon")
    if item and not item.get("lost") and item["target"]==cid and cid in s["party"]:
        return replace(c,skills=(*c.skills,SKILLS[item["id"]]))
    return c
def item_view(s,kind):
    item=special_item(s,kind)
    if not item:return None
    return {**item,**skill_view(item["id"]),"lost":kind=="weapon" and (item.get("lost",False) or item["target"] not in s["party"])}
def special_qualifications(s,kind):
    rules=SPECIAL[kind]
    checks=[communication_check(s,{"role":r}) for r in rules["roles"]]
    done=any(e.get("kind")=="activity" and e.get("origin")==rules["location"] and e.get("activity_id") in rules["activities"] and not e.get("caught") for e in s.get("memory",{}).get("events",[]))
    if s["location"]==rules["location"]:
        done=done or any(s["visit"]["successes"].get(a,0) for a in rules["activities"])
    checks.append({"text":"Sudah berhasil melakukan 1 aktivitas lain di sini (bukan mencuri atau berpindah)","met":done,"actual":""})
    return checks
def apply_special_potion(s,p,en,pos):
    item=special_item(s,"potion")
    if pos is None:return None
    req(item and not item.get("used"),"Ramuan Spesial tidak tersedia.")
    req(isinstance(pos,(list,tuple)) and len(pos)==2 and type(pos[0])==int and pos[0] in (0,1) and type(pos[1])==int and 0<=pos[1]<len((p,en)[pos[0]]),"Target Ramuan Spesial tidak valid.")
    team=(p,en)[pos[0]];c=team[pos[1]];skill=SKILLS[item["id"]]
    req(skill_key(skill) not in {skill_key(x) for x in c.skills},"Target sudah memiliki skill ini.")
    team[pos[1]]=replace(c,skills=(*c.skills,skill))
    return {**skill_view(item["id"]),"side":pos[0],"target":c.class_id if pos[0]==0 else viewcard(c)["name"],"index":pos[1]}

def rng(s,n):
    req(n>0,"Tidak ada pilihan acak.")
    limit=(2**32//n)*n
    while True:
        s["rng"]=(s["rng"]+0x9e3779b9)&0xffffffff
        v=int.from_bytes(sha256(s["rng"].to_bytes(4,"little")).digest()[:4],"little")
        if v<limit:return v%n
def new(deck,seed,debug=None,selected=None,encounters=False):
    req(len(deck)==len(set(deck))==9 and set(deck)<=CAT.keys(),"Pilih 9 Class unik.")
    req(debug in (None,"woods","witch"),"Debug tidak valid.")
    s=dict(version=VERSION,revision=0,deck=list(deck),party=[],pool=[],removed=[],inventory=dict.fromkeys(RES,0),deeds={"good":False,"bad":False},elapsed=0,location="01",visit={"attempts":{},"successes":{}},pending=None,rng=int(seed)&0xffffffff,status="active",last=None,debug=debug)
    d=list(deck)
    for i in range(8,0,-1):
        j=rng(s,i+1);d[i],d[j]=d[j],d[i]
    s["party"],s["pool"]=d[:3],d[3:]
    if selected is not None:
        req(len(selected)==len(set(selected))==3 and set(selected)<=set(deck),"Pilih 3 Relawan.")
        s["party"]=list(selected)
        s["global_pool"]=True
        s["visit_serial"]=0
        s["pool"]=[i for i in CAT if i not in s["party"]]
    s["special_seed"]=int(seed)&0xffffffff
    if encounters and selected is not None and not debug:s["encounters"]={"seen":[],"last":0,"checked":-1,"active":None,"rng":int(seed)&0xffffffff}
    if debug:
        s["location"]="13" if debug=="woods" else "14";s["inventory"].update(potion=3,weapon=1);s["party"]+=s["pool"][:3];s["pool"]=s["pool"][3:]
    s["identities"]={i:"Companion" for i in s["party"]}
    return validate(memory_ready(s,partial=False))
def memory_ready(s,partial=True):
    if "memory" in s and "activity_seed" in s["memory"] and "checkpoints" in s["memory"]:return s
    out=copy.deepcopy(s)
    if "memory" not in out:
        out["memory"]={"version":1,"partial":partial,"start":{"location":s["location"],"elapsed":s["elapsed"],"party":list(s["party"]),"identities":copy.deepcopy(s.get("identities",{}))},"events":[]}
    if "checkpoints" not in out["memory"]:
        out["memory"]["checkpoints"]={}
        out["memory"]["rewind_used"]=False
    if "activity_seed" in out["memory"]:return out
    # Preserve evidence of committed actions in the current visit of legacy
    # saves, without inventing earlier history. The seed survives movement.
    current={}
    for e in out["memory"]["events"]:
        if e.get("kind")=="activity" and e.get("origin")==s["location"]:
            aid=e.get("activity_id")
            current[aid]=current.get(aid,0)+1
        if e.get("origin")!=e.get("destination"):current={}
    missing={aid:n-current.get(aid,0) for aid,n in s["visit"]["attempts"].items() if n>current.get(aid,0)}
    out["memory"]["activity_seed"]={s["location"]:missing} if missing else {}
    return out
def snapshot(s):
    return copy.deepcopy({k:v for k,v in s.items() if k!="memory"})
def stable(s):
    return s["status"]=="active" and not s["pending"] and not s["debug"] and not ev.active(s) and not s.get("river_session") and not s.get("mountain_session")
def save_checkpoint(s,m):
    if stable(s) and not m.get("rewind_used"):
        m["checkpoints"][str(s["revision"])]=snapshot(s)
def rewind_choices(s):
    if not stable(s) or s["location"] not in ("02","14") or s["memory"].get("rewind_used"):return []
    return [{"revision":int(r),"location":x["location"],"elapsed":x["elapsed"],"inventory":x["inventory"],"party":x["party"],"deeds":x["deeds"],"special":{k:item_view(x,k) for k in SPECIAL},"title":(x.get("last") or {}).get("title","Awal perjalanan")} for r,x in sorted(s["memory"]["checkpoints"].items(),key=lambda item:int(item[0]),reverse=True) if int(r)<s["revision"]]
def rewind(s,target,revision):
    s=memory_ready(s);validate(s)
    req(revision==s["revision"] and type(target)==int and target in [c["revision"] for c in rewind_choices(s)],"Titik takdir tidak tersedia.")
    m=copy.deepcopy(s["memory"]);out=copy.deepcopy(m["checkpoints"][str(target)])
    if s.get("encounters") and out.get("encounters"):
        out["encounters"]["seen"]=list(dict.fromkeys(out["encounters"]["seen"]+s["encounters"]["seen"]))
        out["encounters"]["forced"]=list(dict.fromkeys(out["encounters"].get("forced",[])+s["encounters"].get("forced",[])))
    m["events"]=[e for e in m["events"] if e["revision"]<=target]
    m["checkpoints"]={};m["rewind_used"]=True
    out["memory"]=m;out["revision"]=s["revision"]+1
    out["deeds"]={"good":True,"bad":True}
    out["last"]={"title":"Memutar Takdir","activity_id":"rewind","origin":out["location"],"messages":["Takdir telah berubah. Kalian kembali ke masa lalu."],"time":0}
    # The abandoned timeline is not part of active history. Record the anomaly
    # at the restored location, not as travel or a negative resource transaction.
    before=copy.deepcopy(out);before["deeds"]=copy.deepcopy(s["memory"]["checkpoints"][str(target)]["deeds"])
    return record_event(before,out,"rewind","rewind")
def record_event(before,out,kind,aid=None):
    last=out.get("last") or {}
    event={"kind":kind,"revision":out["revision"],"origin":before["location"],"destination":out["location"],"elapsed_before":before["elapsed"],"elapsed":out["elapsed"],"activity_id":aid or last.get("activity_id"),"title":last.get("title",""),"status":out["status"],"pending":bool(out["pending"]),"delta":{k:out["inventory"][k]-before["inventory"][k] for k in RES},"recruited":[i for i in out["party"] if i in before["pool"]],"removed":[i for i in out["removed"] if i not in before["removed"]],"deeds":[k for k in ("good","bad") if out["deeds"][k] and not before["deeds"][k]]}
    if out.get("global_pool"):
        event["removed"]=list(last.get("removed",[])) if kind=="activity" else []
        event["identities"]={**before.get("identities",{}),**out.get("identities",{})}
        for i in event["removed"]:event["identities"][i]=before.get("identities",{}).get(i,"Companion")
    if kind=="activity":
        if "battle" in last:event["battle"]={"outcome":last["battle"]["outcome"],"totals":last["battle"]["totals"]}
        if "battle_evidence" in last:event["battle"].update(copy.deepcopy(last["battle_evidence"]))
        if "crossed" in last:event["crossed"]=list(last["crossed"])
        if "river" in last:event["river"]=copy.deepcopy(last["river"])
        if "mountain" in last:event["mountain"]=copy.deepcopy(last["mountain"])
        if "cost" in last:event["cost"]=copy.deepcopy(last["cost"])
        if "gain" in last:event["gain"]=copy.deepcopy(last["gain"])
        if "rolls" in last:event["rolls"]=list(last["rolls"])
        if last.get("deed"):event["deed"]=last["deed"]
        if last.get("caught"):event["caught"]=True
        if "crime_attempt" in last:event["crime_attempt"]=last["crime_attempt"]
    if last.get("special"):event["special"]=copy.deepcopy(last["special"])
    if last.get("retry"):event["retry"]=True
    if kind=="rewind":event["deeds"]=["good","bad"]
    if out.get("encounters"):
        if out["status"]!="active":out["encounters"]["active"]=None
        elif kind in ("activity","route","recruit") and not (aid or last.get("activity_id") or "").startswith("event."):maybe_encounter(out,force=not out["pending"] and not ev.active(out) and dead_end(out))
    save_checkpoint(before,out["memory"])
    out["memory"]["events"].append(event)
    save_checkpoint(out,out["memory"])
    return validate(out)
def validate(s):
    req(s.get("version")==VERSION,"Save dari versi berbeda.")
    req(len(s["deck"])==len(set(s["deck"]))==9 and set(s["deck"])<=CAT.keys(),"Deck rusak.")
    if s.get("global_pool"):
        active=s["party"]+s["pool"]
        req(len(s["party"])<=9 and len(active)==len(set(active))==len(CAT) and set(active)==CAT.keys(),"Partisi kartu rusak.")
        req(set(s["removed"])<=CAT.keys(),"Riwayat kartu rusak.")
    else:
        allids=s["party"]+s["pool"]+s["removed"]
        req(len(allids)==len(set(allids))==9 and set(allids)==set(s["deck"]),"Partisi kartu rusak.")
    req(set(s["inventory"])==set(RES) and all(type(v)==int and v>=0 for v in s["inventory"].values()),"Inventory rusak.")
    req(type(s["elapsed"])==int and 0<=s["elapsed"]<=15 and s["location"] in LOC,"Time/lokasi tidak valid.")
    req(s["status"] in ("active","game_over","checkpoint","segment_complete","debug_complete"),"Status salah.")
    req(s["status"]!="active" or (s["elapsed"]<15 and s["party"]),"Active state tidak valid.")
    req(s["status"]=="active" or s["pending"] is None,"Terminal pending.")
    req(type(s["revision"])==int and s["revision"]>=0 and type(s["rng"])==int and 0<=s["rng"]<2**32,"Save tidak valid.")
    if "river_plan" in s or "river_session" in s:
        req(s["location"]=="15" and s["status"]=="active" and not s["pending"],"Rencana sungai tidak tersedia.")
        river_view(s)
    if "mountain_session" in s:
        req(s["location"]=="16" and s["status"]=="active" and not s["pending"],"Sesi pendakian tidak valid.")
        v=mountain_view(s)
        req(v["inventory"]==s["inventory"] and v["rng"]==s["rng"],"Bekal atau dadu pendakian tidak valid.")
    for kind,item in s.get("special",{}).items():
        req(kind in SPECIAL and isinstance(item,dict) and item.get("id") in special_choices(s,kind),"Item spesial tidak valid.")
        if kind=="weapon":req(item.get("target") in s["party"]+s["removed"],"Pemilik Senjata Spesial tidak valid.")
        else:req(type(item.get("used"))==bool,"Status Ramuan Spesial tidak valid.")
    if e:=s.get("encounters"):
        req(type(e["rng"])==int and 0<=e["rng"]<2**32 and -1<=e["checked"]<=s["elapsed"] and 0<=e["last"]<=s["elapsed"],"Waktu kejadian tidak valid.")
        req(len(e["seen"])==len(set(e["seen"])) and set(e["seen"])<=ev.EVENTS.keys(),"Riwayat kejadian tidak valid.")
        if a:=e["active"]:
            kind=a["id"]
            req(kind in e["seen"] and s["location"] in ev.EVENTS[kind][1] and s["status"]=="active" and not s["pending"],"Kejadian tidak tersedia.")
            req(a["stage"]=="initial" or (a["stage"]=="reward" and kind in ("extortion","theft","repair")),"Tahap kejadian tidak valid.")
            if kind in ("extortion","theft"):
                ids=a["cards"];f=ev.PREMAN if kind=="extortion" else ev.THIEF
                req(len(ids)==len(set(ids)) and (len(ids)==3 if kind=="extortion" else 1<=len(ids)<=3) and all(i in s["pool"] and match(CAT[i],f) for i in ids),"Kartu kejadian tidak valid.")
            if kind=="lost":req(a["loot"] in ev.LOOT,"Barang temuan tidak valid.")
    return s
def match(c,f):
    if "all" in f:return all(match(c,x) for x in f["all"])
    if "not" in f:return not match(c,f["not"])
    if "any" in f:return any(match(c,x) for x in f["any"])
    roles={str(r) for r in c.roles}
    types={type(x).__name__.removesuffix("Skill") for x in c.skills}
    return all(k not in f or v for k,v in [("role",f.get("role") in roles),("skill",f.get("skill") in types),("raw_min",c.raw_power>=f.get("raw_min",0)),("limited",bool(roles) and roles<=set(f.get("limited",[])))])
def activity_count(s,aid):
    # Memory is persistent; never count a pending continuation twice.
    events=(s.get("memory") or {}).get("events",[])
    known=sum(e.get("kind")=="activity" and e.get("origin")==s["location"] and e.get("activity_id")==aid for e in events)
    seed=(s.get("memory") or {}).get("activity_seed",{}).get(s["location"],{}).get(aid,0)
    return max(known+seed,s["visit"]["attempts"].get(aid,0))
def crime_count(s):
    # Only recorded thefts are known; old partial saves have no fabricated past.
    m=s.get("memory") or {}
    keys=(("04","pickpocket"),("06","steal"))
    return sum(e.get("kind")=="activity" and (e.get("origin"),e.get("activity_id")) in keys for e in m.get("events",[]))+sum(m.get("activity_seed",{}).get(loc,{}).get(aid,0) for loc,aid in keys)
def elapsed_check(s,value):
    if isinstance(value,list):
        op,n=value
        return {"==":operator.eq,"<=":operator.le,">=":operator.ge}[op](s["elapsed"],n)
    return s["elapsed"]==value
def elapsed_label(value):
    return " ".join(map(str,value)) if isinstance(value,list) else str(value)
RUINS_TRIALS=("ruins-altar","ruins-inscription","ruins-spirits")
def ruins_completed(s):
    return sum(bool(s["visit"]["successes"].get(a)) for a in RUINS_TRIALS)
def cond(s,f):
    if "ruins_completed" in f:return s["location"]=="19" and ruins_completed(s)>=f["ruins_completed"]
    if "deed" in f:return s["deeds"][f["deed"]]
    if "success" in f:return any(s["visit"]["successes"].values())
    if "size" in f:
        op,n=f["size"];return {"==":operator.eq,"<=":operator.le,">=":operator.ge}[op](len(s["party"]),n)
    if "elapsed" in f:return elapsed_check(s,f["elapsed"])
    if "not" in f:return not cond(s,f["not"])
    return any(match(party_class(s,i),f) for i in s["party"])
def label(f):
    if "ruins_completed" in f:return f"Selesaikan {f['ruins_completed']} aktivitas berbeda"
    if "deed" in f:return f["deed"].title()+" Deed"
    if "success" in f:return "Sudah berhasil melakukan aktivitas di sini"
    if "all" in f:return " dan ".join(label(x) for x in f["all"])
    if "size" in f:return "Party "+str(f["size"][0])+str(f["size"][1])
    if "elapsed" in f:return f"Time terpakai {elapsed_label(f['elapsed'])}"
    if "not" in f:return "Belum punya "+label(f["not"])
    if "any" in f:return " atau ".join(label(x) for x in f["any"])
    if "limited" in f:return "Role terbatas pada "+", ".join(f["limited"])
    if "role" in f:return "Role "+f["role"]
    if "skill" in f:return "Skill "+f["skill"]
    if "raw_min" in f:return "Raw Power ≥"+str(f["raw_min"])
    return "Class mana saja"
def communication_label(s,f,card=False):
    if "ruins_completed" in f:return label(f)
    if "all" in f:return " dan ".join("("+communication_label(s,x,card)+")" if "any" in x else communication_label(s,x,card) for x in f["all"])
    if "any" in f:return " atau ".join("("+communication_label(s,x,card)+")" if "all" in x else communication_label(s,x,card) for x in f["any"])
    if "not" in f:
        inner=communication_label(s,f["not"],card)
        return "Tidak "+inner[:1].lower()+inner[1:] if inner.startswith("Punya ") else "Tidak punya anggota dengan "+inner
    if "size" in f:
        op,n=f["size"];return {"==":"Tepat","<=":"Maks.",">=":"Min."}[op]+f" {n} anggota"
    if "elapsed" in f:return f"Time {elapsed_label(f['elapsed'])}"
    if "deed" in f:return "Punya "+f["deed"].title()+" Deed"
    if "success" in f:return "Sudah berhasil melakukan aktivitas di sini"
    if "limited" in f:return "Role hanya dari "+", ".join(f["limited"])
    parts=[]
    if "role" in f:parts.append("Punya "+f["role"])
    if "skill" in f:parts.append("Punya "+f["skill"])
    if "raw_min" in f:parts.append("Raw Power min. "+str(f["raw_min"]) if card else "Punya anggota dengan Raw Power min. "+str(f["raw_min"]))
    return " dan ".join(parts) or "Class mana saja"
def communication_check(s,f):
    met=cond(s,f)
    actual=""
    if not met:
        if "ruins_completed" in f:actual=f"Sudah selesai: {ruins_completed(s)}"
        elif "size" in f:actual=f"Sekarang {len(s['party'])}"
        elif "elapsed" in f:actual=f"Sekarang {s['elapsed']}"+(" · terlewat" if isinstance(f["elapsed"],int) and s["elapsed"]>f["elapsed"] else "")
        elif "not" in f:actual="Punya"
        elif "success" in f:actual="Belum berhasil"
        elif "raw_min" in f:actual="Raw Power tertinggi: "+str(max((CAT[i].raw_power for i in s["party"]),default=0))
        else:actual="Tidak punya"
    return {"text":communication_label(s,f),"met":met,"actual":actual}
def amounts(v):return ", ".join(f"{n} {k.title()}" for k,n in v.items() if n)
def affordable(s,c):return all(s["inventory"][k]>=v for k,v in c.items())
def eligible(s,f):return [i for i in s["pool"] if match(CAT[i],f)]
def dead_end(s):
    # Travel and choosing to stay behind are fallback options, not local opportunities.
    return s["location"]<="10" and not any(
        options(s,v,a["id"])["available"]
        for a in LOC[s["location"]][2] if a["id"] not in ("move","stay")
        for v in a["variants"])
def maybe_encounter(s,force=False):
    e=s["encounters"]
    if s["pending"] or e["active"]:return
    gap=s["elapsed"]-e["last"]
    force=force and s["location"] not in e.get("forced",[])
    if not force and (gap<2 or e["checked"]==s["elapsed"]):return
    candidates=[]
    for kind,(_,locations,_) in ev.EVENTS.items():
        if kind in e["seen"] or s["location"] not in locations:continue
        if kind=="extortion" and len(eligible(s,ev.PREMAN))<3:continue
        if kind=="theft" and not eligible(s,ev.THIEF):continue
        candidates.append(kind)
    if not candidates:return
    e["checked"]=s["elapsed"]
    if not force and rng(e,100)>=ev.CHANCE[min(gap,5)]:return
    if force:e.setdefault("forced",[]).append(s["location"])
    kind=candidates[rng(e,len(candidates))]
    a={"id":kind,"stage":"initial","used":[]}
    if kind in ("extortion","theft"):
        ids=eligible(s,ev.PREMAN if kind=="extortion" else ev.THIEF)
        a["cards"]=[ids.pop(rng(e,len(ids))) for _ in range(min(3,len(ids)))]
    if kind=="lost":a["loot"]=dict(ev.LOOT[rng(e,len(ev.LOOT))])
    e["active"]=a;e["seen"].append(kind);e["last"]=s["elapsed"]
def event_enemies(s):
    return [CAT[i] for i in ev.active(s)["cards"]]
def finish_encounter(s,aid,success):
    e=ev.active(s);key=aid.removeprefix("event.")
    if key in ("preman-talk","catch","repair-work") or key=="preman-fight" and success:
        e["stage"]="reward"
    elif key.startswith("merchant-"):
        e["used"].append(key)
    else:
        s["encounters"]["active"]=None
    message={
        "preman-talk":"Ketiga preman mengurungkan niatnya.",
        "preman-recruit":"Salah satu preman memutuskan ikut menghadapi Naga.",
        "preman-release":"Warga selamat. Ketiga preman pergi.",
        "catch":"Kalian berhasil menghentikan pencuri dan mengembalikan barang curian.",
        "thief-recruit":"Pencuri itu setuju menebus kesalahannya dengan membantu kalian.",
        "thief-release":"Pencuri berjanji tidak mengulang perbuatannya.",
        "merchant-help":"Roda berhasil diangkat. Pedagang berterima kasih dan menyiapkan kembali keretanya.",
        "directions":"Pengelana berterima kasih dan segera melanjutkan perjalanan.",
        "traveller-recruit":"Pengelana setuju melanjutkan perjalanan bersama kalian.",
        "lost-return":"Pemilik tas menyambut kalian dengan lega.",
        "lost-keep":"Kalian menyimpan isi tas sebagai bekal perjalanan.",
        "repair-work":"Kerusakan berhasil diperbaiki.",
        "repair-gold":"Warga memberikan sejumlah uang sebagai tanda terima kasih.",
        "repair-good":"Warga berterima kasih atas bantuan kalian.",
        "ignore":"Kalian melanjutkan perjalanan."
    }.get(key)
    if key=="preman-fight" and not success:message="Ketiga preman tidak menyerah. Kalian mundur."
    if message:s["last"]["messages"]=[message]
def shortlist(s,ids,aid,count):
    if not s.get("global_pool"):return ids
    # Stable for the same opportunity, independent of UI opens and battle RNG.
    salt=f"{s['special_seed']}:{s['location']}:{s.get('visit_serial',0)}:{aid}:{activity_count(s,aid)}"
    return sorted(ids,key=lambda i:sha256(f"{salt}:{i}".encode()).digest())[:count]
def options(s,v,aid=None):
    special=None
    if kind:=v.get("special"):
        price=v.get("special_price",SPECIAL[kind]["price"]);checks=[] if "special_price" in v else special_qualifications(s,kind);free="special_price" not in v and all(c["met"] for c in checks)
        v={**v,"cost":{} if free else {"gold":price}}
        special={"kind":kind,"title":SPECIAL[kind]["title"],"free":free,"checks":checks,"price":price,"choices":[skill_view(key) for key in special_choices(s,kind)]}
    condition_checks=[{"condition":label(f),"met":cond(s,f),"failure":("Party sudah memiliki "+label(f["not"])) if "not" in f else ("Syarat belum terpenuhi: "+label(f))} for f in v.get("when",[])]
    reason=[c["failure"] for c in condition_checks if not c["met"]]
    if special and special_item(s,special["kind"]):reason.append("Jatah item spesial sudah digunakan.")
    if v.get("once") and s["visit"]["attempts"].get(aid,0):reason.append("Hanya 1 kali per kunjungan.")
    count_used=activity_count(s,aid)
    limit=v.get("limit")
    if limit is not None and count_used>=limit:reason.append("Jatah aktivitas habis.")
    crime=crime_count(s)+1 if v.get("crime") else None
    sacrifice=v.get("sacrifice")
    selection=None
    if sacrifice:
        n=len(s["party"]);kind=sacrifice["kind"]
        if kind=="voluntary":
            selection={"kind":kind,"min":1,"max":n-1,"weapon_loss":0}
        elif kind=="toll":
            selection={"kind":kind,"min":1,"max":min(n,s["inventory"]["gold"]//sacrifice["gold_per"]),"gold_per":sacrifice["gold_per"]}
        else:
            count=(n+1)//2 if kind=="half" else sacrifice["count"]
            selection={"kind":kind,"min":count,"max":count,"weapon_loss":(s["inventory"]["weapon"]+1)//2 if sacrifice.get("weapon_half") else 0}
        if selection["max"]<selection["min"] or selection["min"]>n:
            if n<selection["min"]:reason.append(f"Butuh {selection['min']} anggota; tersedia {n}.")
            if kind=="toll" and s["inventory"]["gold"]<sacrifice["gold_per"]:reason.append(f"Kurang {sacrifice['gold_per']-s['inventory']['gold']} Gold untuk satu anggota.")
    for k,n in v.get("cost",{}).items():
        if s["inventory"][k]<n:reason.append(f"Butuh {n} {k.title()}; tersedia {s['inventory'][k]}, kurang {n-s['inventory'][k]}.")
    gain=dict(v.get("gain",{})); bonus=[]; qualified=0
    for b in v.get("bonuses",[]):
        ok=all(cond(s,f) for f in b["when"])
        bonus.append({"condition":" dan ".join(label(f) for f in b["when"]),"gain":b["gain"],"met":ok})
        if ok:
            qualified+=1
            for k,n in b["gain"].items():gain[k]=gain.get(k,0)+n
    if v.get("require_bonus") and not qualified:reason.append("Penuhi minimal satu kondisi reward: "+" atau ".join(b["condition"] for b in bonus)+".")
    choices=eligible(s,v["recruit"]) if "recruit" in v else []
    if s.get("global_pool") and "recruit" in v:
        slots=9-len(s["party"])+(selection["min"] if selection and selection["kind"]=="fixed" else 0)
        if slots<=0:reason.append("Rombongan penuh (9 anggota).")
    if "recruit" in v and not choices:reason.append("Recruitment Pool: 0 kandidat ("+label(v["recruit"])+").")
    nmax=None
    if "repeat" in v:
        r=v["repeat"];nmax=min(s["inventory"][k]//n for k,n in r["cost"].items())
        if r.get("max") is not None:nmax=min(nmax,r["max"])
        if r["kind"]=="hire":nmax=min(nmax,len(choices),9-len(s["party"]))
        if not nmax:
            for k,n in r["cost"].items():
                if s["inventory"][k]<n:reason.append(f"Kurang {n-s['inventory'][k]} {k.title()} untuk satu kali.")
            if r["kind"]=="hire" and not choices:reason.append("Tidak ada kartu cadangan yang dapat direkrut.")
            if not reason:reason.append("Batas jumlah telah tercapai.")
    if "recruit_ids" in v:
        choices=[i for i in v["recruit_ids"] if i in choices]
        if not choices:reason.append("Tidak ada kandidat yang tersedia.")
    elif s.get("global_pool") and "recruit" in v:
        choices=shortlist(s,choices,aid, (nmax+2 if v.get("repeat",{}).get("kind")=="hire" else 5 if aid=="ritual" else 3))
    if "exchange" in v and not any(all(s["inventory"][k]+n>=0 for k,n in rate["delta"].items()) for rate in v["exchange"]):reason.append("Tidak ada transaksi yang terjangkau.")
    t=v.get("time",1)
    can_rush=t=="move" and aid!="stay" and not s["visit"]["attempts"] and s["inventory"]["information"]>=1
    if t=="move":t=0 if s["visit"]["attempts"] else 1
    return {"special":special,"tracker":{"used":count_used,"limit":limit},"crime_attempt":crime,"optional_free":v.get("optional_free"),"communication":{"checks":[{**communication_check(s,f),"legacy_failure":c["failure"]} for f,c in zip(v.get("when",[]),condition_checks)],"bonuses":[{"text":" dan ".join(communication_label(s,f) for f in b["when"]),"gain":b["gain"],"met":all(cond(s,f) for f in b["when"]),"parts":[communication_check(s,f) for f in b["when"]]} for b in v.get("bonuses",[])],"base_gain":v.get("gain",{}),"candidate":communication_label(s,v["recruit"],True) if "recruit" in v else None,"candidate_check":{"text":communication_label(s,v["recruit"],True),"met":bool(choices),"actual":f"{len(choices)} kandidat sesuai" if s.get("global_pool") else f"{len(choices)} kandidat sesuai dari {len(s['pool'])} cadangan"} if "recruit" in v else None,"once_check":{"text":"Sekali per kunjungan","met":not bool(s["visit"]["attempts"].get(aid,0)),"actual":"Sudah dilakukan" if s["visit"]["attempts"].get(aid,0) else ""} if v.get("once") else None,"once":bool(v.get("once")),"require_bonus":bool(v.get("require_bonus")),"rush_offer":v.get("time")=="move" and aid!="stay" and not s["visit"]["attempts"]},"available":not reason,"reasons":reason,"selection":selection,"battle_results":v.get("battle_results"),"followup":v.get("followup"),"dice_choice":v.get("dice_choice",False),"conditions":[label(f) for f in v.get("when",[])],"condition_checks":condition_checks,"gain":gain,"bonuses":bonus,"cost":v.get("cost",{}),"time":t,"can_rush":can_rush,"choices":choices,"recruit": "recruit" in v,"recruit_filter":label(v["recruit"]) if "recruit" in v else None,"random":v.get("random",False) and not s.get("global_pool"),"repeat":v.get("repeat"),"nmax":nmax,"exchange":v.get("exchange"),"optional":v.get("optional"),"optional_available":affordable(s,v.get("optional",{}).get("cost",{})),"move":v.get("move"),"dice_route":v.get("dice_route"),"battle":v.get("battle"),"deed":v.get("deed"),"label":v["label"]}
def activities(s):
    if s["status"]!="active" or s["pending"]:return []
    if s["debug"]:return [{"id":"debug-fight","title":"Uji Battle","flavor":"Sesi uji terpisah, bukan perjalanan normal.","variants":[dict(label="",battle=s["debug"])]}]
    if ev.active(s):return ev.actions(s)
    return LOC[s["location"]][2]
def get_activity(s,aid):
    a=next((a for a in activities(s) if a["id"]==aid),None);req(a is not None,"Aktivitas tidak tersedia.");return a
def screen(s):
    validate(s)
    s=memory_ready(s)
    if ((s["status"]=="checkpoint" and s["location"] in ("11","12","13","14","15","17","18","19")) or (s["status"]=="segment_complete" and s["location"]=="15")) and s["elapsed"]<15 and s["party"]:
        s=copy.deepcopy(s);s["status"]="active"
    if s["status"]=="checkpoint" and s["location"]=="16" and not s.get("mountain_complete") and s["elapsed"]<15 and s["party"]:
        s=copy.deepcopy(s);s["status"]="active"
    name,story,_=LOC[s["location"]]
    out=[]
    for a in activities(s):
        out.append({**a,"variants":[options(s,v,a["id"]) for v in a["variants"]]})
    return {"state":s,"location":name,"story":story,"encounter":ev.describe(s),"activities":out,"locations":{k:v[0] for k,v in LOC.items()},"mountain":mountain_view(s) if s["location"]=="16" and s["status"]=="active" else None,"river":river_view(s) if s["location"]=="15" and s["status"]=="active" else None,"rewind_place":PAGES[s["location"]].get("rewind") if stable(s) else None,"rewind":rewind_choices(s),"special":{k:item_view(s,k) for k in SPECIAL},"party_cards":{cid:viewcard(party_class(s,cid)) for cid in s["party"]},"retry":retry_activity(s) if s.get("pending",{} ) and s["pending"]["kind"]=="retry" else None}
def take(s,cost):
    req(affordable(s,cost),"Resource tidak cukup.")
    for k,n in cost.items():s["inventory"][k]-=n
def add(s,gain):
    for k,n in gain.items():s["inventory"][k]+=n
def recruit(s,ids):
    req(len(s["party"])+len(ids)<=9 and len(set(ids))==len(ids) and set(ids)<=set(s["pool"]),"Recruit tidak valid.")
    for i in ids:s["pool"].remove(i);s["party"].append(i)
def remove_cards(s,ids):
    req(len(ids)==len(set(ids)) and set(ids)<=set(s["party"]),"Pilihan kartu tidak valid.")
    for i in ids:
        s["party"].remove(i);s["removed"].append(i)
        if s.get("global_pool"):
            s["pool"].append(i)
            item=special_item(s,"weapon")
            if item and item["target"]==i:item["lost"]=True
def route_pending(s,routes,title):
    choices=[r for r in routes if affordable(s,r.get("cost",{}))]
    req(choices,"Tidak ada rute lanjutan.")
    s["pending"]={"kind":"route","title":title,"choices":choices,"count":1}
def random_recruit(s,ids,n):
    ids=list(ids);picked=[]
    for _ in range(n):picked.append(ids.pop(rng(s,len(ids))))
    recruit(s,picked);return picked
def move(s,d):
    req(d in LOC,"Destinasi tidak valid.");s["location"]=d;s["visit"]={"attempts":{},"successes":{}}
    if s.get("global_pool"):s["visit_serial"]=s.get("visit_serial",0)+1
    if d in ("16","20","21"):s["status"]="checkpoint"
    else:s["status"]="active"
def mountain_view(s):
    session=s.get("mountain_session")
    if not session:return {"phase":"start"}
    before=session["before"]
    req(before["party"]==s["party"] and before["elapsed"]+1==s["elapsed"],"Rombongan pendakian tidak valid.")
    specs={}
    for cid in before["party"]:
        c=party_class(before,cid)
        specs[cid]=mountain.capability(c.raw_power,[str(r) for r in c.roles],[str(k.skill_type) for k in c.skills])
    return mountain.replay(before["party"],before["inventory"],before["rng"],specs,session["actions"],rng)

def mountain_command(s,revision,op):
    s=memory_ready(s);validate(s)
    req(s["location"]=="16" and s["status"]=="active" and not s["pending"] and revision==s["revision"],"Pendakian tidak tersedia.")
    req(isinstance(op,dict),"Aksi pendakian tidak valid.")
    out=copy.deepcopy(s);out["revision"]+=1
    if not s.get("mountain_session"):
        req(op.get("kind")=="start","Mulai pendakian terlebih dahulu.")
        out["elapsed"]+=1
        if out["elapsed"]>=15:
            out["status"]="game_over"
            out["last"]={"title":"Waktu habis","activity_id":"mountain-slide","origin":"16","time":1,"messages":["Waktu kalian habis sebelum pendakian."]}
            return record_event(s,out,"timeout","mountain-slide")
        out["mountain_session"]={"before":snapshot(s),"actions":[]}
        return validate(out)
    session=out["mountain_session"];session["actions"].append(op)
    v=mountain_view(out);out["inventory"]=v["inventory"];out["rng"]=v["rng"]
    if v["phase"]!="done":return validate(out)
    before={**session["before"],"memory":copy.deepcopy(s["memory"])}
    survivors=[i for i in v["board"] if i is not None]
    removed=[i for i in s["party"] if i not in survivors]
    remove_cards(out,removed)
    out.pop("mountain_session")
    out["mountain_complete"]=True
    if survivors:move(out,"20")
    else:out["status"]="game_over"
    out["last"]={"title":"Longsoran Batu","activity_id":"mountain-slide","origin":"16","time":1,
        "cost":{k:before["inventory"][k]-out["inventory"][k] for k in RES if before["inventory"][k]!=out["inventory"][k]},
        "gain":{},"removed":removed,"messages":["Rombongan berhasil melewati longsoran." if survivors else "Tak seorang pun berhasil melewati longsoran."],
        "mountain":{"rounds":v["rounds"],"survivors":survivors}}
    return record_event(before,out,"activity","mountain-slide")

def river_view(s):
    party=s["party"]; roles=lambda cid:[str(r) for r in CAT[cid].roles]
    draft=s.get("river_plan",[])
    session=s.get("river_session")
    if not session:
        view=river.preview(party,s["inventory"],roles,draft)
        return {**view,"phase":"plan","safe":[],"drifting":[],"planned":view["crossed"],"rolls":{},"rescued":[],"routes":PAGES["15"]["river_routes"]}
    phase=session["phase"]
    req(phase in ("reveal","rescue","ready"),"Tahap sungai tidak valid.")
    initial=river.preview(party,session["inventory"],roles,session["initial"])
    rolls=session["rolls"]
    proof={"rng":session["rng"]}
    expected={op["target"]:rng(proof,6)+1 for op in session["initial"]}
    req(rolls==expected and proof["rng"]==s["rng"],"Hasil dadu sungai tidak valid.")
    req(type(session["revision"])==int and 0<=session["revision"]<s["revision"] and s["elapsed"]>0,"Sesi sungai tidak valid.")
    safe=[i for i in party if rolls.get(i,0)>=2]
    drifting=[i for i in party if rolls.get(i)==1]
    post={k:v for k,v in initial["inventory"].items()}
    rescue=session.get("rescue",[])
    req(phase=="ready" or not rescue,"Rencana penyelamatan tidak valid.")
    resolved=river.preview(party,post,roles,rescue,safe=safe,used=initial["used"],eligible=drifting,drifting=drifting)
    req(resolved["inventory"]==s["inventory"],"Bekal sungai tidak valid.")
    rescued=[i for i in drifting if i in resolved["crossed"]]
    safe=resolved["crossed"]
    drifting=[i for i in drifting if i not in rescued]
    req(phase=="rescue" or not draft,"Rencana penyelamatan tidak tersedia.")
    view=river.preview(party,s["inventory"],roles,draft,safe=safe,used=resolved["used"],eligible=drifting if phase in ("reveal","rescue") else [],drifting=drifting)
    return {**view,"phase":phase,"safe":safe,"drifting":drifting,"planned":[i for i in view["crossed"] if i not in safe],"waiting":[i for i in party if i not in rolls],"rolls":rolls,"rescued":rescued,"routes":PAGES["15"]["river_routes"]}

def river_command(s,command,revision,operation=None,destination=None):
    s=memory_ready(s);validate(s)
    req(s["location"]=="15" and s["status"]=="active" and not s["pending"] and revision==s["revision"],"Penyeberangan tidak tersedia.")
    out=copy.deepcopy(s);view=river_view(out);phase=view["phase"]
    if command in ("river_step","river_undo","river_cancel"):
        req(phase in ("plan","rescue"),"Selesaikan hasil penyeberangan.")
        plan=out.setdefault("river_plan",[])
        if command=="river_step":plan.append(operation)
        elif command=="river_undo":
            req(bool(plan),"Belum ada aksi.");plan.pop()
        else:
            req(phase=="plan","Penyeberangan sudah dimulai.");out.pop("river_plan",None)
        river_view(out);return out
    if command=="river_commit":
        req(phase=="plan" and (bool(view["planned"]) or not view["can_progress"]),"Pilih anggota yang akan menyeberang.")
        initial=out.pop("river_plan",[])
        out["revision"]+=1;out["elapsed"]+=1
        if out["elapsed"]>=15:
            out["status"]="game_over"
            out["last"]={"title":"Waktu habis","activity_id":"river-crossing","origin":"15","time":1,"messages":["Kalian terlambat mencapai tujuan."]}
            before=copy.deepcopy(s);before.pop("river_plan",None)
            return record_event(before,out,"timeout","river-crossing")
        session=out["river_session"]={"phase":"reveal","inventory":dict(s["inventory"]),"revision":s["revision"],"rng":s["rng"],"initial":initial,"rolls":{}}
        take(out,view["cost"])
        session["rolls"]={op["target"]:rng(out,6)+1 for op in initial}
        return validate(out)
    if command=="river_ack":
        req(phase=="reveal","Hasil penyeberangan tidak tersedia.")
        out["revision"]+=1
        out["river_session"]["phase"]="rescue" if view["drifting"] and view["can_progress"] else "ready"
        return validate(out)
    if command=="river_rescue":
        req(phase=="rescue","Penyelamatan tidak tersedia.")
        out["revision"]+=1
        out["river_session"]["rescue"]=out.pop("river_plan",[])
        out["river_session"]["phase"]="ready"
        take(out,view["cost"])
        return validate(out)
    req(command=="river_finish" and phase=="ready","Selesaikan penyeberangan terlebih dahulu.")
    req((bool(view["safe"]) and destination in [r["destination"] for r in PAGES["15"]["river_routes"]]) or (not view["safe"] and destination is None),"Pilih jalur yang tersedia.")
    session=out.pop("river_session");out.pop("river_plan",None)
    before=copy.deepcopy(s);before.pop("river_session",None);before.pop("river_plan",None)
    before["inventory"]=session["inventory"];before["elapsed"]-=1;before["revision"]=session["revision"];before["rng"]=session["rng"]
    cost={k:before["inventory"][k]-out["inventory"][k] for k in RES if before["inventory"][k]!=out["inventory"][k]}
    removed=[i for i in s["party"] if i not in view["safe"]]
    remove_cards(out,removed)
    out["revision"]+=1
    out["last"]={"title":"Menyeberangi Sungai","activity_id":"river-crossing","origin":"15","time":1,"cost":cost,"gain":{},"removed":removed,"crossed":view["safe"],"messages":[],"river":{"rolls":session["rolls"],"rescued":view["rescued"],"left_behind":view["waiting"],"swept_away":view["drifting"]}}
    if destination:move(out,destination)
    else:out["status"]="game_over"
    return record_event(before,out,"activity","river-crossing")

def allowed(s):
    g,b=s["deeds"]["good"],s["deeds"]["bad"]
    return ["Protect"] if g and not b else ["Silence"] if b and not g else ["Protect","Silence"]
def encounter_enemies(s,kind,deploy=()):
    if kind=="event-preman":return event_enemies(s)
    if kind in ("giant","dwarves"):
        # A visit-specific RNG stream: preview, reload, formation and commit
        # reconstruct the same roster without advancing the run RNG.
        salt=f"{s.get('special_seed',s['rng'])}:{s['location']}:{s.get('visit_serial',0)}:{kind}"
        local={"rng":int.from_bytes(sha256(salt.encode()).digest()[:4],"little")}
        return mountain_enemies(kind,lambda n:rng(local,n))
    return enemy_for(kind,[party_class(s,i) for i in s["party"]],deploy)
def formation(s,kind,deploy):
    req(1<=len(deploy)<=3 and len(set(deploy))==len(deploy) and set(deploy)<=set(s["party"]),"DEPLOY 1–3 kartu unik.")
    p=[party_class(s,i) for i in deploy];en=encounter_enemies(s,kind,p);return p,en
def retry_activity(s):
    p=s["pending"];a=next(a for a in LOC[s["location"]][2] if a["id"]==p["aid"])
    v=options(s,a["variants"][p["index"]],a["id"])
    v.update(available=True,reasons=[],time=1)
    v["communication"]["once_check"]=None
    return {**a,"variants":[v]}
def battle_context(s,aid,index):
    p=s.get("pending")
    if p and p["kind"]=="retry":
        req(p.get("accepted") and aid==p["aid"] and index==0,"Selesaikan pilihan Menolak Tumbang.")
        a=retry_activity(s);return a,a["variants"][0],True
    a=get_activity(s,aid);req(type(index)==int and 0<=index<len(a["variants"]),"Opsi tidak valid.")
    return a,options(s,a["variants"][index],aid),False
def retry_decision(s,accept,revision):
    s=memory_ready(s);validate(s)
    p=s.get("pending");req(revision==s["revision"] and p and p["kind"]=="retry" and not p.get("accepted") and type(accept)==bool,"Pilihan tidak tersedia.")
    out=copy.deepcopy(s);out["revision"]+=1
    if accept:
        out["pending"]["accepted"]=True
        return validate(out)
    out["pending"]=None;out["status"]="game_over"
    return record_event(s,out,"retry_declined",p["aid"])
def inspect(s,aid,index,deploy=None,special_target=None):
    a,o,_=battle_context(s,aid,index);req(o["available"] and o["battle"],"Battle tidak tersedia.")
    kind=o["battle"];en=ROSTERS[kind] if kind=="witch" else encounter_enemies(s,kind)
    if not deploy:return {"enemy":[viewcard(c) for c in en],"effects":allowed(s),"targets":[]}
    p,en=formation(s,kind,deploy)
    item=special_item(s,"potion")
    possible=[(i,j) for i,team in enumerate((p,en)) for j,c in enumerate(team) if item and not item["used"] and skill_key(SKILLS[item["id"]]) not in {skill_key(x) for x in c.skills}]
    apply_special_potion(s,p,en,special_target)
    targets=[]
    for i,team in enumerate([p,en]):
        for j,c in enumerate(team):
            targets.append({"pos":[i,j],"card":viewcard(c),"special_allowed":(i,j) in possible,"allowed":[k for k in allowed(s) if accepts(p,en,k,(i,j))]})
    return {"enemy":[viewcard(c) for c in en],"effects":allowed(s),"targets":targets}
def commit(s,aid,index,inputs,revision):
    s=memory_ready(s)
    validate(s);req(revision==s["revision"] and s["status"]=="active","State sudah berubah.")
    a,o,retrying=battle_context(s,aid,index);req(o["available"],"; ".join(o["reasons"]))
    out=copy.deepcopy(s);cost=dict(o["cost"]);gain=dict(o["gain"]);t=o["time"]
    if retrying:
        out["pending"]=None
        out["visit"].setdefault("retry_used",{})[aid]=True
    if inputs.get("rush"):
        req(o["can_rush"],"RUSH tidak tersedia.");t=0;cost["information"]=cost.get("information",0)+1
    if inputs.get("bonus"):
        req(o["optional"] and o["optional_available"],"Bonus tidak tersedia.")
        for k,n in o["optional"]["cost"].items():cost[k]=cost.get(k,0)+n
        for k,n in o["optional"]["gain"].items():gain[k]=gain.get(k,0)+n
    if inputs.get("free_bonus"):
        req(o["optional_free"] and not inputs.get("bonus"),"Pilih satu optional reward.")
        for k,n in o["optional_free"].items():gain[k]=gain.get(k,0)+n
    count=1
    if o["repeat"]:
        count=inputs.get("count");req(type(count)==int and 1<=count<=o["nmax"],"Jumlah tidak valid.")
        for k,n in o["repeat"]["cost"].items():cost[k]=cost.get(k,0)+count*n
    selection=o.get("selection");removed=[];weapon_loss=0
    if selection:
        selected=inputs.get("selection",[])
        req(len(selected)==len(set(selected)) and set(selected)<=set(s["party"]) and selection["min"]<=len(selected)<=selection["max"],"Pilih jumlah kartu yang benar.")
        if selection["kind"]=="toll":
            cost["gold"]=cost.get("gold",0)+len(selected)*selection["gold_per"];removed=[i for i in s["party"] if i not in selected]
        else:removed=selected;weapon_loss=selection.get("weapon_loss",0)
    destination=inputs.get("destination")
    if o["move"] and not o["battle"]:req(destination in o["move"],"Pilih destinasi valid.")
    chosen=inputs.get("recruit",[])
    if o["recruit"] and not o["random"]:
        choices=o["choices"][:count+2] if (o.get("repeat") or {}).get("kind")=="hire" else o["choices"]
        req(len(chosen)==count and len(set(chosen))==count and set(chosen)<=set(choices),"Pilih kartu yang eligible.")
    exchange=None
    if o["exchange"]:
        counts=inputs.get("exchange",[]);req(len(counts)==len(o["exchange"]) and all(type(x)==int and x>=0 for x in counts) and any(counts),"Pilih transaksi.")
        exchange=dict.fromkeys(RES,0)
        for n,rate in zip(counts,o["exchange"]):
            req(rate["max"] is None or n<=rate["max"],"Melebihi batas kurs.")
            for k,d in rate["delta"].items():exchange[k]+=n*d
        req(all(s["inventory"][k]+n>=0 for k,n in exchange.items()) and any(exchange.values()),"Transaksi tidak terjangkau/tidak mengubah inventory.")
    special_purchase=None
    if o.get("special"):
        kind=o["special"]["kind"];key=inputs.get("special_skill")
        req(key in special_choices(s,kind),"Pilih skill yang tersedia.")
        special_purchase={"id":key,"used":False} if kind=="potion" else {"id":key,"target":inputs.get("special_owner")}
        if kind=="weapon":req(special_purchase["target"] in s["party"],"Pilih anggota Party.")
    p=en=None;pot=[];special_potion=None
    if o["battle"]:
        p,en=formation(s,o["battle"],inputs.get("deploy",[]))
        special_potion=apply_special_potion(s,p,en,inputs.get("special_target"))
        pot=inputs.get("potions",[]);req(len(pot)<=s["inventory"]["potion"],"Potion tidak cukup.")
        used=set()
        for effect,pos in pot:
            req(effect in allowed(s) and len(pos)==2 and pos[0] in (0,1) and type(pos[1])==int and 0<=pos[1]<len([p,en][pos[0]]) and tuple(pos) not in used,"Target Potion tidak valid.")
            req(accepts(p,en,effect,tuple(pos)),"Target immune.");used.add(tuple(pos))
        cost["potion"]=cost.get("potion",0)+len(pot)
    req(affordable(s,cost),"Resource tidak cukup.")
    out["revision"]+=1;out["elapsed"]+=t
    out["last"]={"activity_id":aid,"origin":s["location"],"title":a["title"],"messages":[],"cost":cost,"gain":gain,"time":t}
    if retrying:out["last"]["retry"]=True
    if out["elapsed"]>=15:
        out["status"]="game_over";out["last"]={"title":"Waktu habis","messages":["Kalian terlambat mencapai tujuan."],"time":t,"origin":s["location"],"activity_id":aid};return record_event(s,out,"timeout",aid)
    if o["crime_attempt"] is not None:
        roll=rng(out,6)+1
        out["last"]["rolls"]=[roll];out["last"]["crime_attempt"]=o["crime_attempt"]
        if roll<=o["crime_attempt"]:
            out["last"]["caught"]=True;out["last"]["gain"]={};out["last"]["cost"]={}
            out["last"]["messages"]=["Tertangkap mencuri. Game Over."]
            out["visit"]["attempts"][aid]=out["visit"]["attempts"].get(aid,0)+1
            out["status"]="game_over"
            return record_event(s,out,"activity",aid)
    take(out,cost);add(out,gain)
    if special_purchase:
        out.setdefault("special",{})[o["special"]["kind"]]=special_purchase
        out["last"]["special"]={"kind":o["special"]["kind"],**skill_view(special_purchase["id"]),**special_purchase}
    if special_potion:out["special"]["potion"]["used"]=True
    if removed:remove_cards(out,removed);out["last"]["removed"]=removed
    if weapon_loss:out["inventory"]["weapon"]-=weapon_loss;out["last"]["weapon_loss"]=weapon_loss
    is_event=aid.startswith("event.")
    out["visit"]["attempts"][aid]=out["visit"]["attempts"].get(aid,0)+1
    success=True
    if exchange:
        for k,n in exchange.items():out["inventory"][k]+=n
        out["last"]["exchange"]=exchange
    if o["deed"]:out["deeds"][o["deed"]]=True;out["last"]["deed"]=o["deed"]
    if o["recruit"]:
        picked=random_recruit(out,o["choices"],count) if o["random"] else chosen
        if not o["random"]:recruit(out,picked)
        out["last"]["recruited"]=picked
        labels={"chief":"Village Chief","calling":"Temple Resident","hire":"Adventurer","catch":"Thief","lead":"Apothecary","beyond":"Farmer","hunt":"Hunter","more":"Instructor","fellow":"Traveller","guardian":"Guardian"}
        out.setdefault("identities",{}).update({i:a["variants"][index].get("identity",labels.get(aid,"Companion")) for i in picked})
    if o["repeat"] and o["repeat"]["kind"]=="dice":
        rolls=[rng(out,6)+1 for _ in range(count)];r=o["repeat"];n=min(sum(rolls),r["cap"]);add(out,{r["reward"]:n});out["last"]["rolls"]=rolls;out["last"]["gain"][r["reward"]]=n
    if o["dice_route"]:
        rolls=[rng(out,6)+1 for _ in range(count if o["dice_choice"] else 1)];out["last"]["rolls"]=rolls
        routes=list(dict.fromkeys(next(k for k,nums in o["dice_route"].items() if roll in nums) for roll in rolls))
        if o["dice_choice"]:route_pending(out,[{"destination":k,"cost":{}} for k in routes]+[{"destination":None,"cost":{}}],"Pilih hasil dadu")
        else:destination=routes[0]
    if o["battle"]:
        arena,totals=battle(p,en,out["inventory"]["weapon"],[(k,tuple(pos)) for k,pos in pot]);result=detail(arena,totals,out["inventory"]["weapon"]);out["last"]["battle"]=result
        out["last"]["battle_evidence"]={"participants":list(inputs.get("deploy",[])),"potions":[{"effect":k,"side":pos[0],"target":inputs["deploy"][pos[1]] if pos[0]==0 else result["teams"][1][pos[1]]["name"],"index":pos[1]} for k,pos in pot]}
        if special_potion:out["last"]["battle_evidence"]["special_potion"]=special_potion
        success=result["outcome"]=="WIN"
        if s["debug"]:out["status"]="debug_complete";return record_event(s,out,"activity",aid)
        if o["battle"]=="training":
            destination=None
            if result["outcome"]=="LOSE":add(out,{"potion":2,"information":3});out["last"]["gain"]={"potion":2,"information":3}
            if success:
                ids=eligible(out,TRAINING);n=min(max(0,6-len(out["party"])),len(ids))
                if n:out["pending"]={"kind":"recruit","choices":shortlist(out,ids,aid,3*n),"count":n,"destination":destination};destination=None
        rule=(o.get("battle_results") or {}).get(result["outcome"],{})
        if rule.get("terminal"):
            if result["outcome"]=="LOSE" and rule.get("retry",True) and not retrying and not s["visit"].get("retry_used",{}).get(aid) and out["elapsed"]<14:
                out["pending"]={"kind":"retry","title":"Menolak Tumbang","aid":aid,"index":index,"accepted":False}
                return record_event(s,out,"activity",aid)
            out["status"]="game_over"
        def reward(g):
            add(out,g)
            for k,n in g.items():out["last"]["gain"][k]=out["last"]["gain"].get(k,0)+n
        reward(rule.get("gain",{}))
        if rule.get("move"):destination=rule["move"]
        if rule.get("followup"):route_pending(out,rule["followup"],"Keluar dari Hutan")
        for bonus in rule.get("bonuses",[]):
            team=result["teams"][bonus["team"]];indices=bonus.get("indices",list(range(len(team))))
            if not all(team[i]["status"].lower()==bonus["status"].lower() for i in indices):continue
            reward(bonus.get("gain",{}))
            if bonus.get("deed"):out["deeds"][bonus["deed"]]=True;out["last"]["deed"]=bonus["deed"]
            if "recruit" in bonus:
                choices=eligible(out,bonus["recruit"])
                if choices and len(out["party"])<9:out["pending"]={"kind":"recruit","choices":shortlist(out,choices,aid,3),"count":1,"destination":destination,"identity":bonus.get("identity","Companion")};destination=None
    if o.get("followup"):route_pending(out,o["followup"],"Keluar dari Hutan")
    if is_event:finish_encounter(out,aid,success)
    if success and aid!="event.ignore":out["visit"]["successes"][aid]=out["visit"]["successes"].get(aid,0)+1
    if destination:move(out,destination)
    return record_event(s,out,"activity",aid)
def continuation(s,ids,revision):
    s=memory_ready(s)
    validate(s);req(s["status"]=="active" and revision==s["revision"] and s["pending"],"Tidak ada pilihan lanjutan.")
    p=s["pending"]
    req(p["kind"] in ("route","recruit"),"Selesaikan pilihan Menolak Tumbang.")
    if p["kind"]=="route":
        req(len(ids)==1 and type(ids[0])==int and 0<=ids[0]<len(p["choices"]),"Pilih rute yang tersedia.")
        route=p["choices"][ids[0]];out=copy.deepcopy(s);out["revision"]+=1;out["pending"]=None;take(out,route.get("cost",{}))
        for k,n in route.get("cost",{}).items():out["last"]["cost"][k]=out["last"]["cost"].get(k,0)+n
        if route["destination"]:move(out,route["destination"])
        return record_event(s,out,"route")
    req(len(ids)==p["count"] and len(set(ids))==len(ids) and set(ids)<=set(p["choices"]),"Pilih jumlah kartu yang benar.")
    out=copy.deepcopy(s);out["revision"]+=1;recruit(out,ids);out["pending"]=None;out["last"]["recruited"]=ids;out.setdefault("identities",{}).update({i:p.get("identity","Trainee") for i in ids});
    if p["destination"]:move(out,p["destination"])
    return record_event(s,out,"recruit")
def dispatch(payload):
    p=json.loads(payload);cmd=p["cmd"];s=p.get("state")
    if cmd=="catalog":return json.dumps(catalog())
    if cmd=="new":return json.dumps(screen(new(p["deck"],p["seed"],p.get("debug"),p.get("selected"),p.get("encounters",False))))
    validate(s)
    if cmd=="screen":return json.dumps(screen(s))
    if cmd=="mountain":return json.dumps(screen(mountain_command(s,p["revision"],p["operation"])))
    if cmd in ("river_step","river_undo","river_cancel","river_commit","river_ack","river_rescue","river_finish"):return json.dumps(screen(river_command(s,cmd,p["revision"],p.get("operation"),p.get("destination"))))
    if cmd=="logbook":
        from adventure.logbook import compose, member, label
        m=memory_ready(s)["memory"];ids=s.get("identities",{});names={c["id"]:c["name"] for c in catalog()}
        return json.dumps({"premise":"" if s["debug"] else MANIFEST["narrative_metadata"]["premise"],"start":label(m["start"]["location"]),"start_time":m["start"]["elapsed"],"members":[member(i,m["start"].get("identities",ids),names) for i in m["start"]["party"]],"partial":m["partial"],"blocks":compose(m,ids,names),"location":label(s["location"]),"status":s["status"],"elapsed":s["elapsed"],"party_count":len(s["party"]),"removed_count":len(s["removed"])})
    if cmd=="rewind":return json.dumps(screen(rewind(s,p["target"],p["revision"])))
    if cmd=="retry_decision":return json.dumps(screen(retry_decision(s,p["accept"],p["revision"])))
    if cmd=="inspect":return json.dumps(inspect(s,p["aid"],p["index"],p.get("deploy"),p.get("special_target")))
    if cmd=="commit":return json.dumps(screen(commit(s,p["aid"],p["index"],p["inputs"],p["revision"])))
    if cmd=="continue":return json.dumps(screen(continuation(s,p["ids"],p["revision"])))
    raise ValueError("Command tidak dikenal.")





