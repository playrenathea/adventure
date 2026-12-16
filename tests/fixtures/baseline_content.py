"""Declarative activity pack, digital slice v0.1. No UI or state mutation.
Conditions use base party definitions, not effective Arena attributes.
All destinations retain manuscript IDs. 11/12/15 are slice checkpoints.
"""
def opt(label="", **kw): return {"label":label,**kw}
def a(id,title,*variants,flavor=""):return {"id":id,"title":title,"flavor":flavor,"variants":list(variants)}
def role(r):return {"role":r}
def skill(s):return {"skill":s}
def no(f):return {"not":f}
def limited(*r):return {"limited":list(r)}
def move(*ids,free=False):
    return a("move","Move On",opt("Berangkat",move=list(ids),time=0 if free else "move"))
def recruit(f,**kw):return opt(recruit=f,**kw)
def missing(f,label):return recruit(f,label=label,when=[no(f)])
def gain(**v):return opt(gain=v)
def trade(label,delta,max=None):return {"label":label,"delta":delta,"max":max}
TRAINING=limited("Tank","Melee","Agility","Ranged")
LOC={
"01":("Village Hall","Setiap bulan desa menyerahkan ternak kepada sang naga. Kini kandang telah kosong, dan naga menuntut manusia. Kalian bersepakat mendatangi sarangnya sebelum seorang pun harus diserahkan.",[
a("chief","The Chief's Resolve",recruit(skill("Law"),when=[{"size":["==",5]}],gain={"information":3}),flavor="Kepala desa ingin ikut bersama kalian."),
a("farewell","Farewell Supplies",opt(when=[{"elapsed":4},{"size":["==",6]}],gain={"weapon":1,"potion":2,"information":3},move=["10"]),flavor="Warga berkumpul untuk melepas rombongan."),
move("02","03","04","09",free=True)]),
"02":("Temple","Seorang perempuan tua menyambut kalian di kuil. Ia merawat orang sakit dan menyediakan makanan bagi warga. Di dalam tersimpan kitab dan catatan para peziarah.",[
a("calling","A Calling",missing(role("Magic"),"Magic"),missing(role("Support"),"Support"),flavor="Seorang penghuni kuil menawarkan diri."),
a("study","Study the Scriptures",opt(gain={"information":3},bonuses=[{"when":[role("Magic"),role("Support")],"gain":{"information":2}}])),
a("offering","Make an Offering",opt(cost={"gold":3},deed="good")),
a("sacred","Sacred Path",opt(when=[{"size":["<=",6]},role("Magic"),role("Support")],time=0,gain={"information":1},move=["12"]),flavor="Jalan lama para peziarah."),
move("01","05")]),
"03":("Tavern","Kedai menjadi tempat pedagang, pengelana, dan petualang berkumpul. Mereka membicarakan perampok dan perjalanan yang semakin sulit melalui hutan.",[
a("hire","Hire Adventurers",opt(repeat={"cost":{"gold":2},"max":3,"kind":"hire"},recruit={},random=True)),
a("gamble","Gamble",opt(repeat={"cost":{"gold":2},"kind":"dice","reward":"gold","cap":10})),
a("drink","Buy a Drink",opt(repeat={"cost":{"gold":1},"kind":"dice","reward":"information","cap":10})),
move("01","04","05","10")]),
"04":("Marketplace","Pasar dipenuhi keranjang hasil panen dan suara tawar-menawar. Orang yang lengah mudah kehilangan barang bawaan.",[
a("catch","Catch the Thief",recruit({"any":[role("Agility"),skill("Silence")]},when=[{"size":[">=",4]},skill("Silence"),skill("Protect")])),
a("pickpocket","Pickpocket",opt(when=[{"size":["<=",3]},role("Agility"),skill("Silence")],gain={"gold":5},deed="bad")),
a("trade","Trade",opt(exchange=[trade("Beli Potion",{"gold":-2,"potion":1}),trade("Jual Potion",{"potion":-1,"gold":2}),trade("Beli Weapon",{"gold":-5,"weapon":1}),trade("Jual Weapon",{"weapon":-1,"gold":5}),trade("Tukar Information",{"information":-1,"gold":1},1)])),
move("01","03","05","06","10")]),
"05":("Potion Shop","Rak kedai dipenuhi botol ramuan dan tanaman kering. Sang peracik memperoleh bahan dari pemburu dan memasok ramuan bagi kuil.",[
a("lead","A Promising Lead",recruit(limited("Magic","Support"),cost={"information":1})),
a("brew","Brew Potions",opt(gain={"potion":1},bonuses=[{"when":[role("Magic"),role("Support")],"gain":{"potion":1}}],optional={"cost":{"information":1},"gain":{"potion":1}})),
a("buy","Buy Potions",opt(cost={"gold":6},gain={"potion":4})),
move("02","04","07","08")]),
"06":("Forge","Bunyi palu terdengar dari bengkel. Pandai besi mengerjakan perkakas warga dan senjata para penjaga.",[
a("weapons","Acquire Weapons",opt(exchange=[trade("Beli 1 Weapon",{"gold":-5,"weapon":1}),trade("Beli 2 Weapon",{"gold":-7,"weapon":2}),trade("Tukar Potion",{"potion":-3,"weapon":1}),trade("Tukar Information",{"information":-7,"weapon":1})])),
a("blacksmith","Help the Blacksmith",opt(when=[role("Tank"),role("Support"),{"raw_min":3}],gain={"weapon":1,"information":2})),
a("steal","Steal a Weapon",opt(when=[role("Agility"),role("Magic"),skill("Silence")],gain={"weapon":1},deed="bad")),
move("04","07","09","10")]),
"07":("Farmland","Kandang ternak kosong karena upeti. Para petani tetap menggarap ladang, meski tanpa ternak mereka harus bekerja lebih keras.",[
a("beyond","Beyond the Fields",missing(role("Melee"),"Melee"),missing({"raw_min":3},"Raw Power ≥3")),
a("farm","Help the Farmers",opt(gain={"gold":3},bonuses=[{"when":[role("Melee"),{"raw_min":3},skill("Powerup")],"gain":{"gold":3}}],optional={"cost":{"information":1},"gain":{"gold":1}})),
move("05","06","08","12")]),
"08":("Hunter's Lodge","Tanduk dan busur tergantung di dinding. Para pemburu baru pulang dari hutan. Seorang pemburu membentangkan peta kasar di atas meja.",[
a("hunt","On the Hunt",missing(role("Agility"),"Agility"),missing(role("Ranged"),"Ranged"),flavor="Jejak yang tak dikenal menghilang di tengah hutan."),
a("scout","Scout the Wilderness",opt(gain={"information":5},bonuses=[{"when":[role("Agility"),role("Ranged")],"gain":{"information":4}}])),
a("help-hunter","Help a Hunter",opt(cost={"potion":2},deed="good")),
a("hidden","Hidden Trail",opt(when=[{"size":["<=",6]},role("Agility"),role("Ranged")],time=0,gain={"information":2},move=["12"])),
move("05","07")]),
"09":("Training Grounds","Para penjaga dan warga belajar menggunakan senjata. Beberapa petarung menghentikan latihan ketika melihat rombongan kalian.",[
a("more","One More Adventure",recruit(TRAINING,cost={"information":1})),
a("duel","Friendly Duel",opt(when=[{"elapsed":4}],battle="training",move=["10"]),flavor="Sang instruktur mengajak kalian bertanding."),
move("06","10")]),
"10":("Village Gate","Para penjaga memeriksa persediaan yang dibawa keluar desa. Di luar pagar, jalan menuju hutan terbentang.",[
a("fellow","A Fellow Adventurer",recruit({},when=[{"elapsed":4}],random=True,time=0,move=["12"])),
a("guardian","A Guardian's Duty",missing(role("Tank"),"Tank"),missing(skill("Protect"),"Protect")),
a("guard","Guard Duty",opt(bonuses=[{"when":[role("Tank")],"gain":{"potion":1}},{"when":[skill("Protect")],"gain":{"potion":1}},{"when":[role("Ranged")],"gain":{"information":3}}],require_bonus=True)),
a("escort","Escort to the River",opt("10 Gold",when=[{"size":["<=",6]}],cost={"gold":10},dice_route={"15":[5,6],"11":[1,2,3,4]}),opt("12 Gold + 4 Information",when=[{"size":["<=",6]}],cost={"gold":12,"information":4},dice_route={"15":[3,4,5,6],"11":[1,2]})),
move("04","12")]),
"11":("Bandit Camp","Para penyamun menghalangi jalan. Pemimpin mereka menuntut bayaran jika kalian ingin lewat.",[]),
"12":("Crossroads","Jalan dagang lama bercabang di tengah hutan. Tanda arah sudah lapuk dan beberapa setapak tertutup semak.",[]),
"13":("Lost Woods","Jaring laba-laba membentang di antara pepohonan.",[]),
"14":("Witch's Cottage","Di tengah hutan berdiri sebuah pondok. Seorang perempuan menjemur tanaman obat di depan pintu.",[]),
"15":("River","Pepohonan mulai merenggang. Kalian mencapai tepian sungai; pegunungan menjulang di kejauhan. Perjalanan belum berakhir.",[])
}
# Handoff inventory. These are not enabled playable actions in the slice.
NEXT={
"11":["Fight the Bandits: conditional status rewards, random Captive recruit + Good Deed, WIN move River; LOSE terminal","Pay the Toll: select survivors, 3 Gold each, remove others, MOVE River","Criminal Alliance: Bad only, 6 Gold + 3 Information, recruit Agility/Melee AND Silence, MOVE River","Retreat to Gate"],
"12":["Left Path to Woods","Right Path if party <=5 to Witch","Unmarked Trail: 4 Information per die, persist rolls then choose result or stay"],
"13":["Fight WIN: 2 Weapon + 6 Info, mandatory Exit; LOSE terminal, DRAW remain","Escape: remove ceil(half party), lose ceil(half Weapon), +3 Info, Exit","Sleeping Brew: RUSH 6 Potion, Exit","Exit: mandatory choice River for 12 Information or Bandit free"],
"14":["Fight: once per visit including DRAW, undeployed party on opposing side, WIN 1 Weapon + conditional status rewards","Bargain: Good only, once, choose 8 Info or 6 Potion, then reward or recruit Magic AND (Law/Silence)","Ritual: once, 2 cards + 8 Info, recruit 1, Bad Deed","Find River: successful other activity, 6 Info, MOVE River","Retreat to Woods"],
"15":["Narrative segment complete, not dragon victory"]
}
