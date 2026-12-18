"use strict";
const $=id=>document.getElementById(id), main=$("main"), sheet=$("sheet"), key="renathea-adventure-slice-02", setupKey=key+"-onboarding";
let cards=[],byId={},data=null,deck=new Set(),tab="adventure",busy=false,seq=0,requests=new Map(),modal=null;
const worker=new Worker("worker.js");
worker.onmessage=({data:r})=>{let p=requests.get(r.id);if(!p)return;requests.delete(r.id);r.error?p.reject(Error(r.error)):p.resolve(r.value)};
worker.onerror=e=>{for(const p of requests.values())p.reject(Error(e.message||"Game gagal dimuat"));requests.clear()};
const rpc=(cmd,fields={})=>new Promise((resolve,reject)=>{let id=++seq;requests.set(id,{resolve,reject});worker.postMessage({id,payload:{cmd,...fields}})});
const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const icons={bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',gold:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8m-3-6h5a2 2 0 0 1 0 4H9"/>',potion:'<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',information:'<path d="M6 3h12v18H6zM9 8h6m-6 4h6m-6 4h4"/>',weapon:'<path d="m14 3 7-1-1 7L9 20l-5-5L14 3ZM3 12l9 9M3 21l4-4"/>',party:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M17 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',time:'<path d="M6 3h12M6 21h12M8 3v4l4 5-4 5v4M16 3v4l-4 5 4 5v4"/>',rush:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',battle:'<path d="m3 3 5 1 12 12-4 4L4 8 3 3Zm9 7 7-7 2 5-5 5M3 21l5-5m-6-1 7 7m6-6 6 6"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',check:'<path d="m5 12 4 4L19 6"/>',cross:'<path d="m6 6 12 12M18 6 6 18"/>',good:'<ellipse cx="12" cy="3.5" rx="4.5" ry="1.5"/><circle cx="12" cy="14" r="7.5"/><path d="M9 16q3 3 6 0M9 12h.01M15 12h.01"/>',bad:'<path d="M5 10Q1 6 4 2L9 6M19 10q4-4 1-8l-5 4"/><circle cx="12" cy="14" r="7.5"/><path d="m8 11 3 1m5-1-3 1M9 16q3 3 6 0"/>',terminal:'<path d="M7 14C1 9 5 2 12 2s11 7 5 12v3H7zM9 14v3m6-3v3M12 10l-1 2h2M4 19l16 4M4 23l16-4"/><circle cx="9" cy="8" r="1.5"/><circle cx="15" cy="8" r="1.5"/>',dice:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 7h.01M17 7h.01M12 12h.01M7 17h.01M17 17h.01" stroke-width="3"/>',recruit:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M18 8v8m-4-4h8"/>',travel:'<path d="M3 12h17m-6-6 6 6-6 6"/>',book:'<path d="M12 5C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-7-1-10 1zM12 5v15"/>',pack:'<rect x="5" y="6" width="14" height="16" rx="3"/><path d="M9 6V4a3 3 0 0 1 6 0v2M5 13h14M10 13v3h4v-3"/>',loss:'<path d="M4 12h16M12 4v16" transform="rotate(45 12 12)"/>'};
const ico=k=>icons[k]?'<svg class="ico ico-'+k+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[k]+'</svg>':'';
const resourceLabel=k=>({gold:"Gold",potion:"Potion",information:"Information",weapon:"Weapon",party:"Party"})[k]||k;
const amt=o=>Object.entries(o||{}).filter(([,v])=>v).map(([k,v])=>esc(v)+" "+esc(resourceLabel(k))).join(" · ");
const richAmt=o=>Object.entries(o||{}).filter(([,v])=>v).map(([k,v])=>'<span class="amount">'+ico(k)+esc(v)+' '+esc(resourceLabel(k))+'</span>').join(" · ");
const cleanReason=r=>String(r).replace(/^Syarat belum terpenuhi:\s*/,"").replace(/^Belum memenuhi syarat reward\.?$/,"Belum memenuhi kondisi bonus").replace(/^Recruitment Pool: 0 kandidat/,"Recruitment Pool: tidak ada kandidat");
const name=id=>data?.locations[id]||id, cardName=id=>byId[id]?.name||id;
const state=()=>data.state;
function card(c,{selected=false,action="",value="",result=null}={}){let tag=action?"button":"article";return '<'+tag+' class="card'+(selected?' selected':'')+'" '+(action?'type="button" data-action="'+esc(action)+'" data-value="'+esc(value)+'" aria-pressed="'+selected+'"':'')+'><span class="rp">'+(result?'Raw Power '+(result.original_raw!=null&&result.original_raw!==result.raw?esc(result.original_raw)+' → ':"")+esc(result.raw):esc(c.raw))+'</span><span class="name">'+esc(c.name)+'</span>'+(data?.state?.identities?.[c.id]?'<span class="identity">'+esc(data.state.identities[c.id])+'</span>':'')+(result?"":'<span class="role">'+esc(c.roles?.join(" · ")||"—")+'</span>')+((c.skills||[]).map(s=>'<span class="skill">'+esc(s)+'</span>').join(""))+(result?'<span class="status '+esc(result.status)+'">'+esc(result.status)+" · Final Power "+esc(result.power)+'</span>':'')+'</'+tag+'>'}
function grid(ids,action="",selected=[]){return '<div class="grid">'+ids.map(id=>card(byId[id],{action,value:id,selected:selected.includes(id)})).join("")+'</div>'}
function persist(){try{localStorage.setItem(key,JSON.stringify(state()));return true}catch(e){alert("Progres gagal disimpan. Jangan tutup halaman.");return false}}
function setData(d){data=d;const saved=persist();render();return saved}

const narrative=JSON.parse($("narrative-content").textContent).locations;
const narr=(aid,loc=state().location)=>narrative[loc]?.activities?.[aid];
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
 if(s.last?.caught)return {title:"Tertangkap",text:narr(s.last.activity_id,s.last.origin)?.outcome?.caught||"Para penjaga menangkap kalian."};
 if(s.elapsed>=15)return {title:"Too Late",text:s.location<="10"?"Bayangan besar melintas di atas atap-atap rumah. Kepakan sayap mengguncang udara, disusul jeritan warga dari kejauhan. Naga itu telah kembali.":s.location==="15"?"Bayangan seekor naga melintas di permukaan sungai. Makhluk itu terbang ke arah desa, meninggalkan kalian di tepian yang sunyi.":"Raungan menggema dari atas pepohonan. Di sela rimbunnya hutan, kalian melihat sosok bersayap terbang menuju desa. Waktu kalian telah habis."};
 const endings={"11":["The Price of Passage","Rombongan kalian tak sanggup menahan serangan. Jalan menuju sungai tetap tertutup."],"13":["The Last Stand","Jaring-jaring kembali menutup jalan. Perjalanan rombongan berakhir jauh dari tujuan mereka."],"14":["Under the Spell","Mantra sang penyihir menguasai rombongan. Perjalanan kalian terhenti di pondok itu."]};
 const [title,text]=endings[s.location]||["Journey's End","Perjalanan rombongan berakhir sebelum tujuan tercapai."];return {title,text}
}
const storyText=t=>t?'<p class="narrative">'+esc(t)+'</p>':'';
function complementary(v){return v.recruit&&!v.random&&v.conditions.length===1&&v.conditions[0].startsWith("Belum punya ")}
function signed(o,sign){return Object.entries(o||{}).filter(([,n])=>n).map(([k,n])=>'<span class="decision-amount">'+ico(k)+esc(sign+Math.abs(n)+' '+resourceLabel(k))+'</span>').join(' · ')}
function decisionLine(label,body,cls=""){return body?'<div class="decision-line '+cls+'"><span class="decision-label">'+esc(label)+'</span><span>'+body+'</span></div>':""}
function conditionList(checks,title="Syarat"){
 if(!checks.length)return "";
 return '<div class="condition-group"><strong class="condition-heading">'+esc(title)+'</strong><ul class="condition-list">'+checks.map(x=>'<li class="condition-item '+(x.met===null?"condition-pending":x.met?"condition-met":"condition-unmet")+'"><span class="condition-mark" aria-label="'+(x.met===null?"Belum dievaluasi":x.met?"Terpenuhi":"Belum terpenuhi")+'">'+(x.met===null?"○":ico(x.met?"check":"cross"))+'</span><span class="condition-text">'+esc(x.text)+'</span>'+(x.actual?'<small class="condition-actual">'+esc(x.actual)+'</small>':'')+'</li>').join("")+'</ul></div>';
}
function rewardText(o){return Object.entries(o||{}).filter(([,n])=>n).map(([k,n])=>n+" "+resourceLabel(k)).join(", ")}
function rewardItems(o){return Object.entries(o||{}).filter(([,n])=>n).map(([k,n])=>ico(k)+'<strong>'+esc(n+" "+resourceLabel(k))+'</strong>')}
function recruitmentText(v){const f=v.communication?.candidate||v.recruit_filter||"Class mana saja";return "Recruit 1"+(v.random?" acak":"")+(f==="Class mana saja"?"":" dengan "+f.replace(/Punya /g,""))}
function rewardGroup(title,items,checks=[],detail=true,related=""){
 if(!items.length)return "";
 if(!detail)return '<div class="reward-base">'+items.map(x=>'<span class="reward-unit">'+x+'</span>').join('<span class="reward-dot">•</span>')+'</div>';
 return '<div class="reward-group">'+(items.length===1?'<div class="reward-single"><strong class="reward-heading">'+esc(title)+':</strong> <span class="reward-unit">'+items[0]+'</span></div>':'<strong class="reward-heading">'+esc(title)+'</strong><ul class="reward-list">'+items.map(x=>'<li>'+x+'</li>').join("")+'</ul>')+conditionList(checks)+related+'</div>';
}
function crimeText(v){const n=v.crime_attempt;return n>=6?"Percobaan "+n+": semua hasil dadu gagal. Game Over.":"Percobaan "+n+": aman "+(n+1)+"–6; hasil 1–"+n+" = Game Over."}
function decision(v,aid,detail=false){
 const c=v.communication||{},rows=[],s=state(),checks=[...(c.checks||[]),...(c.once_check?[c.once_check]:[])],base=c.base_gain||v.gain,bonuses=c.bonuses||[];
 if(c.candidate_check)checks.push({...c.candidate_check,text:"Ada kandidat"+(c.candidate==="Class mana saja"?"":" dengan "+c.candidate.replace(/Punya /g,"")),actual:c.candidate_check.met?"":c.candidate_check.actual});
 if(detail&&!v.available)for(const reason of v.reasons.filter(x=>!(c.checks||[]).some(y=>y.legacy_failure===x)&&!(c.once_check&&x==="Hanya 1 kali per kunjungan.")&&!(c.candidate_check&&x.startsWith("Recruitment Pool:"))&&!(c.require_bonus&&x.startsWith("Penuhi minimal satu kondisi reward:"))))checks.push({text:cleanReason(reason),met:false,actual:""});
 if(v.tracker?.limit!=null){const remaining=Math.max(0,v.tracker.limit-v.tracker.used);checks.push({text:remaining?"Sisa kesempatan: "+remaining:"Kesempatan habis",met:remaining>0,actual:""});}
 const items=[];
 if(v.recruit&&!v.repeat)items.push(ico("party")+'<strong>'+esc(recruitmentText(v))+'</strong>');
 items.push(...rewardItems(base));
 if(v.deed)items.push('<strong>'+(v.deed==="good"?"Good Deed":"Bad Deed")+'</strong>');
 if(v.move&&!v.battle&&v.move.length===1)items.push('<strong>Pergi ke '+esc(destinationLabel(v.move[0],aid))+'</strong>');
 const baseCost=amt(v.cost)?'<div class="action-cost"><span class="condition-heading">Biaya:</span> '+rewardItems(v.cost).join(" · ")+'</div>':"";
 if(items.length)rows.push(rewardGroup("Reward",items,checks,detail,baseCost));
 else if(detail&&(checks.length||baseCost))rows.push('<div class="reward-group">'+conditionList(checks)+baseCost+'</div>');
 for(const b of bonuses){
   const extra=rewardItems(b.gain);
   if(detail)rows.push(rewardGroup("Additional Reward",extra,b.parts,true));
   else rows.push('<div class="reward-extra '+(b.met?"reward-ready":"reward-conditional")+'"><span class="reward-status" aria-label="'+(b.met?"Syarat terpenuhi":"Syarat belum terpenuhi")+'">'+ico(b.met?"check":"cross")+'</span> Additional Reward: '+extra.join(" · ")+'</div>');
 }
 if(detail&&c.require_bonus)rows.push('<p class="decision-note">Min. satu Additional Reward harus terpenuhi.</p>');
 if(v.optional_free)rows.push(rewardGroup("Optional Reward — pilih satu",rewardItems(v.optional_free),[],detail));
 if(v.optional){
   const extra=rewardItems(v.optional.gain);
   rows.push(rewardGroup("Optional Reward",extra,[],detail,'<div class="action-cost"><span class="condition-heading">Biaya:</span> '+rewardItems(v.optional.cost).join(" · ")+(detail&&!v.optional_available?' <span class="blocked">'+esc(Object.entries(v.optional.cost).filter(([k,n])=>s.inventory[k]<n).map(([k,n])=>"kurang "+(n-s.inventory[k])+" "+resourceLabel(k)).join(", "))+'</span>':"")+'</div>'));
 }
 if(v.repeat){const q=v.repeat;const reward=q.kind==="hire"?"Recruit 1 acak":q.kind==="route"?"1 dadu, pilih rute":"1–6 "+resourceLabel(q.reward)+" per dadu; total maks. "+q.cap;rows.push(rewardGroup("Reward",['<strong>'+esc(reward)+'</strong>'],[],detail,'<div class="action-cost"><span class="condition-heading">Biaya per kali:</span> '+rewardItems(q.cost).join(" · ")+'</div><small>Maks. '+v.nmax+' saat ini'+(q.max!=null?" · batas "+q.max:"")+'</small>'))}
 if(v.exchange)for(const rate of v.exchange){const neg={},pos={};for(const [k,n] of Object.entries(rate.delta))(n<0?neg:pos)[k]=Math.abs(n);rows.push('<div class="action-text">'+rewardItems(neg).join(" · ")+' → '+rewardItems(pos).join(" · ")+(rate.max!=null?" · maks. "+rate.max:"")+'</div>')}
 if(v.selection){const x=v.selection;rows.push('<div class="action-text"> '+esc(x.kind==="toll"?x.gold_per+" Gold per anggota yang ikut; sisanya ditinggalkan":x.min+" anggota ditinggalkan"+(x.weapon_loss?" dan "+x.weapon_loss+" Weapon":""))+'</div>');if(detail&&x.kind==="toll")rows.push('<small>Bawa semua: '+s.party.length*x.gold_per+' Gold. Maks. '+x.max+' ikut.</small>')}
 if(v.battle){const b=v.battle_results||{},win=b.WIN||{};rows.push('<div class="action-text">'+ico("battle")+'<strong>Battle</strong>'+(detail?" · Pilih 1–3 anggota":"")+'</div>');if(v.battle==="training"){rows.push(rewardGroup("WIN",["Rekrut petarung hingga Party berisi 6, sesuai kandidat"],[],detail));rows.push(rewardGroup("LOSE",rewardItems({potion:2,information:3}),[],detail));if(detail)rows.push('<small>WIN, DRAW, LOSE: tetap di Arena Latihan.</small>')}else{
 const w=rewardItems(win.gain);if(win.move)w.push("Pergi ke "+esc(destinationLabel(win.move,aid)));if(win.followup)w.push("Pilihan jalan keluar");if(w.length)rows.push(rewardGroup("WIN",w,[],detail)); 
 for(const bonus of win.bonuses||[]){const condition=v.battle==="bandit"?(bonus.indices?.length===3?"Boss, Enforcer, Scout semuanya Silenced":"Captive Protected"):"Semua kartu yang dipilih "+bonus.status;const extra=rewardItems(bonus.gain);if(bonus.deed)extra.push("Good Deed");if(bonus.recruit)extra.push("Recruit jika kandidat tersedia");rows.push(detail?rewardGroup("Additional Reward (WIN)",extra,[{text:condition,met:null}],true):'<div class="reward-extra">Additional Reward jika menang: '+extra.join(" · ")+'</div>')}
 if(detail&&!s.debug)rows.push('<div class="battle-outcome"><strong>DRAW:</strong> Tetap di lokasi</div>');if(b.LOSE?.terminal)rows.push('<div class="blocked battle-outcome"><strong>LOSE: Game Over</strong></div>');if(detail&&v.battle==="witch")rows.push('<small>Lawan: Witch dan anggota Party yang tidak dipilih</small>')}}
 if(v.move&&!v.battle&&v.move.length>1)rows.push('<div class="action-text"><strong>Pergi ke</strong> '+v.move.map(id=>esc(destinationLabel(id,aid))).join(" · ")+'</div>');
 if(v.crime_attempt)rows.push('<div class="blocked battle-outcome"><strong>Dice Challenge:</strong> '+esc(crimeText(v))+'</div>');
 if(v.dice_route){rows.push('<div class="action-text"><strong>Lempar dadu</strong> · '+Object.entries(v.dice_route).map(([id,ns])=>esc(diceLabel(id,aid))+": "+ns.join(", ")).join(" · ")+'</div>');if(detail&&v.dice_choice)rows.push('<small>Pilih salah satu hasil dadu atau tetap di sini</small>')}
 const routes=v.followup||v.battle_results?.WIN?.followup;if(routes)rows.push('<div class="action-text"><strong>Jalan keluar:</strong> '+routes.map(x=>esc(destinationLabel(x.destination,"exit","13"))+" · "+(amt(x.cost)?esc(rewardText(x.cost)):"tanpa biaya")).join(" / ")+'</div>');
 if(detail&&c.rush_offer)rows.push('<div class="action-text">Bayar 1 Information untuk RUSH'+(v.can_rush?"":" · kurang 1 Information")+'</div>');
 return '<div class="decision '+(detail?"decision-detail":"decision-overview")+'">'+(detail?relevantInventory(v,s):"")+rows.join("")+'</div>';
}
function relevantInventory(v,s){
 const keys=new Set(),add=o=>Object.entries(o||{}).forEach(([k,n])=>{if(n&&Object.hasOwn(s.inventory,k))keys.add(k)});
 const c=v.communication||{};add(v.cost);add(c.base_gain||v.gain);for(const b of c.bonuses||[])add(b.gain);
 add(v.optional_free);add(v.optional?.cost);add(v.optional?.gain);add(v.repeat?.cost);if(v.repeat?.reward&&Object.hasOwn(s.inventory,v.repeat.reward))keys.add(v.repeat.reward);
 for(const e of v.exchange||[])add(e.delta);if(c.rush_offer||v.can_rush)keys.add("information");
 if(v.selection?.kind==="toll")keys.add("gold");if(v.selection?.weapon_loss)keys.add("weapon");
 if(v.battle){keys.add("potion");keys.add("weapon");if(v.battle==="training")keys.add("information")}
 for(const o of Object.values(v.battle_results||{})){add(o.gain);add(o.cost);for(const b of o.bonuses||[])add(b.gain);for(const r of o.followup||[])add(r.cost)}
 for(const r of v.followup||[])add(r.cost);
 return keys.size?'<div class="relevant-inventory"><span class="relevant-label">Bekal saat ini</span>'+Object.keys(s.inventory).filter(k=>keys.has(k)).map(k=>'<span class="relevant-item">'+ico(k)+esc(resourceLabel(k))+' <b>'+s.inventory[k]+'</b></span>').join("")+'</div>':"";
}
// Overview is a semantic summary of the engine-provided options, never a second rules engine.
const activityIconNames={gold:"Gold",information:"Information",potion:"Potion",weapon:"Weapon",recruit:"Recruit",travel:"Perjalanan",battle:"Battle",dice:"Dice Challenge",good:"Good Deed",bad:"Bad Deed",terminal:"Risiko Game Over",party:"Anggota Party",rush:"RUSH",loss:"Kehilangan anggota"};
function activitySymbols(variants){
 const groups={challenge:new Set(),gain:new Set(),conditional:new Set(),cost:new Set(),risk:new Set()};
 const add=(g,k)=>{if(activityIconNames[k])groups[g].add(k)};
 const amounts=(g,o,sign=1)=>{for(const [k,n] of Object.entries(o||{}))if(n*sign>0)add(g,k)};
 const deed=(g,k)=>{if(k==="good"||k==="bad")add(g,k)};
 for(const v of variants){
  const c=v.communication||{};
  amounts(v.crime_attempt?"conditional":"gain",c.base_gain||v.gain);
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
  if(v.crime_attempt){add("challenge","dice");deed("conditional",v.deed);if(v.crime_attempt>=3)add("risk","terminal")}
  if(v.selection){if(v.selection.kind==="toll")add("cost","gold");else{add("cost","party");if(v.selection.weapon_loss)add("cost","weapon")}}
  if(v.battle){
   add("challenge","battle");
   if(v.battle==="training"){add("conditional","recruit");add("conditional","potion");add("conditional","information")}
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
 const groups=activitySymbols(vs),keys=[...new Set([...groups.challenge,...groups.gain,...groups.conditional,...groups.risk])];
 return keys.length?'<div class="activity-symbols">'+keys.map(k=>'<span class="activity-symbol symbol-'+k+'" data-icon="'+k+'" role="img" aria-label="'+esc(activityIconNames[k])+'" title="'+esc(activityIconNames[k])+'">'+ico(k)+'</span>').join("")+'</div>':"";
}
function activityRow(a,available){
 const vs=available?a.variants.filter(v=>v.available):a.variants;
 return '<div class="activity-row '+(!available?'locked':'')+'" role="button" tabindex="0" data-action="activity" data-value="'+esc(a.id)+'"><div class="row"><h3>'+esc(a.title)+'</h3><span class="time" aria-label="'+(available?'Buka aktivitas':'Terkunci')+'">'+(available?'›':ico("lock"))+'</span></div><p class="flavor">'+esc(opportunity(a,narr(a.id)))+'</p>'+(available&&a.id!=="move"?'<div class="summary">'+overview(vs)+'</div>':"")+'</div>';
}
function activityList(activities){
 const active=activities.filter(a=>a.variants.some(v=>v.available)),locked=activities.filter(a=>!a.variants.some(v=>v.available));
 const ordered=[...active.filter(a=>a.id!=="move"),...active.filter(a=>a.id==="move")];
 return '<section class="available-activities" aria-label="Aktivitas tersedia">'+ordered.map(a=>activityRow(a,true)).join("")+'</section>'+(locked.length?'<section class="unavailable-activities" aria-label="Aktivitas belum tersedia"><p class="unavailable-label">Belum tersedia</p>'+locked.map(a=>activityRow(a,false)).join("")+'</section>':"");
}

function outcomeText(l){let n=narr(l.activity_id,l.origin)?.outcome;if(!n)return '';let k=l.battle?.outcome?.toLowerCase();if(l.caught)k="caught";if(l.activity_id==='duel'&&l.recruited?.length)k='recruitment_complete';if(l.activity_id==='escort')k=state().location==='15'?'river':'bandit';return n[k]||n.default||''}
function showOutcome(){modal={type:'outcome'};let l=state().last;show(l.title,storyText(outcomeText(l))+feedback(), 'Lanjutkan',false,false)}

function feedback(){let l=state().last;if(!l)return "";let html='<div class="feedback" role="status"><h3>'+esc(l.title)+'</h3>'+ (l.messages||[]).map(x=>'<p>'+esc(x)+'</p>').join("");if(l.time!==undefined)html+='<small>'+(l.time?"1 Time":"RUSH")+'</small>';if(amt(l.cost))html+='<p>− '+richAmt(l.cost)+'</p>';if(amt(l.gain))html+='<p>+ '+richAmt(l.gain)+'</p>';if(l.exchange)html+='<p>Perubahan: '+amt(l.exchange)+'</p>';if(l.removed?.length)html+='<p>Ditinggalkan: '+l.removed.map(x=>esc(cardName(x))).join(", ")+'</p>';if(l.weapon_loss)html+='<p>− '+l.weapon_loss+' Weapon</p>';if(l.recruited?.length)html+='<p>Bergabung: '+l.recruited.map(x=>esc(cardName(x))).join(", ")+'</p>';if(l.deed)html+='<div class="deed-notice '+esc(l.deed)+'"><b>'+ico("check")+(l.deed==="good"?"Good Deed":"Bad Deed")+' diperoleh</b><p>Efek Potion saat ini: '+esc(potionEffects(state()))+'</p><small>Lihat Deeds di Party untuk detail.</small></div>';if(l.rolls)html+='<div class="dice">'+l.rolls.map(n=>'<span class="die">'+n+'</span>').join("")+'</div>';if(l.battle)html+='<p><b>'+l.battle.outcome+'</b> · '+l.battle.totals.join(" : ")+'</p><button data-action="result">Lihat hasil Arena</button>';return html+'</div>'}
function summary(v,aid){return decision(v,aid,true)}
// Reusable, read-only composition statistics. Categories count distinct Class;
// distributions count each Class exactly once. No battle logic or save schema changes.
const roleTypes=["Tank","Melee","Agility","Ranged","Magic","Support"];
const skillTypes=["Powerup","Silence","Protect","Law","Copy","Passive"];
function composition(groups){
 const all=groups.flatMap(g=>g.ids.map(id=>byId[id]));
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
 return defs.map(d=>({title:d.title,rows:d.labels.map(label=>({label,counts:groups.map(g=>g.ids.reduce((n,id)=>n+Number(d.test(byId[id],label)),0))}))}));
}
function compositionMarkup(groups,total=9){
 const layered=groups.length>1,denom=Math.max(total,1);
 return '<div class="composition"><div class="composition-legend">'+groups.map(g=>'<span><i class="stat-key '+esc(g.kind)+'"></i>'+esc(g.label)+' <b>'+g.ids.length+'</b></span>').join("")+'</div><div class="class-track" aria-label="'+esc(groups.map(g=>g.label+" "+g.ids.length).join(", "))+'">'+groups.map(g=>Array.from({length:g.ids.length},()=>'<span class="'+esc(g.kind)+'"></span>').join("")).join("")+'</div><div class="stats-grid">'+composition(groups).map(section=>'<section class="stat-section"><h3>'+esc(section.title)+'</h3>'+section.rows.map(r=>{const sum=r.counts.reduce((a,b)=>a+b,0);return '<div class="stat-row"><span>'+esc(r.label)+'</span><div class="stat-track" aria-hidden="true">'+r.counts.map((n,i)=>'<span class="'+esc(groups[i].kind)+'" style="width:'+100*n/denom+'%"></span>').join("")+'</div><b class="stat-count" aria-label="'+esc(groups.map((g,i)=>g.label+" "+r.counts[i]).join(", "))+'">'+(layered?r.counts[0]+"/"+sum:sum)+'</b></div>'}).join("")+'</section>').join("")+'</div><p class="muted stat-note">'+(layered?'Angka menunjukkan Party / total Class pada kategori. Warna membedakan Party, kandidat, dan kartu yang ditinggalkan.':'Satu Class dapat memiliki beberapa Role atau Skill.')+'</p></div>';
}
function partyGroups(s){return [{kind:"owned",label:"Party",ids:s.party},{kind:"candidate",label:"Recruitment Pool",ids:s.pool},...(s.removed.length?[{kind:"removed",label:"Ditinggalkan",ids:s.removed}]:[])]}
let setupStage="prologue",setupView="cards",setupSeed=null,setupPreview=null,advanced=false;
function saveSetup(){try{localStorage.setItem(setupKey,JSON.stringify({deck:[...deck],seed:setupSeed,stage:setupStage,view:setupView}));return true}catch(e){alert("Progres onboarding gagal disimpan. Jangan tutup halaman.");return false}}
function clearSetup(){try{localStorage.removeItem(setupKey)}catch(e){}}
function setupTabs(){return '<div class="journal-switch setup-tabs"><button data-action="setup-tab" data-value="cards" aria-pressed="'+(setupView==="cards")+'">Kartu</button><button data-action="setup-tab" data-value="stats" aria-pressed="'+(setupView==="stats")+'">Statistik</button></div>'}
function renderSetup(){
 $("adventure-floating").hidden=true;$("primary-nav").hidden=true;main.classList.remove("detail-view");data=null;tab="adventure";adventureScroll=0;partyScroll=0;journalScroll=0;journalReturn="adventure";journalMember="";journalMode="logbook";main.classList.remove("hidden");$("header").classList.add("hidden");
 const intro='<p class="eyebrow">Renathea Adventure · playtest v0.8.2</p>';
 if(setupStage==="prologue"){
 main.innerHTML=intro+'<section class="story"><h1>The Last Tribute</h1><p>Setiap bulan desa menyerahkan ternak kepada sang naga. Kini kandang telah kosong, dan naga menuntut manusia.</p><p>Di antara warga dan pengelana, masih ada mereka yang bersedia menghadapi sang naga.</p></section><button id="random" class="primary setup-wide" data-action="shuffle-nine">Kocok 9 Class</button><p class="muted">Sembilan Class akan menjadi calon anggota rombonganmu.</p>';
 return}
 if(setupStage==="reveal"&&setupPreview){
 const s=setupPreview.state;
 main.innerHTML=intro+'<section class="story"><p class="eyebrow">Party awal</p><h1>Tiga Pengembara</h1><p>Tiga pengembara bersepakat menghadapi sang naga. Mereka menuju balai desa untuk mencari tahu apa yang dapat dilakukan.</p></section><div class="row"><h2>Party · '+s.party.length+'/9 Class</h2><span class="muted">'+s.pool.length+' kandidat</span></div>'+setupTabs()+(setupView==="stats"?compositionMarkup(partyGroups(s)):'<div class="party-cards">'+grid(s.party)+'</div><h2 class="section">Recruitment Pool · '+s.pool.length+'</h2>'+grid(s.pool))+'<div class="setup-actions"><button id="enter-hall" class="primary setup-wide" data-action="enter-hall">Masuk ke Balai Desa</button><small>Petualangan dimulai dengan Time 0/15.</small></div>';
 return}
 main.innerHTML=intro+'<section class="story"><p class="eyebrow">Persiapan</p><h1>Calon Rombongan</h1><p>Sembilan Class memiliki kemampuan berbeda. Tiga di antaranya akan memulai perjalanan; sisanya dapat direkrut.</p></section><div class="setupbar"><div class="row"><b id="deck-count">'+deck.size+'/9 Class</b><button id="random" data-action="shuffle-nine">Kocok Ulang</button></div>'+setupTabs()+'</div><div id="setup-selection"></div><div class="setup-actions"><button id="start" class="primary setup-wide" data-action="draw-three" '+(deck.size!==9?'disabled':'')+'>Ambil 3 Class Acak</button><small>Setelah diambil, Party awal tidak dapat dikocok ulang.</small></div><details id="advanced-setup" class="section" '+(advanced?'open':'')+'><summary>Opsi lanjutan</summary><p class="muted">Pilih Class sendiri atau uji Battle di luar petualangan.</p><div class="row"><input id="search" type="search" placeholder="Cari Class, Role, Skill" aria-label="Cari Class"><select id="poolfilter" aria-label="Pool"><option value="">Semua Pool</option><option>1</option><option>2</option></select></div><div id="catalog" class="grid section"></div><div class="row"><button data-action="debug" data-value="woods">Hutan Gelap</button><button data-action="debug" data-value="witch">Penyihir</button></div></details>';
 function draw(){const ids=[...deck];$("deck-count").textContent=deck.size+"/9 Class";$("start").disabled=deck.size!==9;$("setup-selection").innerHTML=setupView==="stats"?compositionMarkup([{kind:"owned",label:"Class terpilih",ids}],9):grid(ids);if($("advanced-setup").open){let q=$("search").value.toLowerCase(),p=$("poolfilter").value;$("catalog").innerHTML=cards.filter(c=>(!p||c.pool==p)&&[c.name,...c.roles,...c.skills].join(" ").toLowerCase().includes(q)).map(c=>card(c,{action:"deck",value:c.id,selected:deck.has(c.id)})).join("")}else $("catalog").innerHTML="";$("advanced-setup").querySelectorAll('[data-action="debug"]').forEach(b=>b.disabled=deck.size!==9)}
 window.drawDeck=draw;$("search").oninput=draw;$("poolfilter").onchange=draw;$("advanced-setup").ontoggle=()=>{advanced=$("advanced-setup").open;draw()};draw();
}
function shuffleNine(){if(setupStage==="reveal")return;deck=new Set(shuffle(cards).slice(0,9).map(c=>c.id));setupStage="deck";setupSeed=null;setupPreview=null;saveSetup();renderSetup();$("random")?.focus({preventScroll:true})}
async function revealParty(){
 if(deck.size!==9)return;
 await run(async()=>{if(setupSeed===null)setupSeed=crypto.getRandomValues(new Uint32Array(1))[0];setupStage="reveal";saveSetup();setupPreview=await rpc("new",{deck:[...deck],seed:setupSeed});setupView="cards";saveSetup();renderSetup();window.scrollTo(0,0);$("enter-hall")?.focus({preventScroll:true})})
}
function enterHall(){if(!setupPreview)return;const d=setupPreview;setupPreview=null;if(setData(d))clearSetup();window.scrollTo(0,0)}
async function resumeSetup(){
 let raw=null;try{raw=localStorage.getItem(setupKey)}catch(e){}
 if(raw){try{const d=JSON.parse(raw);if(!Array.isArray(d.deck)||d.deck.length>9||new Set(d.deck).size!==d.deck.length||!d.deck.every(id=>byId[id]))throw Error("Draft tidak valid");deck=new Set(d.deck);setupView=d.view==="stats"?"stats":"cards";setupStage="deck";if(d.stage==="reveal"&&deck.size===9&&Number.isInteger(d.seed)){setupSeed=d.seed;setupStage="reveal";setupPreview=await rpc("new",{deck:[...deck],seed:setupSeed})}}catch(e){clearSetup();deck.clear();setupStage="prologue";setupSeed=null;setupPreview=null}}
 renderSetup();
}
async function startRun(debug=null){if(deck.size!==9){alert("Pilih 9 Class.");return}if(!debug){await revealParty();return}await run(async()=>{if(setData(await rpc("new",{deck:[...deck],seed:crypto.getRandomValues(new Uint32Array(1))[0],debug})))clearSetup();tab="adventure";render()})}
function requestRestart(){modal={type:"restart-confirm"};show("Mulai Petualangan Baru",'<p>Petualangan yang sedang berlangsung akan berakhir dan progres tersimpan akan diganti. Tindakan ini tidak dapat dibatalkan.</p><div class="session-menu"><button data-action="restart-cancel">Batal</button><button class="primary restart-confirm" data-action="restart-confirm">Akhiri dan mulai baru</button></div>',null);sheet.scrollTop=0;sheet.querySelector('[data-action="restart-cancel"]')?.focus({preventScroll:true})}
function newAdventure(){if(modal?.type!=="restart-confirm")return;try{localStorage.removeItem(key);localStorage.removeItem(setupKey)}catch(e){alert("Progres tidak dapat dihapus.");return}deck.clear();setupStage="prologue";setupView="cards";setupSeed=null;setupPreview=null;advanced=false;close();renderSetup();window.scrollTo(0,0)}
function partyContent(s){return '<section class="party-cards">'+grid(s.party)+'</section><details class="party-statistics section"><summary>Statistik komposisi</summary>'+compositionMarkup(partyGroups(s))+'</details><h2 class="section">Recruitment Pool · '+s.pool.length+'</h2>'+(s.pool.length?grid(s.pool):'<p class="muted">Tidak ada kandidat tersisa.</p>')+(s.removed.length?'<h2 class="section">Kartu ditinggalkan · '+s.removed.length+'</h2>'+grid(s.removed):"")+deedsPanel(s)}
function openParty(){if(!data||sheet.open)return;const s=state();modal={type:"party"};show("Party · "+s.party.length+"/9",partyContent(s),null);sheet.scrollTop=0}
function resourcesPage(s){return '<section class="resources-page"><p class="eyebrow">The Last Tribute</p><h1>Resources</h1><section class="resource-detail"><h2>Bekal</h2>'+Object.entries(s.inventory).map(([k,v])=>'<button class="resource-detail-row" data-action="help" data-value="'+k+'"><span>'+ico(k)+' '+esc(resourceLabel(k))+'</span><b>'+v+'</b></button>').join("")+'</section><div class="row section"><h2>Party · '+s.party.length+'/9</h2><button id="party-open" class="party-access '+alignment(s)+'" data-action="party-open" aria-haspopup="dialog" aria-label="Buka detail Party '+s.party.length+' anggota">Detail ›</button></div>'+partyContent(s)+'</section>'}
function openSessionMenu(){if(sheet.open)return;modal={type:"menu"};show("Menu",'<div class="session-menu"><button data-action="journal-open">Journey Journal</button><button data-action="session-guide">Panduan bermain</button><button data-action="restart">Mulai Petualangan Baru</button></div><p class="muted">Renathea Adventure · v0.8.2</p>',null);sheet.scrollTop=0}
function openSessionGuide(){modal={type:"menu-guide"};show("Panduan bermain",'<p>Role membuka kesempatan dalam aktivitas. Skill dan Raw Power membantu dalam Battle.</p><p>Party terdiri dari Class yang sudah bergabung. Recruitment Pool berisi kandidat yang belum bergabung.</p><div class="session-menu">'+Object.keys(help).map(k=>'<button data-action="help" data-value="'+esc(k)+'">'+esc(help[k][0])+'</button>').join("")+'</div>',null);sheet.scrollTop=0}
let adventureScroll=0;
const alignment=s=>s.deeds.good===s.deeds.bad?"neutral":s.deeds.good?"good":"bad";
const potionEffects=s=>alignment(s)==="good"?"Protect saja":alignment(s)==="bad"?"Silence saja":"Protect dan Silence";
const help={
 gold:["Gold","Keping emas sebagai alat tukar. Gunakan Gold untuk berbagai transaksi."],
 potion:["Potion","Ramuan dengan kekuatan magis. Gunakan 1 Potion untuk Silence atau Protect satu kartu saat Battle."],
 information:["Information","Kabar, petunjuk, dan pengetahuan. Information dapat membuka berbagai kesempatan."],
 weapon:["Weapon","Perlengkapan tempur yang dibawa Party. Setiap Weapon menambah 3 Power saat Battle dan tidak habis digunakan."],
 time:["Time","Menunjukkan Time yang sudah digunakan. Aktivitas biasanya memakan 1 Time; RUSH tidak menambah Time. Jika mencapai 15 Time, permainan berakhir sebelum efek aktivitas dijalankan."]
};
function showHelp(k){if(!help[k])return;modal={type:"help"};show(help[k][0],'<p>'+esc(help[k][1])+'</p>'+(k==="potion"?'<p><b>Efek saat ini:</b> '+esc(potionEffects(state()))+'</p>':''),null)}
function deedsPanel(s){return '<section class="deeds-panel"><h2>Deeds</h2>'+["good","bad"].map(k=>'<div class="deed-row '+(s.deeds[k]?k:"unowned")+'"><span>'+ico(s.deeds[k]?"check":"cross")+(k==="good"?"Good Deed":"Bad Deed")+'</span><b>'+(s.deeds[k]?"Dimiliki":"Belum dimiliki")+'</b></div>').join("")+'<p class="deed-effect"><b>Efek Potion:</b> '+esc(potionEffects(s))+'</p><p class="muted">Good dan Bad Deed dapat dimiliki sekaligus. Keduanya juga memengaruhi syarat aktivitas tertentu.</p></section>'}
let journalScroll=0,journalMember="",journalMode="logbook",journalRequest=0;
function logbookMarkup(book){
 const blocks=book.blocks.map((b,i)=>((i===0||book.blocks[i-1].region!==b.region)?'<h2 class="logbook-region">'+esc(b.region)+'</h2>':"")+'<article class="logbook-beat '+(b.major?"major":"")+'"><p class="journal-meta">Time '+b.start+(b.end!==b.start?"–"+b.end:"")+'</p><p>'+esc(b.text)+'</p></article>').join("");
 const ending=book.status==="segment_complete"?"Kami mencapai sungai. Perjalanan menuju sarang naga belum berakhir.":book.status==="game_over"?"Perjalanan kami berakhir.":book.status==="debug_complete"?"Sesi uji selesai.":"Perjalanan masih berlangsung.";
 return '<div class="logbook-prose">'+(book.premise?'<p class="logbook-premise">'+esc(book.premise)+'</p>':"")+'<p>'+esc((book.partial?"Pada awal catatan, rombongan berada di ":"Kami memulai perjalanan di ")+book.start+". "+book.members.join(", ")+".")+'</p>'+blocks+'<section class="logbook-end"><h2>'+esc(book.location)+'</h2><p>'+esc(ending)+'</p><p class="journal-meta">Time '+book.elapsed+' · '+book.party_count+' anggota · '+book.removed_count+' ditinggalkan</p></section></div>';
}
async function loadLogbook(){const token=++journalRequest;try{const b=await rpc("logbook",{state:state()});if(token===journalRequest&&tab==="journal"&&journalMode==="logbook"&&$("logbook-content"))$("logbook-content").innerHTML=logbookMarkup(b)}catch(e){if(token===journalRequest&&$("logbook-content"))$("logbook-content").innerHTML='<p class="muted">Logbook tidak dapat dibuka. Riwayat aktivitas tetap tersedia.</p>'}}
function drawJournal(){main.innerHTML=renderJournal();if(journalMode==="history")$("journal-member").onchange=journalFilter;else loadLogbook()}
function memberName(id){const identity=state().identities?.[id];return identity?identity+" · "+cardName(id):cardName(id)}
function eventProse(e){
 if(e.kind==="timeout")return epilogue({elapsed:e.elapsed,location:e.origin}).text;
 if(e.kind==="route")return e.origin===e.destination?"Kalian memilih tetap di tempat.":"Kalian melanjutkan perjalanan ke "+name(e.destination)+".";
 if(e.kind==="recruit")return "Rekan yang dipilih bergabung dengan rombongan.";
 const n=narr(e.activity_id,e.origin)?.outcome;
 if(e.caught)return n?.caught||"Kalian tertangkap mencuri.";
 if(e.activity_id==="escort")return n?.[e.destination==="15"?"river":"bandit"]||"";
 if(e.activity_id==="move")return "Kalian meninggalkan "+name(e.origin)+" menuju "+name(e.destination)+".";
 if(e.pending&&e.activity_id==="unmarked-trail")return "Kalian menemukan beberapa petunjuk jalan.";
 if(e.pending&&!e.battle)return "";
 return n?.[e.battle?.outcome?.toLowerCase()]||n?.default||"";
}
function eventRow(e){
 const title=e.kind==="timeout"?"Too Late":e.kind==="route"?"Pilihan perjalanan":e.kind==="recruit"?"Recruitment":e.title;
 const notes=[];
 if(e.battle)notes.push("Battle · "+e.battle.outcome+" · "+e.battle.totals.join(" : "));
 if(e.rolls?.length)notes.push("Dadu: "+e.rolls.join(", "));
 if(e.recruited?.length)notes.push("Bergabung: "+e.recruited.map(memberName).join(", "));
 if(e.removed?.length)notes.push("Ditinggalkan: "+e.removed.map(memberName).join(", "));
 if(e.deed)notes.push(e.deed==="good"?"Good Deed":"Bad Deed");
 const delta=Object.entries(e.delta||{}).filter(([,v])=>v).map(([k,v])=>'<span class="amount">'+ico(k)+(v>0?"+":"−")+Math.abs(v)+" "+esc(resourceLabel(k))+"</span>").join(" · ");
 const route=e.destination!==e.origin?'<p class="journal-route">'+esc(name(e.origin))+' → '+esc(name(e.destination))+'</p>':"";
 return '<article class="journal-entry" data-revision="'+e.revision+'"><p class="journal-meta">Time '+e.elapsed+(e.elapsed===e.elapsed_before&&e.kind==="activity"?' · RUSH':'')+' · '+esc(name(e.origin))+'</p><h3>'+esc(title)+'</h3>'+storyText(eventProse(e))+route+notes.map(x=>'<p class="journal-note">'+esc(x)+'</p>').join("")+(delta?'<p class="journal-delta">'+delta+'</p>':"")+'</article>';
}
function renderJournal(){
 const m=memory(),s=state(),filter=journalMember;
 const nav='<div class="journal-switch"><button data-action="journal-mode" data-value="logbook" aria-pressed="'+(journalMode==="logbook")+'">Logbook</button><button data-action="journal-mode" data-value="history" aria-pressed="'+(journalMode==="history")+'">Activity History</button></div>';
 if(journalMode==="logbook")return '<button id="journal-back" class="back-link" data-action="journal-back">‹ Kembali ke Adventure</button><section class="journal"><p class="eyebrow">The Last Tribute</p><h1>Journey Journal</h1>'+journey(s)+nav+(s.debug?'<p class="muted">Catatan sesi uji Battle.</p>':"")+(m.partial?'<p class="journal-legacy">Catatan sebelum pembaruan tidak tersedia.</p>':"")+'<div id="logbook-content" aria-live="polite"><p class="muted">Menyusun catatan…</p></div></section>';
 const events=m.events.filter(e=>!filter||e.recruited?.includes(filter)||e.removed?.includes(filter)||e.battle?.participants?.includes(filter));
 const known=[...new Set([...m.start.party,...m.events.flatMap(e=>e.recruited||[]),...s.party,...s.removed])];
 return '<button id="journal-back" class="back-link" data-action="journal-back">‹ Kembali ke Adventure</button><section class="journal"><p class="eyebrow">The Last Tribute</p><h1>Journey Journal</h1>'+journey(s)+nav+(s.debug?'<p class="muted">Catatan sesi uji Battle, terpisah dari petualangan.</p>':"")+(m.partial?'<p class="journal-legacy">Save lama: catatan dimulai dari progres yang tersedia. Kejadian sebelum itu tidak direkonstruksi.</p>':"")+'<label class="journal-filter">Riwayat anggota <select id="journal-member"><option value="">Seluruh rombongan</option>'+known.map(id=>'<option value="'+esc(id)+'" '+(id===filter?"selected":"")+'>'+esc(memberName(id))+'</option>').join("")+'</select></label>'+(!filter||m.start.party.includes(filter)?'<article class="journal-entry"><p class="journal-meta">Time '+m.start.elapsed+' · '+esc(name(m.start.location))+'</p><h3>'+(m.partial?"Awal catatan":s.debug?"Uji Battle":"The Journey Begins")+'</h3><p>'+esc(m.partial?"Rombongan pada awal catatan:":"Rombongan memulai perjalanan:")+' '+esc(m.start.party.map(memberName).join(", "))+'.</p></article>':"")+events.map(eventRow).join("")+(!events.length&&filter?'<p class="muted">Belum ada kejadian individual lain yang tercatat.</p>':"")+'</section>';
}
function journalFilter(e){journalMember=e.target.value;main.innerHTML=renderJournal();$("journal-member").onchange=journalFilter;$("journal-member").focus({preventScroll:true})}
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
 const focusId=next==="adventure"?"story-tab":next==="journal"?"journal-back":"resources-tab";
 $(focusId)?.focus({preventScroll:true});
}
let journalReturn="adventure";
function navigateJournal(open){if(open){if(tab!=="journal")journalReturn=tab;navigateView("journal")}else navigateView(journalReturn==="resources"?"resources":"adventure")}
function navigateParty(open){if(open)openParty();else close()}
function journey(s){
 const p=Number(s.location),regions=[{label:"Village",start:1,end:10},{label:"Forest",start:11,end:14},{label:"River",start:15,end:15},{label:"Beyond River",start:16,end:30}];
 const region=regions.find(r=>p>=r.start&&p<=r.end);
 return '<section class="journey" aria-label="Posisi perjalanan, halaman '+p+' dari rencana 30 halaman; '+visited().size+' lokasi dikunjungi'+(s.debug?', Uji Battle':'')+'"><div class="journey-label"><span>Perjalanan</span><b>Page '+p+'/30 · '+esc(region?.label||"")+'</b></div><div class="journey-track" aria-hidden="true">'+regions.map(r=>'<div class="journey-group '+(r.start>15?'future':'')+'" style="flex:'+(r.end-r.start+1)+'"><div class="journey-region">'+Array.from({length:r.end-r.start+1},(_,i)=>'<span class="'+(r.start+i===p?'current':visited().has(String(r.start+i).padStart(2,'0'))?'visited':'unvisited')+'"></span>').join("")+'</div><span class="region-name">'+(r.start===15?'':r.label)+'</span></div>').join("")+'</div></section>';
}
function render(){let s=state();$("adventure-floating").hidden=tab!=="journal";$("primary-nav").hidden=tab==="journal";$("story-tab").setAttribute("aria-current",tab==="adventure"?"page":"false");$("resources-tab").setAttribute("aria-current",tab==="resources"?"page":"false");main.classList.toggle("detail-view",tab==="journal");$("header").classList.remove("hidden");main.classList.remove("hidden");$("header").innerHTML='<div class="headrow"><span class="eyebrow">The Last Tribute</span><div class="head-controls"><button class="head-time" data-action="help" data-value="time" aria-label="Time '+s.elapsed+' dari 15, lihat penjelasan">'+'Time '+s.elapsed+'/15</button><button id="session-menu" class="menu-access" data-action="session-menu" aria-label="Menu permainan">☰</button></div></div>';
if(tab==="journal"){drawJournal();return}
if(tab==="resources"){main.innerHTML=resourcesPage(s);return}
main.innerHTML='<section class="story"><p class="eyebrow">'+(s.debug?"Uji Battle":s.location==="15"?"The River":s.location<="10"?"The Village":"The Forest")+'</p><h1>'+esc(data.location)+(revisited(s)?'<span class="page-memory" title="Pernah dikunjungi" aria-label="Pernah dikunjungi">'+ico('bookmark')+'</span>':'')+'</h1><p>'+esc(data.story)+'</p></section>'+(s.status!=="active"?feedback():"");
if(s.status==="game_over"){const ending=epilogue(s);main.innerHTML+='<section class="notice epilogue"><p class="eyebrow">Game Over</p><h2>'+esc(ending.title)+'</h2>'+storyText(ending.text)+'<button data-action="journal-open" class="journal-end">Lihat perjalanan kalian</button><button data-action="restart">Mulai lagi</button></section>';return}
if(s.status!=="active"){main.innerHTML+='<section class="notice"><h2>'+({game_over:"Game Over",checkpoint:"Checkpoint tercapai",segment_complete:"Tepi Sungai tercapai",debug_complete:"Uji Battle selesai"}[s.status])+'</h2><p>'+ (s.status==="checkpoint"?"Bagian berikutnya belum tersedia. Progres tetap tersimpan.":s.status==="segment_complete"?"Kalian telah meninggalkan hutan. Petualangan belum berakhir.":s.status==="debug_complete"?"Hasil ini terpisah dari perjalanan normal.":"Perjalanan berakhir.")+'</p><button data-action="restart">Mulai lagi</button></section>';return}
if(s.pending){main.innerHTML+='<section class="notice"><h2>'+esc(s.pending.title||"Hasil Recruitment")+'</h2><p>Selesaikan pilihan lanjutan.</p><button class="primary" data-action="pending">Lanjutkan</button></section>';return}
main.innerHTML+=activityList(data.activities)}

function close(){modal=null;sheet.close()}
function show(title,html,confirm,disabled=false,cancel=true){const active=document.activeElement, restore=sheet.open&&sheet.contains(active)&&active.dataset.action?{action:active.dataset.action,value:active.dataset.value}:null;const scroll=sheet.scrollTop;sheet.innerHTML='<div class="sheethead"><h2 id="sheet-title">'+esc(title)+'</h2>'+(cancel?'<button data-action="close" aria-label="Tutup">×</button>':'')+'</div>'+html+'<div id="modal-error" class="error" role="alert"></div><div class="sheetfoot">'+(confirm?'<button class="primary" data-action="confirm" '+(disabled?"disabled":"")+'>'+esc(confirm)+'</button>':'')+'</div>';if(!sheet.open)sheet.showModal();else if(restore){const next=[...sheet.querySelectorAll('[data-action]')].find(el=>el.dataset.action===restore.action&&el.dataset.value===restore.value&&!el.disabled);if(next){next.focus({preventScroll:true});sheet.scrollTop=scroll}}}
function lockedDetails(v){return summary(v,modal?.aid||"")}
function openActivity(a){let i=a.variants.findIndex(v=>v.available);if(i<0){modal={type:'locked',aid:a.id};let n=narr(a.id);show(a.title,storyText((a.variants[0]?.tracker?.limit!=null&&a.variants[0].tracker.used>=a.variants[0].tracker.limit)||performed(a.id)?opportunity(a,n):n?.obstacle?.default||a.flavor||'')+'<div class="locked-details">'+a.variants.map(v=>(a.variants.length>1?'<strong class="decision-variant">'+esc(v.label)+'</strong>':'')+lockedDetails(v)).join('')+'</div>',null);return}modal={type:"activity",a,index:i,inputs:{},deploy:[],potions:[],stage:"form"};initVariant()}
async function initVariant(){let m=modal,v=m.a.variants[m.index];m.inputs={destination:v.move?.length===1?v.move[0]:null,count:1,exchange:v.exchange?.map(()=>0),selection:[],recruit:[],bonus:false,free_bonus:false,rush:false};m.deploy=[];m.potions=[];m.stage=v.battle?"deploy":"form";m.inspect=null;if(v.battle){await run(async()=>{m.inspect=await rpc("inspect",{state:state(),aid:m.a.id,index:m.index});if(modal===m)drawModal()})}else {let needs=m.a.variants.length>1||v.recruit&&!v.random||v.repeat||v.exchange||v.optional||v.move?.length>1||v.can_rush||v.dice_route;drawModal()}}
// Read-only projection of known input costs; never resolves a battle or consumes RNG.
function consequence(m){
 const s=state(),v=m.a.variants[m.index],i=m.inputs,cost={},gain={},notes=[];
 const add=(target,amounts,mult=1)=>{for(const [k,n] of Object.entries(amounts||{}))target[k]=(target[k]||0)+n*mult};
 const t=i.rush&&v.can_rush?0:v.time;
 const left=15-s.elapsed,after=left-t;
 if(after<=0)return {valid:true,html:'<div class="consequence danger" role="status"><b>'+ico("time")+'Time: '+s.elapsed+'/15 → 15/15</b><p>Game Over — biaya, reward, perpindahan, dan Battle tidak dijalankan.</p></div>'};
 let valid=true,issues=[];
 add(cost,v.cost);if(v.crime_attempt){notes.push(crimeText(v)+" Reward hanya jika berhasil.");}else add(gain,v.gain);
 if(i.rush&&v.can_rush)add(cost,{information:1});
 if(i.free_bonus&&v.optional_free)add(gain,v.optional_free);
 if(i.bonus&&v.optional&&v.optional_available){add(cost,v.optional.cost);add(gain,v.optional.gain)}
 if(v.repeat){const n=i.count;valid&&=Number.isInteger(n)&&n>=1&&n<=v.nmax;if(valid)add(cost,v.repeat.cost,n);else issues.push("Pilih jumlah 1–"+v.nmax+".");if(v.repeat.kind==="hire"&&valid)notes.push(n+" kartu acak bergabung");if(v.repeat.kind==="dice")notes.push("Reward ditentukan hasil dadu");}
 if(v.exchange){const delta={};v.exchange.forEach((r,k)=>{const n=i.exchange[k];if(!Number.isInteger(n)||n<0||(r.max!=null&&n>r.max)){valid=false;issues.push(r.label+": jumlah tidak valid"+(r.max!=null?" (maks. "+r.max+")":"")+".");}if(Number.isInteger(n)&&n>=0)add(delta,r.delta,n)});for(const [k,n] of Object.entries(delta)){if(n<0)add(cost,{[k]:-n});if(n>0)add(gain,{[k]:n})}if(!Object.values(delta).some(n=>n!==0)){valid=false;issues.push("Pilih transaksi yang mengubah bekal.");}}
 if(v.selection){const x=v.selection,n=i.selection.length;if(n<x.min||n>x.max){valid=false;issues.push("Pilih "+(x.min===x.max?x.min:x.min+"–"+x.max)+" anggota "+(x.kind==="toll"?"yang ikut":"yang ditinggalkan")+".");}if(x.kind==="toll"){add(cost,{gold:n*x.gold_per});if(n){notes.push("Party: "+s.party.length+" → "+n);const removed=s.party.filter(id=>!i.selection.includes(id));if(removed.length)notes.push("Ditinggalkan: "+removed.map(cardName).join(", "))}}else{if(x.weapon_loss)add(cost,{weapon:x.weapon_loss});notes.push("Kartu ditinggalkan: "+n+" / "+x.max+(n?" · "+i.selection.map(cardName).join(", "):""))}}
 if(v.recruit&&!v.repeat){if(v.random)notes.push("1 kartu acak bergabung");else if(i.recruit.length===1)notes.push(cardName(i.recruit[0])+" bergabung");else {valid=false;issues.push("Pilih 1 anggota yang akan direkrut.");}}
 if(v.battle){add(cost,{potion:m.potions.length});notes.push("Hasil Battle, bonus, dan konsekuensi kemenangan/kekalahan belum diketahui.")}
 if(v.deed)notes.push((v.deed==="good"?"Good Deed":"Bad Deed")+(v.crime_attempt?" jika berhasil":""));
 if(v.dice_route)notes.push("Tujuan ditentukan hasil dadu"+(v.dice_choice?" dan pilihan kalian":""));
 else if(v.followup)notes.push("Lanjutkan ke Exit the Woods; pilihan berikutnya mungkin membutuhkan Information.");
 else if(v.move&&!v.battle&&i.destination)notes.push("Tujuan: "+destinationLabel(i.destination,m.a.id));
 else if(v.move&&!v.battle){valid=false;issues.push("Pilih tujuan perjalanan.");}
 let rows=[];
 for(const k of Object.keys(s.inventory)){const c=cost[k]||0,g=gain[k]||0;if(!c&&!g)continue;const before=s.inventory[k],next=before-c+g;const enough=c<=before||!!v.exchange&&next>=0;valid&&=enough;if(!enough)issues.push("Kurang "+(v.exchange?-next:c-before)+" "+resourceLabel(k)+".");rows.push('<div class="consequence-resource'+(enough?'':' insufficient')+'"><span>'+ico(k)+esc(resourceLabel(k))+'</span><b>'+before+' → '+next+'</b><small>'+(c?'−'+c:'')+(c&&g?' / ':'')+(g?'+'+g:'')+'</small></div>')}
 const title='<div class="consequence-title"><b>Sebelum konfirmasi</b><span>'+ico(t?'time':'rush')+(t?'Time '+s.elapsed+'/15 → '+(s.elapsed+t)+'/15':'RUSH · Time '+s.elapsed+'/15')+'</span></div>';
 return {valid,html:'<div class="consequence" role="status">'+title+rows.join("")+notes.map(n=>'<p>'+esc(n)+'</p>').join("")+issues.map(x=>'<p class="error">'+esc(x)+'</p>').join("")+'</div>'};
}
function refreshConsequence(){const el=$("consequence-preview");if(!el||modal?.type!=="activity")return;const p=consequence(modal);el.innerHTML=p.html;const confirm=sheet.querySelector('[data-action="confirm"]');if(confirm)confirm.disabled=!!modal.baseDisabled||!p.valid}
function arenaBreakdown(b,i){if(!Array.isArray(b.subtotal)||!Array.isArray(b.weapon_bonus))return '<p class="muted">Detail modifier tidak tersimpan pada hasil Battle lama.</p>';const subtotal=b.subtotal[i],weapon=b.weapon_bonus[i],adjust=b.totals[i]-subtotal-weapon;return '<p class="muted">Subtotal kartu: '+subtotal+(weapon?' · Weapon: +'+weapon:'')+(adjust?' · Penyesuaian Total Power: '+(adjust>0?'+':'')+adjust:'')+'</p>'}
function drawModal(){let m=modal;if(!m)return;if(m.type==="pending"){let p=state().pending;if(p.kind==="route"){show(p.title,feedback()+p.choices.map((r,i)=>'<button class="option '+(m.selected.includes(i)?"selected":"")+'" aria-pressed="'+(m.selected.includes(i))+'" data-action="pending-route" data-value="'+i+'">'+esc(r.destination?(p.title==="Exit the Woods"?destinationLabel(r.destination,"exit","13"):diceLabel(r.destination,state().last?.activity_id)):"Tetap di sini")+(amt(r.cost)?" · "+amt(r.cost):"")+'</button>').join(""),"Lanjutkan",m.selected.length!==1,false);return}show("Hasil Recruitment",'<p>Pilih '+state().pending.count+' kartu.</p>'+grid(state().pending.choices,"pending-select",m.selected),"Lanjutkan",m.selected.length!==state().pending.count,false);return}if(m.type==="result"){let b=state().last.battle;show("Hasil Arena",'<div class="two">'+b.teams.map((team,i)=>'<div><p class="eyebrow">'+(i?"Lawan":"Kamu")+'</p><div class="score">'+b.totals[i]+'</div>'+arenaBreakdown(b,i)+'<div class="grid">'+team.map(c=>card({name:c.name,raw:c.raw,roles:[],skills:[]},{result:c})).join("")+'</div></div>').join("")+'</div><p><b>'+b.outcome+'</b></p>',null);return}
let v=m.a.variants[m.index],h=storyText(state().location==="14"&&m.a.id==="retreat"?"Kalian meninggalkan pondok, kembali ke dalam hutan.":narr(m.a.id)?.action),disabled=false,button="Konfirmasi";
if(m.a.variants.length>1){let comp=m.a.variants.every(complementary),choices=m.a.variants.map((o,i)=>({o,i}));if(choices.length>1||!comp)h+=choices.map(({o,i})=>'<button class="option '+(i===m.index?"selected":"")+'" aria-pressed="'+(i===m.index)+'" data-action="variant" data-value="'+i+'" '+(!o.available?"disabled":"")+'>'+esc(comp?'Recruit '+o.label:o.label||"Opsi "+(i+1))+' · '+(o.available?(comp?o.choices.length+' kandidat':"Tersedia"):"Terkunci")+'</button>'+(!o.available?summary(o,m.a.id):'')).join("");}
if(m.stage==="deploy"){h+=summary(v,m.a.id);h+='<h3>Arena lawan</h3><div class="grid">'+(m.inspect?.enemy||[]).map(c=>card(c)).join("")+'</div><h3 class="section">DEPLOY · '+m.deploy.length+'/3</h3>'+grid(state().party,"deploy",m.deploy)+(m.deploy.length===3?'<p class="muted" role="status">Maks. 3 anggota. Batalkan satu pilihan untuk mengganti anggota.</p>':'');button="Pilih Potion";disabled=!m.deploy.length}
else if(m.stage==="potion"){h+='<button data-action="back-deploy">‹ Ubah Deploy</button><p class="muted">Mengubah Deploy akan menghapus pilihan Potion; belum ada Potion yang digunakan.</p>'+summary(v,m.a.id);h+='<p>Weapon: '+state().inventory.weapon+' (+ '+3*state().inventory.weapon+' Power) · Potion: '+m.potions.length+'/'+state().inventory.potion+'</p><p>Gunakan 1 Potion per kartu yang dipilih, termasuk kartu lawan. Boleh tanpa Potion.</p><p class="muted">Efek yang diizinkan: '+esc(m.inspect.effects.join(" / "))+(m.potions.length>=state().inventory.potion?' · Tidak ada Potion tersisa untuk dipilih.':'')+'</p><details><summary>Protect, Silence, dan Weapon</summary><p>Protect mencegah Silence. Silence biasanya menghentikan tambahan Power dari Powerup, bukan seluruh Skill. Law dan Passive tertentu dapat mengubah aturan ini.</p><p>Setiap Weapon menambah 3 Power pada subtotal Party, tanpa habis. Aturan Total Power dapat mengubah hasil akhir.</p></details>';for(let i=0;i<2;i++){h+='<h3 class="section">'+(i?"Arena lawan":"Arena kamu")+'</h3>';for(let t of m.inspect.targets.filter(t=>t.pos[0]===i)){let chosen=m.potions.find(x=>x[1].join()===t.pos.join());h+='<div class="option"><b>'+esc(t.card.name)+'</b><p>RP '+t.card.raw+' · '+esc(t.card.roles.join(", "))+'</p>'+t.card.skills.map(x=>'<small>'+esc(x)+'</small><br>').join("")+'<div class="row">'+(chosen?'<button data-action="unpot" data-value="'+t.pos.join()+'">'+esc(chosen[0])+' ×</button><small>1 Potion dipilih untuk kartu ini</small>':t.allowed.map(effect=>'<button data-action="potion" data-value="'+effect+':'+t.pos.join()+'" '+(m.potions.length>=state().inventory.potion?"disabled":"")+'>'+effect+'</button>').join("")+m.inspect.effects.filter(effect=>!t.allowed.includes(effect)).map(effect=>'<small class="muted">'+esc(effect)+' tidak berlaku pada target ini.</small>').join(""))+'</div></div>'}}button="Selesaikan Battle"}
else{h+='<div class="summary">'+summary(v,m.a.id)+'</div>';if(v.selection){let x=v.selection,n=m.inputs.selection.length;h+='<h3>'+(x.kind==="toll"?"Pilih kartu yang lewat":"Pilih kartu yang ditinggalkan")+' · '+n+' / '+x.max+'</h3>'+grid(state().party,"sacrifice",m.inputs.selection)+'<p>'+(x.kind==="toll"?"Bayar "+n*x.gold_per+" Gold · "+(state().party.length-n)+" kartu ditinggalkan":x.weapon_loss?"Kehilangan "+x.weapon_loss+" Weapon":"")+'</p>';disabled ||=n<x.min||n>x.max}if(v.recruit&&!v.random){h+='<h3>Pilih kartu · '+v.choices.length+' kandidat</h3>'+grid(v.choices,"recruit",m.inputs.recruit);disabled ||=m.inputs.recruit.length!==1}if(v.repeat){h+='<label class="control">Jumlah <input id="count" type="number" min="1" max="'+v.nmax+'" value="'+m.inputs.count+'"></label>'}if(v.exchange){h+='<p>Gabungkan transaksi dalam satu aktivitas. Jumlah bekal akhir tidak boleh negatif.</p>'+v.exchange.map((r,i)=>'<label class="control"><span>'+esc(r.label)+'<small> '+amt(r.delta)+'</small></span><input type="number" min="0" max="'+(r.max??999)+'" value="'+m.inputs.exchange[i]+'" data-rate="'+i+'" aria-label="'+esc(r.label)+'"></label>').join("")+'<p id="net"></p>'}if(v.optional_free)h+='<label class="control">Optional Reward <select id="optional-choice"><option value="">Tanpa tambahan</option><option value="free" '+(m.inputs.free_bonus?"selected":"")+' >'+amt(v.optional_free)+' gratis</option><option value="paid" '+(m.inputs.bonus?"selected":"")+' '+(!v.optional_available?"disabled":"")+' >'+amt(v.optional.cost)+' → '+amt(v.optional.gain)+'</option></select></label>';if(!v.optional_free&&v.optional&&v.optional_available)h+='<label class="control">Bonus: '+amt(v.optional.cost)+' → '+amt(v.optional.gain)+' <input id="bonus" type="checkbox" '+(m.inputs.bonus?"checked":"")+'></label>';if(v.move?.length>1){h+='<h3>Destinasi</h3>'+v.move.map(d=>'<button class="option '+(m.inputs.destination===d?"selected":"")+'" aria-pressed="'+(m.inputs.destination===d)+'" data-action="destination" data-value="'+d+'">'+esc(destinationLabel(d,m.a.id))+'</button>').join("");disabled ||=!m.inputs.destination}if(v.can_rush)h+='<label class="control">Gunakan 1 Information untuk RUSH <input id="rush" type="checkbox" '+(m.inputs.rush?"checked":"")+'></label>';button=(v.repeat?.kind==="dice"||v.dice_route||v.crime_attempt?"Lempar dadu":"Konfirmasi")+" · "+(v.time===0||m.inputs.rush?"RUSH":"1 Time")}
m.baseDisabled=disabled;if(m.stage!=="deploy")h+='<div id="consequence-preview"></div>';show(m.a.title,h,button,disabled);if(v.exchange&&m.stage==="form")updateNet();refreshConsequence()}
function updateNet(){let m=modal,v=m.a.variants[m.index],d={};v.exchange.forEach((r,i)=>Object.entries(r.delta).forEach(([k,n])=>d[k]=(d[k]||0)+n*m.inputs.exchange[i]));let ok=Object.entries(d).every(([k,n])=>state().inventory[k]+n>=0)&&Object.values(d).some(x=>x);$("net").textContent="Perubahan: "+amt(d).replace(/&amp;/g,"&");sheet.querySelector('[data-action="confirm"]').disabled=!ok}
async function run(fn){if(busy)return;busy=true;try{await fn()}catch(e){let x=$("modal-error");if(sheet.open&&x)x.textContent=String(e.message).split("\n").filter(Boolean).slice(-1)[0];else{alert(e.message)}}finally{busy=false}}
async function commitModal(){let m=modal;await run(async()=>{let d=await rpc("commit",{state:state(),aid:m.a.id,index:m.index,inputs:{...m.inputs,deploy:m.deploy,potions:m.potions},revision:state().revision});close();setData(d);if(state().pending){modal={type:"pending",selected:[]};drawModal()}else if(m.a.id!=="move"&&state().status!=="game_over")showOutcome();window.scrollTo(0,0)})}
async function confirm(){let m=modal;if(m.type==="outcome"){close();return}if(m.type==="pending"){await run(async()=>{let d=await rpc("continue",{state:state(),ids:m.selected,revision:state().revision});close();setData(d);showOutcome()});return}if(m.stage==="deploy"){await run(async()=>{m.inspect=await rpc("inspect",{state:state(),aid:m.a.id,index:m.index,deploy:m.deploy});m.stage="potion";drawModal()});return}await commitModal()}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function toggle(arr,x,max){let i=arr.indexOf(x);if(i>=0)arr.splice(i,1);else if(arr.length<max)arr.push(x)}
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches('.activity-row[role="button"]')){e.preventDefault();if(!e.repeat)e.target.click()}});
document.addEventListener("click",async e=>{let b=e.target.closest("[data-action]");if(!b||b.disabled||busy)return;let a=b.dataset.action,v=b.dataset.value;if(a==="journal-mode"){journalMode=v;drawJournal();return}if(a==="adventure-return"){if(tab==="journal")navigateJournal(false);return}if(a==="journal-open"){if(sheet.open)close();navigateJournal(true);return}if(a==="primary-tab"){navigateView(v);return}if(a==="journal-back"){navigateJournal(false);return}if(a==="help"){showHelp(v);return}if(a==="party-open"){openParty();return}if(a==="session-menu"){openSessionMenu();return}if(a==="session-guide"){openSessionGuide();return}if(a==="shuffle-nine"){shuffleNine();return}if(a==="setup-tab"){setupView=v==="stats"?"stats":"cards";saveSetup();renderSetup();main.querySelector('[data-action="setup-tab"][data-value="'+setupView+'"]')?.focus({preventScroll:true});return}if(a==="draw-three"){await revealParty();return}if(a==="enter-hall"){enterHall();return}if(a==="party-back"){navigateParty(false);return}if(a==="deck"){if(deck.has(v))deck.delete(v);else if(deck.size<9)deck.add(v);saveSetup();window.drawDeck();return}if(a==="debug"){await startRun(v);return}if(a==="restart"){requestRestart();return}if(a==="restart-cancel"){close();return}if(a==="restart-confirm"){newAdventure();return}if(a==="activity"){openActivity(data.activities.find(a=>a.id===v));return}if(a==="pending"){modal={type:"pending",selected:[]};drawModal();return}if(a==="result"){modal={type:"result"};drawModal();return}if(a==="close"){close();return}if(a==="confirm"){await confirm();return}if(!modal)return;if(a==="variant"){modal.index=Number(v);await initVariant();return}if(a==="recruit"){modal.inputs.recruit=[v]}if(a==="sacrifice")toggle(modal.inputs.selection,v,modal.a.variants[modal.index].selection.max);if(a==="pending-route")modal.selected=[Number(v)];if(a==="destination")modal.inputs.destination=v;if(a==="back-deploy"){const m=modal;await run(async()=>{const preview=await rpc("inspect",{state:state(),aid:m.a.id,index:m.index});if(modal===m){m.inspect=preview;m.stage="deploy";m.potions=[];drawModal();sheet.scrollTop=0;sheet.querySelector('[data-action="deploy"][aria-pressed="true"]')?.focus({preventScroll:true})}});return}if(a==="deploy")toggle(modal.deploy,v,3);if(a==="pending-select")toggle(modal.selected,v,state().pending.count);if(a==="potion"){let [effect,pos]=v.split(":");modal.potions.push([effect,pos.split(",").map(Number)])}if(a==="unpot")modal.potions=modal.potions.filter(p=>p[1].join()!==v);drawModal()});
function confirmRestart(){return window.confirm("Akhiri sesi ini dan mulai petualangan baru?")}
sheet.addEventListener("cancel",e=>{if(busy||modal?.type==="pending"){e.preventDefault();return}modal=null});
sheet.addEventListener("input",e=>{if(!modal||modal.type!=="activity")return;let x=e.target;if(x.id==="count"){modal.inputs.count=Number(x.value);refreshConsequence()}if(x.dataset.rate!==undefined){modal.inputs.exchange[Number(x.dataset.rate)]=Number(x.value);updateNet();refreshConsequence()}if(x.id==="optional-choice"){modal.inputs.free_bonus=x.value==="free";modal.inputs.bonus=x.value==="paid";refreshConsequence()}if(x.id==="bonus"){modal.inputs.bonus=x.checked;refreshConsequence()}if(x.id==="rush"){modal.inputs.rush=x.checked;drawModal()}});

(async()=>{try{cards=await rpc("catalog");byId=Object.fromEntries(cards.map(c=>[c.id,c]));$("loading").classList.add("hidden");let saved=null;try{saved=localStorage.getItem(key)}catch(e){};if(saved){try{data=await rpc("screen",{state:JSON.parse(saved)});render();if(state().pending){modal={type:"pending",selected:[]};drawModal()}}catch(e){$("loading").classList.remove("hidden");$("loading").innerHTML='<h2>Progres tidak dapat dibuka</h2><p>'+esc(e.message)+'</p><button id="discard">Hapus progres dan mulai baru</button>';$("discard").onclick=()=>{if(confirmRestart()){localStorage.removeItem(key);clearSetup();location.reload()}}}}else await resumeSetup()}catch(e){$("loading").innerHTML='<h2>Game gagal dimuat</h2><p class="error">'+esc(e.message)+'</p><p>Periksa koneksi internet, lalu muat ulang halaman.</p>'}})();
