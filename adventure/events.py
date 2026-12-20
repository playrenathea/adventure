"""Incidental encounters; activity variants use the existing domain resolver."""
PREMAN={"all":[{"role":"Melee"},{"skill":"Silence"}]}
THIEF={"all":[{"role":"Agility"},{"skill":"Silence"}]}
STRENGTH=[{"any":[{"role":"Tank"},{"role":"Melee"}]},{"role":"Support"}]
EVENTS={
    "extortion":("Pemalakan",("03","04"),"Tiga preman menghadang seorang warga dan memaksanya menyerahkan uang. Warga itu berusaha menjelaskan bahwa keluarganya sendiri sedang kesulitan, tetapi ketiganya tidak mau mendengarkan."),
    "theft":("Pencuri",("03","04","06"),"“Pencuri!” teriak seorang warga. Seseorang berlari melewati kalian sambil membawa barang curian. Warga itu berusaha mengejarnya, tetapi pencuri tersebut semakin jauh."),
    "merchant":("Kereta Pedagang",("04","07","10"),"Seorang pedagang keliling berusaha mengangkat roda keretanya yang terperosok. Ia harus melanjutkan perjalanan sebelum hari gelap, tetapi muatan dagangannya terlalu berat untuk dipindahkan seorang diri."),
    "traveller":("Pengelana",("03","08","10","12"),"Seorang pengelana dengan bekal perjalanan menghampiri kalian. Ia hendak mencapai sungai sebelum hari gelap, tetapi belum mengetahui jalan yang harus dilalui di hutan. Ia tampak terburu-buru."),
    "lost":("Barang Temuan",("01","03","04","10"),"Kalian menemukan sebuah tas tergeletak di tepi jalan. Tampaknya seseorang menjatuhkannya tanpa sadar. Isinya masih utuh dan dapat berguna untuk perjalanan kalian."),
    "repair":("Perbaikan",("01","02","07","08"),""),
}
CHANCE=(0,0,10,30,60,100)
LOOT=({"gold":5},{"potion":3},{"weapon":1})
REPAIRS={
    "01":"Atap balai desa bocor. Seorang warga tengah mencoba memperbaikinya agar balai tetap dapat digunakan.",
    "02":"Atap kuil rusak. Penghuni kuil sedang berusaha memperbaikinya sebelum hujan turun.",
    "07":"Pagar ladang roboh. Seorang peternak kesulitan menegakkannya kembali agar ternak tidak lepas.",
    "08":"Dinding pondok pemburu rusak. Seorang pemburu berusaha memperbaikinya agar pondok bisa kembali digunakan."
}
def active(s):return s.get("encounters",{}).get("active")
def describe(s):
    e=active(s)
    if not e:return None
    title,_,story=EVENTS[e["id"]]
    if e["id"]=="repair":story=REPAIRS[s["location"]]
    if e["id"]=="traveller" and s["location"]=="12":
        story="Seorang pengelana tampak kebingungan menentukan jalan. Ia hendak mencapai sungai sebelum hari gelap dan segera menghampiri kalian untuk menanyakan arah."
    if e["stage"]=="reward":
        story={"extortion":"Ketiga preman menyerah. Salah satu dari mereka bersedia bergabung dengan rombongan, atau kalian dapat membiarkan mereka pergi.","theft":"Pencuri berhasil ditangkap. Barang curian telah dikembalikan. Ia bersedia bergabung untuk menebus kesalahannya.","repair":"Perbaikan selesai. Warga menawarkan hadiah sebagai ucapan terima kasih."}[e["id"]]
    return {"title":title,"story":story,"loot":e.get("loot")}
def actions(s):
    e=active(s);kind=e["id"];stage=e["stage"];out=[]
    def a(key,title,flavor,*variants):
        if key in e.get("used",[]):return
        out.append({"id":"event."+key,"title":title,"flavor":flavor,"variants":[{"label":"","time":1,**v} for v in variants]})
    if stage=="reward":
        if kind=="extortion":
            a("preman-recruit","Ajak Bergabung","Pilih salah satu dari tiga preman.",{"time":0,"recruit":PREMAN,"identity":"Preman","recruit_ids":e["cards"]})
            a("preman-release","Biarkan Pergi","Lepaskan mereka setelah warga terbebas.",{"time":0,"deed":"good"})
        elif kind=="theft":
            a("thief-recruit","Ajak Bergabung","Beri kesempatan untuk menebus kesalahan.",{"time":0,"recruit":THIEF,"identity":"Thief","recruit_ids":e["cards"]})
            a("thief-release","Biarkan Pergi","Tidak perlu meminta imbalan.",{"time":0,"deed":"good"})
        elif kind=="repair":
            a("repair-gold","Terima Hadiah","Terima imbalan warga.",{"time":0,"gain":{"gold":5}})
            a("repair-good","Tolak Hadiah","Bantu tanpa meminta imbalan.",{"time":0,"deed":"good"})
        return out
    if kind=="extortion":
        a("preman-fight","Hadapi Preman","Lawan ketiga preman.",{"battle":"event-preman"})
        a("preman-talk","Intimidasi Preman","Desak mereka agar berhenti.",{"when":[{"role":"Melee"},{"skill":"Silence"},{"skill":"Protect"}]})
    elif kind=="theft":
        a("catch","Tangkap Pencuri","Susul dan hentikan pencuri.",{"label":"Gunakan kemampuan","when":[{"role":"Agility"},{"skill":"Silence"},{"skill":"Protect"}]},{"label":"Kepung pencuri","when":[{"size":[">=",4]}]})
    elif kind=="merchant":
        a("merchant-help","Bantu Pedagang","Angkat roda kereta dari lubang.",{"when":STRENGTH,"gain":{"gold":3},"deed":"good"})
        a("merchant-potion","Beli Ramuan Spesial","Pedagang menawarkan ramuan dengan harga biasa.",{"special":"potion","special_price":2})
        a("merchant-weapon","Beli Senjata Spesial","Pedagang menawarkan senjata dengan harga biasa.",{"special":"weapon","special_price":5})
    elif kind=="traveller":
        a("directions","Beri Petunjuk","Jelaskan jalan menuju hutan dan sungai.",{"cost":{"information":1},"deed":"good"})
        route={"move":["12"],"time":0} if s["location"]!="12" else {"time":0}
        a("traveller-recruit","Ajak Bergabung","Lanjutkan perjalanan bersama pengelana.",{"recruit":{},"identity":"Traveller",**route})
    elif kind=="lost":
        a("lost-return","Kembalikan Barang","Cari pemilik tas dan kembalikan isinya.",{"deed":"good"})
        a("lost-keep","Ambil Barang","Bawa barang temuan untuk perjalanan.",{"gain":e["loot"]})
    elif kind=="repair":
        a("repair-work","Bantu Memperbaiki","Bantu warga memperbaiki kerusakan.",{"when":STRENGTH+[{"raw_min":3}]})
    a("ignore","Lanjutkan" if e.get("used") else "Abaikan","Teruskan perjalanan.",{"time":0})
    return out

