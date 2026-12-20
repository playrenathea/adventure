"""Pure read-only projection of committed events into chronological logbook prose."""
from adventure.content import PAGES, LOC

ORIGINS={"Preman":"preman","Companion":"pengembara","Village Chief":"kepala desa","Temple Resident":"penghuni kuil","Adventurer":"petualang","Thief":"pencuri","Apothecary":"peracik ramuan","Farmer":"petani","Hunter":"pemburu","Instructor":"instruktur","Traveller":"pengembara","Guardian":"penjaga","Trainee":"peserta latihan","Captive":"tawanan","Bandit":"penyamun","Witch's Ally":"sekutu penyihir","Summoned Ally":"sekutu hasil ritual"}
ENEMIES={"fight-giant":"sang raksasa","fight-dwarves":"gerombolan kurcaci","ruins-spirits":"ketiga arwah","event.preman-fight":"ketiga preman","fight-spiders":"kawanan laba-laba","fight-bandits":"para penyamun","fight-witch":"sang penyihir","duel":"para petarung dalam tanding persahabatan"}
def join(xs):
    return ", ".join(xs[:-1])+" dan "+xs[-1] if len(xs)>1 else next(iter(xs),"")
def label(i):return LOC.get(i,(i,))[0]
def region(i):return "Desa" if i<="10" else "Hutan" if i<="14" else "Sungai" if i=="15" else "Pegunungan" if i<="19" else "Sarang Naga"
def member(i,identities,names):
    name=names.get(i,i)
    origin=ORIGINS.get(identities.get(i))
    return f"{origin} ({name})" if origin else name
def sentence(s):
    if not s:return ""
    return s[0].upper()+s[1:].rstrip(".")+"."
def first_person(s):
    # Existing outcome prose is the fallback, not a new fictional narrative.
    import re
    return re.sub(r"\bkalian\b",lambda m:"Kami" if m[0][0].isupper() else "kami",s,flags=re.I)
def normalize(events):
    """Only merge an immediately adjacent continuation of a pending activity."""
    import copy
    out=[]
    for raw in events:
        e=copy.deepcopy(raw)
        e["revisions"]=[e["revision"]]
        if out and e["kind"] in ("route","recruit") and out[-1].get("pending") and out[-1].get("activity_id")==e.get("activity_id") and out[-1]["destination"]==e["origin"] and out[-1]["revisions"][-1]+1==e["revision"]:
            prev=out[-1]
            prev["destination"]=e["destination"];prev["elapsed"]=e["elapsed"];prev["pending"]=e["pending"];prev["status"]=e["status"];prev["revisions"]+=e["revisions"]
            for key in ("recruited","removed","deeds"):prev[key]=prev.get(key,[])+e.get(key,[])
            for k,v in e.get("delta",{}).items():prev.setdefault("delta",{})[k]=prev.get("delta",{}).get(k,0)+v
            prev.setdefault("identities",{}).update(e.get("identities",{}))
            prev["continued"]=e["kind"]
        else:out.append(e)
    return out
def event_text(e,identities,names):
    identities=e.get("identities",identities) or identities
    aid=e.get("activity_id");kind=e["kind"];origin=e["origin"];dest=e["destination"];delta=e.get("delta",{})
    recruited=[member(i,identities,names) for i in e.get("recruited",[])]
    removed=[member(i,identities,names) for i in e.get("removed",[])]
    if e.get("caught"):return "Kami tertangkap mencuri. Perjalanan kami berakhir di sini."
    if kind=="rewind":return "Kami memutar takdir. Perjalanan setelah titik ini sirna."
    if kind=="retry_declined":return "Kami tidak sanggup melanjutkan pertarungan."
    if kind=="timeout":return "Waktu kami telah habis. Sang naga kembali menuju desa."
    if kind=="route":return "Kami memilih tetap di tempat." if origin==dest else "Kami melanjutkan perjalanan menuju "+label(dest)+"."
    if kind=="recruit":return sentence(join(recruited)+" bergabung dengan kami") if recruited else "Pilihan perekrutan selesai."
    if aid=="move":return "Kami menuju "+label(dest)+"." if origin!=dest else "Kami tetap di "+label(origin)+"."
    if aid=="river-crossing":
        text=sentence("Kami menyeberangi sungai menuju "+label(dest)) if e.get("crossed") else "Kami gagal mencapai seberang sungai."
        if e.get("crossed"):text+=" "+sentence(join([member(i,identities,names) for i in e["crossed"]])+" berhasil menyeberang")
        if r:=e.get("river"):
            if r["rescued"]:text+=" "+sentence("Kami menyelamatkan "+join([member(i,identities,names) for i in r["rescued"]]))
            if r["swept_away"]:text+=" "+sentence(join([member(i,identities,names) for i in r["swept_away"]])+" hilang terseret arus")
            removed=[member(i,identities,names) for i in r["left_behind"]]
    elif aid=="mountain-slide":
        text="Kami menghadapi longsoran di jalur pendakian."
        if removed:text+=" "+sentence(join(removed)+" gugur tertimpa batu");removed=[]
    elif e.get("battle"):
        b=e["battle"];who=[member(i,identities,names) for i in b.get("participants",[])]
        subject=join(who) if who else "Kami"
        opponent=ENEMIES.get(aid,"lawan")
        text=sentence(subject+" menghadapi "+opponent+(" seorang diri" if len(who)==1 else ""))
        potions=b.get("potions",[])
        for pot in potions:
            target=member(pot["target"],identities,names) if pot["side"]==0 else pot["target"]
            text+=" "+sentence("Kami menggunakan ramuan "+("perlindungan" if pot["effect"]=="Protect" else "pembungkam")+" pada "+target)
        if pot:=b.get("special_potion"):
            target=member(pot["target"],identities,names) if pot["side"]==0 else pot["target"]
            text+=" "+sentence("Kami menggunakan Ramuan Spesial ("+pot["text"]+") pada "+target)
        outcome=b.get("outcome")
        text+=" "+({"WIN":"Pertarungan berhasil dimenangkan.","DRAW":"Pertarungan berakhir tanpa pemenang.","LOSE":"Kami kalah dalam pertarungan."}.get(outcome,"Pertarungan berakhir."))
        if e.get("retry"):text="Kami menolak tumbang. "+text
        if len(b.get("totals",[]))==2:text+=" Skor "+str(b["totals"][0])+" : "+str(b["totals"][1])+"."
        if aid=="fight-bandits" and e.get("deed")=="good":text+=" Kami berhasil melindungi seorang tawanan."
        if aid=="duel" and outcome=="LOSE":text+=" Para petarung membantu kami dengan bekal dan nasihat."
    elif item:=e.get("special"):
        text=sentence("Kami memperoleh "+("Ramuan Spesial" if item["kind"]=="potion" else "Senjata Spesial")+" ("+item["text"]+")"+(" untuk "+member(item["target"],identities,names) if item["kind"]=="weapon" else ""))
    elif aid and aid.startswith("event.") and not recruited:
        text={"event.ignore":"Kami melanjutkan perjalanan tanpa berhenti.","event.preman-talk":"Kami berhasil mendesak ketiga preman agar berhenti.","event.preman-release":"Kami membiarkan ketiga preman pergi.","event.catch":"Kami menangkap pencuri dan mengembalikan barang curian.","event.thief-release":"Kami membiarkan pencuri pergi.","event.merchant-help":"Kami membantu pedagang mengangkat keretanya.","event.directions":"Kami menunjukkan jalan kepada pengelana.","event.lost-return":"Kami mengembalikan barang temuan.","event.lost-keep":"Kami membawa barang temuan.","event.repair-work":"Kami membantu warga memperbaiki kerusakan.","event.repair-gold":"Kami menerima hadiah dari warga.","event.repair-good":"Kami menolak hadiah dari warga."}.get(aid,sentence("Kami menyelesaikan "+e.get("title","aktivitas")))
    elif aid=="ritual":text="Kami melakukan ritual terlarang."
    elif aid=="toll":text="Kami membayar penyamun agar dapat melintas."
    elif aid=="escape":text="Kami berusaha keluar dari sarang laba-laba."
    elif aid=="unmarked-trail":text="Kami menelusuri petunjuk jalan." if not e.get("pending") else "Kami menemukan petunjuk jalan dan belum menentukan pilihan."
    elif aid=="brew":text=sentence("Kami meracik "+str(delta["potion"])+" botol ramuan") if delta.get("potion",0)>0 else "Kami meracik ramuan."
    elif aid=="trade" or aid=="weapons":text="Kami berdagang untuk menyiapkan bekal."
    elif aid=="bargain":text="Kami membuat kesepakatan dengan sang penyihir."
    elif recruited and aid!="criminal-alliance":text=""
    else:
        a=next((a for a in PAGES.get(origin,{}).get("activities",[]) if a["id"]==aid),{})
        n=a.get("narrative",{}).get("outcome",{})
        key=("river" if dest=="15" else "bandit") if aid=="escort" else "default"
        text=first_person(n.get(key,n.get("default",""))) or sentence("Kami menyelesaikan "+str(e.get("title") or "sebuah aktivitas"))
    if removed:text+=(" " if text else "")+sentence("Kami meninggalkan "+join(removed))
    if recruited:text+=(" " if text else "")+sentence(join(recruited)+" bergabung dengan kami")
    if e.get("battle") and (e["battle"].get("outcome")=="WIN" or (aid=="fight-giant" and e["battle"].get("outcome")=="DRAW")):
        rewards=[str(delta[k])+" "+v for k,v in (("weapon","senjata"),("gold","emas"),("information","petunjuk"),("potion","ramuan")) if delta.get(k,0)>0]
        if rewards:text+=" "+sentence("Kami memperoleh "+join(rewards))
    if e.get("pending"):text+=" Pilihan berikutnya belum diselesaikan."
    return text.strip()
def compose(memory,identities,names):
    """Linear grouping by chronological visits, not globally by location."""
    events=normalize(memory.get("events",[]));blocks=[];current=None;visited={memory.get("start",{}).get("location")};moves=[]
    def flush_moves():
        if not moves:return
        e=moves[-1];first=moves[0];dest=e["destination"]
        text="Dari "+label(first["origin"])+", kami "+("kembali ke " if dest in visited else "menuju ")+label(dest)
        if len(moves)>1:text+=" melalui "+join([label(x["destination"]) for x in moves[:-1]])
        append(first["origin"],dest,first["elapsed_before"],e["elapsed"],False,sentence(text),[r for x in moves for r in x["revisions"]]);visited.update(x["destination"] for x in moves);moves.clear()
    def append(origin,dest,start,end,major,text,revisions):
        nonlocal current
        if current is None or current["region"]!=region(origin) or major or current["major"] or len(current["revisions"])>=4 or current["end_location"]!=origin:
            current={"region":region(origin),"start":start,"end":end,"end_location":dest,"major":major,"text":text,"revisions":list(revisions)};blocks.append(current)
        else:
            current["end"]=end;current["end_location"]=dest;current["text"]+=" "+text;current["revisions"]+=revisions
        if dest!=origin and region(dest)!=region(origin):current=None
    for e in events:
        origin=e["origin"];dest=e["destination"]
        if e.get("activity_id")=="move" and e["kind"]=="activity" and origin!=dest:
            if moves and (moves[-1]["destination"]!=origin or region(moves[0]["origin"])!=region(origin) or len(moves)>=4):flush_moves()
            moves.append(e)
            if region(origin)!=region(dest):flush_moves()
            continue
        flush_moves()
        major=bool(e.get("battle") or e.get("removed") or e["kind"] in ("timeout","rewind","retry_declined"))
        text=event_text(e,identities,names)
        if dest!=origin and e["kind"]!="route":
            text+=" Kami "+("kembali ke " if dest in visited else "tiba di ")+label(dest)+"."
        append(origin,dest,e["elapsed_before"],e["elapsed"],major,text,e["revisions"])
        visited.add(origin);visited.add(dest)
    flush_moves()
    return blocks



