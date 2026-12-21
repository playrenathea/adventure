"use strict";
const $=id=>document.getElementById(id), main=$("main"), sheet=$("sheet"), key="renathea-adventure-slice-02", setupKey=key+"-onboarding", knowledgeKey=key+"-knowledge";
let cards=[],byId={},data=null,deck=new Set(),tab="adventure",busy=false,seq=0,requests=new Map(),modal=null;
const worker=new Worker("worker.js");
worker.onmessage=({data:r})=>{let p=requests.get(r.id);if(!p)return;requests.delete(r.id);r.error?p.reject(Error(r.error)):p.resolve(r.value)};
worker.onerror=e=>{for(const p of requests.values())p.reject(Error(e.message||"Game gagal dimuat"));requests.clear()};
const rpc=(cmd,fields={})=>new Promise((resolve,reject)=>{let id=++seq;requests.set(id,{resolve,reject});worker.postMessage({id,payload:{cmd,...fields}})});
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const icons={bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',gold:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8m-3-6h5a2 2 0 0 1 0 4H9"/>',potion:'<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',information:'<path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4"/>',weapon:'<path d="m14 3 7-1-1 7L9 20l-5-5L14 3ZM3 12l9 9M3 21l4-4"/>',party:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',time:'<path d="M6 3h12M6 21h12M8 3v4l4 5-4 5v4M16 3v4l-4 5 4 5v4"/>',rush:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',battle:'<path d="m3 3 5 1 12 12-4 4L4 8 3 3Zm9 7 7-7 2 5-5 5M3 21l5-5m-6-1 7 7m6-6 6 6"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',check:'<path d="m5 12 4 4L19 6"/>',cross:'<path d="m6 6 12 12M18 6 6 18"/>',good:'<ellipse cx="12" cy="3.5" rx="4.5" ry="1.5"/><circle cx="12" cy="14" r="7.5"/><path d="M9 16q3 3 6 0M9 12h.01M15 12h.01"/>',bad:'<path d="M5 10Q1 6 4 2L9 6M19 10q4-4 1-8l-5 4"/><circle cx="12" cy="14" r="7.5"/><path d="m8 11 3 1m5-1-3 1M9 16q3 3 6 0"/>',terminal:'<path d="M7 14C1 9 5 2 12 2s11 7 5 12v3H7zM9 14v3m6-3v3M12 10l-1 2h2M4 19l16 4M4 23l16-4"/><circle cx="9" cy="8" r="1.5"/><circle cx="15" cy="8" r="1.5"/>',dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 7h.01M17 7h.01M12 12h.01M7 17h.01M17 17h.01" stroke-width="3"/>',recruit:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M18 8v8m-4-4h8"/>',travel:'<path d="M3 12h17m-6-6 6 6-6 6"/>',book:'<path d="M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1zM12 5v15"/>',pack:'<rect x="5" y="6" width="14" height="16" rx="3"/><path d="M9 6V4a3 3 0 0 1 6 0v2M5 13h14M10 13v3h4v-3"/>',loss:'<path d="M4 12h16M12 4v16" transform="rotate(45 12 12)"/>'};
icons["river-up"]='<path d="M12 20V4m-6 6 6-6 6 6"/>';
/* Lucide hand-helping, v0.456.0.
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*/
icons["river-help"]='<path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14"/><path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 13 6 6"/>';
const ico=k=>icons[k]?'<svg class="ico ico-'+k+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==="river-help"?2:1.7)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[k]+'</svg>':'';
const resourceLabel=k=>({gold:"Gold",potion:"Potion",information:"Information",weapon:"Weapon",party:"Party"})[k]||k;
const amt=o=>Object.entries(o||{}).filter(([,v])=>v).map(([k,v])=>esc(v)+" "+esc(resourceLabel(k))).join(" · ");
const richAmt=o=>Object.entries(o||{}).filter(([,v])=>v).map(([k,v])=>'<span class="amount">'+ico(k)+esc(v)+' '+esc(resourceLabel(k))+'</span>').join(" · ");
const cleanReason=r=>String(r).replace(/^Syarat belum terpenuhi:\s*/,"").replace(/^Belum memenuhi syarat reward\.?$/,"Belum memenuhi kondisi bonus").replace(/^Recruitment Pool: 0 kandidat/,"Recruitment Pool: tidak ada kandidat");
const name=id=>data?.locations[id]||id, cardName=id=>byId[id]?.name||id;
const state=()=>data.state;
const specialName=k=>k==="potion"?"Ramuan Spesial":"Senjata Spesial";
const specialReady=()=>!!data?.special?.potion&&!data.special.potion.used;
const currentCard=id=>data?.party_cards?.[id]||byId[id];
const specialSkill=(item)=>'<span class="special-skill">'+ico(item.kind==="potion"?"potion":"weapon")+'<b>'+esc(specialName(item.kind))+'</b><small>'+esc(item.text)+'</small></span>';

const originNames={"Companion":"Relawan","Village Chief":"Kepala Desa","Temple Resident":"Penghuni Kuil","Adventurer":"Petualang","Thief":"Pencopet","Apothecary":"Tabib","Farmer":"Peternak","Hunter":"Pemburu","Instructor":"Pelatih","Trainee":"Petarung","Traveller":"Pengembara","Guardian":"Penjaga","Captive":"Tawanan","Bandit":"Bandit","Witch's Ally":"Penyihir","Summoned Ally":"Siluman"};
const identityLabel=x=>originNames[x]||x;
const neutral=x=>String(x??"").replace(/Belum punya/g,"Tidak punya").replace(/Sudah punya/g,"Punya");
Object.assign(icons,{history:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',loss:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 12h5"/>'});
Object.assign(icons,{protect:'<path d="M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6zM12 8v8M8 12h8"/>',silence:'<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8m0-8-8 8"/>'});
const effectIcon=e=>ico(e.toLowerCase().replace("protected","protect").replace("silenced","silence"));
const pendingTitle=t=>t==="Exit the Woods"?"Keluar dari Hutan":t;
const battleName=e=>({WIN:"Menang",DRAW:"Seri",LOSE:"Kalah"})[e]||e;
const resourceOrder=["gold","information","potion","weapon"];
for(const [id,k] of [["story-tab","book"],["resources-tab","pack"],["history-tab","history"]])$(id).insertAdjacentHTML("afterbegin",ico(k));

// Shared card identity; challenge variants decide which attributes are relevant.
const cardNameMarkup=c=>'<span class="name">'+esc(c.name)+'</span>';
const cardIdentityMarkup=identity=>identity?'<span class="identity">'+esc(identityLabel(identity))+'</span>':"";
function card(c,{selected=false,action="",value="",result=null,identity=data?.state?.identities?.[c.id],membership="",variant="",evidence="",showRole=true}={}){let tag=action?"button":"article";return '<'+tag+' class="card'+(selected?' selected':'')+(membership?' member-'+membership:'')+(variant?' '+variant:'')+'" '+(action?'type="button" data-action="'+esc(action)+'" data-value="'+esc(value)+'" aria-pressed="'+selected+'"':'')+'><span class="rp">'+(result?'Raw Power '+(result.original_raw!=null&&result.original_raw!==result.raw?esc(result.original_raw)+' → ':"")+esc(result.raw):esc(c.raw))+'</span>'+cardNameMarkup(c)+(membership?'<span class="identity membership '+membership+'">'+ico(membership==="owned"?"check":membership==="removed"?"loss":"lock")+esc(membership==="owned"?(identity?identityLabel(identity):"Bergabung"):membership==="removed"?"Sudah keluar":"Belum punya")+'</span>':cardIdentityMarkup(identity))+(result||!showRole?"":'<span class="role">'+esc(c.roles?.join(" · ")||"—")+'</span>')+((c.skills||[]).map((s,i)=>{const w=data?.special?.weapon;return w&&!w.lost&&w.target===c.id&&i===(c.skills.length-1)&&c.skills.length>(byId[c.id]?.skills.length||0)?specialSkill({...w,kind:"weapon"}):'<span class="skill">'+esc(s)+'</span>'}).join(""))+(result?'<span class="status '+esc(result.status)+'">'+(result.status==="None"?"":effectIcon(result.status)+esc(result.status)+" · ")+"Final Power "+esc(result.power)+'</span>':'')+evidence+'</'+tag+'>'}
function grid(ids,action="",selected=[]){return '<div class="grid">'+ids.map(id=>card(currentCard(id),{action,value:id,selected:selected.includes(id),identity:["recruit","pending-select","volunteer"].includes(action)?null:data?.state?.identities?.[id]})).join("")+'</div>'}
function persist(resolution=false){try{localStorage.setItem(key,JSON.stringify(resolution?{...state(),_resolution:state().revision}:state()));return true}catch(e){alert("Progres gagal disimpan. Jangan tutup halaman.");return false}}
function setData(d){data=d;const saved=persist();render();return saved}

const narrative=JSON.parse($("narrative-content").textContent).locations;
const narr=(aid,loc=state().location)=>narrative[loc]?.activities?.[aid]||(aid?.startsWith("event.")?{action:data.activities.find(a=>a.id===aid)?.flavor}:null);
const memory=()=>state().memory||{partial:true,start:{location:state().location,elapsed:state().elapsed,party:state().party},events:[]};
const visited=()=>new Set([memory().start.location,...memory().events.map(e=>e.destination),state().location]);
const performed=(aid,loc=state().location)=>memory().events.some(e=>e.kind==="activity"&&e.origin===loc&&e.activity_id===aid);
const revisited=s=>[memory().start.location,...memory().events.filter(e=>e.origin!==e.destination).map(e=>e.destination)].filter(x=>x===s.location).length>1;
const repeatOpportunity={
 "02:calling":"Di antara para penghuni kuil, ada yang mempertimbangkan untuk ikut berangkat.",
 "02:study":"Bagian lain dari kitab-kitab tua menarik perhatian kalian.",
 "02:offering":"Di serambi, penjaga kuil kembali membagikan bekal kepada warga.",
 "03:drink":"Kisah lain terdengar di antara percakapan para pengunjung kedai.",
 "04:catch":"Di tengah keramaian pasar, seseorang bergerak dengan mencurigakan.",
 "04:pickpocket":"Kerumunan pasar memberi kesempatan lain bagi tangan yang cekatan.",
 "05:lead":"Pembicaraan tentang tanaman langka menarik minat para peracik.",
 "05:brew":"Bahan-bahan ramuan kembali disiapkan di dekat alu.",
 "06:blacksmith":"Beberapa perkakas menunggu diperbaiki di bengkel.",
 "07:beyond":"Di sekitar kandang dan ladang, beberapa warga membicarakan tuntutan naga.",
 "07:farm":"Para petani kembali mengolah tanah. Pekerjaan mereka berlangsung sepanjang hari.",
 "08:hunt":"Percakapan para pemburu kembali mengarah pada jejak-jejak asing di hutan.",
 "08:scout":"Kalian memperhatikan bagian lain dari peta kasar di meja.",
 "08:help-hunter":"Para pemburu menyiapkan ramuan untuk merawat rekan yang terluka.",
 "09:more":"Para instruktur berbagi kisah petualangan di sela latihan para murid.",
 "10:guardian":"Para penjaga memperhatikan orang-orang yang bersiap meninggalkan desa.",
 "10:guard":"Pergantian giliran jaga segera tiba.",
 "12:left-path":"Kalian mengenali jejak roda di jalan dagang lama.",
 "12:right-path":"Setapak sempit itu kembali terlihat di antara pepohonan.",
 "12:unmarked-trail":"Kalian memeriksa kembali jalur-jalur kecil di sekitar persimpangan.",
 "14:fight-witch":"Sang penyihir memperhatikan gerak-gerik kalian dengan saksama."
};
function opportunity(a,n){const t=a.variants[0]?.tracker;if(t?.limit!=null&&t.used>=t.limit&&n?.opportunity_exhausted)return n.opportunity_exhausted;if(a.variants[0]?.crime_attempt>1&&n?.opportunity_crime)return n.opportunity_crime;if(t?.used>0&&n?.opportunity_revisited)return n.opportunity_revisited;const key=state().location+":"+a.id;if(key==="14:retreat")return "Di luar pondok, jalan setapak menghilang di antara pepohonan.";return performed(a.id)&&repeatOpportunity[key]||n?.opportunity||a.flavor||""}
function destinationLabel(id,aid,origin=state().location){
 const labels={"05:herbalist:12":"Jalur pencari ramuan","08:move:12":"Masuk ke hutan","07:move:12":"Masuk ke hutan","08:hidden:12":"Jalur para pemburu","10:fellow:12":"Lanjutkan ke hutan","10:move:12":"Masuk ke hutan","10:escort:11":"Perjalanan terhalang","11:retreat:10":"Mundur menuju desa","12:left-path:13":"Jalan Lama","12:right-path:14":"Jalan Setapak","12:retreat:10":"Kembali ke Desa","13:exit:11":"Cari jalan keluar lain","13:exit:15":"Ikuti petunjuk menuju sungai","14:retreat:13":"Tinggalkan pondok"};
 return labels[origin+":"+aid+":"+id]||name(id)
}
const diceLabel=(id,aid)=>aid==="unmarked-trail"?"Petunjuk "+({13:"A",14:"B",11:"C",15:"D"}[id]||"?"):destinationLabel(id,aid);
function epilogue(s){
 const l=s.last||{};
 if(l.activity_id==="mountain-slide"&&s.elapsed<15)return {title:"Terhenti di Pegunungan",text:"Longsoran menelan seluruh rombongan. Perjalanan kalian berakhir di lereng gunung."};
 if(l.activity_id==="river-crossing"&&s.elapsed<15)return {title:"Terhenti di Sungai",text:"Tak seorang pun berhasil mencapai seberang. Perjalanan kalian terhenti di sungai."};
 if(["fight-giant","fight-dwarves"].includes(l.activity_id)&&s.elapsed<15&&l.battle)return {title:l.activity_id==="fight-giant"?"Terhenti di Lembah Batu":"Terjebak di Tambang Tua",text:narr(l.activity_id,l.origin)?.outcome?.[l.battle.outcome.toLowerCase()]||"Perjalanan kalian berakhir."};
 if(l.activity_id==="ruins-spirits"&&s.elapsed<15&&l.battle)return {title:"Terhenti di Reruntuhan",text:narr(l.activity_id,l.origin)?.outcome?.[l.battle.outcome.toLowerCase()]||"Reruntuhan kembali sunyi."};
 if(l.caught)return {title:"Tertangkap",text:(narr(l.activity_id,l.origin)?.outcome?.caught||"Para penjaga menangkap kalian. Perjalanan kalian berakhir di sini.")};
 if(s.elapsed>=15)return {title:"Terlambat",text:s.location<="10"?"Kepakan sayap yang begitu keras disusul teriakan warga. Naga itu telah datang. Kalian terlambat.":"Waktu kalian telah habis. Naga menuju desa, sementara kalian masih jauh dari sarangnya."};
 const endings={
  "fight-bandits":["Harga Sebuah Perlawanan","Para bandit menghabisi rombongan kalian dan mengambil segala barang berharga yang dapat mereka temukan."],
  "fight-spiders":["Santapan Laba-laba","Tak seorang pun berhasil melepaskan diri dari jaring. Kalian menjadi santapan para penghuni sarang."],
  "fight-witch":["Di Bawah Mantra","Sang penyihir telah merenggut kehendak kalian. Kalian akan mengabdi kepadanya untuk selamanya."]
 };
 const [title,text]=(l.battle?.outcome==="LOSE"?endings[l.activity_id]:null)||["Akhir Perjalanan","Perjalanan rombongan berakhir sebelum tujuan tercapai."];
 return {title,text};
}
function gameOverMarkup(s){
 const ending=epilogue(s),l=s.last||{},battle=l.battle;
 const evidence=s.elapsed>=15?'<p class="ending-evidence">'+ico("time")+'Time 15/15</p>':l.caught&&l.rolls?.length?'<p class="ending-evidence">'+ico("dice")+'Hasil dadu: '+esc(l.rolls.join(", "))+'</p>':(battle?.outcome==="LOSE"||battle?.outcome==="DRAW")?'<p class="ending-evidence">'+ico("battle")+esc(battleName(battle.outcome))+' · '+esc(battle.totals.join(" : "))+'</p><button data-action="result">Lihat hasil Arena</button>':"";
 return '<section class="notice epilogue" aria-label="Game Over"><p class="eyebrow">Game Over</p><h2>'+esc(ending.title)+'</h2>'+storyText(ending.text)+evidence+'<div class="ending-actions"><button data-action="journal-open" class="journal-end">Lihat Catatan Perjalanan</button><button class="primary" data-action="restart">Mulai Lagi</button></div></section>';
}
function hallIntro(s){
 const chief=Object.entries(s.identities||{}).find(([,identity])=>identity==="Village Chief");
 if(chief||performed("chief","01")||data.activities.find(a=>a.id==="chief")?.variants[0]?.tracker?.used){
  return "Balai desa masih dipenuhi warga yang mengurus keperluan desa."+(chief&&s.party.includes(chief[0])?' Kepala desa yang kini bersama kalian mengingatkan, “Ayo, kita harus segera berangkat. Hutan, sungai, dan pegunungan masih memisahkan kita dari sarang naga.”':"");
 }
 if(revisited(s))return "Balai desa masih dipenuhi warga. Kepala desa mengurus berbagai persiapan bersama mereka.";
 return data.story;
}
const storyText=t=>t?'<p class="narrative">'+esc(t)+'</p>':'';
function complementary(v){return v.recruit&&!v.random&&v.conditions.length===1&&/^(Belum|Tidak) punya /.test(v.conditions[0])}
function signed(o,sign){return Object.entries(o||{}).filter(([,n])=>n).map(([k,n])=>'<span class="decision-amount">'+ico(k)+esc(sign+Math.abs(n)+' '+resourceLabel(k))+'</span>').join(' · ')}
function decisionLine(label,body,cls=""){return body?'<div class="decision-line '+cls+'"><span class="decision-label">'+esc(label)+'</span><span>'+body+'</span></div>':""}
function conditionList(checks,title="Syarat"){
 if(!checks.length)return "";
 return '<div class="condition-group"><strong class="condition-heading">'+esc(title)+'</strong><ul class="condition-list">'+checks.map(x=>'<li class="condition-item '+(x.met===null?"condition-pending":x.met?"condition-met":"condition-unmet")+'"><span class="condition-mark" aria-label="'+(x.met===null?"Belum dievaluasi":x.met?"Terpenuhi":"Belum terpenuhi")+'">'+(x.met===null?"○":ico(x.met?"check":"cross"))+'</span><span class="condition-text">'+esc(neutral(x.text))+'</span>'+(x.actual?'<small class="condition-actual">'+esc(neutral(x.actual))+'</small>':'')+'</li>').join("")+'</ul></div>';
}
function rewardText(o){return Object.entries(o||{}).filter(([,n])=>n).map(([k,n])=>n+" "+resourceLabel(k)).join(", ")}
function rewardItems(o){return Object.entries(o||{}).filter(([,n])=>n).map(([k,n])=>ico(k)+'<strong>'+esc(n+" "+resourceLabel(k))+'</strong>')}
function recruitmentText(v){const f=v.communication?.candidate||v.recruit_filter||"Class mana saja";return "Rekrut 1"+(v.random?" acak":"")+(f==="Class mana saja"?"":" dengan "+f.replace(/Punya /g,""))}
function rewardGroup(title,items,checks=[],detail=true,related=""){
 if(!items.length)return "";
 if(!detail)return '<div class="reward-base">'+items.map(x=>'<span class="reward-unit">'+x+'</span>').join('<span class="reward-dot">•</span>')+'</div>';
 return '<div class="reward-group">'+(items.length===1?'<div class="reward-single"><strong class="reward-heading">'+esc(title)+':</strong> <span class="reward-unit">'+items[0]+'</span></div>':'<strong class="reward-heading">'+esc(title)+'</strong><ul class="reward-list">'+items.map(x=>'<li>'+x+'</li>').join("")+'</ul>')+conditionList(checks)+related+'</div>';
}
function crimeText(v){const n=v.crime_attempt;return n>=6?"Percobaan "+n+": semua hasil dadu gagal. Game Over.":"Percobaan "+n+": aman "+(n+1)+"–6; hasil 1–"+n+" = Game Over."}
function decision(v,aid,detail=false,recap=false){
 const c=v.communication||{},rows=[],s=state(),checks=[...(c.checks||[]),...(c.once_check?[c.once_check]:[])],base=c.base_gain||v.gain,bonuses=c.bonuses||[];
 if(c.candidate_check)checks.push({...c.candidate_check,text:"Ada kandidat"+(c.candidate==="Class mana saja"?"":" dengan "+c.candidate.replace(/Punya /g,"")),actual:c.candidate_check.met?"":"Tidak ada kandidat"});
 if(detail&&!v.available)for(const reason of v.reasons.filter(x=>!(c.checks||[]).some(y=>y.legacy_failure===x)&&!(c.once_check&&x==="Hanya 1 kali per kunjungan.")&&!(c.candidate_check&&x.startsWith("Recruitment Pool:"))&&!(c.require_bonus&&x.startsWith("Penuhi minimal satu kondisi reward:"))&&!(v.tracker?.limit!=null&&x==="Jatah aktivitas habis.")))checks.push({text:cleanReason(reason),met:false,actual:""});
 if(!v.available&&v.tracker?.limit!=null){const remaining=Math.max(0,v.tracker.limit-v.tracker.used);checks.push({text:remaining?"Sisa kesempatan: "+remaining:"Kesempatan habis",met:remaining>0,actual:""});}
 const items=[];
 if(v.recruit&&!v.repeat)items.push(ico("recruit")+'<strong>'+esc(recruitmentText(v))+'</strong>');
 items.push(...rewardItems(base));
 if(v.special){const sp=v.special;items.push(ico(sp.kind)+'<strong>'+esc(sp.title)+'</strong>');if(detail)rows.push('<p class="decision-note">'+(sp.free?"Gratis":"Harga "+sp.price+" Gold")+' · maks. 1 per petualangan</p>'+(sp.free?'':'<details><summary>Syarat gratis</summary>'+conditionList(sp.checks)+'</details>'));}

 if(v.deed)items.push(ico(v.deed)+'<strong>'+(v.deed==="good"?"Good Deed":"Bad Deed")+'</strong>');
 if(v.move&&!v.battle&&v.move.length===1)items.push(ico("travel")+'<strong>Pergi ke '+esc(destinationLabel(v.move[0],aid))+'</strong>');
 const baseCost=amt(v.cost)?'<div class="action-cost"><span class="condition-heading">Biaya:</span> '+rewardItems(v.cost).join(" · ")+'</div>':"";
 if(items.length)rows.push(rewardGroup("Reward",items,[],detail, v.available?baseCost:""));
 else if(detail&&baseCost&&v.available)rows.push(baseCost);
 for(const b of bonuses){
   const extra=rewardItems(b.gain);
   if(detail)rows.push(rewardGroup("Additional Reward",extra,b.met?[]:b.parts,true));
   else rows.push('<div class="reward-extra '+(b.met?"reward-ready":"reward-conditional")+'"><span class="reward-status" aria-label="'+(b.met?"Syarat terpenuhi":"Syarat belum terpenuhi")+'">'+ico(b.met?"check":"cross")+'</span> Additional Reward: '+extra.join(" · ")+'</div>');
 }
 if(detail&&c.require_bonus&&!v.available)rows.push('<p class="decision-note">Min. satu Additional Reward harus terpenuhi.</p>');
 if(v.optional_free&&!v.available)rows.push(rewardGroup("Optional Reward — pilih satu",rewardItems(v.optional_free),[],detail));
 if(v.optional&&(!v.available||(!v.optional_free&&!v.optional_available))){
   const extra=rewardItems(v.optional.gain);
   rows.push(rewardGroup("Optional Reward",extra,[],detail,'<div class="action-cost"><span class="condition-heading">Biaya:</span> '+rewardItems(v.optional.cost).join(" · ")+(detail&&!v.optional_available?' <span class="blocked">'+esc(Object.entries(v.optional.cost).filter(([k,n])=>s.inventory[k]<n).map(([k,n])=>"kurang "+(n-s.inventory[k])+" "+resourceLabel(k)).join(", "))+'</span>':"")+'</div>'));
 }
 if(v.repeat){const q=v.repeat;const reward=q.kind==="hire"?"Rekrut 1 acak":q.kind==="route"?"1 dadu, pilih rute":"1–6 "+resourceLabel(q.reward)+" per dadu; total maks. "+q.cap;rows.push(rewardGroup("Reward",['<strong>'+esc(reward)+'</strong>'],[],detail,'<div class="action-cost"><span class="condition-heading">Biaya per kali:</span> '+rewardItems(q.cost).join(" · ")+'</div><small>Maks. '+v.nmax+' saat ini'+(q.max!=null?" · batas "+q.max:"")+'</small>'))}
 if(v.exchange)for(const rate of v.exchange){const neg={},pos={};for(const [k,n] of Object.entries(rate.delta))(n<0?neg:pos)[k]=Math.abs(n);rows.push('<div class="action-text">'+rewardItems(neg).join(" · ")+' → '+rewardItems(pos).join(" · ")+(rate.max!=null?" · maks. "+rate.max:"")+'</div>')}
 if(v.selection){const x=v.selection;rows.push('<div class="action-text"> '+esc(x.kind==="toll"?x.gold_per+" Gold per anggota yang ikut; sisanya ditinggalkan":(x.kind==="voluntary"?x.min+"–"+x.max+" anggota tinggal":x.min+" anggota keluar")+(x.weapon_loss?" dan "+x.weapon_loss+" Weapon":""))+'</div>');if(detail&&x.kind==="toll")rows.push('<small>Bawa semua: '+s.party.length*x.gold_per+' Gold. Maks. '+x.max+' ikut.</small>')}
 if(v.battle){const b=v.battle_results||{},win=b.WIN||{};if(!recap)rows.push('<div class="action-text">'+ico("battle")+'<strong>Battle</strong>'+(detail?" · Pilih 1–3 anggota":"")+'</div>');if(v.battle==="training"){rows.push(rewardGroup("Menang",["Rekrut petarung hingga Party berisi 6, sesuai kandidat"],[],detail));rows.push(rewardGroup("Kalah",rewardItems({potion:2,information:3}),[],detail));if(detail)rows.push('<small>Menang, seri, atau kalah: tetap di Arena Latihan.</small>')}else{
 const w=rewardItems(win.gain);if(v.battle==="spirits")w.push("Selesaikan satu ujian");if(win.move)w.push("Pergi ke "+esc(destinationLabel(win.move,aid)));if(win.followup)w.push("Pilihan jalan keluar");const draw=b.DRAW||{},sameDraw=!!draw.move&&draw.move===win.move&&JSON.stringify(draw.gain||{})===JSON.stringify(win.gain||{});if(w.length)rows.push(rewardGroup(sameDraw?"Menang / Seri":"Menang",w,[],detail));
 for(const bonus of win.bonuses||[]){const condition=v.battle==="bandit"?(bonus.indices?.length===3?"Pemimpin, Tukang Pukul, dan Pengintai Bandit semuanya Silenced":"Tawanan Protected"):"Semua kartu yang dipilih "+bonus.status;const extra=rewardItems(bonus.gain);if(bonus.deed)extra.push("Good Deed");if(bonus.recruit)extra.push("Rekrut jika kandidat tersedia");rows.push(detail?rewardGroup("Additional Reward (Menang)",extra,[{text:condition,met:null}],true):'<div class="reward-extra">Additional Reward jika menang: '+extra.join(" · ")+'</div>')}
 if(v.battle==="event-preman")rows.push(rewardGroup("Menang",["Pilih satu dari ketiga preman atau biarkan pergi (Good Deed)"],[],detail));if(detail&&!s.debug&&!sameDraw)rows.push('<div class="battle-outcome'+(b.DRAW?.terminal?' blocked':'')+'"><strong>Seri:</strong> '+(b.DRAW?.terminal?"Game Over":"Tetap di lokasi")+'</div>');if(b.LOSE?.terminal)rows.push('<div class="blocked battle-outcome"><strong>Kalah:</strong> '+(b.LOSE?.retry===false||s.pending?.kind==="retry"||s.visit.retry_used?.[aid]||s.elapsed+v.time>=14?"Game Over":"Menolak Tumbang (1×), lalu Game Over jika kalah lagi")+'</div>');if(detail&&v.battle==="witch")rows.push('<small>Lawan: Penyihir dan anggota Party yang tidak dipilih</small>')}}
 if(v.move&&!v.battle&&v.move.length>1&&!v.available)rows.push('<div class="action-text">'+ico("travel")+'<strong>Pergi ke</strong> '+v.move.map(id=>esc(destinationLabel(id,aid))).join(" · ")+'</div>');
 if(v.crime_attempt)rows.push('<div class="blocked battle-outcome"><strong>Tantangan Dadu:</strong> '+esc(crimeText(v))+'</div>');
 if(v.dice_route){rows.push('<div class="action-text"><strong>Lempar dadu</strong> · '+Object.entries(v.dice_route).map(([id,ns])=>esc(diceLabel(id,aid))+": "+ns.join(", ")).join(" · ")+'</div>');if(detail&&v.dice_choice)rows.push('<small>Pilih salah satu hasil dadu atau tetap di sini</small>')}
 const routes=v.followup||v.battle_results?.WIN?.followup;if(routes)rows.push('<div class="action-text"><strong>Jalan keluar:</strong> '+routes.map(x=>esc(destinationLabel(x.destination,"exit","13"))+" · "+(amt(x.cost)?esc(rewardText(x.cost)):"tanpa biaya")).join(" / ")+'</div>');
 if(detail&&!v.can_rush&&c.rush_offer)rows.push('<div class="action-text">Bayar 1 Information untuk RUSH'+(v.can_rush?"":" · kurang 1 Information")+'</div>');
 if(detail&&!v.available){
   // Affordability is an engine condition, not a second inventory display.
   for(const [k,n] of Object.entries(v.cost||{}))if(n){
     const met=s.inventory[k]>=n;
     const idx=checks.findIndex(x=>x.text.startsWith("Butuh "+n+" "+k[0].toUpperCase()+k.slice(1)+";"));
     if(idx>=0)checks.splice(idx,1);
     checks.push({text:n+" "+resourceLabel(k),met,actual:met?"":"Kurang "+(n-s.inventory[k])});
   }
   rows.push(conditionList(checks));
 }
 return '<div class="decision '+(detail?"decision-detail":"decision-overview")+'">'+rows.join("")+'</div>';
}
// Overview is a semantic summary of the engine-provided options, never a second rules engine.
const activityIconNames={gold:"Gold",information:"Information",potion:"Potion",weapon:"Weapon",recruit:"Recruit",travel:"Perjalanan",battle:"Battle",dice:"Tantangan Dadu",good:"Good Deed",bad:"Bad Deed",terminal:"Risiko Game Over",party:"Anggota Party",rush:"RUSH",loss:"Kehilangan anggota"};
function activitySymbols(variants){
 const groups={challenge:new Set(),gain:new Set(),conditional:new Set(),cost:new Set(),risk:new Set()};
 const add=(g,k)=>{if(activityIconNames[k])groups[g].add(k)};
 const amounts=(g,o,sign=1)=>{for(const [k,n] of Object.entries(o||{}))if(n*sign>0)add(g,k)};
 const deed=(g,k)=>{if(k==="good"||k==="bad")add(g,k)};
 for(const v of variants){
  const c=v.communication||{};
  amounts(v.crime_attempt?"conditional":"gain",c.base_gain||v.gain);
  if(v.special)add("gain",v.special.kind);
  if(v.recruit)add(v.random||v.repeat||v.battle?"conditional":"gain","recruit");
  deed(v.crime_attempt||v.battle?"conditional":"gain",v.deed);
  amounts("cost",v.cost);
  for(const b of c.bonuses||[])amounts("conditional",b.gain);
  amounts("conditional",v.optional_free);
  amounts("conditional",v.optional?.gain);amounts("cost",v.optional?.cost);
  if(v.exchange)for(const e of v.exchange){amounts("conditional",e.delta);amounts("cost",e.delta,-1)}
  if(v.repeat){amounts("cost",v.repeat.cost);if(v.repeat.kind==="hire")add("conditional","recruit");else if(v.repeat.kind==="route")add("conditional","travel");else{add("challenge","dice");add("conditional",v.repeat.reward)}}
  if(v.move)add(v.battle?"conditional":"gain","travel");
  if(v.can_rush)add("cost","information");
  if(v.followup)add("conditional","travel");
  if(v.dice_route||v.dice_choice){add("challenge","dice");add("conditional","travel")}
  if(v.crime_attempt){add("challenge","dice");deed("conditional",v.deed);add("risk","terminal")}
  if(v.selection){add("risk","loss");if(v.selection.kind==="toll")add("cost","gold");else{add("cost","party");if(v.selection.weapon_loss)add("cost","weapon")}}
  if(v.battle){
   add("challenge","battle");
   if(v.battle==="event-preman"){add("conditional","recruit");add("conditional","good")}if(v.battle==="training"){add("conditional","recruit");add("conditional","potion");add("conditional","information")}
   for(const outcome of Object.values(v.battle_results||{})){
    amounts("conditional",outcome.gain);amounts("cost",outcome.cost);
    if(outcome.terminal)add("risk","terminal");
    if(outcome.move||outcome.followup)add("conditional","travel");
    if(outcome.recruit)add("conditional","recruit");
    deed("conditional",outcome.deed);
    for(const b of outcome.bonuses||[]){amounts("conditional",b.gain);deed("conditional",b.deed);if(b.recruit)add("conditional","recruit")}
   }
  }
 }
 for(const k of groups.gain)groups.conditional.delete(k);
 return Object.fromEntries(Object.entries(groups).map(([g,ks])=>[g,[...ks]]));
}
function overview(vs){
 const groups=activitySymbols(vs),all=new Set([...groups.challenge,...groups.gain,...groups.conditional,...groups.risk]),keys=["battle","dice","recruit","travel",...resourceOrder,"good","bad","loss","terminal","rush","party"].filter(k=>all.has(k));
 return keys.length?'<div class="activity-symbols">'+keys.map(k=>'<span class="activity-symbol symbol-'+k+'" data-icon="'+k+'" role="img" aria-label="'+esc(activityIconNames[k])+'" title="'+esc(activityIconNames[k])+'">'+ico(k)+'</span>').join("")+'</div>':"";
}
function activityRow(a,available){
 const vs=a.variants;
 if(state().location==="19"&&["ruins-altar","ruins-inscription","ruins-spirits"].includes(a.id)&&state().visit.successes[a.id])return '<div class="activity-row"><div class="row"><h3>'+esc(a.title)+'</h3><span aria-label="Selesai">'+ico("check")+' Selesai</span></div></div>';
 if(a.id==="rewind"){
  const used=memory().rewind_used,reason=used?"Kesempatan sudah digunakan.":"Belum ada titik perjalanan sebelumnya yang dapat dituju.";
  return '<div class="activity-row '+(!available?'locked':'')+'" role="button" tabindex="0" data-action="'+(available?"rewind-open":"rewind-locked")+'" data-value="rewind"><div class="row"><h3>Memutar Takdir</h3><span class="time" aria-label="'+(available?"Memutar waktu":"Terkunci")+'">'+ico(available?"history":"lock")+'</span></div><p class="flavor">'+esc(available?data.rewind_place.hint:reason)+'</p><div class="summary"><div class="activity-symbols">'+["good","bad"].map(k=>'<span class="activity-symbol symbol-'+k+'" data-icon="'+k+'" role="img" aria-label="'+esc(activityIconNames[k])+'" title="'+esc(activityIconNames[k])+'">'+ico(k)+'</span>').join("")+'</div></div></div>';
 }
 return '<div class="activity-row '+(!available?'locked':'')+'" role="button" tabindex="0" data-action="activity" data-value="'+esc(a.id)+'"><div class="row"><h3>'+esc(a.title)+'</h3><span class="time" aria-label="'+(available?(vs.every(v=>v.time===0)?'RUSH':'Time'):'Terkunci')+'">'+ico(available?(vs.every(v=>v.time===0)?"rush":"time"):"lock")+'</span></div><p class="flavor">'+esc(opportunity(a,narr(a.id)))+'</p><div class="summary">'+overview(vs)+(vs[0].special&&available?'<small>'+(vs[0].special.free?"Gratis":vs[0].special.price+" Gold")+' · Pilih 1 dari '+vs[0].special.choices.length+' skill</small>':"")+'</div>'+'</div>';
}
function activityList(activities){
 if(state().location==="19"&&!data.encounter){const trials=activities.filter(a=>["ruins-altar","ruins-inscription","ruins-spirits"].includes(a.id)),routes=activities.filter(a=>a.id==="ruins-main"||a.id==="ruins-secret");return '<section class="available-activities" aria-label="Ujian Reruntuhan">'+trials.map(a=>activityRow(a,a.variants.some(v=>v.available))).join("")+'</section><section class="available-activities" aria-label="Jalan keluar">'+routes.map(a=>activityRow(a,a.variants.some(v=>v.available))).join("")+'</section>';}
 if(data.rewind_place)activities=[...activities,{id:"rewind",variants:[{available:!memory().rewind_used&&data.rewind.length>0}]}];
 const active=activities.filter(a=>a.variants.some(v=>v.available)),locked=activities.filter(a=>!a.variants.some(v=>v.available));
 const ordered=[...active.filter(a=>a.id!=="move"),...active.filter(a=>a.id==="move")];
 return '<section class="available-activities" aria-label="Aktivitas tersedia">'+ordered.map(a=>activityRow(a,true)).join("")+'</section>'+(locked.length?'<section class="unavailable-activities" aria-label="Aktivitas tidak tersedia"><p class="unavailable-label">Tidak tersedia</p>'+locked.map(a=>activityRow(a,false)).join("")+'</section>':"");
}

function outcomeText(l){if(l.activity_id==="river-crossing")return l.crossed?.length?"Rombongan melanjutkan perjalanan dari seberang sungai.":"";let n=narr(l.activity_id,l.origin)?.outcome;if(!n)return '';if(l.activity_id==="bargain"&&l.recruited?.length)return "Sang penyihir memenuhi kesepakatannya dan bergabung dengan rombongan.";let k=l.battle?.outcome?.toLowerCase();if(l.caught)k="caught";if(l.activity_id==='duel'&&l.recruited?.length)k='recruitment_complete';if(l.activity_id==='escort')k=state().location==='15'?'river':'bandit';const result=n[k]||n.default||'';if(state().location==="19"&&state().visit.successes[l.activity_id]&&["ruins-altar","ruins-inscription","ruins-spirits"].includes(l.activity_id)){const count=["ruins-altar","ruins-inscription","ruins-spirits"].filter(a=>state().visit.successes[a]).length;return result+(count===1?" Sebuah pintu batu bergeser, membuka jalan menuju sarang Naga.":count===2?" Sebagian dinding bergeser, menyingkap lorong tersembunyi.":"")}return result}
function encounterStory(){return storyText(data.encounter.story)+(data.encounter.loot?'<p>'+richAmt(data.encounter.loot)+'</p>':"")}
function showEncounter(){if(!data.encounter)return;modal={type:"encounter"};show(data.encounter.title,encounterStory()+activityList(data.activities),null,false,false)}
function showOutcome(){modal={type:'outcome'};let l=state().last;show(l.title,storyText(outcomeText(l))+feedback(), 'Lanjutkan',false,false)}

function feedback({resolution=false}={}){let l=state().last;if(!l)return "";let html='<div class="feedback" role="status">'+ (l.messages||[]).map(x=>'<p>'+esc(x)+'</p>').join("");if(l.time!==undefined&&l.activity_id!=="rewind")html+='<small>'+(l.time?"1 Time":"RUSH")+'</small>';if(amt(l.cost))html+='<p>− '+richAmt(l.cost)+'</p>';if(amt(l.gain))html+='<p>+ '+richAmt(l.gain)+'</p>';if(l.special)html+='<div>'+specialSkill(l.special)+(l.special.target?memberMarkup(l.special.target):"")+'</div>';if(l.exchange)html+='<p>Perubahan: '+amt(l.exchange)+'</p>';if(l.river){if(l.river.left_behind.length)html+='<p>Ditinggalkan: '+memberList(l.river.left_behind)+'</p>';if(l.river.swept_away.length)html+='<p>Hilang terseret arus: '+memberList(l.river.swept_away)+'</p>';}else if(l.removed?.length)html+='<p>'+exitLabel(l.activity_id)+': '+memberList(l.removed)+'</p>';if(l.weapon_loss)html+='<p>− '+l.weapon_loss+' Weapon</p>';if(l.recruited?.length)html+='<p>Bergabung: '+memberList(l.recruited)+'</p>';if(l.deed)html+='<div class="deed-notice '+esc(l.deed)+'"><b>'+ico(l.deed)+(l.deed==="good"?"Good Deed":"Bad Deed")+' diperoleh</b><p>Efek Potion saat ini: '+esc(potionEffects(state()))+'</p><small>Lihat Deeds di Resources untuk detail.</small></div>';if(l.rolls&&!resolution)html+='<div class="dice">'+l.rolls.map(n=>'<span class="die">'+n+'</span>').join("")+'</div>';if(l.activity_id==="rewind")html+='<p>'+ico("good")+'Good Deed · '+ico("bad")+'Bad Deed</p>';if(l.battle&&!resolution)html+='<p><b>'+esc(battleName(l.battle.outcome))+'</b> · '+l.battle.totals.join(" : ")+'</p><button data-action="result">Lihat hasil Arena</button>';return html+'</div>'}
function summary(v,aid){return decision(v,aid,true)}
// Reusable, read-only composition statistics. Categories count distinct Class;
// distributions count each Class exactly once. No battle logic or save schema changes.
const roleTypes=["Tank","Melee","Agility","Ranged","Magic","Support"];
const skillTypes=["Powerup","Silence","Protect","Law","Copy","Passive"];
function composition(groups){
 const all=groups.flatMap(g=>g.ids.map(id=>g.label==="Party"?currentCard(id):byId[id]));
 const roles=[...new Set([...roleTypes,...all.flatMap(c=>c.roles)])];
 const skills=[...new Set([...skillTypes,...all.flatMap(c=>c.skill_types)])];
 const bucket=(n,max)=>n>=max?max+"+":String(n);
 const defs=[
  {title:"Role",labels:roles,test:(c,k)=>c.roles.includes(k)},
  {title:"Jumlah Role per Class",labels:["0","1","2","3",...(all.some(c=>c.roles.length>3)?["4+"]:[])],test:(c,k)=>bucket(c.roles.length,4)===k},
  {title:"Skill",labels:skills,test:(c,k)=>c.skill_types.includes(k)},
  {title:"Jumlah Skill per Class",labels:["0","1","2",...(all.some(c=>c.skill_types.length>2)?["3+"]:[])],test:(c,k)=>bucket(c.skill_types.length,3)===k},
  {title:"Raw Power",labels:["0","1","2","3","4","5+"],test:(c,k)=>bucket(c.raw,5)===k}
 ];
 return defs.map(d=>({title:d.title,rows:d.labels.map(label=>({label,counts:groups.map(g=>g.ids.reduce((n,id)=>n+Number(d.test(g.label==="Party"?currentCard(id):byId[id],label)),0))}))}));
}
function compositionMarkup(groups,total=9){
 const layered=groups.length>1,denom=Math.max(total,1);
 return '<div class="composition"><div class="composition-legend">'+groups.map(g=>'<span><i class="stat-key '+esc(g.kind)+'"></i>'+esc(g.label)+' <b>'+g.ids.length+'</b></span>').join("")+'</div><div class="class-track" aria-label="'+esc(groups.map(g=>g.label+" "+g.ids.length).join(", "))+'">'+groups.map(g=>Array.from({length:g.ids.length},()=>'<span class="'+esc(g.kind)+'"></span>').join("")).join("")+'</div><div class="stats-grid">'+composition(groups).map(section=>'<section class="stat-section"><h3>'+esc(section.title)+'</h3>'+section.rows.map(r=>{const sum=r.counts.reduce((a,b)=>a+b,0);return '<div class="stat-row"><span>'+esc(r.label)+'</span><div class="stat-track" aria-hidden="true">'+r.counts.map((n,i)=>'<span class="'+esc(groups[i].kind)+'" style="width:'+100*n/denom+'%"></span>').join("")+'</div><b class="stat-count" aria-label="'+esc(groups.map((g,i)=>g.label+" "+r.counts[i]).join(", "))+'">'+(layered?r.counts[0]+"/"+sum:sum)+'</b></div>'}).join("")+'</section>').join("")+'</div><p class="muted stat-note">'+(layered?'Angka menunjukkan Party / total Class pada kategori. Warna membedakan Party, kandidat, dan kartu yang sudah keluar.':'Satu Class dapat memiliki beberapa Role atau Skill.')+'</p></div>';
}
function partyGroups(s){if(s.global_pool)return [{kind:"owned",label:"Party",ids:s.party}];return [{kind:"owned",label:"Party",ids:s.party},{kind:"candidate",label:"Recruitment Pool",ids:s.pool},...(s.removed.length?[{kind:"removed",label:"Sudah keluar",ids:s.removed}]:[])]}
let setupStage="prologue",setupView="cards",setupSeed=null,setupPreview=null,advanced=false,selectedVolunteers=[];
function saveSetup(){try{localStorage.setItem(setupKey,JSON.stringify({deck:[...deck],selected:selectedVolunteers,view:setupView}));return true}catch(e){alert("Progres onboarding gagal disimpan. Jangan tutup halaman.");return false}}
function clearSetup(){try{localStorage.removeItem(setupKey)}catch(e){}}
function viewTabs(action,options,active){return '<div class="view-tabs" role="group" aria-label="Tampilan kartu">'+options.map(([v,label])=>'<button data-action="'+action+'" data-value="'+v+'" aria-pressed="'+(active===v)+'">'+esc(label)+'</button>').join("")+'</div>'}
function setupTabs(){return viewTabs("setup-tab",[["cards","Kartu"],["stats","Statistik"]],setupView)}
function renderSetup(){
 $("adventure-floating").hidden=true;$("primary-nav").hidden=true;main.classList.remove("detail-view");data=null;tab="adventure";adventureScroll=0;partyScroll=0;journalScroll=0;journalReturn="adventure";journalMember="";journalView="journey";resourceView="party";main.classList.remove("hidden");$("header").classList.add("hidden");
 if(deck.size!==9){deck=new Set(shuffle(cards).slice(0,9).map(c=>c.id));selectedVolunteers=[];saveSetup()}
 setupStage="deck";
 main.innerHTML='<section class="story"><h1>Desa Naga</h1><p>Tiap bulan desa ini menyerahkan ternak kepada seekor naga. Kini kandang telah kosong, dan Naga menuntut manusia.</p><p>Tiga orang menolak tunduk dan memutuskan untuk menghadapi Naga. Mereka berkumpul di balai desa untuk mempersiapkan perjalanan.</p></section><div class="setupbar"><div class="row"><strong>Pilih 3 Relawan</strong><span class="muted">'+selectedVolunteers.length+'/3</span><button id="random" class="reroll-all" data-action="shuffle-nine" aria-label="Acak ulang semua kartu" title="Acak ulang semua kartu">'+ico("dice")+'</button></div>'+setupTabs()+'</div><div id="setup-selection">'+(setupView==="stats"?compositionMarkup([{kind:"owned",label:"Relawan",ids:selectedVolunteers}]):grid([...deck],"volunteer",selectedVolunteers))+'</div><div class="setup-actions"><button id="start" class="primary setup-wide" data-action="draw-three" '+(selectedVolunteers.length!==3?'disabled':'')+'>Mulai Perjalanan '+ico("travel")+'</button></div><details id="advanced-setup" class="section" '+(advanced?'open':'')+'><summary>Opsi lanjutan</summary><div class="row"><button data-action="debug" data-value="woods" '+(selectedVolunteers.length!==3?'disabled':'')+'>Hutan Gelap</button><button data-action="debug" data-value="witch" '+(selectedVolunteers.length!==3?'disabled':'')+'>Penyihir</button></div></details>';
 $("advanced-setup").ontoggle=()=>{advanced=$("advanced-setup").open};
}
function shuffleNine(){deck=new Set(shuffle(cards).slice(0,9).map(c=>c.id));selectedVolunteers=[];setupSeed=null;saveSetup();renderSetup();$("random")?.focus({preventScroll:true})}
async function revealParty(){await startRun()}
async function resumeSetup(){
 let raw=null;try{raw=localStorage.getItem(setupKey)}catch(e){}
 if(raw){try{const d=JSON.parse(raw);if(!Array.isArray(d.deck)||d.deck.length!==9||new Set(d.deck).size!==9||!d.deck.every(id=>byId[id]))throw Error("Draft tidak valid");deck=new Set(d.deck);selectedVolunteers=Array.isArray(d.selected)&&d.selected.length<=3&&new Set(d.selected).size===d.selected.length&&d.selected.every(id=>deck.has(id))?d.selected:[];setupView=d.view==="stats"?"stats":"cards"}catch(e){clearSetup();deck.clear();selectedVolunteers=[]}}
 renderSetup();
}
async function startRun(debug=null){if(deck.size!==9||selectedVolunteers.length!==3)return;await run(async()=>{if(setData(await rpc("new",{deck:[...deck],selected:selectedVolunteers,encounters:true,seed:crypto.getRandomValues(new Uint32Array(1))[0],debug})))clearSetup();tab="adventure";render();window.scrollTo(0,0)})}
function requestRestart(){modal={type:"restart-confirm"};show("Mulai Petualangan Baru",'<p>Petualangan yang sedang berlangsung akan berakhir. Progres dan Ingatan petualangan ini akan dihapus. Tindakan ini tidak dapat dibatalkan.</p><div class="session-menu"><button data-action="restart-cancel">Batal</button><button class="primary restart-confirm" data-action="restart-confirm">Akhiri dan mulai baru</button></div>',null);sheet.scrollTop=0;sheet.querySelector('[data-action="restart-cancel"]')?.focus({preventScroll:true})}
function newAdventure(){if(modal?.type!=="restart-confirm")return;try{localStorage.removeItem(key);localStorage.removeItem(setupKey);localStorage.removeItem(knowledgeKey)}catch(e){alert("Progres tidak dapat dihapus.");return}deck.clear();selectedVolunteers=[];setupStage="prologue";setupView="cards";setupSeed=null;setupPreview=null;advanced=false;close();renderSetup();window.scrollTo(0,0)}
let resourceView="party";
function fullDeck(s){if(s.global_pool){const ids=[...new Set(s.removed)].filter(id=>!s.party.includes(id));return ids.length?'<div class="grid full-deck">'+ids.map(id=>card(byId[id],{membership:"removed"})).join("")+'</div>':'<p class="muted">Belum ada anggota keluar.</p>'}return '<div class="grid full-deck">'+s.deck.map(id=>card(currentCard(id),{membership:s.party.includes(id)?"owned":s.removed.includes(id)?"removed":"candidate"})).join("")+'</div>'}
function partyContent(s){return viewTabs("resource-tab",[["party","Party"],["stats","Statistik"],["deck",s.global_pool?"Sudah keluar":"Seluruh Kartu"]],resourceView)+(resourceView==="stats"?compositionMarkup(partyGroups(s)):resourceView==="deck"?fullDeck(s):'<section class="party-cards">'+grid(s.party)+'</section>')+deedsPanel(s)}
function specialResources(){const p=data.special?.potion,w=data.special?.weapon;return p||w?'<section class="special-inventory">'+(p?'<div>'+specialSkill({...p,kind:"potion"})+'<small>'+(p.used?"Sudah digunakan":"Siap digunakan dalam Battle")+'</small></div>':'')+(w?'<div>'+specialSkill({...w,kind:"weapon"})+'<small>'+(w.lost?"Hilang bersama "+esc(cardName(w.target)):"Dipasang pada "+esc(cardName(w.target)))+'</small></div>':'')+'</section>':""}
function resourcesPage(s){return '<section class="resources-page"><div class="resource-strip">'+resourceOrder.map(k=>'<button class="resource-detail-row '+(!s.inventory[k]?"resource-zero":"")+'" data-action="help" data-value="'+k+'" aria-label="'+esc(resourceLabel(k)+" "+s.inventory[k])+'"><span>'+ico(k)+'<b>'+s.inventory[k]+'</b></span><small>'+esc(resourceLabel(k))+'</small></button>').join("")+'</div>'+specialResources()+partyContent(s)+'</section>'}
function openSessionMenu(){if(sheet.open)return;modal={type:"menu"};show("Menu",'<div class="session-menu"><button data-action="restart">Mulai Petualangan Baru</button></div><p class="muted">Renathea Adventure · v0.18.0</p>',null);sheet.scrollTop=0}
let adventureScroll=0;
const alignment=s=>s.deeds.good===s.deeds.bad?"neutral":s.deeds.good?"good":"bad";
const potionEffects=s=>alignment(s)==="good"?"Protect saja":alignment(s)==="bad"?"Silence saja":"Protect dan Silence";
const contextualTopics={gold:"M11",information:"M12",potion:"M13",weapon:"M14",time:"M02"};
function showHelp(k){const id=contextualTopics[k];if(id&&data)openKnowledge(id,"context",null)}
// Q&A — separate browser-local notes, unaffected by game commits or rewind.
const knowledgeTopics=knowledgeBank.topics;
const locationTopics=loc=>knowledgeBank.placements[loc]||[];
const knowledgeQuestion=(id,loc)=>knowledgeBank.questions[loc]?.[id]||knowledgeTopics[id].q;
function knowledgeSpeaker(s){
 if(s.location==="01"&&(Object.values(s.identities||{}).includes("Village Chief")||performed("chief","01")||data.activities.find(a=>a.id==="chief")?.variants[0]?.tracker?.used))return s.party.some(id=>s.identities?.[id]==="Village Chief")?"Kepala Desa":"Warga";
 return knowledgeBank.speakers[s.location]||"";
}
const knowledgeSaveId=(id,loc)=>id+"@"+loc;
const knowledgeTopicId=key=>key.split("@")[0];
function savedKnowledge(){
 try{const a=JSON.parse(localStorage.getItem(knowledgeKey)||"{}");return Object.fromEntries(Object.entries(a||{}).filter(([key,loc])=>Object.hasOwn(knowledgeTopics,knowledgeTopicId(key))&&(loc==="context"||Object.hasOwn(knowledgeBank.speakers,loc))).map(([key,loc])=>[knowledgeSaveId(knowledgeTopicId(key),loc),loc]))}catch(e){return {}}
}
function knowledgeEntry(s){
 if(s.status!=="active"||s.pending||!knowledgeSpeaker(s)||!locationTopics(s.location).length)return "";
 return '<button class="knowledge-entry" data-action="knowledge-list" type="button">'+ico("question")+'Tanya '+esc(knowledgeSpeaker(s))+' <span class="knowledge-free">(gratis)</span></button>'
}
Object.assign(icons,{question:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1-1.5 2.5M12 17h.01"/>',pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'});
// Explicit inline formatting keeps semantic icons selective, not automatic.
function knowledgeRich(value){
 return value.split(/(\*\*[^*]+\*\*|\[\[[a-z]+\|[^\]]+\]\])/g).map(part=>{
  if(part.startsWith("**")&&part.endsWith("**"))return '<strong>'+knowledgeRich(part.slice(2,-2))+'</strong>';
  const m=/^\[\[([a-z]+)\|([^\]]+)\]\]$/.exec(part);
  if(m&&Object.hasOwn(icons,m[1]))return '<span class="knowledge-term term-'+m[1]+'">'+ico(m[1])+esc(m[2])+'</span>';
  return esc(part)
 }).join("")
}
function knowledgeQuestionRich(id,loc){
 let q=knowledgeQuestion(id,loc);
 const terms=knowledgeBank.questionIcons[id]||{};
 for(const [word,k] of Object.entries(terms))if(q.includes(word))q=q.replace(word,'[['+k+'|'+word+']]');
 return knowledgeRich(q)
}
function knowledgeBlock(b){
 const rich=knowledgeRich;
 switch(b.type){
  case "p":return '<p class="knowledge-dialogue">'+rich(b.text)+'</p>';
  case "heading":return '<h3>'+rich(b.text)+'</h3>';
  case "warning":return '<p class="knowledge-warning">'+rich(b.text)+'</p>';
  case "terms":return '<div class="knowledge-terms">'+b.items.map(t=>'<p>'+rich(t)+'</p>').join("")+'</div>';
  case "list":return '<ul>'+b.items.map(t=>'<li>'+rich(t)+'</li>').join("")+'</ul>';
  case "table":return '<table class="knowledge-table"><thead><tr>'+b.headers.map(t=>'<th scope="col">'+rich(t)+'</th>').join("")+'</tr></thead><tbody>'+b.rows.map(row=>'<tr>'+row.map(t=>'<td>'+rich(t)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
  case "weapon-examples":return '<div class="knowledge-weapon-examples">'+b.counts.map(n=>'<div><span class="weapon-icons" aria-label="'+n+' Weapon">'+ico("weapon").repeat(n)+'</span><strong>+'+(n*3)+' Power</strong></div>').join("")+'</div>';
  case "price":return '<div class="knowledge-price"><span>Harga</span><strong>'+rich(b.value)+'</strong></div>';
  default:return ""
 }
}
function knowledgeAnswer(id,loc){
 const t=knowledgeTopics[id],blocks=id==="M07"&&state()?.global_pool?[{type:"p",text:"Kalian dapat memilih anggota dari kandidat acak yang memenuhi syarat aktivitas. Kandidat yang tidak dipilih dapat ditemui lagi pada kesempatan lain."},{type:"p",text:"Rombongan dapat berisi maksimal 9 anggota. Cek Party untuk melihat anggota sekarang."}]:knowledgeBank.variants[loc]?.[id]||t.blocks;
 return '<div class="knowledge-answer">'+blocks.map(knowledgeBlock).join("")+'</div>'+(t.map?'<figure class="knowledge-map"><img src="maps/'+esc(t.map)+'" alt="'+esc(t.map==="village.svg"?"Peta jalur desa":"Peta jalur hutan menuju sungai")+'"><a href="maps/'+esc(t.map)+'" target="_blank" rel="noopener">Perbesar peta ↗</a></figure>':'')
}
function knowledgeReferrals(id,loc){
 const refs=knowledgeBank.referrals[loc]?.[id]||[];
 return refs.length?'<div class="knowledge-referrals"><h3>Tempat yang bisa kalian datangi</h3>'+refs.map(([place,label])=>'<p>'+ico("pin")+'<span><b>'+esc(name(place))+'</b><span class="knowledge-ref-label">'+esc(label)+'</span></span></p>').join("")+'</div>':"";
}
function knowledgeRows(ids,action,saved){
 return ids.map(key=>{const recall=action==="knowledge-recall",id=recall?knowledgeTopicId(key):key,loc=recall?saved[key]:state().location,stored=knowledgeSaveId(id,loc);return '<button type="button" class="knowledge-row" data-action="'+action+'" data-value="'+key+'"><span>'+knowledgeQuestionRich(id,loc)+(recall?'<small class="knowledge-source">'+esc(loc==="context"?"Help":name(loc))+'</small>':'')+'</span>'+(Object.hasOwn(saved,stored)?'<span class="knowledge-saved" aria-label="Tersimpan">'+ico("bookmark")+'</span>':'')+'<span aria-hidden="true">›</span></button>'}).join("")
}
function openKnowledgeList(){
 const s=state();if(!knowledgeSpeaker(s)||s.status!=="active"||s.pending)return;
 const saved=savedKnowledge(),groups=knowledgeBank.groups[s.location]||[];
 const list='<div class="knowledge-list">'+groups.map(({title,ids})=>'<section class="knowledge-group">'+(title?'<h3>'+esc(title)+'</h3>':'')+knowledgeRows(ids,"knowledge-question",saved)+'</section>').join("")+'</div>';
 modal={type:"knowledge-list"};show("Tanya "+knowledgeSpeaker(s),list,null);sheet.scrollTop=0;
}
function openKnowledge(id,loc,from){
 if(!knowledgeTopics[id])return;
 modal={type:"knowledge",id,loc,from};
 const saved=Object.hasOwn(savedKnowledge(),knowledgeSaveId(id,loc));
 show(knowledgeQuestion(id,loc),(from==="npc"?'<button class="knowledge-back" data-action="knowledge-back">‹ Daftar pertanyaan</button>':'')+knowledgeAnswer(id,loc)+knowledgeReferrals(id,loc)+(id==="M13"&&loc==="context"?'<p><b>Efek saat ini:</b> '+esc(potionEffects(state()))+'</p>':'')+'<button class="knowledge-bookmark" data-action="knowledge-save" aria-pressed="'+saved+'">'+ico("bookmark")+(saved?"Tersimpan di Ingatan":"Simpan ke Ingatan")+'</button>',null);
 sheet.scrollTop=0;
}
function toggleKnowledge(){
 if(modal?.type!=="knowledge")return;const {id,loc,from}=modal,saved=savedKnowledge();
 const stored=knowledgeSaveId(id,loc);if(Object.hasOwn(saved,stored))delete saved[stored];else saved[stored]=loc;
 try{localStorage.setItem(knowledgeKey,JSON.stringify(saved))}catch(e){$("modal-error").textContent="Ingatan gagal disimpan.";return}
 if(tab==="journal")drawJournal();
 openKnowledge(id,loc,from);
}
function memorySection(){
 const saved=savedKnowledge(),ids=Object.keys(saved);
 return '<section class="journal knowledge-journal"><h2>Ingatan</h2>'+(ids.length?'<div class="knowledge-list">'+knowledgeRows(ids,"knowledge-recall",saved)+'</div>':'<p class="muted">Belum ada jawaban yang disimpan.</p>')+'</section>'
}
function journalTabs(){
 return '<div class="view-tabs" role="group" aria-label="Catatan"><button data-action="journal-view" data-value="journey" aria-pressed="'+(journalView==="journey")+'">Perjalanan</button><button data-action="journal-view" data-value="knowledge" aria-pressed="'+(journalView==="knowledge")+'">Ingatan</button></div>'
}
function deedsPanel(s){return '<section class="deeds-panel"><h2>Deeds</h2>'+["good","bad"].map(k=>'<div class="deed-row '+(s.deeds[k]?k:"unowned")+'"><span>'+ico(k)+(k==="good"?"Good Deed":"Bad Deed")+'</span><b>'+(s.deeds[k]?"Punya":"Tidak punya")+'</b></div>').join("")+'<p class="deed-effect"><b>Efek Potion:</b> '+esc(potionEffects(s))+'</p></section>'}
let journalScroll=0,journalMember="",journalView="journey";
function drawJournal(){main.innerHTML=journalTabs()+(journalView==="knowledge"?memorySection():renderJournal());if($("journal-member"))$("journal-member").onchange=journalFilter}
function memberName(id){const identity=state().identities?.[id];return cardName(id)+(identity?" ("+identityLabel(identity)+")":"")}
function memberMarkup(id,identities=state().identities){const identity=identities?.[id];return '<span class="member-ref"><span class="member-name">'+esc(cardName(id))+'</span>'+(identity?' <span class="member-origin">('+esc(identityLabel(identity))+')</span>':'')+'</span>'}
function memberList(ids,identities){return ids.map(id=>memberMarkup(id,identities)).join(", ")}
function exitLabel(aid){if(aid==="mountain-slide")return "Gugur dalam longsoran";return (aid==="toll"||aid==="river-crossing")?"Ditinggalkan":aid==="stay"?"Tinggal di desa":"Keluar dari rombongan"}
function eventRow(e){
 const title=e.kind==="timeout"?"Waktu Habis":e.kind==="route"?"Pilihan perjalanan":e.kind==="recruit"?"Perekrutan":e.kind==="retry_declined"?"Menerima kekalahan":e.title;
 const notes=[];
 if(e.battle)notes.push((e.retry?"Menolak Tumbang · ":"")+battleName(e.battle.outcome)+" · "+e.battle.totals.join(" : "));
 if(e.mountain)for(const [i,r] of e.mountain.rounds.entries())notes.push("Longsoran "+(i+1)+": "+r.dice.join(", "));
 if(e.rolls?.length)notes.push("Dadu: "+e.rolls.join(", "));
 if(Object.keys(e.river?.rolls||{}).length)notes.push("Dadu: "+Object.entries(e.river.rolls).map(([id,n])=>cardName(id)+" "+n).join(", "));

 if(e.deed||e.deeds?.length)for(const k of new Set([...(e.deeds||[]),...(e.deed?[e.deed]:[])]))notes.push(k==="good"?"Good Deed":"Bad Deed");if(e.caught)notes.push("Tertangkap · Game Over");if(e.kind==="timeout")notes.push("Waktu habis · Game Over");else if(e.status==="game_over"&&!e.caught)notes.push("Game Over");
 const delta=Object.entries(e.delta||{}).filter(([,v])=>v).map(([k,v])=>'<span class="amount">'+ico(k)+(v>0?"+":"−")+Math.abs(v)+" "+esc(resourceLabel(k))+"</span>").join(" · ");
 const route=e.destination!==e.origin?'<p class="journal-route">'+esc(name(e.origin))+' → '+esc(name(e.destination))+'</p>':"";
 return '<article class="journal-entry" data-revision="'+e.revision+'"><p class="journal-meta">Time '+e.elapsed+(e.elapsed===e.elapsed_before&&e.kind==="activity"?' · RUSH':'')+' · '+esc(name(e.origin))+'</p><h3>'+esc(title)+'</h3>'+route+notes.map(x=>'<p class="journal-note">'+esc(x)+'</p>').join("")+(e.battle?.potions||[]).map(p=>'<p class="journal-note status-effect '+p.effect.toLowerCase()+'">'+effectIcon(p.effect)+esc(p.effect)+' · '+esc(p.side===0?cardName(p.target):p.target)+'</p>').join("")+(e.crossed?.length?'<p class="journal-note">Menyeberang: '+memberList(e.crossed,e.identities)+'</p>':"")+(e.recruited?.length?'<p class="journal-note">Bergabung: '+memberList(e.recruited,e.identities)+'</p>':"")+(e.river?((e.river.rescued.length?'<p class="journal-note">Diselamatkan: '+memberList(e.river.rescued,e.identities)+'</p>':'')+(e.river.left_behind.length?'<p class="journal-note">Ditinggalkan: '+memberList(e.river.left_behind,e.identities)+'</p>':'')+(e.river.swept_away.length?'<p class="journal-note">Hilang terseret arus: '+memberList(e.river.swept_away,e.identities)+'</p>':'')):(e.removed?.length?'<p class="journal-note">'+exitLabel(e.activity_id)+': '+memberList(e.removed,e.identities)+'</p>':""))+(delta?'<p class="journal-delta">'+delta+'</p>':"")+'</article>';
}
function renderJournal(){
 const m=memory(),s=state(),filter=journalMember;
 const events=m.events.filter(e=>!filter||e.recruited?.includes(filter)||e.removed?.includes(filter)||e.crossed?.includes(filter)||e.battle?.participants?.includes(filter));
 const known=[...new Set([...m.start.party,...m.events.flatMap(e=>e.recruited||[]),...s.party,...s.removed])];
 return '<section class="journal"><h2>Catatan Perjalanan</h2>'+(s.debug?'<p class="muted">Catatan sesi uji Battle, terpisah dari petualangan.</p>':"")+(m.partial?'<p class="journal-legacy">Catatan dimulai dari perjalanan yang tersimpan. Riwayat sebelumnya tidak tersedia.</p>':"")+'<label class="journal-filter">Riwayat anggota <select id="journal-member"><option value="">Seluruh rombongan</option>'+known.map(id=>'<option value="'+esc(id)+'" '+(id===filter?"selected":"")+'>'+esc(memberName(id))+'</option>').join("")+'</select></label>'+(!filter||m.start.party.includes(filter)?'<article class="journal-entry"><p class="journal-meta">Time '+m.start.elapsed+' · '+esc(name(m.start.location))+'</p><h3>'+(m.partial?"Awal catatan":s.debug?"Uji Battle":"Awal perjalanan")+'</h3><p>'+esc(m.partial?"Rombongan pada awal catatan:":"Rombongan memulai perjalanan:")+' '+memberList(m.start.party)+'.</p></article>':"")+events.map(eventRow).join("")+(!events.length&&filter?'<p class="muted">Belum ada kejadian individual lain yang tercatat.</p>':"")+'</section>';
}
function journalFilter(e){journalMember=e.target.value;drawJournal();$("journal-member").focus({preventScroll:true})}
// Interface navigation is read-only: never commits an activity or advances Time.
let partyScroll=0;
function navigateView(next){
 if(next===tab||!data||sheet.open)return;
 const previous=tab;
 if(previous==="adventure")adventureScroll=window.scrollY;
 else if(previous==="journal")journalScroll=window.scrollY;
 else if(previous==="resources")partyScroll=window.scrollY;
 tab=next;render();
 window.scrollTo(0,next==="adventure"?adventureScroll:next==="journal"?journalScroll:partyScroll);
 const focusId=next==="adventure"?"story-tab":next==="journal"?"history-tab":"resources-tab";
 $(focusId)?.focus({preventScroll:true});
}
let journalReturn="adventure";
function navigateJournal(open){if(open){if(tab!=="journal")journalReturn=tab;navigateView("journal")}else navigateView(journalReturn==="resources"?"resources":"adventure")}
function journey(s){
 const p=Number(s.location),regions=[{label:"Village",start:1,end:10},{label:"Forest",start:11,end:14},{label:"River",start:15,end:15},{label:"Mountain",start:16,end:19},{label:"Lair",start:20,end:30}];
 const region=regions.find(r=>p>=r.start&&p<=r.end);
 return '<section class="journey" aria-label="Posisi perjalanan, halaman '+p+' dari rencana 30 halaman; '+visited().size+' lokasi dikunjungi'+(s.debug?', Uji Battle':'')+'"><div class="journey-label"><span>Perjalanan</span><b>Page '+p+'/30 · '+esc(region?.label||"")+'</b></div><div class="journey-track" aria-hidden="true">'+regions.map(r=>'<div class="journey-group '+(r.start>15?'future':'')+'" style="flex:'+(r.end-r.start+1)+'"><div class="journey-region">'+Array.from({length:r.end-r.start+1},(_,i)=>'<span class="'+(r.start+i===p?'current':visited().has(String(r.start+i).padStart(2,'0'))?'visited':'unvisited')+'"></span>').join("")+'</div><span class="region-name">'+(r.start===15?'':r.label)+'</span></div>').join("")+'</div></section>';
}
function render(){let s=state();$("adventure-floating").hidden=true;$("primary-nav").hidden=false;$("history-tab").setAttribute("aria-current",tab==="journal"?"page":"false");$("story-tab").setAttribute("aria-current",tab==="adventure"?"page":"false");$("resources-tab").setAttribute("aria-current",tab==="resources"?"page":"false");main.classList.toggle("detail-view",tab==="journal");$("header").classList.remove("hidden");main.classList.remove("hidden");const titleTag=tab==="adventure"?"h1":"span";$("header").innerHTML='<div class="headrow"><'+titleTag+' class="location-title">'+esc(name(state().location))+(revisited(s)?'<span class="page-memory" title="Pernah dikunjungi" aria-label="Pernah dikunjungi">'+ico('bookmark')+'</span>':'')+'</'+titleTag+'><div class="head-controls"><button class="head-time" data-action="help" data-value="time" aria-label="Time '+s.elapsed+' dari 15, lihat penjelasan">' +ico('time')+'Time '+s.elapsed+'/15</button><button id="session-menu" class="menu-access" data-action="session-menu" aria-label="Menu permainan">☰</button></div></div>';
if(tab==="journal"){drawJournal();return}
if(tab==="resources"){main.innerHTML=(data.river?.undo?'<p class="muted">Bekal tersisa dalam rencana penyeberangan. Belum digunakan secara permanen.</p>':"")+resourcesPage(data.river?{...s,inventory:data.river.inventory}:s);return}
if(s.status==="game_over"){main.innerHTML=gameOverMarkup(s);return}
const initialHall=s.location==="01"&&s.elapsed===0&&s.status==="active"&&!revisited(s)&&!s.debug;
main.innerHTML='<section class="story location-intro"><p>'+esc(s.location==="01"?hallIntro(s):data.story)+'</p>'+(initialHall?'<p>“Lihat jam di pojok kanan atas sana? Lima belas jam lagi naga datang. Kita harus menemukan cara menghentikannya, atau tamatlah kita.”</p>':"")+knowledgeEntry(s)+'</section>'+(s.status!=="active"?feedback():"");

if(s.status!=="active"){main.innerHTML+='<section class="notice"><h2>'+({game_over:"Game Over",checkpoint:"Titik perjalanan tercapai",segment_complete:"Sungai tercapai",debug_complete:"Uji Battle selesai"}[s.status])+'</h2><p>'+ (s.status==="checkpoint"?(s.location==="20"?"Kalian telah mencapai pintu utama Sarang Naga. Perjalanan belum berakhir; progres tersimpan.":"Bagian berikutnya belum tersedia. Progres tetap tersimpan."):s.status==="segment_complete"?"Kalian telah meninggalkan hutan. Petualangan belum berakhir.":s.status==="debug_complete"?"Hasil ini terpisah dari perjalanan normal.":"Perjalanan berakhir.")+'</p><button data-action="restart">Mulai lagi</button></section>';return}
if(s.pending){main.innerHTML+='<section class="notice"><h2>'+esc(pendingTitle(s.pending.title)||"Hasil Perekrutan")+'</h2><p>Selesaikan pilihan lanjutan.</p><button class="primary" data-action="pending">Lanjutkan</button></section>';return}
if(data.mountain){main.innerHTML+=mountainLanding();return}
if(data.river){main.innerHTML+=riverLanding();return}
if(data.encounter){main.innerHTML+='<section class="story"><h2>'+esc(data.encounter.title)+'</h2>'+encounterStory()+'</section>';}
main.innerHTML+=activityList(data.activities);
}

/* Mountain uses the river's direct selection and saved engine evidence. */
icons["mountain-dodge"]='<path d="M4 18v-5a6 6 0 0 1 6-6h10m-5-5 5 5-5 5"/>';
icons["mountain-swap"]='<path d="M4 7h16m-4-4 4 4-4 4M20 17H4m4-4-4 4 4 4"/>';
let mountSelect=null,mountArm=null;
function mountainLanding(){
 const started=data.mountain.phase!=="start";
 return '<button class="activity-row" data-action="mountain-open"><span class="row"><h3>Longsoran Batu</h3><span class="amount">'+(started?'':ico("time")+'1 Time')+'</span></span><span class="flavor">'+(started?"Lanjutkan pendakian.":"Lindungi rombongan dari batu yang berjatuhan.")+'</span></button>';
}
function mountainRock(){return '<span class="mountain-rock" aria-hidden="true"></span>'}
function mountainBoard(v,animate=false,rolling=false){
 const phase=v.phase, form=phase==="form", scout=phase==="scout", adapt=phase==="adapt", result=phase==="result";
 const selected=mountSelect;
 const mode=(spec)=>spec.mode==="hold"?"protect":spec.mode==="dodge"?"mountain-dodge":"";
 const label=(spec)=>spec.mode==="hold"?"Tahan":spec.mode==="dodge"?"Hindar":"";
 const eligible=(i)=>adapt&&!rolling&&selected!=null&&i!==selected%5;
 const die=(n,i)=>'<button class="mountain-die '+(eligible(i)?"selected":"")+'" data-action="mountain-die" data-value="'+i+'" aria-label="'+esc(n==null?'Intai kolom '+(i+1):'Batu '+n+' kolom '+(i+1))+'" '+((scout&&mountArm==="information"&&n==null&&v.inventory.information>0)||eligible(i)?'':'disabled')+'>'+ (rolling&&n!=null?'?':n??'?')+'</button>';
 const tile=(cid,i)=>{
  const spec=cid?v.specs[cid]:null,card=cid?currentCard(cid):null,p=cid?v.preview[cid]:null,boost=cid&&v.boosts.includes(cid);
  const canMagic=adapt&&!rolling&&spec?.magic&&v.inventory.potion>0&&!v.swaps.some(s=>s.id===cid);
  const enabled=(form&&(mountArm!=="potion"||(cid&&(boost||v.inventory.potion>0))))||canMagic;
  const selectedClass=selected===i?' selected':canMagic?' mountain-magic-ready':'';
  const faded=adapt&&selected!=null&&!canMagic&&selected!==i?' mountain-muted':'';
  const status=p&&!rolling&&!animate&&(form||adapt||result)?(p.alive?" safe":" dead"):"";
  const outcome=p&&!rolling&&!animate&&(form||adapt||result)?'<span class="mountain-outcome">'+ico(p.alive?"check":"cross")+'</span>':'';
  return '<button class="card mountain-card'+selectedClass+faded+status+(cid?'':' mountain-empty')+'" data-action="mountain-slot" data-value="'+i+'" '+(enabled?'':'disabled')+' aria-label="'+esc(cid?memberName(cid)+' Power '+(spec.raw+Number(boost))+(label(spec)?' '+label(spec):'')+(spec.magic?' Tukar':'')+(spec.tie?' Selamat jika Power sama dengan batu':'')+(p&&!animate&&!rolling?(p.alive?' Selamat':' Gugur'):''):'Slot kosong '+(i+1))+'" aria-pressed="'+(selected===i)+'">'+(cid?'<span class="mountain-power">'+(result&&!animate&&p?p.remaining:spec.raw+Number(boost))+(boost?'<small>+1'+ico("potion")+'</small>':'')+'</span>'+cardNameMarkup(card)+'<span class="identity">'+esc(identityLabel(state().identities?.[cid]||""))+'</span><span class="mountain-abilities">'+(mode(spec)?ico(mode(spec)):'')+(spec.magic?ico("mountain-swap"):'')+outcome+'</span>':'<span>–</span>')+'</button>';
 };
 const residual=i=>{const cid=v.board[i],p=cid?v.preview[cid]:null;return '<div class="mountain-residual">'+(rolling||animate?'':p?p.residual:v.dice[i]??'')+'</div>'};
 const tools='<div class="mountain-tools"><button data-action="mountain-arm" data-value="information" aria-pressed="'+(mountArm==="information")+'" class="'+(mountArm==="information"?"selected":"")+'" '+(scout&&v.inventory.information&&v.dice.includes(null)?'':'disabled')+'>'+ico("information")+' '+v.inventory.information+'</button><button data-action="mountain-arm" data-value="potion" aria-pressed="'+(mountArm==="potion")+'" class="'+(mountArm==="potion"?"selected":"")+'" '+(form&&(v.inventory.potion||v.boosts.length)?'':'disabled')+'>'+ico("potion")+' '+v.inventory.potion+'</button><span class="amount">'+ico("party")+v.board.filter(Boolean).length+'</span><span>Ronde '+v.round+'/2</span></div>';
 const legend='<div class="river-legend mountain-legend" role="list" aria-label="Arti ikon">'+[["protect","Tahan"],["mountain-dodge","Hindar"],["mountain-swap","Tukar"],["potion","Potion"],["information","Information"]].map(([kind,name])=>'<span role="listitem">'+ico(kind)+esc(name)+'</span>').join("")+'</div>';
 const instruction=scout?(mountArm==="information"?"Ketuk dadu tertutup.":"Gunakan Information untuk membuka dadu."):form?(mountArm==="potion"?"Ketuk kartu untuk menambah atau membatalkan +1 Power.":selected!=null?"Pilih posisi tujuan.":"Ketuk kartu, lalu posisi tujuan."):adapt?(selected!=null?"Pilih dadu yang ingin ditukar.":"Ketuk Magic untuk menukar batu (1 Potion)."):"";
 let board='<div class="mountain-board" aria-label="Papan longsoran">'+Array.from({length:5},(_,i)=>'<div class="mountain-lane" data-lane="'+i+'">'+die(v.dice[i],i)+'<div class="mountain-rocks">'+(rolling?'':Array.from({length:v.dice[i]||0},mountainRock).join(""))+'</div>'+tile(v.board[i],i)+residual(i)+tile(v.board[i+5],i+5)+'</div>').join("")+'</div>';
 const known=Object.values(v.preview), complete=!v.dice.includes(null);
 let summary=(!animate&&!rolling&&complete&&(adapt||result))?'<p class="mountain-summary" role="status">'+ico("check")+' '+known.filter(x=>x.alive).length+' selamat · '+ico("cross")+' '+known.filter(x=>!x.alive).length+' gugur</p>':'';
 if(result&&!animate){const dead=v.board.filter(cid=>cid&&!v.preview[cid].alive);if(dead.length)summary+='<p class="mountain-loss">Gugur: '+memberList(dead)+'</p>'}
 return tools+(result?'':legend+'<p class="mountain-instruction" role="status">'+esc(instruction)+'</p>')+board+summary;
}
function showMountain(animation=""){
 const v=data.mountain;if(!v)return;
 const m=modal={type:"mountain",finished:false};
 if(v.phase==="start"){
  show("Longsoran Batu",storyText("Batu-batu mulai berjatuhan dari lereng. Rombongan harus bertahan melewati dua longsoran.")+'<p>Power harus lebih besar dari jumlah batu. Tank dan Melee selamat jika sama. Tank/Protect menahan semua batu; Agility menghindar jika tidak menahan. Sisa batu mengenai anggota di bawah.</p><p class="muted">1 Time · 2 ronde</p>'+(state().elapsed+1>=15?'<p class="river-warning">Waktu akan habis sebelum pendakian.</p>':'')+'<button class="primary mountain-next" data-action="mountain-start">Mulai Pendakian</button>',null);return;
 }
 const result=v.phase==="result", rolling=animation==="roll", falling=animation==="resolve";
 const motion=(rolling||falling)&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
 m.animating=motion;
 const next={scout:["form","Susun Formasi"],form:["roll","Lempar Dadu"],adapt:["resolve","Hadapi Longsoran"],result:["next","Lanjutkan"]}[v.phase];
 const header=result?"Longsoran "+v.round:"Longsoran Batu";
 function markup(animated=false){
  return mountainBoard(v,animated&&falling,animated&&rolling)+(v.phase==="adapt"&&v.swaps.length&&!animated?'<button class="mountain-undo" data-action="mountain-undo">↶ Undo</button>':'')+
   '<button class="primary mountain-next" data-action="mountain-'+next[0]+'" '+(animated?'disabled':'')+'>'+next[1]+'</button>';
 }
 show(header,markup(motion)+(motion?'<button class="mountain-next" data-action="resolution-skip">Lewati animasi</button>':''),null,false,false);
 if(!motion)return;
 const valid=()=>modal===m&&sheet.open&&!m.finished;
 const finish=()=>{if(!valid())return;m.finished=true;showMountain()};
 m.finish=finish;
 const lanes=[...sheet.querySelectorAll(".mountain-lane")];
 if(rolling){
  // Never animate an Information die a second time.
  const prev=mMountainKnown;
  lanes.forEach((lane,i)=>{if(prev[i]!=null){lane.querySelector(".mountain-die").textContent=v.dice[i];lane.querySelector(".mountain-rocks").innerHTML=Array.from({length:v.dice[i]},mountainRock).join("")}});
  lanes.forEach((lane,i)=>{if(prev[i]!=null)return;setTimeout(()=>{if(!valid())return;const die=lane.querySelector(".mountain-die");die.textContent=v.dice[i];lane.querySelector(".mountain-rocks").innerHTML=Array.from({length:v.dice[i]},mountainRock).join("");die.animate([{transform:"scale(.82)"},{transform:"scale(1)"}],{duration:180});},i*180)});
  setTimeout(finish,1080);return;
 }
 // Animate an engine-confirmed column; cosmetic counters never mutate state.
 lanes.forEach((lane,col)=>setTimeout(()=>{
  if(!valid())return;
  lane.classList.add("mountain-impact");
  const rocks=[...lane.querySelectorAll(".mountain-rock")],tiles=[...lane.querySelectorAll(".mountain-card")];
  const top=v.board[col]?v.preview[v.board[col]]:null;
  const residual=top?top.residual:rocks.length;
  rocks.forEach((rock,j)=>{
   const origin=rock.getBoundingClientRect().top,y1=tiles[0].getBoundingClientRect().top-origin+12,y2=tiles[1].getBoundingClientRect().top-origin+12;
   const passes=j<residual;
   const frames=passes?[{transform:"translateY(0)",opacity:1,offset:0},{transform:"translateY("+y1+"px)",opacity:1,offset:.45},{transform:"translateY("+y2+"px)",opacity:1,offset:.92},{transform:"translateY("+y2+"px)",opacity:0,offset:1}]:[{transform:"translateY(0)",opacity:1},{transform:"translateY("+y1+"px)",opacity:1},{transform:"translateY("+y1+"px)",opacity:0}];
   rock.animate(frames,{duration:passes?540:260,delay:j*12,fill:"forwards"});
  });
  for(let row=0;row<2;row++){
   const cid=v.board[col+row*5],tile=tiles[row],p=cid?v.preview[cid]:null,delay=row*290;
   if(!p)continue;
   setTimeout(()=>{if(!valid())return;if(p.incoming>0)tile.classList.add(p.mode==="hold"?"mountain-hold":p.mode==="dodge"?"mountain-dodge":"mountain-hit");
    const power=tile.querySelector(".mountain-power");
    for(let j=1;j<=p.power-p.remaining;j++)setTimeout(()=>{if(valid())power.textContent=p.power-j},j*24);
    tile.classList.add(p.alive?"safe":"dead");tile.querySelector(".mountain-abilities").insertAdjacentHTML("beforeend",'<span class="mountain-outcome">'+ico(p.alive?"check":"cross")+'</span>');
    if(row===0)lane.querySelector(".mountain-residual").textContent=p.residual;
   },delay+220);
  }
 },col*610));
 setTimeout(finish,5*610+430);
}
let mMountainKnown=[];
async function mountainClick(action,value){
 const v=data.mountain;if(!v||modal?.type==="mountain"&&modal.animating)return;
 if(action==="mountain-open"){mountSelect=null;mountArm=null;showMountain();return}
 if(action==="mountain-arm"){mountArm=mountArm===value?null:value;mountSelect=null;showMountain();return}
 let op=null,i=Number(value);
 if(action==="mountain-slot"){
  const cid=v.board[i];
  if(v.phase==="form"){
   if(mountArm==="potion"){if(cid)op={kind:"boost",id:cid}}
   else if(mountSelect===i){mountSelect=null;showMountain();return}
   else if(mountSelect!=null){op={kind:"move",a:mountSelect,b:i}}
   else if(cid){mountSelect=i;showMountain();return}
  }else if(v.phase==="adapt"&&cid&&v.specs[cid].magic){mountSelect=mountSelect===i?null:i;showMountain();return}
 }else if(action==="mountain-die"){
  if(v.phase==="scout"&&mountArm==="information")op={kind:"scout",col:i};
  if(v.phase==="adapt"&&mountSelect!=null)op={kind:"swap",id:v.board[mountSelect],col:i};
 }else{
  const kind=action.slice("mountain-".length);
  if(["start","form","roll","undo","resolve","next"].includes(kind))op={kind};
 }
 if(!op)return;
 if(op.kind==="roll")mMountainKnown=[...v.dice];
 await run(async()=>{
  const d=await rpc("mountain",{state:state(),revision:state().revision,operation:op});
  mountSelect=null;if(!["boost","scout"].includes(op.kind))mountArm=null;
  data=d;const saved=persist();render();
  if(!data.mountain){close();window.scrollTo(0,0);return}
  showMountain(saved?op.kind:"");
 });
}

function riverLanding(){
 const r=data.river;
 if(r.phase==="ready"){
  if(!r.safe.length)return '<button class="primary" data-action="river-finish">Akhiri perjalanan</button>';
  return '<section class="river-routes"><p class="muted">'+r.safe.length+' anggota berhasil mencapai seberang.</p><h3>Lanjutkan perjalanan</h3>'+r.routes.map(route=>'<button class="option river-route" data-action="river-route" data-value="'+esc(route.destination)+'"><span><b>'+esc(route.label)+'</b><small>'+esc(route.hint)+'</small></span>'+ico("travel")+'</button>').join("")+'</section>'
 }
 return '<button class="activity-row" data-action="river-open"><span class="row"><h3>Menyeberangi Sungai</h3><span class="amount">'+ico("time")+(r.phase==="plan"?"1 Time":"")+'</span></span><span class="flavor">'+(r.phase==="plan"?"Cari cara untuk mencapai seberang.":"Selesaikan penyeberangan.")+'</span></button>'
}
function riverNarrative(r){
 if(r.phase==="plan")return "Arusnya deras. Pilih anggota yang akan menyeberang.";
 if(r.phase==="reveal")return !Object.keys(r.rolls).length?"Rombongan tidak menemukan cara untuk menyeberang.":r.drifting.length===0?"Penyeberangan berlangsung lancar.":r.safe.length===0?"Tak seorang pun yang mencoba berhasil mencapai seberang.":"Derasnya arus menghambat penyeberangan.";
 if(r.phase==="rescue")return "Rekan yang terseret arus masih berusaha bertahan. Gunakan sisa bekal dan Action untuk membantu.";
 return r.rescued.length?"Anggota yang berhasil diselamatkan akhirnya mencapai seberang.":r.safe.length?"Penyeberangan selesai.":"Tak seorang pun berhasil mencapai seberang."
}
// A single, reversible tool selection; the engine charges only completed draft actions.
let riverArm=null,riverHelper=null;
function riverClear(){riverArm=null;riverHelper=null}
function riverAvailability(id){
 const r=data.river,o=r.options[id],arm=riverArm?.id===id?riverArm.kind:null;
 const enough=n=>n!=null&&r.inventory.potion>=n;
 const nativeCross=!o.used&&enough(o.cross_cost);
 const refresh=o.used&&(enough(o.cross_cost)||(o.targets.length>0&&enough(o.carry_cost)));
 return {o,arm,cross:arm==="info"||((!o.used||arm==="potion")&&enough(o.cross_cost)),
  help:arm!=="info"&&(!o.used||arm==="potion")&&o.targets.length>0&&enough(o.carry_cost),
  info:o.information_cost!=null&&!nativeCross&&!(arm==="potion"&&enough(o.cross_cost))&&r.inventory.information>=o.information_cost,
  potion:refresh, nativeCross};
}
function riverBoard(rolling=false){
 const r=data.river,planning=["plan","rescue"].includes(r.phase),planned=new Set(r.planned),safe=new Set(r.safe);
 const targets=riverHelper?r.options[riverHelper].targets:[],targetMode=!!riverHelper;
 const button=(id,action,label,icon,enabled,cost=0,costIcon="potion",pressed=false,toggle=false)=>'<button type="button" class="river-action '+(pressed?'river-active':'')+'" data-action="river-'+action+'" data-value="'+esc(id)+'" aria-label="'+esc(label+' — '+memberName(id)+(cost?' · '+cost+' '+resourceLabel(costIcon):''))+'" title="'+esc(label+(cost?' · '+cost+' '+resourceLabel(costIcon):''))+'" '+(toggle?'aria-pressed="'+pressed+'" ':'')+(enabled?'':'disabled')+'>'+ico(icon)+(cost?'<span class="river-action-cost">'+(action==="cross"||action==="carry"?ico(costIcon):"")+cost+'</span>':'')+'</button>';
 const cardMarkup=id=>{
   const c=currentCard(id),{o,arm,cross,help,info,potion,nativeCross}=riverAvailability(id),die=r.rolls[id],isTarget=targetMode&&targets.includes(id),isHelper=riverHelper===id;
   const variant=rolling?"":planned.has(id)?" river-planned":r.drifting.includes(id)?" river-drifting":"";
   const identity=state().identities?.[id];
   const header='<div class="river-card-header">'+cardNameMarkup(c)+(planning&&o.can_act&&!o.used?'<span class="river-rush" title="Action gratis tersedia" aria-label="Action gratis tersedia">'+ico("rush")+'</span>':'')+'</div>'+cardIdentityMarkup(identity);
   let actions="";
   if(planning){
    const showCross=o.information_cost!=null,showHelp=o.carry_cost!=null;
    const showInfo=showCross&&!nativeCross,showPotion=o.used&&(o.cross_cost!=null||o.carry_cost!=null&&o.targets.length);
    const crossBase=arm==="info"?0:Math.max(0,(o.cross_cost??0)-Number(o.used));
    const helpBase=Math.max(0,(o.carry_cost??0)-Number(o.used));
    const slot=(visible,html)=>visible?html:'<span class="river-action-empty" aria-hidden="true"></span>';
    if(showCross||showHelp||showInfo||showPotion)actions='<div class="river-actions">'+
     slot(showCross,button(id,"cross",r.phase==="rescue"?"Selamatkan diri":"Seberang","river-up",cross&&!targetMode,crossBase))+
     slot(showHelp,button(id,"carry",isHelper?"Batal memilih target":"Bantu","river-help",isHelper||help&&!targetMode,helpBase,"potion",isHelper,true))+
     (showInfo||showPotion?slot(showInfo,button(id,"info","Information","information",!targetMode&&(arm==="info"||info),o.information_cost??0,"information",arm==="info",true))+slot(showPotion,button(id,"potion","Refresh Action","potion",!targetMode&&(arm==="potion"||potion),1,"potion",arm==="potion",true)):"")+'</div>';
   }
   const status=rolling&&die!=null?"Menyeberang":planned.has(id)?(r.phase==="rescue"?"Direncanakan":""):r.rescued.includes(id)?"Diselamatkan":safe.has(id)?"Selamat":r.drifting.includes(id)?"Terseret arus":"";
   const statusMarkup=status?'<span class="river-action-state">'+(safe.has(id)?ico("check"):"")+esc(status)+'</span>':'';
   const dice=die!=null&&r.phase==="reveal"?'<span class="die river-die" data-roll="'+die+'" '+(rolling?'aria-hidden="true"':'aria-label="Dadu '+die+'"')+'>'+(rolling?'?':die)+'</span>':"";

   return '<article class="card river-card'+variant+(isTarget?' river-target':targetMode&&!isHelper?' river-ineligible':'')+(isHelper?' river-helper':'')+'" data-river-id="'+esc(id)+'">'+header+statusMarkup+actions+dice+(isTarget?'<button class="river-target-overlay" data-action="river-target" data-value="'+esc(id)+'" aria-label="Bantu '+esc(memberName(id))+'">'+ico("river-help")+'<span>Bantu</span></button>':"")+'</article>';
 };
 const shore=(title,ids)=>'<section class="river-shore"><div class="river-shore-head"><b>'+title+'</b><small>'+ids.length+' anggota</small></div>'+(ids.length?'<div class="river-grid">'+ids.map(cardMarkup).join("")+'</div>':'<p class="muted river-empty">Belum ada anggota.</p>')+'</section>';
 const upper=rolling?[]:state().party.filter(id=>safe.has(id)||planned.has(id)),middle=rolling?state().party.filter(id=>Object.hasOwn(r.rolls,id)):r.drifting.filter(id=>!planned.has(id)),lower=state().party.filter(id=>!upper.includes(id)&&!middle.includes(id));
 const reservation=riverArm?{[riverArm.kind==="info"?"information":"potion"]:riverArm.kind==="info"?r.options[riverArm.id].information_cost:1}:{};
 const instruction=targetMode?'Pilih anggota yang ingin dibantu oleh '+esc(cardName(riverHelper))+'.':riverArm?riverArm.kind==="info"?'Ketuk Seberang untuk menggunakan Information.':'Pilih Seberang atau Bantu untuk menggunakan Potion.':'Ketuk ikon yang menyala.';
 const legend=planning?'<div class="river-legend" role="list" aria-label="Arti ikon">'+[["river-up","Seberang"],["river-help","Bantu"],["rush","Rush (gratis)"],["potion",resourceLabel("potion")],["information",resourceLabel("information")]].map(([kind,label])=>'<span role="listitem">'+ico(kind)+esc(label)+'</span>').join("")+'</div>':"";
 return '<section class="river-puzzle" aria-label="Penyeberangan sungai"><div class="river-tools"><div>'+["potion","information"].map(k=>'<span class="amount '+(!(r.inventory[k]-(reservation[k]||0))?"muted":"")+'">'+ico(k)+esc(r.inventory[k]-(reservation[k]||0))+'<span class="river-resource-label"> '+resourceLabel(k)+'</span></span>').join("")+'</div>'+(planning?'<button data-action="river-undo" '+(!r.undo&&!riverArm&&!riverHelper?'disabled':'')+'>↶ Undo</button>':'')+'</div>'+
 (planning?'<div class="river-instruction" aria-live="polite"><span>'+instruction+'</span>'+(targetMode||riverArm?'<button data-action="river-clear">Batal</button>':'')+'</div>':'')+legend+
 shore(r.phase==="plan"?"Seberang · rencana":"Seberang",upper)+'<div class="river-water '+(middle.length?'river-has-drifters':'')+'"><span></span><span></span><span></span>'+(middle.length?'<div class="river-drifters"><b>'+(rolling?"Menyeberang":r.phase==="ready"?"Hilang terseret arus":"Terseret arus")+'</b><div class="river-grid">'+middle.map(cardMarkup).join("")+'</div></div>':ico("travel"))+'</div>'+shore("Tepian awal",lower)+'</section>'
}
function riverControls(r){
 if(r.phase==="plan")return '<p class="muted">Dadu 1: terseret arus. Dadu 2–6: berhasil. Setelah mulai, percobaan tidak dapat dibatalkan.</p><button class="primary river-depart" data-action="river-commit" '+(!r.planned.length&&r.can_progress?'disabled':'')+'>'+(r.planned.length||r.can_progress?"Menyeberang":"Akhiri perjalanan")+'</button>'+(state().elapsed+1>=15?'<p class="river-warning">Waktu akan habis sebelum penyeberangan.</p>':'')+(!r.can_progress&&!r.planned.length?'<p class="muted">Bekal dan kemampuan rombongan belum cukup untuk menyeberang.</p>':'');
 if(r.phase==="rescue")return '<p class="muted">Penyelamatan yang direncanakan akan langsung berhasil, tanpa dadu. Anggota yang masih di tepian dapat membantu, tetapi tidak ikut menyeberang.</p>'+(r.drifting.length>r.planned.length?'<p class="river-warning">'+(r.drifting.length-r.planned.length)+' anggota yang belum diselamatkan akan hilang terseret arus.</p>':"")+'<button class="primary river-depart" data-action="river-rescue">'+(r.planned.length?"Selamatkan anggota":"Akhiri penyeberangan")+'</button>';
 if(r.phase==="ready")return '<button class="primary river-depart" data-action="'+(r.safe.length?"river-summary-close":"river-finish")+'">'+(r.safe.length?"Lanjutkan":"Akhiri perjalanan")+'</button>';
 return '<button class="primary river-depart" data-action="river-ack">Lanjutkan</button>';
}
function showRiver(resume=false){
 const r=data.river; if(!r)return;
 const m=modal={type:"river-board",phase:r.phase};
 const animate=r.phase==="reveal"&&!resume&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
 show("Penyeberangan",storyText(animate?"Rombongan mulai menyeberang.":riverNarrative(r))+riverBoard(animate)+riverControls(r),null,false,r.phase==="plan");
 if(animate){
  const board=sheet.querySelector(".river-puzzle"),next=sheet.querySelector('[data-action="river-ack"]'),dice=[...board.querySelectorAll(".river-die")];
  board.classList.add("river-revealing");next.disabled=true;
  const story=sheet.querySelector('.narrative');story.textContent="Rombongan mulai menyeberang.";
  next.insertAdjacentHTML("beforebegin",'<button data-action="resolution-skip">Lewati animasi</button>');
  const finish=(motion=false)=>{if(modal!==m||!sheet.open||!board.isConnected)return;
   const positions=new Map([...board.querySelectorAll("[data-river-id]")].map(el=>[el.dataset.riverId,el.getBoundingClientRect()]));
   board.outerHTML=riverBoard();story.textContent=riverNarrative(r);
   const enable=()=>{if(modal===m){next.disabled=false;sheet.querySelector('[data-action="resolution-skip"]')?.remove();}};
   if(motion){
    for(const el of sheet.querySelectorAll(".river-puzzle [data-river-id]")){
     const old=positions.get(el.dataset.riverId),now=el.getBoundingClientRect();
     if(old&&Object.hasOwn(r.rolls,el.dataset.riverId))el.animate([{transform:`translate(${old.x-now.x}px,${old.y-now.y}px)`},{transform:"translate(0,0)"}],{duration:550,easing:"ease-out"});
    }
    m.finish=()=>{sheet.querySelectorAll(".river-card").forEach(el=>el.getAnimations().forEach(a=>a.finish()));enable()};
    setTimeout(enable,550);
   }else enable();
  };
  m.finish=()=>finish(false);
  const ticks=[65,65,70,75,85,100,115,145];let tick=0;
  const spin=()=>{if(modal!==m||!board.isConnected)return;dice.forEach((el,i)=>el.textContent=1+(tick+i*3)%6);if(tick===ticks.length){dice.forEach(el=>el.textContent=el.dataset.roll);setTimeout(()=>finish(true),350);return}setTimeout(spin,ticks[tick++])};spin();
 }
}
function riverDeparture(id){
 const r=data.river,route=r.routes.find(x=>x.destination===id);if(!route||!r.safe.length)return;
 modal={type:"river-departure",destination:id};
 let h=storyText(route.hint)+'<hr class="sheet-divider"><div class="consequence"><p><b>Melanjutkan perjalanan ('+r.safe.length+')</b></p><p>'+memberList(r.safe)+'</p>'+(r.waiting.length?'<p><b>Ditinggalkan ('+r.waiting.length+')</b></p><p>'+memberList(r.waiting)+'</p>':"")+(r.drifting.length?'<p><b>Hilang terseret arus ('+r.drifting.length+')</b></p><p>'+memberList(r.drifting)+'</p>':"")+'</div><button class="primary river-depart" data-action="river-finish" data-value="'+esc(id)+'">'+ico("travel")+'Lanjutkan perjalanan</button>';
 show(route.label,h,null)
}
async function riverClick(action,value){
 if(!data.river)return;
 if(action==="river-open"){riverClear();showRiver(true);return}
 if(action==="river-clear"||action==="river-undo"&&(riverArm||riverHelper)){riverClear();showRiver(true);return}
 const planning=["plan","rescue"].includes(data.river.phase),a=planning&&data.river.options[value]?riverAvailability(value):null;
 if(action==="river-info"||action==="river-potion"){
  const kind=action==="river-info"?"info":"potion";
  if(!a||riverHelper||!(a.arm===kind||a[kind]))return;
  riverArm=a.arm===kind?null:{id:value,kind};showRiver(true);return;
 }
 if(action==="river-carry"){
  if(riverHelper===value){riverHelper=null;showRiver(true);return}
  if(!a?.help||riverHelper)return;
  if(riverArm?.id!==value)riverArm=null;
  riverHelper=value;showRiver(true);return;
 }
 if(action==="river-route"){riverDeparture(value);return}
 if(action==="river-summary-close"){close();render();return}
 let op=null,cmd={"river-undo":"river_undo","river-commit":"river_commit","river-ack":"river_ack","river-rescue":"river_rescue","river-finish":"river_finish","river-cancel":"river_cancel"}[action]||"river_step";
 if(action==="river-cross"&&a?.cross&&!riverHelper)op={kind:a.arm==="info"?"information":"cross",actor:value,target:value};
 if(action==="river-target"&&planning&&riverHelper&&data.river.options[riverHelper].targets.includes(value))op={kind:"carry",actor:riverHelper,target:value};
 if(!op&&cmd==="river_step")return;
 await run(async()=>{
  const d=await rpc(cmd,{state:state(),revision:state().revision,operation:op,destination:cmd==="river_finish"?(value||null):null});
  riverClear();
  if(cmd==="river_finish"||cmd==="river_cancel"||d.state.status==="game_over"){close();setData(d);window.scrollTo(0,0);if(cmd==="river_finish"&&state().status!=="game_over")showOutcome();return;}
  data=d;persist();render();showRiver(cmd!=="river_commit");
 })
}
function close(){sheet.classList.remove("mountain-sheet");riverClear();modal=null;sheet.classList.remove("resolution-sheet");sheet.close()}
function show(title,html,confirm,disabled=false,cancel=true){const active=document.activeElement, restore=sheet.open&&sheet.contains(active)&&active.dataset.action?{action:active.dataset.action,value:active.dataset.value}:null;const scroll=sheet.scrollTop;sheet.classList.toggle("activity-sheet",modal?.type==="activity");sheet.classList.toggle("mountain-sheet",modal?.type==="mountain"&&data.mountain?.phase!=="start");sheet.classList.toggle("resolution-sheet",modal?.type==="resolution");sheet.innerHTML='<div class="sheethead"><h2 id="sheet-title">'+esc(title)+'</h2>'+(cancel?'<button data-action="close" aria-label="Tutup">×</button>':'')+'</div>'+html+'<div id="modal-error" class="error" role="alert"></div><div class="sheetfoot">'+(confirm?'<button class="primary" data-action="confirm" '+(disabled?"disabled":"")+'>'+esc(confirm)+((modal?.type==="pending"&&state().pending?.kind==="route"||modal?.type==="activity"&&modal.stage==="form"&&modal.a.variants[modal.index].move||modal?.type==="outcome"&&state().last?.origin!==state().location)?ico("travel"):"")+'</button>':'')+'</div>';if(!sheet.open)sheet.showModal();else if(restore){const next=[...sheet.querySelectorAll('[data-action]')].find(el=>el.dataset.action===restore.action&&el.dataset.value===restore.value&&!el.disabled);if(next){next.focus({preventScroll:true});sheet.scrollTop=scroll}}}
function lockedDetails(v){return summary(v,modal?.aid||"")}
function openActivity(a){if(a.id==="event.ignore"){modal={type:"activity",a,index:0,inputs:{},deploy:[],potions:[],stage:"form"};commitModal();return}let i=a.variants.findIndex(v=>v.available);if(i<0){modal={type:'locked',aid:a.id};let n=narr(a.id);show(a.title,storyText((a.variants[0]?.tracker?.limit!=null&&a.variants[0].tracker.used>=a.variants[0].tracker.limit)||performed(a.id)?opportunity(a,n):n?.obstacle?.default||a.flavor||'')+'<hr class="sheet-divider"><div class="locked-details">'+a.variants.map(v=>(a.variants.length>1?'<strong class="decision-variant">'+esc(v.label)+'</strong>':'')+lockedDetails(v)).join('')+'</div>',null);return}modal={type:"activity",a,index:i,inputs:{},deploy:[],potions:[],stage:"form"};initVariant()}
async function initVariant(){let m=modal,v=m.a.variants[m.index];m.inputs={destination:v.move?.length===1?v.move[0]:null,count:1,exchange:v.exchange?.map(()=>0),selection:[],recruit:[],bonus:false,free_bonus:false,rush:false};m.deploy=[];m.potions=[];m.stage=v.battle?"deploy":"form";m.inspect=null;if(v.battle){await run(async()=>{m.inspect=await rpc("inspect",{state:state(),aid:m.a.id,index:m.index});if(modal===m)drawModal()})}else {let needs=m.a.variants.length>1||v.recruit&&!v.random||v.repeat||v.exchange||v.optional||v.move?.length>1||v.can_rush||v.dice_route;drawModal()}}
// Read-only projection of known input costs; never resolves a battle or consumes RNG.
function consequence(m){
 const s=state(),v=m.a.variants[m.index],i=m.inputs,cost={},gain={},notes=[],members=[];
 const add=(target,amounts,mult=1)=>{for(const [k,n] of Object.entries(amounts||{}))target[k]=(target[k]||0)+n*mult};
 const t=i.rush&&v.can_rush?0:v.time;
 const left=15-s.elapsed,after=left-t;
 const timeout=after<=0;
 let valid=true,issues=[];
 add(cost,v.cost);if(v.crime_attempt){notes.push(crimeText(v));notes.push("Jika berhasil: "+rewardText(v.gain));}else add(gain,v.gain);
 if(i.rush&&v.can_rush)add(cost,{information:1});
 if(i.free_bonus&&v.optional_free)add(gain,v.optional_free);
 if(i.bonus&&v.optional&&v.optional_available){add(cost,v.optional.cost);add(gain,v.optional.gain)}
 if(v.repeat){const n=i.count;valid&&=Number.isInteger(n)&&n>=1&&n<=v.nmax;if(valid)add(cost,v.repeat.cost,n);else issues.push("Pilih jumlah 1–"+v.nmax+".");if(v.repeat.kind==="hire"&&valid){if(v.random)notes.push(n+" kartu acak bergabung");else if(i.recruit.length===n)members.push(ico("recruit")+memberList(i.recruit)+" bergabung");else {valid=false;issues.push("Pilih "+n+" anggota yang akan direkrut.")}}if(v.repeat.kind==="dice")notes.push(n+" dadu · 1–6 "+resourceLabel(v.repeat.reward)+" per dadu; total maks. "+v.repeat.cap);if(v.repeat.kind==="route")notes.push(n+" dadu · pilih hasil perjalanan");}
 if(v.exchange){const delta={};v.exchange.forEach((r,k)=>{const n=i.exchange[k];if(!Number.isInteger(n)||n<0||(r.max!=null&&n>r.max)){valid=false;issues.push(r.label+": jumlah tidak valid"+(r.max!=null?" (maks. "+r.max+")":"")+".");}if(Number.isInteger(n)&&n>=0)add(delta,r.delta,n)});for(const [k,n] of Object.entries(delta)){if(n<0)add(cost,{[k]:-n});if(n>0)add(gain,{[k]:n})}if(!Object.values(delta).some(n=>n!==0)){valid=false;if(i.exchange.some(Boolean))issues.push("Transaksi tidak mengubah bekal.");}}
 if(v.selection){const x=v.selection,n=i.selection.length;if(n<x.min||n>x.max){valid=false;issues.push("Pilih "+(x.min===x.max?x.min:x.min+"–"+x.max)+" anggota "+(x.kind==="toll"?"yang ikut":x.kind==="voluntary"?"yang tinggal":"yang keluar")+".");}if(x.kind==="toll"){add(cost,{gold:n*x.gold_per});if(n){notes.push("Party: "+s.party.length+" → "+n);const removed=s.party.filter(id=>!i.selection.includes(id));if(removed.length)members.push("Ditinggalkan: "+memberList(removed))}}else{if(x.weapon_loss)add(cost,{weapon:x.weapon_loss});notes.push(x.kind==="voluntary"?"Rombongan: "+s.party.length+" → "+(s.party.length-n):"Anggota yang keluar: "+n+" / "+x.max);if(n)members.push(memberList(i.selection))}}
 if(v.recruit&&!v.repeat){if(v.random)notes.push("1 kartu acak bergabung");else if(i.recruit.length===1)members.push(ico("recruit")+memberMarkup(i.recruit[0])+" bergabung");else {valid=false;issues.push("Pilih 1 anggota yang akan direkrut.");}}
 if(v.special){if(i.special_skill){const sk=v.special.choices.find(x=>x.id===i.special_skill);if(sk)notes.push(v.special.title+" · "+sk.type+(v.special.kind==="weapon"&&i.special_owner?" → "+cardName(i.special_owner):""))}}
 if(v.battle){if(i.special_target)notes.push("1 Ramuan Spesial digunakan");add(cost,{potion:m.potions.length});if(m.deploy.length)notes.push(m.deploy.length+" anggota bertarung");}
 if(v.deed)notes.push((v.deed==="good"?"Good Deed":"Bad Deed")+(v.crime_attempt?" jika berhasil":""));
 if(v.dice_route)notes.push(Object.entries(v.dice_route).map(([id,ns])=>diceLabel(id,m.a.id)+": "+ns.join(", ")).join(" · ")+(v.dice_choice?" · pilih hasil dadu atau tetap di sini":""));
 else if(v.followup)notes.push("Pilihan berikutnya: "+v.followup.map(r=>destinationLabel(r.destination,"exit","13")+(amt(r.cost)?" ("+rewardText(r.cost)+")":"")).join(" / "));
 else if(v.move&&!v.battle&&i.destination&&!m.directRoute)notes.push("Tujuan: "+destinationLabel(i.destination,m.a.id));
 else if(v.move&&!v.battle&&!m.directRoute){valid=false;issues.push("Pilih tujuan perjalanan.");}
 let rows=[];
 for(const k of Object.keys(s.inventory)){const c=cost[k]||0,g=gain[k]||0;if(!c&&!g)continue;const before=s.inventory[k],next=before-c+g;const enough=c<=before||!!v.exchange&&next>=0;valid&&=enough;if(!enough)issues.push("Kurang "+(v.exchange?-next:c-before)+" "+resourceLabel(k)+".");rows.push('<div class="consequence-resource'+(enough?'':' insufficient')+'"><span>'+ico(k)+esc(resourceLabel(k))+'</span><b>'+(c?'−'+c:'')+(c&&g?' / ':'')+(g?'+'+g:'')+'</b></div>')}
 const title='<div class="consequence-title"><span>'+ico(t?'time':'rush')+(t?'Time '+s.elapsed+'/15 → '+(s.elapsed+t)+'/15':'RUSH · Time '+s.elapsed+'/15')+'</span></div>';
 const detail=v.battle?decision({...v,cost:{},gain:{},communication:{...v.communication,base_gain:{},bonuses:[]}},m.a.id,true,true):"";
 if(timeout)return {valid,html:'<div class="consequence danger" role="status"><b>'+ico("time")+'Time: '+s.elapsed+'/15 → 15/15</b><p>Game Over — biaya, reward, perpindahan, dan Battle tidak dijalankan.</p>'+issues.map(x=>'<p class="error">'+esc(x)+'</p>').join("")+'</div>'};
 return {valid,html:'<div class="consequence" role="status">'+title+rows.join("")+notes.map(n=>'<p>'+(n.startsWith("Good Deed")?ico("good"):n.startsWith("Bad Deed")?ico("bad"):n.endsWith("bergabung")?ico("recruit"):"")+esc(n)+'</p>').join("")+members.map(x=>'<p>'+x+'</p>').join("")+detail+issues.map(x=>'<p class="error">'+esc(x)+'</p>').join("")+'</div>'};
}
function refreshConsequence(){const el=$("consequence-preview");if(!el||modal?.type!=="activity")return;const p=consequence(modal);el.innerHTML=p.html;const confirm=sheet.querySelector('[data-action="confirm"]');if(confirm&&modal.stage!=="deploy")confirm.disabled=!!modal.baseDisabled||!p.valid}
function arenaBreakdown(b,i){if(!Array.isArray(b.subtotal)||!Array.isArray(b.weapon_bonus))return '<p class="muted">Detail modifier tidak tersimpan pada hasil Battle lama.</p>';const subtotal=b.subtotal[i],weapon=b.weapon_bonus[i],adjust=b.totals[i]-subtotal-weapon;return '<p class="muted">Subtotal kartu: '+subtotal+(weapon?' · '+ico('weapon')+'+'+weapon+' Power':'')+(adjust?' · Penyesuaian Total Power: '+(adjust>0?'+':'')+adjust:'')+'</p>'}
function battleResources(m){const inv=state().inventory;return '<div class="battle-resources"><span>'+ico("weapon")+' <b>'+inv.weapon+' Weapon</b> <small>(+'+3*inv.weapon+' Power)</small></span><span>'+ico("potion")+' <b>'+(inv.potion-m.potions.length)+' Potion</b>'+(m.potions.length?' <small>('+m.potions.length+' dipilih)</small>':'')+'</span>'+(specialReady()?'<span>'+ico("potion")+' <b>1 Ramuan Spesial</b>'+(m.inputs.special_target?' <small>(dipilih)</small>':"")+'</span>':"")+'</div>'}
function battlePotionEvidence(){const spent=state().last?.battle_evidence?.potions||[],special=state().last?.battle_evidence?.special_potion;return (special?'<div class="special-inventory">'+specialSkill({...special,kind:"potion"})+'<small>Digunakan pada '+esc(special.side===0?cardName(special.target):special.target)+'</small></div>':"")+(spent.length?'<p class="muted">'+spent.length+' Potion digunakan</p>'+spent.map(p=>'<span class="recap-effect status-effect '+p.effect.toLowerCase()+'">'+effectIcon(p.effect)+esc(p.effect)+' · '+esc(p.side===0?cardName(p.target):p.target)+'</span>').join(""):'')}
function battleRecap(b,animated=false){if(animated)return battleRevealMarkup(b);return '<h3 class="battle-result">'+battleName(b.outcome)+'</h3><div class="two battle-recap">'+b.teams.map((team,i)=>'<div><p class="eyebrow">'+(i?"Lawan":"Rombongan")+'</p><div class="score">'+b.totals[i]+'</div>'+arenaBreakdown(b,i)+'<div class="grid">'+team.map(c=>card({name:c.name,raw:c.raw,roles:[],skills:[]},{result:c})).join("")+'</div></div>').join("")+'</div>'+battlePotionEvidence()}
// Presentation-only projections: the engine has already committed the result.
function battleRevealMarkup(b){
 const law=b.active_law, teams=b.teams;
 const scores=teams.map((team,i)=>'<div><strong>'+(i?"Lawan":"Rombongan")+'</strong><div class="score" data-total="'+i+'">—</div><small>Total Power</small></div>').join("");
 const cardsHtml=teams.map((team,i)=>'<div class="resolution-team"><strong>'+(i?"Lawan":"Rombongan")+'</strong><div class="grid">'+team.map((c,j)=>{
  const isLaw=law?.side===i&&law?.index===j, status=c.status==="Protected"||c.status==="Silenced";
  const evidence='<span class="resolution-law">'+(isLaw?'LAW':'')+'</span><span class="resolution-status status '+esc(c.status)+'">'+(status?effectIcon(c.status)+esc(c.status):'')+'</span><span class="resolution-power">Final Power '+esc(c.power)+(c.original_raw!=null&&c.original_raw!==c.raw?' · Raw Power '+esc(c.original_raw)+' → '+esc(c.raw):'')+'</span>';
  return card({name:c.name,raw:c.original_raw??c.raw,roles:[],skills:[]},{identity:null,showRole:false,variant:'resolution-card'+(isLaw?' law-source':'')+(status?' status-'+c.status.toLowerCase():''),evidence});
 }).join("")+'</div></div>').join("");
 return '<div class="resolution-scores">'+scores+'</div><h3 class="battle-result resolution-outcome '+esc(b.outcome.toLowerCase())+'">'+esc(b.outcome)+' · '+esc(battleName(b.outcome))+'</h3><p class="resolution-phase" role="status"></p>'+(law?'<p class="resolution-law-text">'+esc(law.text)+'</p>':'')+'<div class="two battle-recap resolution-teams">'+cardsHtml+'</div><div class="resolution-breakdown two">'+teams.map((_,i)=>'<div>'+arenaBreakdown(b,i)+'</div>').join("")+'</div>';
}
function hasResolution(s){return !!(s.last?.battle||s.last?.rolls?.length)}
function resolutionValid(m){return modal===m&&sheet.open&&!m.finished}
function showResolution(resume=false){
 const l=state().last,b=l.battle,rolls=l.rolls||[];
 const m=modal={type:"resolution",finished:false};
 const result=b?battleRecap(b,true):'<div class="dice resolution-dice" aria-label="Hasil dadu">'+rolls.map(()=>'<span class="die" aria-hidden="true">?</span>').join("")+'</div><p class="resolution-phase" role="status"></p>';
 const destination=!state().pending&&state().location!==l.origin?'<p class="resolution-destination">'+ico("travel")+esc(name(state().location))+'</p>':'';
 // A pending recruit/route/retry is shown only after the result is acknowledged.
 show(l.title,'<section class="resolution" data-kind="'+(b?"battle":"dice")+'">'+result+'<div class="resolution-consequence">'+(b?battlePotionEvidence():"")+storyText(outcomeText(l))+feedback({resolution:true})+destination+'</div></section>',"Lanjutkan",true,false);
 const root=sheet.querySelector(".resolution"), phase=root.querySelector(".resolution-phase"), next=sheet.querySelector('.sheetfoot [data-action="confirm"]');
 next.insertAdjacentHTML("beforebegin",'<button type="button" data-action="resolution-skip">Lewati animasi</button>');
 sheet.scrollTop=0;
 const setPhase=t=>{phase.textContent=t};
 const totals=root.querySelectorAll("[data-total]"), dice=root.querySelectorAll(".die");
 function finish(){
  if(!resolutionValid(m))return;
  m.finished=true;
  root.classList.add("law-visible","status-visible","power-visible","done");
  totals.forEach((el,i)=>el.textContent=b.totals[i]);
  dice.forEach((el,i)=>{el.textContent=rolls[i];el.removeAttribute("aria-hidden")});
  setPhase(b?"Hasil Battle":"Hasil dadu");
  const skip=sheet.querySelector('[data-action="resolution-skip"]'), focused=document.activeElement===skip;
  skip?.remove();next.disabled=false;
  if(focused)next.focus({preventScroll:true});
 }
 m.finish=finish;
 if(resume||matchMedia("(prefers-reduced-motion: reduce)").matches){finish();return;}
 const wait=(ms,fn)=>setTimeout(()=>{if(resolutionValid(m))fn()},ms);
 if(b){
  const revealPower=()=>{
   root.classList.add("power-visible");setPhase("Total Power");
   const start=performance.now();
   function frame(now){
    if(!resolutionValid(m))return;
    const p=Math.min(1,(now-start)/600);
    totals.forEach((el,i)=>el.textContent=Math.round(b.totals[i]*p));
    if(p<1)requestAnimationFrame(frame);else{
     root.classList.add("outcome-visible");setPhase(battleName(b.outcome));wait(300,finish);
    }
   }
   requestAnimationFrame(frame);
  };
  const revealStatus=()=>{
   root.classList.add("status-visible");
   if(b.teams.some(team=>team.some(c=>c.status==="Protected"||c.status==="Silenced"))){setPhase("PROTECT / SILENCE");wait(450,revealPower)}
   else revealPower();
  };
  if(b.active_law){root.classList.add("law-visible");setPhase("LAW");wait(350,revealStatus)}
  else revealStatus();
 }else{
  setPhase("Lempar dadu");
  const ticks=[65,65,70,75,85,100,115,145];
  let tick=0;
  function spin(){
   if(!resolutionValid(m))return;
   dice.forEach((el,i)=>el.textContent=1+(tick+i*3)%6);
   if(tick===ticks.length){finish();return}
   wait(ticks[tick++],spin);
  }
  spin();
 }
}
function acknowledgeResolution(){
 if(!modal?.finished)return;
 // Clear the UI-only checkpoint atomically with the already committed save.
 persist(); close(); sheet.innerHTML=""; render(); window.scrollTo(0,0);
 if(state().pending){modal={type:"pending",selected:[],resolved:true};drawModal()}else if(data.encounter)showEncounter()
}
function rewindItemChanges(cp){
 const describe=(kind,x)=>!x?"Belum diperoleh":(kind==="potion"?(x.used?"Sudah digunakan":"Siap digunakan"):(x.lost?"Hilang bersama ":"Dipasang pada ")+cardName(x.target))+" · "+x.text;
 return ["potion","weapon"].filter(k=>JSON.stringify(data.special?.[k]||null)!==JSON.stringify(cp.special?.[k]||null)).map(k=>'<div class="rewind-special"><b>'+ico(k)+esc(specialName(k))+'</b><small>Sekarang: '+esc(describe(k,data.special?.[k]))+'</small><small>Setelah kembali: '+esc(describe(k,cp.special?.[k]))+'</small></div>').join("");
}
function drawRewind(){const m=modal,choices=data.rewind,cp=choices.find(x=>x.revision===m.target);let h=storyText(data.rewind_place.warning)+'<p class="rewind-warning"><strong>Hanya sekali dalam satu petualangan.</strong> Semua progres dan catatan perjalanan setelah titik pilihan akan hilang. Kalian tidak bisa kembali ke perjalanan ini. Ingatan yang disimpan tetap ada.</p><p>'+ico("good")+' Good Deed · '+ico("bad")+' Bad Deed</p><small>Kedua efek Potion biasa tersedia, tetapi kesempatan yang mensyaratkan hanya salah satu Deed akan tertutup.</small>';if(!cp){h+='<h3>Catatan Perjalanan</h3><p>Pilih titik untuk kembali.</p>'+choices.map(x=>'<button class="checkpoint-choice" data-action="rewind-select" data-value="'+x.revision+'"><strong>'+esc(name(x.location))+' · Time '+x.elapsed+'/15</strong><small>'+esc(x.title)+' · '+x.party.length+' anggota</small></button>').join("")}else{h+='<h3>Kembali ke '+esc(name(cp.location))+'</h3><p><b>Time '+state().elapsed+'/15 → '+cp.elapsed+'/15</b></p><p>'+esc(cp.title)+'</p><p>'+cp.party.length+' anggota: '+cp.party.map(id=>esc(cardName(id))).join(", ")+'</p><div class="rewind-resources">'+resourceOrder.map(k=>'<span>'+ico(k)+esc(resourceLabel(k))+' <b>'+state().inventory[k]+' → '+cp.inventory[k]+'</b></span>').join("")+'</div>'+rewindItemChanges(cp)+'<button data-action="rewind-select" data-value="-1">Pilih titik lain</button><button class="primary rewind-confirm" data-action="rewind-confirm">Putar Takdir</button>'}show("Memutar Takdir",h,null)}
function drawModal(){let m=modal;if(!m)return;if(m.type==="pending"){let p=state().pending;if(p.kind==="retry"){if(p.accepted){modal={type:"activity",a:data.retry,index:0,inputs:{},deploy:[],potions:[],retry:true,stage:"deploy"};initVariant();return}show("Menolak Tumbang",storyText("Kalian hampir tumbang, tetapi semangat kalian belum padam.")+(m.resolved?"":battleRecap(state().last.battle))+'<p>Kesempatan terakhir: susun ulang formasi. Potion dan Ramuan Spesial yang digunakan tidak kembali. Biaya: 1 Time.</p><div class="route-actions"><button class="primary" data-action="retry-accept">Menolak Tumbang</button><button data-action="retry-decline">Terima kekalahan</button></div>',null,false,false);return}if(p.kind==="route"){show(pendingTitle(p.title),feedback()+'<div class="route-actions">'+p.choices.map((r,i)=>'<button class="primary route-action" data-action="pending-route" data-value="'+i+'">'+(r.destination?ico("travel"):"")+'<span>'+esc(r.destination?(pendingTitle(p.title)==="Keluar dari Hutan"?destinationLabel(r.destination,"exit","13"):diceLabel(r.destination,state().last?.activity_id)):"Tetap di sini")+'</span>'+(amt(r.cost)?'<small>− '+amt(r.cost)+'</small>':'')+'</button>').join("")+'</div>',null,false,false);return}show("Hasil Perekrutan",'<p>Pilih '+state().pending.count+' kartu.</p>'+grid(state().pending.choices,"pending-select",m.selected),"Lanjutkan",m.selected.length!==state().pending.count,false);return}if(m.type==="result"){show("Hasil Arena",battleRecap(state().last.battle),null);return}
if(m.type==="rewind"){drawRewind();return}
let v=m.a.variants[m.index],h=storyText(state().location==="14"&&m.a.id==="retreat"?"Kalian meninggalkan pondok, kembali ke dalam hutan.":(v.special?.free?narr(m.a.id)?.action_free:narr(m.a.id)?.action))+'<hr class="sheet-divider">',disabled=false,button="Konfirmasi";
let blockedOptions="";
if(m.a.variants.length>1){
 const comp=m.a.variants.every(complementary),choices=m.a.variants.map((o,i)=>({o,i})),label=({o,i})=>comp?'Recruit '+o.label:o.label||"Opsi "+(i+1);
 h+=choices.filter(({o})=>o.available).map(({o,i})=>'<button class="option '+(i===m.index?"selected":"")+'" aria-pressed="'+(i===m.index)+'" data-action="variant" data-value="'+i+'">'+esc(label({o,i}))+'</button>').join("");
 const blocked=choices.filter(({o})=>!o.available);
 if(blocked.length)blockedOptions='<details class="blocked-options"><summary>'+ico("lock")+'Opsi tidak tersedia ('+blocked.length+')</summary>'+blocked.map(({o,i})=>'<div class="decision-variant">'+esc(label({o,i}))+'</div>'+summary(o,m.a.id)).join("")+'</details>';
}
if(v.battle)h+=battleResources(m);
if(m.stage==="deploy"){h+='<h3>Arena lawan</h3><div class="grid">'+(m.inspect?.enemy||[]).map(c=>card(c)).join("")+'</div><h3 class="section">DEPLOY · '+m.deploy.length+'/3</h3>'+grid(state().party,"deploy",m.deploy)+(m.deploy.length===3?'<p class="muted" role="status">Maks. 3 anggota. Batalkan satu pilihan untuk mengganti anggota.</p>':'');h+='<button class="potion-option" data-action="choose-potion" '+(!m.deploy.length||(!state().inventory.potion&&!specialReady())?'disabled':'')+'>'+ico("potion")+'Gunakan Potion</button>';button="Battle";disabled=!m.deploy.length}
else if(m.stage==="potion"){h+='<button data-action="back-deploy">‹ Ubah Deploy</button><p class="muted">Mengubah Deploy akan menghapus pilihan Potion; belum ada Potion yang digunakan.</p>';if(specialReady())h+=specialSkill({...data.special.potion,kind:"potion"})+'<p>Pilih satu kartu untuk Ramuan Spesial, termasuk lawan. Skill berlaku selama Battle ini. Mengubah target akan mengatur ulang pilihan Potion biasa.</p>';h+='<p>Gunakan 1 Potion per kartu yang dipilih, termasuk kartu lawan. Boleh tanpa Potion.</p><p class="muted">Efek yang diizinkan: '+esc(m.inspect.effects.join(" / "))+(m.potions.length>=state().inventory.potion?' · Tidak ada Potion tersisa untuk dipilih.':'')+'</p><details><summary>Protect, Silence, dan Weapon</summary><p>Protect mencegah Silence. Silence biasanya menghentikan tambahan Power dari Powerup, bukan seluruh Skill. Law dan Passive tertentu dapat mengubah aturan ini.</p><p>Setiap Weapon menambah 3 Power pada subtotal Party, tanpa habis. Aturan Total Power dapat mengubah hasil akhir.</p></details>';for(let i=0;i<2;i++){h+='<h3 class="section">'+(i?"Arena lawan":"Arena kamu")+'</h3>';for(let t of m.inspect.targets.filter(t=>t.pos[0]===i)){let chosen=m.potions.find(x=>x[1].join()===t.pos.join());h+='<div class="option"><b>'+esc(t.card.name)+'</b><p>RP '+t.card.raw+' · '+esc(t.card.roles.join(", "))+'</p>'+t.card.skills.map(x=>'<small>'+esc(x)+'</small><br>').join("")+(specialReady()&&t.special_allowed?'<button class="option special-target '+(m.inputs.special_target?.join()===t.pos.join()?"selected":"")+'" aria-pressed="'+(m.inputs.special_target?.join()===t.pos.join())+'" data-action="special-target" data-value="'+t.pos.join()+'">'+ico("potion")+(m.inputs.special_target?.join()===t.pos.join()?"Ramuan Spesial dipilih · Batalkan":"Gunakan Ramuan Spesial")+'</button>':"")+'<div class="row">'+(chosen?'<button class="status-effect '+chosen[0].toLowerCase()+' selected-effect" data-action="unpot" data-value="'+t.pos.join()+'">'+effectIcon(chosen[0])+esc(chosen[0])+' ×</button><small>1 Potion dipilih untuk kartu ini</small>':t.allowed.map(effect=>'<button class="status-effect '+effect.toLowerCase()+'" data-action="potion" data-value="'+effect+':'+t.pos.join()+'" '+(m.potions.length>=state().inventory.potion?"disabled":"")+'>'+effectIcon(effect)+effect+'</button>').join("")+m.inspect.effects.filter(effect=>!t.allowed.includes(effect)).map(effect=>'<small class="muted">'+esc(effect)+' tidak berlaku pada target ini.</small>').join(""))+'</div></div>'}}button="Battle"}
else{
 m.directRoute=!!(v.move&&!v.battle&&!v.recruit&&!v.selection&&!v.repeat&&!v.exchange&&!v.optional&&!v.optional_free&&!v.dice_route&&!v.followup&&!v.crime_attempt);
 if(v.special){const sp=v.special;h+='<p><b>'+(sp.free?"Gratis":sp.price+" Gold")+'</b> · Maks. 1 per petualangan</p><p class="muted">'+(sp.kind==="potion"?"Memberi 1 skill tambahan selama satu Battle. Bisa digunakan pada anggota sendiri atau lawan. Habis setelah digunakan.":"Memberi 1 skill tambahan permanen kepada satu anggota. Bukan tambahan +3 Power Weapon biasa. Tidak dapat dipindahkan.")+'</p>'+(sp.free||!sp.checks.length?"":'<details><summary>Syarat gratis</summary>'+conditionList(sp.checks)+'</details>')+'<h3>Pilih 1 dari '+sp.choices.length+' skill</h3><div class="choice-stack">'+sp.choices.map(sk=>'<button class="option special-option '+(m.inputs.special_skill===sk.id?"selected":"")+'" aria-pressed="'+(m.inputs.special_skill===sk.id)+'" data-action="special-skill" data-value="'+esc(sk.id)+'"><b>'+esc(sk.type)+'</b><small>'+esc(sk.text)+'</small></button>').join("")+'</div>';disabled ||=!m.inputs.special_skill;if(sp.kind==="weapon"&&m.inputs.special_skill){h+='<h3>Pilih pemilik senjata</h3>'+grid(state().party,"special-owner",m.inputs.special_owner?[m.inputs.special_owner]:[]);disabled ||=!m.inputs.special_owner}}
 if(v.selection){let x=v.selection,n=m.inputs.selection.length;h+='<h3>'+(x.kind==="toll"?"Pilih anggota yang ikut":x.kind==="voluntary"?"Pilih anggota yang tinggal":"Pilih anggota yang keluar")+' · '+n+' / '+x.max+'</h3>'+grid(state().party,"sacrifice",m.inputs.selection)+(x.kind==="toll"?'<small>'+x.gold_per+' Gold per anggota; sisanya ditinggalkan.</small>':"");disabled ||=n<x.min||n>x.max}
 if(v.repeat){const q=v.repeat;h+=stepper(q.kind==="hire"?"Jumlah petualang":"Jumlah dadu",amt(q.cost)+" per "+(q.kind==="hire"?"anggota":"dadu"),"count",m.inputs.count,1,v.nmax)}
 if(v.recruit&&!v.random){const n=v.repeat?.kind==="hire"?m.inputs.count:1,choices=v.repeat?.kind==="hire"?v.choices.slice(0,n+2):v.choices;h+='<h3>Pilih '+n+' anggota · '+m.inputs.recruit.length+'/'+n+'</h3>'+grid(choices,"recruit",m.inputs.recruit);disabled ||=m.inputs.recruit.length!==n}
 if(v.exchange){h+=v.exchange.map((r,i)=>stepper(r.label,Object.entries(r.delta).map(([k,n])=>(n<0?"−":"+")+Math.abs(n)+" "+resourceLabel(k)).join(" · "),String(i),m.inputs.exchange[i],0,r.max??999)).join("");h+='<small class="exchange-hint">Gabungkan transaksi; hasil akhir tidak boleh negatif.</small>'}
 if(v.optional_free){h+='<div class="choice-stack">'+[["none","Tanpa tambahan",true],["free",amt(v.optional_free)+" gratis",true],["paid",amt(v.optional.cost)+" → "+amt(v.optional.gain),v.optional_available]].map(([id,label,enabled])=>'<button class="option '+((id==="free"?m.inputs.free_bonus:id==="paid"?m.inputs.bonus:!m.inputs.bonus&&!m.inputs.free_bonus)?"selected":"")+'" aria-pressed="'+(id==="free"?m.inputs.free_bonus:id==="paid"?m.inputs.bonus:!m.inputs.bonus&&!m.inputs.free_bonus)+'" data-action="optional" data-value="'+id+'" '+(enabled?"":"disabled")+'>'+label+(enabled?"":" · Tidak tersedia")+'</button>').join("")+'</div>'}
 if(!v.optional_free&&v.optional)h+='<label class="control"> '+amt(v.optional.cost)+' → '+amt(v.optional.gain)+' <input id="bonus" type="checkbox" '+(m.inputs.bonus?"checked":"")+' '+(v.optional_available?"":"disabled")+'></label>';
 if(v.move?.length>1&&!m.directRoute){h+=v.move.map(d=>'<button class="option '+(m.inputs.destination===d?"selected":"")+'" aria-pressed="'+(m.inputs.destination===d)+'" data-action="destination" data-value="'+d+'">'+ico("travel")+esc(destinationLabel(d,m.a.id))+'</button>').join("");disabled ||=!m.inputs.destination}
 if(v.can_rush)h+='<label class="control">'+ico("rush")+'<span>RUSH · 1 Information</span><input id="rush" type="checkbox" '+(m.inputs.rush?"checked":"")+'></label>';
 const missing=(v.communication?.bonuses||[]).filter(b=>!b.met);
 if(missing.length)h+='<details class="bonus-details"><summary>Bonus bersyarat</summary>'+missing.map(b=>rewardGroup("Additional Reward",rewardItems(b.gain),b.parts,true)).join("")+'</details>';
 button=v.repeat?.kind==="dice"||v.repeat?.kind==="route"||v.dice_route||v.crime_attempt?"Lempar dadu":v.repeat?.kind==="hire"?"Sewa Petualang":v.recruit?"Rekrut":v.exchange?"Tukar":m.a.title;
}
h+=blockedOptions;m.baseDisabled=disabled;
h+='<div id="consequence-preview"></div>';
if(m.directRoute&&m.stage==="form"){const valid=consequence(m).valid;h+='<div class="route-actions">'+v.move.map(d=>'<button class="primary route-action" data-action="direct-route" data-value="'+d+'" '+(!valid?"disabled":"")+'>'+ico("travel")+'<span>'+esc(destinationLabel(d,m.a.id))+'</span></button>').join("")+'</div>';button=null}
show(m.retry?"Menolak Tumbang":m.a.title,h,button,disabled,!m.retry);refreshConsequence()}
function stepper(label,description,key,value,min,max){return '<div class="quantity-row"><div><b>'+esc(label)+'</b><small>'+esc(description)+'</small></div><div class="stepper" role="group" aria-label="'+esc(label)+'"><button data-action="step" data-value="'+key+':-1" aria-label="Kurangi '+esc(label)+'" '+(value<=min?"disabled":"")+'>−</button><output aria-live="polite">'+value+'</output><button data-action="step" data-value="'+key+':1" aria-label="Tambah '+esc(label)+'" '+(value>=max?"disabled":"")+'>+</button></div></div>'}

async function run(fn){if(busy)return;busy=true;try{await fn()}catch(e){let x=$("modal-error");if(sheet.open&&x)x.textContent=String(e.message).split("\n").filter(Boolean).slice(-1)[0];else{alert(e.message)}}finally{busy=false}}
async function commitModal(){let m=modal;await run(async()=>{let d=await rpc("commit",{state:state(),aid:m.a.id,index:m.index,inputs:{...m.inputs,deploy:m.deploy,potions:m.potions},revision:state().revision});if(hasResolution(d.state)){data=d;persist(true);showResolution();return}close();setData(d);if(state().pending){modal={type:"pending",selected:[]};drawModal()}else if(m.a.id==="event.ignore"){}else if(m.a.id!=="move"&&state().status!=="game_over")showOutcome();else if(data.encounter)showEncounter();window.scrollTo(0,0)})}
async function confirm(){let m=modal;if(m.type==="resolution"){acknowledgeResolution();return}if(m.type==="outcome"){close();if(data.encounter)showEncounter();return}if(m.type==="pending"){await run(async()=>{let d=await rpc("continue",{state:state(),ids:m.selected,revision:state().revision});close();setData(d);showOutcome()});return}await commitModal()}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function toggle(arr,x,max){let i=arr.indexOf(x);if(i>=0)arr.splice(i,1);else if(arr.length<max)arr.push(x)}
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches('.activity-row[role="button"]')){e.preventDefault();if(!e.repeat)e.target.click()}});
document.addEventListener("click",async e=>{let b=e.target.closest("[data-action]");if(!b||b.disabled||busy)return;let a=b.dataset.action,v=b.dataset.value;if(a.startsWith("mountain-")){await mountainClick(a,v);return}if(a.startsWith("river-")){await riverClick(a,v);return}if(a==="volunteer"){toggle(selectedVolunteers,v,3);saveSetup();renderSetup();main.querySelector('[data-action="volunteer"][data-value="'+CSS.escape(v)+'"]')?.focus({preventScroll:true});return}if(a==="resource-tab"){resourceView=v;render();main.querySelector('[data-action="resource-tab"][data-value="'+v+'"]')?.focus({preventScroll:true});return}if(a==="adventure-return"){if(tab==="journal")navigateJournal(false);return}if(a==="journal-open"){if(sheet.open)close();navigateJournal(true);return}if(a==="primary-tab"){navigateView(v);return}if(a==="journal-back"){navigateJournal(false);return}if(a==="help"){showHelp(v);return}if(a==="session-menu"){openSessionMenu();return}if(a==="journal-view"){journalView=v;drawJournal();main.querySelector('[data-action="journal-view"][data-value="'+v+'"]')?.focus({preventScroll:true});return}if(a==="knowledge-list"||a==="knowledge-back"){openKnowledgeList();return}if(a==="knowledge-question"){if(modal?.type==="knowledge-list"&&locationTopics(state().location).includes(v))openKnowledge(v,state().location,"npc");return}if(a==="knowledge-recall"){const saved=savedKnowledge();if(Object.hasOwn(saved,v))openKnowledge(knowledgeTopicId(v),saved[v],"memory");return}if(a==="knowledge-save"){toggleKnowledge();return}if(a==="shuffle-nine"){shuffleNine();return}if(a==="setup-tab"){setupView=v==="stats"?"stats":"cards";saveSetup();renderSetup();main.querySelector('[data-action="setup-tab"][data-value="'+setupView+'"]')?.focus({preventScroll:true});return}if(a==="draw-three"){await revealParty();return}if(a==="debug"){await startRun(v);return}if(a==="restart"){requestRestart();return}if(a==="restart-cancel"){close();return}if(a==="restart-confirm"){newAdventure();return}if(a==="activity"){openActivity(data.activities.find(a=>a.id===v));return}if(a==="pending"){modal={type:"pending",selected:[]};drawModal();return}if(a==="result"){modal={type:"result"};drawModal();return}if(a==="close"){if(modal?.type==="river-board"&&data.river?.phase==="plan"){await riverClick("river-cancel");return}const eventAction=modal?.a?.id?.startsWith("event.")||modal?.aid?.startsWith("event.");close();if(eventAction&&data.encounter)showEncounter();return}if(a==="resolution-skip"){modal?.finish?.();return}if(a==="confirm"){await confirm();return}if(a==="rewind-locked"){modal={type:"locked-rewind"};show("Memutar Takdir",storyText(memory().rewind_used?"Kesempatan ini sudah digunakan.":"Belum ada titik perjalanan sebelumnya yang dapat dituju."),null);return}if(a==="rewind-open"){modal={type:"rewind",target:null};drawRewind();return}if(a==="rewind-select"){modal.target=Number(v);drawRewind();return}if(a==="rewind-confirm"){await run(async()=>{const d=await rpc("rewind",{state:state(),target:modal.target,revision:state().revision});close();journalMember="";tab="adventure";setData(d);showOutcome();window.scrollTo(0,0)});return}if(a==="retry-accept"||a==="retry-decline"){await run(async()=>{const d=await rpc("retry_decision",{state:state(),accept:a==="retry-accept",revision:state().revision});close();setData(d)});if(state().pending?.accepted){modal={type:"pending"};drawModal()}else window.scrollTo(0,0);return}if(a==="choose-potion"){const m=modal;await run(async()=>{m.inspect=await rpc("inspect",{state:state(),aid:m.a.id,index:m.index,deploy:m.deploy});m.stage="potion";drawModal();sheet.scrollTop=0});return}if(!modal)return;if(a==="variant"){modal.index=Number(v);await initVariant();return}if(a==="special-skill"){modal.inputs.special_skill=v}if(a==="special-owner"){modal.inputs.special_owner=v}if(a==="special-target"){const m=modal,target=m.inputs.special_target?.join()===v?null:v.split(",").map(Number);await run(async()=>{const preview=await rpc("inspect",{state:state(),aid:m.a.id,index:m.index,deploy:m.deploy,special_target:target});m.inputs.special_target=target;m.inspect=preview;m.potions=[];drawModal()});return}if(a==="recruit"){const opt=modal.a.variants[modal.index];if(opt.repeat?.kind==="hire")toggle(modal.inputs.recruit,v,modal.inputs.count);else modal.inputs.recruit=modal.inputs.recruit[0]===v?[]:[v]}if(a==="sacrifice")toggle(modal.inputs.selection,v,modal.a.variants[modal.index].selection.max);if(a==="pending-route"){modal.selected=[Number(v)];await confirm();return}if(a==="direct-route"){modal.inputs.destination=v;if(consequence(modal).valid)await confirm();return}if(a==="optional"){modal.inputs.free_bonus=v==="free";modal.inputs.bonus=v==="paid"}if(a==="step"){const [k,d]=v.split(":");const opt=modal.a.variants[modal.index];if(k==="count"){modal.inputs.count=Math.max(1,Math.min(opt.nmax,modal.inputs.count+Number(d)));if(opt.repeat?.kind==="hire")modal.inputs.recruit=modal.inputs.recruit.filter(id=>opt.choices.slice(0,modal.inputs.count+2).includes(id)).slice(0,modal.inputs.count)}else modal.inputs.exchange[Number(k)]=Math.max(0,Math.min(opt.exchange[Number(k)].max??999,modal.inputs.exchange[Number(k)]+Number(d)))}if(a==="destination")modal.inputs.destination=v;if(a==="back-deploy"){const m=modal;await run(async()=>{const preview=await rpc("inspect",{state:state(),aid:m.a.id,index:m.index});if(modal===m){m.inspect=preview;m.stage="deploy";m.potions=[];m.inputs.special_target=null;drawModal();sheet.scrollTop=0;sheet.querySelector('[data-action="deploy"][aria-pressed="true"]')?.focus({preventScroll:true})}});return}if(a==="deploy")toggle(modal.deploy,v,3);if(a==="pending-select")toggle(modal.selected,v,state().pending.count);if(a==="potion"){let [effect,pos]=v.split(":");modal.potions.push([effect,pos.split(",").map(Number)])}if(a==="unpot")modal.potions=modal.potions.filter(p=>p[1].join()!==v);drawModal()});
function confirmRestart(){return window.confirm("Akhiri sesi ini dan mulai petualangan baru?")}
sheet.addEventListener("cancel",e=>{if(modal?.type==="mountain"&&data.mountain?.phase!=="start"){e.preventDefault();return}if(modal?.type?.startsWith("river-")&&modal.type!=="river-departure"){e.preventDefault();if(!busy&&data.river?.phase==="plan"&&modal.type==="river-board")riverClick("river-cancel");return}if(busy||modal?.type==="pending"||modal?.type==="resolution"||modal?.retry){e.preventDefault();return}modal=null});
sheet.addEventListener("input",e=>{if(!modal||modal.type!=="activity")return;let x=e.target;if(x.id==="bonus"){modal.inputs.bonus=x.checked;drawModal()}if(x.id==="rush"){modal.inputs.rush=x.checked;drawModal()}});

(async()=>{try{cards=await rpc("catalog");byId=Object.fromEntries(cards.map(c=>[c.id,c]));$("loading").classList.add("hidden");let saved=null;try{saved=localStorage.getItem(key)}catch(e){};if(saved){try{const stored=JSON.parse(saved),presentation=stored._resolution;delete stored._resolution;data=await rpc("screen",{state:stored});render();if(presentation===state().revision&&hasResolution(state()))showResolution(true);else if(state().pending){modal={type:"pending",selected:[]};drawModal()}else if(data.mountain&&data.mountain.phase!=="start")showMountain();else if(data.river&&["reveal","rescue"].includes(data.river.phase))showRiver(true);else if(data.encounter)showEncounter()}catch(e){$("loading").classList.remove("hidden");$("loading").innerHTML='<h2>Progres tidak dapat dibuka</h2><p>'+esc(e.message)+'</p><button id="discard">Hapus progres dan mulai baru</button>';$("discard").onclick=()=>{if(confirmRestart()){localStorage.removeItem(key);clearSetup();location.reload()}}}}else await resumeSetup()}catch(e){$("loading").innerHTML='<h2>Game gagal dimuat</h2><p class="error">'+esc(e.message)+'</p><p>Periksa koneksi internet, lalu muat ulang halaman.</p>'}})();







