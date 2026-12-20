"""Battle adapter extracted from verified spike; only canonical core resolves skills. NPCs are not playable catalog entries."""
from renathea.arena_core.parser import load_class_catalog, parse_class_definition, CatalogParseError
from renathea.arena_core.model import ArenaState
from renathea.arena_core import engine as e
from renathea.core.vocabulary import Status

def f(scope, **kw): return {"zone":"Arena","scope":scope,**kw}
def cond(count, op, value): return {"type":"ComparisonCondition","left":count,"comparison":op,"right":value}
def skillcount(scope, skill): return {"type":"SkillCount","filter":f(scope),"skill_types":[skill]}
def cardcount(scope, **kw): return {"type":"CardCount","filter":f(scope,**kw)}
def power(n, **kw): return {"type":"Powerup","value":n,"text":f"POWERUP (+{n}).",**kw}
def action(typ, target, text, **kw): return {"type":typ,"target":target,"text":text,**kw}
def npc(name, rp, roles, *skills):
    return parse_class_definition({"class_name":"Adventure NPC: "+name,"class_pool":2,"raw_power":rp,"roles":roles,"skills":list(skills)})
def plain(name, rp): return npc(name,rp,[])
NPC_DISPLAY={"Boss":"Pemimpin Bandit","Enforcer":"Tukang Pukul","Scout":"Pengintai Bandit","Captive":"Tawanan","Spider Queen":"Ratu Laba-laba","Small Spider":"Laba-laba Kecil","Witch":"Penyihir","Trainee Tank":"Petarung Tank","Trainee Agility":"Petarung Agility","Trainee Melee":"Petarung Melee","Trainee Ranged":"Petarung Ranged"}
def display_name(c):
    prefix="Adventure NPC: "
    if c.class_name.startswith(prefix):
        name=c.class_name[len(prefix):]
        return "Kurcaci" if name.startswith("Kurcaci ") else NPC_DISPLAY.get(name,name)
    return c.class_name
def battle(player, enemy, weapons=0, potions=()):
    s = ArenaState([list(player),list(enemy)])
    # Test-only adapter: use the actual status application primitives, not
    # direct writes or artificial card skills. Protect before Silence; core
    # skill resolution is status-order independent within Pool 1-2.
    for effect in ("Protect","Silence"):
        for kind, pos in potions:
            if kind == effect:
                (e._apply_protect if kind=="Protect" else e._apply_silence)(s,pos)
    e.resolve(s)
    totals = [e.finalize_player_total(s,i,sum(e.effective_power_at(s,(i,j)) for j in range(len(arena))) + (3*weapons if i==0 else 0)) for i,arena in enumerate(s.arena)]
    return s, totals
TRAIN = [
    npc("Trainee Tank",4,["Tank"],action("Protect",f("Self"),"Jika hanya ada 1 skill Silence di Arena lawan, PROTECT semua kartu di Arena kamu!",condition=cond(skillcount("Opponents","Silence"),"==",1))),
    npc("Trainee Agility",2,["Agility"],action("Silence",f("Opponents"),"Jika TIDAK ada skill Protect di Arena lawan, SILENCE semua kartu lawan!",condition=cond(skillcount("Opponents","Protect"),"==",0))),
    npc("Trainee Melee",3,["Melee"],power(3)),
    npc("Trainee Ranged",0,["Ranged"],power(9))]
BANDITS = [
    npc("Boss",6,["Melee"],action("Protect",f("Self",roles=["Melee","Agility"]),"Jika ada skill Silence di Arena lawan, PROTECT semua kartu dengan Role Melee atau Agility di Arena kamu!",condition=cond(skillcount("Opponents","Silence"),">=",1))),
    npc("Enforcer",4,["Melee","Agility"],power(8)),
    npc("Scout",3,["Agility"],action("Silence",f("Opponents",raw_power={"comparison":"==","value":{"type":"RawPowerValue","aggregation":"min","filter":f("Opponents")}}),"SILENCE kartu yang Raw Power-nya terkecil di Arena lawan!")),
    npc("Captive",0,[],power(5),{**power(10,condition=cond(cardcount("All",subject="This",status="Protected"),">=",1)),"text":"Jika kartu ini ter-protect, POWERUP (+10)."})]
SPIDERS = [
    npc("Spider Queen",6,["Tank","Melee"],action("Protect",f("Self"),"Jika ada skill Protect di Arena lawan, PROTECT semua kartu di Arena kamu!",condition=cond(skillcount("Opponents","Protect"),">=",1)),action("Silence",f("Opponents"),"SILENCE semua kartu di Arena lawan!")),
    *[npc("Small Spider",3,["Agility"],{**power(3,count=cardcount("Opponents",status="Silenced")),"text":"POWERUP (+3) per tiap kartu ter-silence di Arena lawan."})]*4]
WITCH = npc("Witch",5,["Magic"],action("Silence",f("Opponents"),"SILENCE semua kartu lawan!"),{**power(5,count=cardcount("Self")),"text":"POWERUP (+5) per tiap kartu di Arena kamu."},{"type":"Law","effect":"RawPowerSet","value":1,"text":"LAW: Raw Power semua kartu menjadi 1."})



SPIRITS = [
    npc("Arwah I",0,[],{"type":"Passive","effect":"BlockSilence","text":"PASSIVE: Kartu ini TIDAK dapat ter-silence."},power(10)),
    npc("Arwah II",0,[],{"type":"Passive","effect":"DirectPower","value":10,"text":"PASSIVE: Kartu ini mendapat Power +10."}),
    npc("Arwah III",0,[],power(10),action("Protect",f("All",subject="This"),"PROTECT kartu ini!"))
]
GIANT_ROLES=((),("Tank","Magic","Support"),("Tank","Melee"),("Magic","Support"))
DWARF_ROLES=((),("Tank",),("Melee",),("Agility",),("Ranged",),("Magic",),("Support",))
def partition(total, count, rand):
    """Uniform weak composition, with zero and uneven allocations allowed."""
    slots=list(range(total+count-1))
    bars=sorted(slots.pop(rand(len(slots))) for _ in range(count-1))
    return [b-a-1 for a,b in zip([-1,*bars],[*bars,total+count-1])]
def mountain_enemies(kind, rand):
    if kind=="giant":
        raw, passive, boost=sorted(partition(20,3,rand),reverse=True)
        return [npc("Raksasa",raw,list(GIANT_ROLES[rand(len(GIANT_ROLES))]),
                    {"type":"Passive","effect":"DirectPower","value":passive,"text":f"PASSIVE: Kartu ini mendapat Power +{passive}."},
                    power((3*boost+1)//2))]
    if kind=="dwarves":
        raw=partition(8,6,rand)
        boost=partition(24,6,rand)
        return [npc(f"Kurcaci {i+1}",r,list(DWARF_ROLES[rand(len(DWARF_ROLES))]),power(b))
                for i,(r,b) in enumerate(zip(raw,boost))]
    raise ValueError("Encounter tidak dikenal.")
ROSTERS={"spirits":SPIRITS,"training":TRAIN,"bandit":BANDITS,"woods":SPIDERS,"witch":[WITCH]}
def enemy_for(kind,party,deploy):
    return list(ROSTERS[kind])+([c for c in party if c not in deploy] if kind=="witch" else [])
def accepts(player,enemy,kind,pos):
    # Check immunity with canonical effect primitive, never calculate outcomes.
    s=ArenaState([list(player),list(enemy)])
    (e._apply_protect if kind=="Protect" else e._apply_silence)(s,pos)
    return s.status_at(pos)==(Status.PROTECTED if kind=="Protect" else Status.SILENCED)
def detail(s,totals,weapons=0):
    # Expose the canonical active Law and its source, never infer from skill text.
    active = s.special_environment.active_law if s.special_environment else None
    source = next(({"side": i, "index": j, "text": active.text}
                   for i, team in enumerate(s.arena) for j, card in enumerate(team)
                   if active is not None and any(skill is active for skill in card.skills)), None)
    return {"totals":totals,"outcome":"WIN" if totals[0]>totals[1] else "LOSE" if totals[0]<totals[1] else "DRAW",
            "subtotal":[sum(e.effective_power_at(s,(i,j)) for j in range(len(team))) for i,team in enumerate(s.arena)],
            "weapon_bonus":[3*weapons,0],
            "active_law":source,
            "teams":[[{"original_raw":c.raw_power,"name":display_name(c),"raw":e.effective_raw_power(s,(i,j)),"power":e.effective_power_at(s,(i,j)),"status":str(s.status_at((i,j)))} for j,c in enumerate(team)] for i,team in enumerate(s.arena)]}

