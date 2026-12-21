import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{});
try {
 for (const width of [320,390]) {
  const page = await browser.newPage({viewport:{width,height:844}});
  const errors=[]; page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:8765/")?r.continue():r.abort());
  await page.goto("http://127.0.0.1:8765/");
  await page.locator("#random").waitFor({timeout:60000});
  assert.match(await page.locator("main .story").innerText(),/Tiga orang menolak tunduk/);
  assert.equal(await page.locator("#setup-selection .card").count(),9);
  const cardTypography=await page.locator("#setup-selection .card").first().evaluate(el=>[".name",".rp",".role"].map(sel=>{const st=getComputedStyle(el.querySelector(sel));return [st.fontFamily,st.fontSize,st.fontWeight]}));
  assert.match(cardTypography[0][0],/Georgia/);
  assert.doesNotMatch(cardTypography[1][0],/Georgia/);
  assert.equal(cardTypography[2][2],"600");
  // Exercise the same canonical activity/card renderers in a real dialog, without committing an action.
  await page.evaluate(()=>{modal={type:"ui-test"};show("UI test",grid([...deck].slice(0,1))+'<div class="activity-row"><h3>Activity</h3></div>',null)});
  assert.deepEqual(await page.locator("#sheet .card").first().evaluate(el=>[".name",".rp",".role"].map(sel=>{const st=getComputedStyle(el.querySelector(sel));return [st.fontFamily,st.fontSize,st.fontWeight]})),cardTypography);
  assert.match(await page.locator("#sheet .activity-row h3").evaluate(el=>getComputedStyle(el).fontFamily),/Georgia/);
  assert.equal(await page.locator("#sheet .activity-row h3").evaluate(el=>getComputedStyle(el).fontSize),"20px");
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.equal(await page.locator("#sheet").evaluate(el=>parseFloat(getComputedStyle(el).paddingTop)+parseFloat(getComputedStyle(el.querySelector(".sheethead")).top)),0);
  await page.evaluate(()=>close());

  assert.equal(await page.locator('[data-action="reroll-card"]').count(),0);
  assert(await page.locator("#start").isDisabled());
  await page.locator("#random").click();
  const offered=await page.evaluate(()=>[...deck]);
  assert.equal(new Set(offered).size,9);
  for(let i=0;i<3;i++)await page.locator('[data-action="volunteer"]').nth(i).click();
  const party=offered.slice(0,3);
  await page.reload();await page.locator("#start").waitFor({timeout:60000});
  assert.deepEqual(await page.evaluate(()=>selectedVolunteers),party);
  assert.equal(await page.locator('[data-action="volunteer"][aria-pressed="true"]').count(),3);
  await page.locator('[data-action="setup-tab"][data-value="stats"]').click();
  assert.equal(await page.locator(".stat-section").count(),5);
  await page.locator('[data-action="setup-tab"][data-value="cards"]').click();
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(process.env.UI_SCREENSHOTS)await page.screenshot({path:process.env.UI_SCREENSHOTS+"/prolog-"+width+".png"});
  await page.locator("#start").click();
  await page.getByRole("heading",{name:"Balai Desa",exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>state().party),party);
  assert.equal(await page.evaluate(()=>state().pool.length),await page.evaluate(()=>cards.length-3));
  assert.equal(await page.evaluate(()=>state().elapsed),0);
  assert.equal(await page.evaluate(()=>localStorage.getItem(setupKey)),null);
  // Encounters are enabled for actual new games; skipping is a free RUSH.
  assert(await page.evaluate(()=>!!state().encounters));
  await page.evaluate(async()=>{let s=structuredClone(state());s.elapsed=5;s.location="04";s.encounters={...s.encounters,seen:["lost"],last:5,checked:5,active:{id:"lost",stage:"initial",used:[],loot:{gold:5}}};setData(await rpc("screen",{state:s}));showEncounter()});
  assert.equal(await page.locator("#sheet-title").innerText(),"Barang Temuan");
  assert.match(await page.locator("#sheet").innerText(),/5 Gold/);
  await page.reload();await page.locator("#sheet-title").waitFor({timeout:60000});
  await page.locator('#sheet [data-value="event.ignore"]').click();
  await page.waitForFunction('!state().encounters.active && !busy');
  assert.equal(await page.evaluate(()=>state().elapsed),5);
  assert.deepEqual(await page.evaluate(()=>state().visit.attempts),{"event.ignore":1});
  assert.equal(await page.evaluate(()=>data.activities.find(a=>a.id==="move").variants[0].time),0);
  // Shop bundles use existing quantity controls and one transaction.
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="05";s.visit={attempts:{},successes:{}};s.inventory.gold=10;setData(await rpc("screen",{state:s}))});
  await page.locator('[data-value="buy"]').click();
  await page.locator('#sheet [data-value="0:1"]').click();
  await page.locator('#sheet [data-value="1:1"]').click();
  await page.locator('#sheet [data-value="1:1"]').click();
  await page.locator('#sheet [data-action="confirm"]').click();
  await page.waitForFunction('state().inventory.potion===7 && !busy');
  assert.equal(await page.evaluate(()=>state().inventory.gold),0);
  await page.locator('#sheet [data-action="confirm"]').click();
  // Same selection component, voluntary stay costs no Time after an activity.
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="08";s.visit={attempts:{scout:1},successes:{scout:1}};setData(await rpc("screen",{state:s}))});
  await page.locator('[data-value="stay"]').click();
  assert.equal(await page.locator("#sheet-title").innerText(),"Tinggal di Pondok");
  assert.match(await page.locator("#sheet").innerText(),/Pilih anggota yang tinggal/);
  await page.locator('#sheet [data-action="sacrifice"]').first().click();
  await page.locator('#sheet [data-action="confirm"]').click();
  await page.waitForFunction('state().party.length===2 && !busy');
  assert.equal(await page.evaluate(()=>state().elapsed),6);
  await page.locator('#sheet [data-action="confirm"]').click();
  // Restore a clean new game for the baseline UI fixtures below.
  await page.evaluate(async({offered,party})=>setData(await rpc("new",{deck:offered,selected:party,seed:42,encounters:true})),{offered,party});
  // New global pool recruitment: choose 2 from 4, stable after reopening.
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="03";s.inventory.gold=6;setData(await rpc("screen",{state:s}))});
  await page.locator('[data-value="hire"]').click();
  await page.locator('[data-action="step"][data-value="count:1"]').click();
  assert.equal(await page.locator('[data-action="recruit"]').count(),4);
  const hireChoices=await page.locator('[data-action="recruit"]').evaluateAll(bs=>bs.map(b=>b.dataset.value));
  await page.locator('#sheet [data-action="close"]').click();
  await page.locator('[data-value="hire"]').click();
  await page.locator('[data-action="step"][data-value="count:1"]').click();
  assert.deepEqual(await page.locator('[data-action="recruit"]').evaluateAll(bs=>bs.map(b=>b.dataset.value)),hireChoices);
  await page.locator('[data-action="recruit"]').nth(0).click();await page.locator('[data-action="recruit"]').nth(1).click();
  await page.locator('#sheet [data-action="confirm"]').click();await page.waitForFunction('state().party.length===5 && !busy');
  await page.locator('#sheet [data-action="confirm"]').click();
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="01";setData(await rpc("screen",{state:s}))});
  await page.locator(".knowledge-entry").click();
  await page.locator('[data-action="knowledge-question"][data-value="M02"]').click();
  await page.locator('[data-action="knowledge-save"]').click();
  await page.locator('#sheet [data-action="close"]').click();
  await page.locator("#session-menu").click();
  await page.locator('#sheet [data-action="restart"]').click();
  assert.match(await page.locator("#sheet-title").innerText(),/Mulai Petualangan Baru/);
  await page.locator('#sheet [data-action="restart-confirm"]').click();
  await page.locator("#random").waitFor();assert.equal(await page.evaluate(()=>localStorage.getItem(key)),null);
  assert.equal(await page.evaluate(()=>Object.keys(savedKnowledge()).length),0);
  const deck=["P1 - Priestess","P1 - Sentinel","P1 - Adventurer","P1 - Witch","P1 - Fighter","P1 - Ranger","P1 - Fallen Guardian","P1 - Iron Guardian","P1 - Hermit"];
  await page.evaluate(async deck=>{setData(await rpc("new",{deck,seed:12}));tab="adventure";render()},deck);
  assert.equal(await page.locator(".journey-track .current").count(),0);
  assert.equal(await page.locator(".track").count(),0);
  assert.equal(await page.locator("#header .inventory").count(),0);
  assert.equal(await page.locator("#header #party-open").count(),0);
  assert.equal(await page.locator("#header button").count(),2);
  assert.equal(await page.locator("#header h1.location-title").innerText(),"Balai Desa");
  assert.equal(await page.locator(".story h1,.story .eyebrow").count(),0);
  assert.equal(await page.locator(".location-intro p").count(),2);
  assert.match(await page.locator(".location-intro").innerText(),/Sarangnya berada di balik hutan, sungai, dan pegunungan\./);
  assert.match(await page.locator(".location-intro").innerText(),/Lihat jam di pojok kanan atas sana\? Lima belas jam lagi naga datang/);
  // Approved village introductions and terminal copy, without changing game progress.
  const editorialState=await page.evaluate(()=>JSON.stringify(state()));
  for(const [loc,expected] of [["01","Balai desa dipenuhi warga yang membicarakan nasib mereka. Di tengah kesibukannya, kepala desa menyambut kalian.\n\n“Kalau kalian hendak menghadapi naga, carilah teman seperjalanan dan siapkan bekal. Sarangnya berada di balik hutan, sungai, dan pegunungan.”"],["03","Kedai ramai oleh pedagang, pengelana, dan petualang. Ada yang bermain dadu, mencari pekerjaan, atau bertukar cerita tentang perjalanan mereka. Di salah satu meja, beberapa pengunjung membicarakan pengelana yang belum kembali dari hutan."],["06","Bunyi palu terdengar dari bengkel. Beberapa cangkul dan perkakas menunggu untuk diperbaiki. Di dinding tergantung bilah-bilah senjata pesanan para penjaga."],["08","Tanduk dan busur tergantung di dinding. Para pemburu baru pulang dari hutan. Salah seorang dari mereka membentangkan peta kasar dan menandai jalan yang sudah sulit dilalui.\n\n“Peta ini perlu diperbarui. Banyak jalan di hutan yang sudah berubah.”"],["09","Para petarung berlatih berpasangan di lapangan. Seorang pelatih berjalan di antara mereka, memperbaiki kuda-kuda dan cara mereka memegang senjata."],["10","Para penjaga memeriksa barang bawaan orang-orang yang melintas. Di luar gerbang, jalan menuju hutan terbentang.\n\n“Kalau kalian masih memerlukan bekal, sebaiknya lengkapi sekarang. Perjalanan dari sini tidak akan mudah.”"]]){
   await page.evaluate(async loc=>{let s=structuredClone(state());s.location=loc;setData(await rpc("screen",{state:s}))},loc);
   assert.equal(await page.locator(".location-intro p").first().textContent(),expected);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  for(const [loc,aid,expected] of [["04","pickpocket","“Pencuri!”\n\nPara penjaga menangkap dan menahan rombongan kalian. Perjalanan terpaksa berakhir di sini."],["06","steal","Sang pandai besi memergoki kalian dan memanggil para penjaga. Rombongan kalian ditahan dan tidak dapat melanjutkan perjalanan."]]){
   assert.equal(await page.evaluate(([loc,aid])=>epilogue({last:{caught:true,activity_id:aid,origin:loc}}).text,[loc,aid]),expected);
  }
  await page.evaluate(async orig=>{setData(await rpc("screen",{state:JSON.parse(orig)}))},editorialState);
  // Approved Forest wording, narrative-only locked states and unchanged navigation details.
  for(const [loc,expected] of [["11","Bekas tempat singgah pedagang kini ditempati sekelompok bandit. Beberapa peti dan karung tergeletak di sekitar tempat mereka beristirahat. Seorang tawanan duduk di bawah pengawasan salah satu bandit.\n\n“Mau lewat? Ada bayarannya.”"],["12","Jalan bercabang di tengah hutan. Penunjuk arah telah lapuk, sementara beberapa setapak mulai tertutup semak. Sulit memastikan jalan mana yang menuju sungai."],["13","Cahaya matahari nyaris tak menembus rimbunnya pepohonan. Jaring laba-laba membentang di antara batang-batang pohon. Di bawahnya berserakan barang bawaan para pengelana.\n\nSeekor laba-laba raksasa merayap di atas jaring, diikuti beberapa laba-laba yang lebih kecil."],["14","Di tengah hutan berdiri sebuah pondok. Seorang perempuan sedang menjemur tanaman obat di depan pintunya. Kalian teringat cerita warga desa tentang penyihir jahat yang tinggal di hutan.\n\n“Ada perlu apa?” tanyanya."]]){
   await page.evaluate(async ([orig,loc])=>{let s=JSON.parse(orig);s.location=loc;setData(await rpc("screen",{state:s}))},[editorialState,loc]);
   assert.equal(await page.locator(".location-intro p").first().textContent(),expected);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  }
  for(const [loc,field,expected] of [["11","fight-bandits.opportunity","Tawanan itu memperhatikan percakapan kalian dengan gelisah."],["11","fight-bandits.outcome.win","Para bandit mundur dan meninggalkan jalan menuju sungai."],["11","toll.opportunity","Pemimpin bandit menghitung jumlah anggota rombongan kalian."],["11","toll.outcome.default","Setelah menerima bayaran, para bandit membuka jalan."],["11","criminal-alliance.action","“Selain emas, kami juga membutuhkan kabar tentang daerah sekitar. Barangkali kita bisa membuat kesepakatan.”"],["11","fight-bandits.obstacle",null],["11","toll.obstacle",{"default":"“Tak ada emas, tak ada jalan.”"}],["11","criminal-alliance.obstacle",{"default":"“Kami tidak berurusan dengan sembarang orang.”"}],["11","retreat.obstacle",null],["12","right-path.action","Jalan itu begitu sempit sehingga rombongan besar akan sulit menjaga kebersamaan."],["12","unmarked-trail.action","Kalian mencocokkan petunjuk yang telah dikumpulkan dengan jejak-jejak di sekitar persimpangan."],["12","left-path.obstacle",null],["12","right-path.obstacle",{"default":"Setapak yang sempit membuat rombongan sulit tetap bersama."}],["12","unmarked-trail.obstacle",{"default":"Jejak yang tersisa terlalu samar untuk diikuti tanpa petunjuk."}],["13","fight-spiders.opportunity","Laba-laba mulai bergerak mendekati rombongan kalian."],["13","fight-spiders.outcome.win","Laba-laba berhamburan. Di antara jaring dan barang bawaan yang berserakan, kalian menemukan beberapa senjata dan petunjuk perjalanan."],["13","fight-spiders.outcome.draw","Laba-laba mundur ke balik jaring, tetapi kalian belum menemukan jalan keluar."],["13","escape.opportunity","Sulit melepaskan seluruh rombongan dari jaring sebelum laba-laba mendekat."],["13","escape.action","Sebagian anggota harus mengalihkan perhatian laba-laba agar yang lain dapat meloloskan diri. Mereka tidak akan ikut keluar dari sarang."],["13","escape.outcome.default","Sebagian rombongan berhasil meloloskan diri. Rekan-rekan mereka masih tertahan di antara jaring."],["13","fight-spiders.obstacle",null],["13","escape.obstacle",{"default":"Tak ada seorang pun yang bisa mengalihkan perhatian laba-laba sementara anggota lain meloloskan diri."}],["13","sleeping-brew.obstacle",{"default":"Ramuan yang kalian bawa belum cukup untuk membuat seluruh laba-laba terlelap."}],["14","fight-witch.opportunity","Sang penyihir memperhatikan kalian dengan waspada."],["14","fight-witch.action","Melihat kalian bersiap menyerang, sang penyihir segera merapal mantra. Beberapa rekan kalian berbalik dan mengarahkan senjata kepada kalian sendiri."],["14","fight-witch.outcome.win","Mantranya terputus. Rekan-rekan kalian kembali menguasai diri. Sang penyihir mundur."],["14","bargain.action","“Ada hal-hal yang sulit kudapatkan di tengah hutan ini. Apa yang kalian bawa?”"],["14","ritual.action","“Aku dapat memanggil siluman. Tapi dua orang dari kalian harus masuk ke lingkaran ini dan tidak akan kembali.”"],["14","ritual.outcome.default","Lingkaran mantra menyala. Sesosok siluman muncul di hadapan kalian, sementara dua rekan kalian telah menghilang."],["14","find-river.action","“Tunjukkan padaku apa yang kalian ketahui tentang hutan ini. Akan kutunjukkan jalan menuju sungai.”"],["14","fight-witch.obstacle",null],["14","bargain.obstacle",{"default":"“Aku tidak membuat kesepakatan dengan sembarang pengelana.”"}],["14","ritual.obstacle",{"default":"“Ritual ini membutuhkan pengetahuan dan pengorbanan.”"}],["14","find-river.obstacle",{"default":"“Aku tidak akan menunjukkan jalan begitu saja.”"}],["14","retreat.obstacle",null]]){
   assert.deepEqual(await page.evaluate(([loc,field])=>{const [aid,...keys]=field.split(".");return keys.reduce((value,key)=>value[key],narr(aid,loc))},[loc,field]),expected);
  }
  for(const [loc,aid,expected] of [["11","toll","“Tak ada emas, tak ada jalan.”"],["11","criminal-alliance","“Kami tidak berurusan dengan sembarang orang.”"],["12","unmarked-trail","Jejak yang tersisa terlalu samar untuk diikuti tanpa petunjuk."],["13","sleeping-brew","Ramuan yang kalian bawa belum cukup untuk membuat seluruh laba-laba terlelap."],["14","bargain","“Aku tidak membuat kesepakatan dengan sembarang pengelana.”"],["14","ritual","“Ritual ini membutuhkan pengetahuan dan pengorbanan.”"],["14","find-river","“Aku tidak akan menunjukkan jalan begitu saja.”"]]){
   await page.evaluate(async ([orig,loc])=>{let s=JSON.parse(orig);s.location=loc;setData(await rpc("screen",{state:s}))},[editorialState,loc]);
   await page.locator('[data-action="activity"][data-value="'+aid+'"].locked').click();
   assert.equal(await page.locator("#sheet .narrative").textContent(),expected);
   assert(await page.locator("#sheet .locked-details").isVisible());
   await page.locator('#sheet [data-action="close"]').click();
  }
  await page.evaluate(async orig=>{setData(await rpc("screen",{state:JSON.parse(orig)}))},editorialState);
  // Knowledge is optional UI, never a gameplay activity.
  const preQuestion=await page.evaluate(()=>JSON.stringify(state()));
  const preSave=await page.evaluate(()=>localStorage.getItem(key));
  assert.match(await page.locator(".story.location-intro .knowledge-entry").innerText(),/^Tanya Kepala Desa\s*\(gratis\)$/);
  assert.deepEqual(await page.evaluate(()=>[Object.keys(knowledgeTopics).length,Object.values(knowledgeBank.placements).reduce((a,t)=>a+t.length,0),Object.keys(knowledgeBank.speakers).length]),[38,72,14]);
  await page.locator(".knowledge-entry").click();
  assert.deepEqual(await page.locator('[data-action="knowledge-question"]').evaluateAll(rows=>rows.map(r=>r.dataset.value)),["M01","M02","M03","M07","M05","M04","M28"]);
  assert(await page.evaluate(()=>new Set(Object.values(knowledgeBank.placements).flat()).size===Object.keys(knowledgeTopics).length));
  assert.deepEqual(await page.locator(".knowledge-group h3").allInnerTexts(),["Tujuan","Persiapan","Panduan"]);
  assert.equal(await page.locator(".knowledge-row .knowledge-term .ico").count(),0);
  assert(await page.locator(".knowledge-row").evaluateAll(rows=>rows.every(r=>getComputedStyle(r).borderBottomWidth==="0px")));
  assert.equal(await page.locator(".knowledge-group").nth(1).evaluate(e=>getComputedStyle(e).borderTopWidth),"1px");
  await page.locator('[data-action="knowledge-question"][data-value="M03"]').click();
  assert.equal(await page.locator("#sheet-title").innerText(),"Apa yang perlu kami siapkan?");
  assert.equal(await page.locator(".knowledge-referrals .ico-pin").count(),3);
  assert.deepEqual(await page.locator(".knowledge-answer > p").allInnerTexts(),["Carilah teman seperjalanan dengan kemampuan yang beragam. Tidak semua rintangan dapat kalian atasi dengan bertarung.","Manfaatkan apa yang tersedia di desa ini, tetapi jangan terlalu lama mempersiapkan diri."]);
  assert.deepEqual(await page.locator(".knowledge-ref-label").allInnerTexts(),["Mencari anggota tambahan.","Memahami cara bertarung.","Memahami jalur dan bahaya hutan."]);
  assert.match(await page.locator(".knowledge-referrals").innerText(),/Kedai.*Arena Latihan.*Pondok Pemburu/s);
  assert.equal(await page.locator(".knowledge-referrals button,.knowledge-referrals a,.knowledge-referrals [data-action]").count(),0);
  assert(await page.locator(".knowledge-referrals").evaluate(e=>e.getBoundingClientRect().right<=innerWidth));
  await page.locator('[data-action="knowledge-back"]').click();
  await page.locator('[data-action="knowledge-question"][data-value="M02"]').click();
  assert.match(await page.locator(".knowledge-answer").innerText(),/RUSH — tidak menambah Time/);
  assert.equal(await page.locator(".knowledge-answer .ico-rush").count(),1);
  await page.locator('[data-action="knowledge-save"]').click();
  assert.equal(await page.locator('[data-action="knowledge-save"]').getAttribute("aria-pressed"),"true");
  await page.locator('[data-action="knowledge-back"]').click();
  for(const id of ["M05"]){
   await page.locator('[data-action="knowledge-question"][data-value="'+id+'"]').click();
   await page.waitForFunction(()=>document.querySelector(".knowledge-map img")?.naturalWidth>0);
   assert(await page.locator(".knowledge-map img").evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
   if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/map-"+id+"-"+width+".png"});
   await page.locator('[data-action="knowledge-back"]').click();
  }
  await page.locator('#sheet [data-action="close"]').click();
  assert.equal(await page.evaluate(()=>JSON.stringify(state())),preQuestion);
  assert.equal(await page.evaluate(()=>localStorage.getItem(key)),preSave);
  // Approved local conversations and free entry; no resolver mutation.
  for(const [loc,order,headings] of [
   ["03",["M09","M07","M31","M03","M11","M12","M21"],["Pengelana dan petualang","Bekal perjalanan"]],
   ["08",["M10","M19","M06","M29","M05","M12","M20"],["Rombongan dan perjalanan","Jalur dan pengetahuan"]],
   ["09",["M08","M16","M17","M15","M14","M13","M23","M26"],["Mengenali kemampuan","Pertarungan","Latihan dan pengalaman"]],
   ["11",["M19","M11"],[]],["19",["U01","U02","U03"],[]]]){
   await page.evaluate(async loc=>{let s=structuredClone(state());s.location=loc;setData(await rpc("screen",{state:s}))},loc);
   await page.locator(".location-intro .knowledge-entry").click();
   assert.deepEqual(await page.locator('[data-action="knowledge-question"]').evaluateAll(rows=>rows.map(r=>r.dataset.value)),order);
   assert.deepEqual(await page.locator(".knowledge-group h3").allInnerTexts(),headings);
   await page.locator('#sheet [data-action="close"]').click();
  }
  for(const loc of ["12","13"]){
   await page.evaluate(async loc=>{let s=structuredClone(state());s.location=loc;setData(await rpc("screen",{state:s}))},loc);
   assert.equal(await page.locator(".knowledge-entry").count(),0);
  }
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="06";setData(await rpc("screen",{state:s}))});
  await page.locator(".location-intro .knowledge-entry").click();
  await page.locator('[data-action="knowledge-question"][data-value="M14"]').click();
  assert.deepEqual(await page.locator(".knowledge-weapon-examples strong").allInnerTexts(),["+3 Power","+6 Power","+9 Power"]);
  assert.deepEqual(await page.locator(".weapon-icons").evaluateAll(rows=>rows.map(r=>r.querySelectorAll(".ico-weapon").length)),[1,2,3]);
  assert(await page.locator(".knowledge-weapon-examples").evaluate(e=>e.getBoundingClientRect().right<=innerWidth));
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/weapon-"+width+".png"});
  await page.locator('#sheet [data-action="close"]').click();
  // Validate relocated maps and approved Tabib sample without advancing the run.
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="08";setData(await rpc("screen",{state:s}))});
  await page.locator(".knowledge-entry").click();
  await page.locator('[data-action="knowledge-question"][data-value="M06"]').click();
  await page.waitForFunction(()=>document.querySelector(".knowledge-map img")?.naturalWidth>0);
  assert(await page.locator(".knowledge-map img").evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
  await page.locator('#sheet [data-action="close"]').click();
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="05";setData(await rpc("screen",{state:s}))});
  await page.locator(".knowledge-entry").click();
  assert.deepEqual(await page.locator(".knowledge-group h3").allInnerTexts(),["Ramuan","Skill","Jalan pintas"]);
  assert.equal(await page.locator(".knowledge-row .knowledge-term .ico").count(),3);
  await page.locator('[data-action="knowledge-question"][data-value="M18"]').click();
  assert.deepEqual(await page.locator(".knowledge-answer > p").allInnerTexts(),["Efek Potion bergantung pada Deeds yang kalian miliki."]);
  assert.deepEqual(await page.locator(".knowledge-table th").allInnerTexts(),["Deeds","Efek tersedia"]);
  assert.equal(await page.locator(".knowledge-table tbody tr").count(),3);
  assert(await page.locator(".knowledge-table").evaluate(e=>e.getBoundingClientRect().right<=innerWidth));
  await page.locator('#sheet [data-action="close"]').click();
  await page.evaluate(async orig=>{setData(await rpc("screen",{state:JSON.parse(orig)}))},preQuestion);
  await page.locator("#history-tab").click();
  await page.locator('[data-action="journal-view"][data-value="knowledge"]').click();
  assert.equal(await page.locator('[data-action="knowledge-recall"]').count(),1);
  await page.locator('[data-action="knowledge-recall"][data-value="M02@01"]').click();
  assert.match(await page.locator(".knowledge-answer").innerText(),/RUSH/);
  await page.locator('#sheet [data-action="close"]').click();
  await page.locator('[data-action="journal-view"][data-value="journey"]').click();
  await page.locator("#story-tab").click();
  await page.reload();await page.locator(".knowledge-entry").waitFor({timeout:60000});
  assert.equal(await page.evaluate(()=>savedKnowledge()["M02@01"]),"01");
  // A v0.12.0 bookmark remains available even where the topic is no longer offered.
  await page.evaluate(()=>localStorage.setItem(knowledgeKey,JSON.stringify({...savedKnowledge(),M08:"07",M28:"02"})));
  await page.locator("#history-tab").click();
  await page.locator('[data-action="journal-view"][data-value="knowledge"]').click();
  assert.equal(await page.locator('[data-action="knowledge-recall"]').count(),3);
  await page.locator('[data-action="knowledge-recall"][data-value="M08@07"]').click();
  assert.match(await page.locator(".knowledge-answer").innerText(),/Raw Power/);
  await page.locator('#sheet [data-action="close"]').click();
  await page.locator('[data-action="journal-view"][data-value="journey"]').click();
  await page.locator("#story-tab").click();
  await page.evaluate(()=>localStorage.setItem(knowledgeKey,JSON.stringify({M02:"01"})));
  // Independent bookmarks for distinct local voices; old keys remain readable.
  await page.evaluate(()=>{openKnowledge("M11","07","npc");toggleKnowledge();openKnowledge("M11","11","npc");toggleKnowledge()});
  assert.deepEqual(await page.evaluate(()=>[savedKnowledge()["M11@07"],savedKnowledge()["M11@11"]]),["07","11"]);
  await page.evaluate(()=>{toggleKnowledge();close()});
  assert.deepEqual(await page.evaluate(()=>[savedKnowledge()["M11@07"],savedKnowledge()["M11@11"]??null]),["07",null]);
  await page.evaluate(()=>localStorage.setItem(knowledgeKey,JSON.stringify({M02:"01"})));
  assert.deepEqual(await page.evaluate(()=>locationTopics("07")),["M11","M09"]);
  assert(!await page.evaluate(()=>locationTopics("02").includes("M28")||locationTopics("10").includes("M23")));
    assert.equal(await page.locator("#header").evaluate(e=>getComputedStyle(e).position),"sticky");
  await page.setViewportSize({width,height:420});
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  assert(await page.evaluate(()=>window.scrollY>0&&Math.abs(document.querySelector("#header").getBoundingClientRect().top)<1));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.setViewportSize({width,height:844});
  assert.equal(await page.locator(".symbol-mark,.symbol-group").count(),0);
  assert(await page.evaluate(()=>[...document.querySelectorAll(".activity-row")].every(e=>["borderTopWidth","borderBottomWidth","borderLeftWidth","borderRightWidth"].every(k=>getComputedStyle(e)[k]==="0px"))));
  const openJournal=async()=>{await page.locator("#history-tab").click()};
  const lockedSection=page.locator(".unavailable-activities");
  if(await lockedSection.count()){assert.equal(await lockedSection.evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(242, 236, 225)");assert.equal(await lockedSection.evaluate(e=>getComputedStyle(e).borderLeftWidth),"0px");assert.equal(await lockedSection.evaluate(e=>getComputedStyle(e).borderTopWidth),"1px");assert(await lockedSection.locator(".activity-symbols").count()>0);assert.equal(await lockedSection.locator(".activity-row .time[aria-label='Terkunci']").count(),await lockedSection.locator(".activity-row").count())}
  assert(await page.locator("#primary-nav").isVisible());
  const navState=await page.evaluate(()=>JSON.stringify(state()));
  await page.locator("#resources-tab").click();
  assert.equal(await page.locator("#header .location-title").innerText(),"Balai Desa");
  assert.equal(await page.locator(".resources-page .party-cards .card").count(),3);
  assert.equal(await page.locator(".resource-detail-row").count(),4);
  await page.locator("#story-tab").click();
  assert.equal(await page.evaluate(()=>JSON.stringify(state())),navState);
  assert(await page.evaluate(()=>{const rows=[...document.querySelectorAll(".activity-row")];let locked=false;return rows.every(r=>{if(r.classList.contains("locked"))locked=true;return !locked||r.classList.contains("locked")})}));
  assert.equal(await page.locator("nav.footer").count(),0);
  assert.equal(await page.locator("#adventure-floating").isVisible(),false);
  assert.equal(await page.locator("#header #journal-open").count(),0);
  assert.match(await page.locator(".head-time").innerText(),/Time 0\/15/);
  assert.equal(await page.locator(".head-time .ico-time").count(),1);
  await page.locator(".head-time").click();
  assert.equal(await page.locator(".knowledge-answer .ico-time").count(),1);
  await page.locator('#sheet [data-action="close"]').click();
  await page.locator("#resources-tab").click();await page.locator('.resource-detail-row[data-value="weapon"]').click();
  assert.match(await page.locator("#sheet").innerText(),/3 Power/);
  await page.locator('#sheet [data-action="close"]').click();
  // Resources and History are read-only tabs, with no redundant Party sheet.
  const beforeNav=await page.evaluate(()=>JSON.stringify(state()));
  assert.equal(await page.locator(".resource-zero").count(),4);
  await page.locator('[data-action="resource-tab"][data-value="stats"]').click();
  assert.equal(await page.locator(".stat-section").count(),5);
  await page.locator('[data-action="resource-tab"][data-value="deck"]').click();
  assert.equal(await page.locator(".full-deck .card").count(),9);
  assert.equal(await page.locator(".membership.owned .ico-check").count(),3);
  assert.equal(await page.locator(".membership.candidate .ico-lock").count(),6);
  assert.equal(await page.locator(".membership.owned").filter({hasText:"Relawan"}).count(),3);
  assert.equal(await page.locator(".membership.candidate").filter({hasText:"Belum punya"}).count(),6);
  assert.equal(await page.locator(".full-deck .card .identity").count(),9);
  assert.notEqual(await page.locator(".member-owned").first().evaluate(e=>getComputedStyle(e).backgroundColor),await page.locator(".member-candidate").first().evaluate(e=>getComputedStyle(e).backgroundColor));
  await page.locator('[data-action="resource-tab"][data-value="party"]').click();
  await openJournal();
  assert.equal(await page.locator(".journal-entry").first().locator(".member-origin").filter({hasText:"(Relawan)"}).count(),3);
  assert.notEqual(await page.locator(".journal .member-name").first().evaluate(e=>getComputedStyle(e).color),await page.locator(".journal .member-origin").first().evaluate(e=>getComputedStyle(e).color));
  assert(await page.locator("#primary-nav").isVisible());
  assert(await page.locator("#journal-member").isVisible());
  assert.equal(await page.locator(".logbook-prose").count(),0);
  await page.locator("#story-tab").click();
  assert.equal(await page.evaluate(()=>JSON.stringify(state())),beforeNav);
  for(const [good,bad,cls,effects] of [[true,false,"good","Protect saja"],[false,true,"bad","Silence saja"],[true,true,"neutral","Protect dan Silence"],[false,false,"neutral","Protect dan Silence"]]){
    await page.evaluate(async ([good,bad])=>{let s=structuredClone(state());s.deeds={good,bad};setData(await rpc("screen",{state:s}))},[good,bad]);
    await page.locator("#resources-tab").click();
    assert.match(await page.locator(".resources-page .deed-effect").innerText(),new RegExp(effects));
    assert.equal(await page.locator(".deed-row .ico-good").count(),1);
    assert.equal(await page.locator(".deed-row .ico-bad").count(),1);
    await page.locator("#story-tab").click();
  }
  await page.locator("#session-menu").click();
  assert.match(await page.locator("#sheet").innerText(),/Mulai Petualangan Baru/);
  const beforeRestart=await page.evaluate(()=>localStorage.getItem(key));
  await page.locator('#sheet [data-action="restart"]').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem(key)),beforeRestart);
  assert.equal(await page.locator('#sheet [data-action="restart-cancel"]').evaluate(el=>el===document.activeElement),true);
  await page.locator('#sheet [data-action="restart-cancel"]').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem(key)),beforeRestart);
  assert.equal(await page.locator("#sheet").isVisible(),false);
  await openJournal();assert.match(await page.locator(".journal-meta").first().innerText(),/Time 0.*Balai Desa/);await page.locator("#story-tab").click();
  assert.equal(await page.locator('[data-value="chief"].locked').count(),1);assert.equal(await page.locator('[data-value="chief"] .activity-symbols').count(),1);assert.equal(await page.locator('[data-value="chief"] .time').getAttribute("aria-label"),"Terkunci");assert((await page.locator('[data-value="chief"] .flavor').innerText()).trim().length>0);
  await page.locator('[data-action="activity"][data-value="chief"]').click();
  assert.equal(await page.locator("#sheet .requirements").count(),0);
  assert.match(await page.locator("#sheet .reward-group").innerText(),/Reward.*Rekrut 1 dengan Law.*3 Information/s);assert(await page.locator("#sheet .condition-unmet").count()>0);
  assert.equal(await page.locator("#sheet .relevant-inventory").count(),0);
  await page.locator('#sheet [data-action="close"]').click();
  const act=async aid=>{await page.locator('[data-action="activity"][data-value="'+aid+'"]').click();await page.locator('#sheet').waitFor({state:'visible'});await page.waitForFunction(()=>!busy)};
  const choose=loc=>page.locator('[data-action="direct-route"][data-value="'+loc+'"]').click();
  const confirm=()=>page.locator('#sheet [data-action="confirm"]').click();
  assert.equal(await page.locator('[data-value="move"] .summary [data-icon="travel"]').count(),1);
  assert.equal(await page.locator('[data-value="move"] .row .ico-travel').count(),0);
  await page.locator('[data-action="activity"][data-value="move"]').focus();await page.keyboard.press("Enter");assert.equal(await page.locator('#sheet [data-action="confirm"]').count(),0);assert.equal(await page.locator("#sheet .sheet-divider").count(),1);assert.match(await page.locator("#consequence-preview").innerText(),/RUSH · Time 0\/15/);assert.match(await page.locator('[data-action="direct-route"][data-value="02"]').innerText(),/Kuil/);await choose("02");await page.waitForFunction('state().location==="02" && !busy');assert.equal(await page.locator("#header h1.location-title").innerText(),"Kuil");
  assert.equal(await page.locator(".activity-row .condition-list").count(),0);assert.equal(await page.locator(".activity-row .action-cost,.activity-row .action-text").count(),0);assert.equal(await page.locator('[data-value="study"] .summary [data-icon="information"]').count(),1);assert.doesNotMatch(await page.locator('[data-value="study"] .summary').innerText(),/\d/);await act("study");assert.match(await page.locator("#consequence-preview").innerText(),/Information.*\+[345]/s);assert.equal(await page.locator("#sheet .relevant-inventory").count(),0);await page.locator('#sheet [data-action="close"]').click();await act("calling");await page.locator('[data-action="recruit"][data-value="P1 - Witch"]').click();await confirm();await page.waitForFunction('state().party.includes("P1 - Witch") && !busy');assert.match(await page.locator("#sheet .feedback").innerText(),/Witch \(Penghuni Kuil\)/);
  await confirm();await act("calling");assert.equal(await page.locator('#sheet [data-action="confirm"]').count(),0);await page.locator('#sheet [data-action="close"]').click();
  await page.reload();await page.getByRole("heading",{name:"Kuil",exact:true}).waitFor({timeout:60000});assert(await page.evaluate('state().party.includes("P1 - Witch")'));
  await openJournal();assert.equal(await page.locator(".journal-entry").count(),3);assert.match(await page.locator(".journal").innerText(),/Bergabung:.*Witch.*\(Penghuni Kuil\)/);await page.locator("#journal-member").selectOption("P1 - Witch");assert.equal(await page.locator(".journal-entry").count(),1);await page.locator("#story-tab").click();assert(await page.locator('[data-value="calling"]').isVisible());
  await act("move");await choose("01");await page.waitForFunction('state().location==="01" && !busy');assert.equal(await page.locator(".page-memory").count(),1);assert.equal(await page.locator('[data-value="move"] .activity-memory').count(),0);assert.doesNotMatch(await page.locator(".location-intro").innerText(),/Lihat jam di pojok kanan atas/);
  await act("move");await choose("04");await page.waitForFunction('state().location==="04" && !busy');
  for(const aid of ["pickpocket","trade","move"]){
    const flavor=page.locator('[data-action="activity"][data-value="'+aid+'"] .flavor');
    assert(await flavor.isVisible());assert((await flavor.innerText()).length>0);
    await act(aid);assert((await page.locator("#sheet").innerText()).length>0);await page.locator('#sheet [data-action="close"]').click();
  }
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="12";s.visit={attempts:{},successes:{}};setData(await rpc("screen",{state:s}))});await act("left-path");assert.doesNotMatch(await page.locator("#sheet").innerText(),/Hutan Gelap/);await page.locator('#sheet [data-action="close"]').click();assert.equal(await page.locator('[data-value="retreat"] h3').innerText(),"Kembali ke Desa");await act("retreat");assert.match(await page.locator("#sheet .route-actions").innerText(),/Kembali ke Desa/);await page.locator('#sheet [data-action="close"]').click();
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="13";s.status="active";s.inventory.potion=6;s.inventory.information=12;s.pending=null;s.visit={attempts:{},successes:{}};setData(await rpc("screen",{state:s}))});
  await openJournal();assert.equal(await page.locator("#header .location-title").innerText(),"Hutan Gelap");await page.locator("#story-tab").click();
  await act("fight-spiders");assert.match(await page.locator("#sheet").innerText(),/Game Over/);
  const beforeBattle=await page.evaluate(()=>JSON.stringify(state()));
  const deploy=page.locator('#sheet [data-action="deploy"]');
  for(let i=0;i<3;i++)await deploy.nth(i).click();
  assert.match(await page.locator("#sheet").innerText(),/Maks. 3 anggota/);
  await page.locator('[data-action="choose-potion"]').click();await page.locator('[data-action="back-deploy"]').waitFor();
  assert.match(await page.locator("#sheet").innerText(),/Efek yang diizinkan/);
  const potion=page.locator('#sheet [data-action="potion"]:enabled').first();
  if(await potion.count())await potion.click();
  await page.locator('[data-action="back-deploy"]').click();
  await page.waitForFunction(()=>modal?.stage==="deploy"&&!busy);
  assert.equal(await page.locator('#sheet [data-action="deploy"][aria-pressed="true"]').count(),3);
  await page.locator('[data-action="choose-potion"]').click();await page.locator('[data-action="back-deploy"]').waitFor();
  assert.equal(await page.locator('#sheet [data-action="unpot"]').count(),0);
  assert.equal(await page.evaluate(()=>JSON.stringify(state())),beforeBattle);
  await page.locator('#sheet [data-action="close"]').click();assert.doesNotMatch(await page.locator('[data-action="activity"][data-value="sleeping-brew"] .summary').innerText(),/12 Information|6 Potion|tanpa biaya/);assert.equal(await page.locator('[data-value="fight-spiders"] [data-icon="terminal"]').count(),1);assert.equal(await page.locator('[data-value="fight-spiders"] [data-icon="battle"]').count(),1);await act("sleeping-brew");assert.match(await page.locator("#consequence-preview").innerText(),/Potion.*−6/s);assert.equal(await page.locator("#sheet .relevant-inventory").count(),0);assert.match(await page.locator("#consequence-preview").innerText(),/RUSH/);await confirm();await page.waitForFunction('state().pending?.kind==="route" && !busy');
  await page.reload();await page.locator("#sheet-title").filter({hasText:"Keluar dari Hutan"}).waitFor({timeout:60000});
  await page.locator('[data-action="pending-route"][data-value="0"]').click();await page.waitForFunction('state().status==="active" && state().location==="15" && !busy');
  assert.equal(await page.evaluate(()=>state().location),"15");
  assert.match(await page.locator(".location-intro p").first().textContent(),/Sungai yang deras memisahkan hutan dari kaki pegunungan/);
  await confirm();await page.locator("#sheet").waitFor({state:"hidden"});
  await openJournal();await page.locator("#journal-member").selectOption("");assert.match(await page.locator(".journal").innerText(),/Pilihan perjalanan/);assert.match(await page.locator(".journal").innerText(),/Hutan Gelap → Sungai/);await page.locator("#story-tab").click();
  assert(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"));
  // River puzzle: cross, help from the far shore, reload, undo, information,
  // immersive route hints, and a single atomic departure.
  const riverParty=await page.evaluate(async()=>{
   const pick=r=>cards.find(c=>c.roles.length===1&&c.roles[0]===r).id;
   const party=["Tank","Ranged","Support"].map(pick);
   const extra=cards.filter(c=>!party.includes(c.id)).slice(0,6).map(c=>c.id);
   const s=(await rpc("new",{deck:[...party,...extra],seed:123,selected:party})).state;
   s.location="15";s.elapsed=8;s.rng=3;s.inventory.potion=2;s.inventory.information=2;
   setData(await rpc("screen",{state:s}));return party
  });
  await page.locator(".knowledge-entry").click();
  assert.equal(await page.locator('[data-action="knowledge-question"]').count(),4);
  await page.locator('#sheet [data-action="close"]').click();
  assert.equal(await page.locator('.river-route:not([disabled])').count(),0);
  await page.locator('[data-action="river-open"]').click();
  const riverAction=(action,id)=>page.locator('[data-action="river-'+action+'"][data-value="'+id+'"]');
  const riverCard=id=>page.locator('[data-river-id="'+id+'"]');
  const legend=page.locator('.river-legend');
  assert.equal(await legend.count(),1);
  assert.deepEqual(await legend.locator('[role="listitem"]').allTextContents(),["Seberang","Bantu","Rush (gratis)","Potion","Information"]);
  assert.equal(await legend.locator('.ico-river-help path').count(),3);
  assert.equal(await legend.locator('.ico-river-help').getAttribute("stroke-width"),"2");
  const helpSvg=await legend.locator('.ico-river-help').innerHTML();
  assert.equal(await riverAction("carry",riverParty[0]).locator(".ico-river-help").innerHTML(),helpSvg);
  assert(await legend.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().height<=40));
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.equal(await page.locator(".river-card .role").count(),0);
  assert.equal(await page.locator(".river-card .identity").count(),3);
  assert.equal(await riverCard(riverParty[0]).locator(".river-rush").count(),1);
  assert.equal(await riverCard(riverParty[1]).locator(".river-rush").count(),0);
  assert(await riverAction("cross",riverParty[1]).isDisabled());
  await riverAction("carry",riverParty[2]).click();
  assert.equal(await riverAction("target",riverParty[0]).count(),0);
  assert.equal(await riverAction("target",riverParty[1]).count(),1);
  assert.equal(await riverAction("target",riverParty[1]).locator(".ico-river-help").innerHTML(),helpSvg);
  assert.equal(await legend.count(),1);
  await page.locator('[data-action="river-clear"]').click();
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/river-plan-"+width+".png"});
  await riverAction("cross",riverParty[0]).click();
  await page.waitForFunction(()=>data.river.crossed.length===1&&!busy);
  assert.equal(await riverCard(riverParty[0]).locator(".river-rush").count(),0);
  assert(await riverAction("carry",riverParty[0]).isDisabled());
  await riverAction("potion",riverParty[0]).click();
  assert.equal(await riverAction("potion",riverParty[0]).getAttribute("aria-pressed"),"true");
  assert(await riverAction("carry",riverParty[0]).isEnabled());
  assert.equal(await page.evaluate(()=>data.river.inventory.potion),2);
  await riverAction("potion",riverParty[0]).click();
  assert(await riverAction("carry",riverParty[0]).isDisabled());
  await riverAction("potion",riverParty[0]).click();
  await riverAction("carry",riverParty[0]).click();
  assert.equal(await riverAction("target",riverParty[0]).count(),0);
  assert(await riverAction("target",riverParty[1]).isEnabled());
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/river-target-"+width+".png"});
  await riverAction("target",riverParty[1]).click();
  await page.waitForFunction(()=>data.river.crossed.length===2&&!busy);
  assert.equal(await page.evaluate(()=>data.river.inventory.potion),1);
  await page.reload();await page.locator('[data-action="river-open"]').waitFor({timeout:60000});await page.locator('[data-action="river-open"]').click();
  assert.equal(await page.evaluate(()=>data.river.crossed.length),2);
  await page.locator('[data-action="river-undo"]').click();
  await page.waitForFunction(()=>data.river.crossed.length===1&&!busy);
  assert.equal(await page.evaluate(()=>data.river.inventory.potion),2);
  await riverAction("info",riverParty[1]).click();
  assert(await riverAction("cross",riverParty[1]).isEnabled());
  assert.equal(await riverAction("info",riverParty[1]).getAttribute("aria-pressed"),"true");
  assert.equal(await page.evaluate(()=>data.river.inventory.information),2);
  await riverAction("info",riverParty[1]).click();
  assert(await riverAction("cross",riverParty[1]).isDisabled());
  await riverAction("info",riverParty[1]).click();
  await riverAction("cross",riverParty[1]).click();
  await page.waitForFunction(()=>data.river.crossed.length===2&&!busy);
  assert.equal(await page.evaluate(()=>data.river.inventory.information),1);
  assert.equal(await page.evaluate(()=>state().inventory.information),2);
  assert.equal(await page.locator('.river-route:not([disabled])').count(),0);
  if(width===390)await page.emulateMedia({reducedMotion:"reduce"});
  await page.locator('[data-action="river-commit"]').click();
  await page.waitForFunction(()=>data.river.phase==="reveal"&&!busy);
  const rolled=await page.evaluate(()=>({rolls:data.river.rolls,rng:state().rng}));
  assert.deepEqual(rolled.rolls,{[riverParty[0]]:6,[riverParty[1]]:1});
  assert.equal(await page.evaluate(()=>state().elapsed),9);
  if(width===320){await page.locator('[data-action="resolution-skip"]').click();assert(await page.locator('[data-action="river-ack"]').isEnabled())}
  else assert(await page.locator('[data-action="river-ack"]').isEnabled());
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.reload();await page.locator('[data-action="river-ack"]').waitFor({timeout:60000});
  assert.equal(await page.locator('.river-drifters .river-card').count(),1);
  assert.equal(await legend.count(),0);
  assert.equal(await page.locator('.river-drifters .river-card .name').evaluate(el=>getComputedStyle(el).position),"static");
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.deepEqual(await page.evaluate(()=>({rolls:data.river.rolls,rng:state().rng})),rolled);
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/river-reveal-"+width+".png"});
  await page.locator('[data-action="river-ack"]').click();
  await page.waitForFunction(()=>data.river.phase==="rescue"&&!busy);
  assert.equal(await legend.count(),1);
  await riverAction("carry",riverParty[2]).click();
  await page.locator('[data-action="river-target"][data-value="'+riverParty[1]+'"]').click();
  await page.waitForFunction(()=>data.river.planned.length===1&&!busy);
  await page.locator('[data-action="river-rescue"]').click();
  await page.waitForFunction(()=>data.river.phase==="ready"&&!busy);
  assert.equal(await page.evaluate(()=>state().rng),rolled.rng);
  assert.equal(await page.evaluate(()=>state().elapsed),9);
  assert.deepEqual(await page.evaluate(()=>data.river.rescued),[riverParty[1]]);
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/river-rescue-"+width+".png"});
  await page.locator('[data-action="river-summary-close"]').click();
  assert.equal(await page.locator('.river-route:not([disabled])').count(),4);
  assert.doesNotMatch(await page.locator(".river-routes").innerText(),/Raksasa|Goblin/i);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/river-"+width+".png",fullPage:true});
  await page.locator('[data-action="river-route"][data-value="17"]').click();
  assert.match(await page.locator("#sheet").innerText(),/Ditinggalkan \(1\)/);
  assert(await page.locator("#sheet").evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.locator('[data-action="river-finish"]').click();
  await page.waitForFunction(()=>state().location==="17"&&!busy);
  assert.equal(await page.evaluate(()=>state().status),"active");
  assert.equal(await page.evaluate(()=>state().elapsed),9);
  assert.deepEqual(await page.evaluate(()=>state().party),riverParty.slice(0,2));
  assert.equal(await page.evaluate(()=>state().memory.events.length),1);
  await confirm();
  // Magic pays its base cost separately from the optional refresh; cancellation
  // and the single selected resource never mutate the committed inventory.
  const magicParty=await page.evaluate(async()=>{
   const party=["Magic","Tank","Ranged"].map(r=>cards.find(c=>c.roles.length===1&&c.roles[0]===r).id);
   const extra=cards.filter(c=>!party.includes(c.id)).slice(0,6).map(c=>c.id);
   const s=(await rpc("new",{deck:[...party,...extra],seed:123,selected:party})).state;
   s.location="15";s.inventory.potion=3;s.inventory.information=3;
   setData(await rpc("screen",{state:s}));return party;
  });
  await page.locator('[data-action="river-open"]').click();
  assert.match(await riverAction("cross",magicParty[0]).getAttribute("aria-label"),/1 Potion/);
  await riverAction("cross",magicParty[0]).click();
  await page.waitForFunction(()=>data.river.inventory.potion===2&&!busy);
  await riverAction("potion",magicParty[0]).click();
  assert.match(await riverAction("carry",magicParty[0]).getAttribute("aria-label"),/1 Potion/);
  await riverAction("carry",magicParty[0]).click();
  assert.equal(await riverAction("target",magicParty[1]).count(),0);
  await riverAction("target",magicParty[2]).click();
  await page.waitForFunction(()=>data.river.inventory.potion===0&&!busy);
  assert.equal(await page.evaluate(()=>state().inventory.potion),3);
  await page.locator('#sheet [data-action="close"]').click();
  await page.waitForFunction(()=>!busy&&!document.querySelector("#sheet").open);
  assert.equal(await page.evaluate(()=>data.river.inventory.potion),3);
  // Mountain puzzle: legacy checkpoint, scouting, reversible boost and swap,
  // fixed five lanes, resume actual rolls, two rounds and one Time.
  await page.evaluate(async()=>{
   const party=["Sentinel","Spellblade","Death Knight"].map(n=>cards.find(c=>c.name===n).id);
   const extra=cards.filter(c=>!party.includes(c.id)).slice(0,6).map(c=>c.id);
   const s=(await rpc("new",{deck:[...party,...extra],selected:party,seed:123})).state;
   s.location="16";s.status="checkpoint";s.elapsed=8;s.inventory.potion=4;s.inventory.information=2;
   setData(await rpc("screen",{state:s}));
  });
  const mt=(name)=>page.locator('[data-action="mountain-'+name+'"]');
  await mt("open").click();await mt("start").click();
  await page.waitForFunction(()=>data.mountain.phase==="scout"&&!busy);
  assert.equal(await page.locator(".mountain-lane").count(),5);
  assert.equal(await page.locator(".mountain-card").count(),10);
  await page.locator('[data-action="mountain-arm"][data-value="information"]').click();
  await mt("die").first().click();
  await page.waitForFunction(()=>data.mountain.dice[0]!==null&&!busy);
  const scout=await page.evaluate(()=>({die:data.mountain.dice[0],rng:state().rng}));
  await page.reload();await mt("form").waitFor({timeout:60000});
  assert.deepEqual(await page.evaluate(()=>({die:data.mountain.dice[0],rng:state().rng})),scout);
  await mt("form").click();await page.waitForFunction(()=>data.mountain.phase==="form"&&!busy);
  await page.locator('[data-action="mountain-arm"][data-value="potion"]').click();
  await mt("slot").first().click();await page.waitForFunction(()=>data.mountain.boosts.length===1&&!busy);
  await mt("slot").first().click();await page.waitForFunction(()=>data.mountain.boosts.length===0&&!busy);
  await page.locator('[data-action="mountain-arm"][data-value="potion"]').click();
  await page.locator('[data-action="mountain-slot"][data-value="1"]').click();
  await page.locator('[data-action="mountain-slot"][data-value="5"]').click();
  await page.waitForFunction(()=>data.mountain.board[5]!==null&&!busy);
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/mountain-form-"+width+".png"});
  await mt("roll").click();await page.waitForFunction(()=>data.mountain.phase==="adapt"&&!busy);
  await page.locator('[data-action="resolution-skip"]').click();
  const rolledMountain=await page.evaluate(()=>({dice:[...data.mountain.dice],rng:state().rng}));
  assert.equal(rolledMountain.dice[0],scout.die);
  assert.equal(await page.locator(".mountain-rock").count(),rolledMountain.dice.reduce((a,b)=>a+b,0));
  await page.locator('[data-action="mountain-slot"][data-value="5"]').click();
  await page.locator('[data-action="mountain-die"][data-value="4"]').click();
  await page.waitForFunction(()=>data.mountain.swaps.length===1&&!busy);
  assert.equal(await page.evaluate(()=>data.mountain.dice[4]),rolledMountain.dice[0]);
  await mt("undo").click();await page.waitForFunction(()=>data.mountain.swaps.length===0&&!busy);
  assert.deepEqual(await page.evaluate(()=>({dice:data.mountain.dice,rng:state().rng})),rolledMountain);
  await mt("resolve").click();await page.waitForFunction(()=>data.mountain.phase==="result"&&!busy);
  await page.locator('[data-action="resolution-skip"]').click();
  await mt("next").click();await page.waitForFunction(()=>data.mountain?.round===2&&!busy);
  await page.emulateMedia({reducedMotion:"reduce"});
  await mt("form").click();await page.waitForFunction(()=>data.mountain.phase==="form"&&!busy);
  await mt("roll").click();await page.waitForFunction(()=>data.mountain.phase==="adapt"&&!busy);
  await mt("resolve").click();await page.waitForFunction(()=>data.mountain.phase==="result"&&!busy);
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/mountain-result-"+width+".png"});
  await mt("next").click();await page.waitForFunction(()=>state().mountain_complete&&!busy);
  assert.equal(await page.evaluate(()=>state().elapsed),9);
  assert.equal(await page.evaluate(()=>state().memory.events.at(-1).mountain.rounds.length),2);
  assert.equal(await page.evaluate(()=>state().location),"20");
  await page.emulateMedia({reducedMotion:"no-preference"});
  // Ruins: migrate legacy checkpoint, two peaceful activities, route gating and reload.
  await page.evaluate(async()=>{
   const party=[...new Set([cards.find(c=>c.roles.includes("Magic")).id,cards.find(c=>c.roles.includes("Support")).id,cards.find(c=>c.skill_types.includes("Protect")).id,cards.find(c=>c.skill_types.includes("Silence")).id])];
   const ids=[...party,...cards.filter(c=>!party.includes(c.id)).slice(0,9-party.length).map(c=>c.id)];
   const s=(await rpc("new",{deck:ids,selected:ids.slice(0,3),seed:42})).state;
   s.party=party;s.pool=cards.filter(c=>!party.includes(c.id)).map(c=>c.id);
   s.location="19";s.status="checkpoint";s.elapsed=8;s.deeds.good=true;s.inventory.potion=1;s.inventory.information=2;
   setData(await rpc("screen",{state:s}));
  });
  assert.equal(await page.locator('[data-value="ruins-main"].locked').count(),1);
  assert.equal(await page.locator('[data-value="ruins-secret"].locked').count(),1);
  await act("ruins-altar");await confirm();
  await page.waitForFunction(()=>state().visit.successes["ruins-altar"]===1&&!busy);
  await confirm();
  assert.equal(await page.locator('[data-value="ruins-main"].locked').count(),0);
  assert.equal(await page.locator('[data-value="ruins-secret"].locked').count(),1);
  await act("ruins-inscription");await confirm();
  await page.waitForFunction(()=>state().visit.successes["ruins-inscription"]===1&&!busy);
  await confirm();
  await page.reload();await page.locator('[data-value="ruins-secret"]').waitFor({timeout:60000});
  assert.equal(await page.locator('[data-value="ruins-secret"].locked').count(),0);
  assert.equal(await page.locator('[aria-label="Selesai"]').count(),2);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(process.env.KNOWLEDGE_SCREENSHOTS)await page.screenshot({path:process.env.KNOWLEDGE_SCREENSHOTS+"/ruins-"+width+".png"});
  await act("ruins-secret");await page.locator('#sheet [data-action="direct-route"][data-value="21"]').click();
  await page.waitForFunction(()=>state().location==="21"&&!busy);
  assert.equal(await page.evaluate(()=>state().elapsed),10);
  await confirm();
  // Mountain battles: legacy checkpoint, stable roster, actual resolution,
  // reward and arrival at the main entrance, on both mobile viewport widths.
  for(const [loc,aid,count,resource,amount] of [["17","fight-giant",1,"weapon",1],["18","fight-dwarves",6,"gold",6]]){
   await page.evaluate(async loc=>{
    const ids=["Anchor","Arbitrator","Immortal","Ronin","Deflector","Blue Mage","Bard","Proctor","Technomancer"].map(n=>cards.find(c=>c.name===n).id);
    const s=(await rpc("new",{deck:ids,seed:42})).state;
    s.location=loc;s.status="checkpoint";s.elapsed=8;s.inventory.weapon=50;
    setData(await rpc("screen",{state:s}));tab="adventure";render();
   },loc);
   assert.equal(await page.evaluate(()=>state().status),"active");
   await act(aid);
   await page.waitForFunction(()=>modal?.inspect?.enemy?.length>0&&!busy);
   assert.equal(await page.evaluate(()=>modal.inspect.enemy.length),count);
   const enemy=await page.evaluate(()=>modal.inspect.enemy);
   await page.locator('#sheet [data-action="close"]').click();
   await page.reload();
   await page.locator('[data-value="'+aid+'"]').waitFor({timeout:60000});
   await act(aid);
   await page.waitForFunction(()=>modal?.inspect?.enemy?.length>0&&!busy);
   assert.deepEqual(await page.evaluate(()=>modal.inspect.enemy),enemy);
   await page.locator('[data-action="deploy"]').first().click();
   assert.match(await page.locator("#consequence-preview").innerText(),loc==="17"?/Menang \/ Seri/:/Seri:\s*Game Over/);
   assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   if(process.env.M1_SCREENSHOTS)await page.screenshot({path:process.env.M1_SCREENSHOTS+"/mountain-battle-"+loc+"-"+width+".png"});
   await confirm();await page.locator('.resolution.done').waitFor();
   assert.equal(await page.evaluate(()=>state().last.battle.teams[1].length),count);
   assert.equal(await page.evaluate(()=>state().last.battle.outcome),"WIN");
   assert.equal(await page.evaluate(k=>state().last.gain[k],resource),amount);
   assert.equal(await page.evaluate(()=>state().elapsed),9);
   assert.equal(await page.evaluate(()=>state().location),"20");
   assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   await confirm();
  }
  // New village interactions in actual Pyodide and browser UI.
  await page.evaluate(async deck=>{let s=(await rpc("new",{deck,seed:12})).state;s.location="03";setData(await rpc("screen",{state:s}));tab="adventure";render()},deck);
  await page.evaluate(async()=>{let s=structuredClone(state());s.inventory.gold=6;setData(await rpc("screen",{state:s}))});
  await act("hire");assert.equal(await page.locator('#sheet input[type="number"]').count(),0);
  await page.locator('[data-action="step"][data-value="count:1"]').click();
  assert.match(await page.locator("#consequence-preview").innerText(),/Gold.*−4.*2 kartu acak/s);
  await page.locator('[data-action="step"][data-value="count:-1"]').click();
  assert.match(await page.locator("#consequence-preview").innerText(),/Gold.*−2.*1 kartu acak/s);
  await page.locator('#sheet [data-action="close"]').click();
  await page.evaluate(async()=>{let s=structuredClone(state());s.inventory.gold=0;setData(await rpc("screen",{state:s}))});
  await act("welcome");
  assert.equal(await page.locator("#sheet .condition-list").count(),0);
  await confirm();await page.waitForFunction('state().inventory.gold===2 && !busy');
  await confirm();
  assert.equal(await page.locator('[data-value="welcome"] h3').innerText(),"Selamat Datang");
  assert.equal(await page.locator('[data-value="welcome"] .time').getAttribute("aria-label"),"Terkunci");assert.equal(await page.locator('[data-value="welcome"] .activity-symbols').count(),1);assert.equal(await page.locator('.unavailable-activities [data-value="welcome"]').count(),1);
  await act("welcome");assert.equal(await page.locator('#sheet [data-action="confirm"]').count(),0);assert.match(await page.locator("#sheet").innerText(),/Kesempatan habis/);await page.locator('#sheet [data-action="close"]').click();
  await act("move");await choose("05");await page.waitForFunction('state().location==="05" && !busy');
  await act("brew");await page.locator('[data-action="optional"][data-value="free"]').click();
  assert.match(await page.locator("#consequence-preview").innerText(),/Information.*\+1/s);
  await confirm();await page.waitForFunction('state().inventory.information===2 && !busy');await confirm();
  await act("brew");await page.locator('[data-action="optional"][data-value="paid"]').click();
  await confirm();await page.waitForFunction('state().inventory.information===1 && !busy');await confirm();
  await page.reload();await page.getByRole("heading",{name:"Toko Ramuan",exact:true}).waitFor({timeout:60000});
  assert(await page.evaluate('state().inventory.information===1'));
  await act("move");await choose("04");await page.waitForFunction('state().location==="04" && !busy');
  await act("trade");assert.equal(await page.locator('#sheet input[type="number"]').count(),0);
  assert.equal(await page.locator('#sheet [data-action="confirm"]').isDisabled(),true);
  await page.locator('[data-action="step"][data-value="0:1"]').click();
  assert.match(await page.locator("#consequence-preview").innerText(),/Gold.*−2.*Potion.*\+1/s);
  await page.locator('[data-action="step"][data-value="1:1"]').click();
  assert.equal(await page.locator('#sheet [data-action="confirm"]').isDisabled(),true);
  await page.locator('[data-action="step"][data-value="1:-1"]').click();
  assert.equal(await page.locator('#sheet [data-action="confirm"]').isDisabled(),false);
  await page.locator('#sheet [data-action="close"]').click();
  const pickpocket=page.locator('[data-value="pickpocket"]');const pickpocketAvailable=await page.evaluate(()=>data.activities.find(a=>a.id==="pickpocket").variants.some(v=>v.available));assert.equal(await pickpocket.locator('[data-icon="dice"]').count(),1);assert.equal(await pickpocket.evaluate(el=>el.classList.contains("locked")),!pickpocketAvailable);await act("pickpocket");assert.match(await page.locator("#sheet").innerText(),/Percobaan 1: aman 2–6/);await page.locator('#sheet [data-action="close"]').click();
  await act("move");await choose("03");await page.waitForFunction('state().location==="03" && !busy');
  assert.equal(await page.locator('[data-value="welcome"] h3').innerText(),"Selamat Datang");
  assert.equal(await page.locator('[data-value="welcome"] .time').getAttribute("aria-label"),"Terkunci");assert.equal(await page.locator('.unavailable-activities [data-value="welcome"]').count(),1);
  await act("welcome");assert.match(await page.locator("#sheet").innerText(),/Kesempatan habis/);await page.locator('#sheet [data-action="close"]').click();
  assert(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"));
  // Real toll action: retain selected member, mark others as former members without changing their identity.
  await page.evaluate(async deck=>{let s=(await rpc("new",{deck,seed:12})).state;s.location="11";s.inventory.gold=9;setData(await rpc("screen",{state:s}));tab="adventure";render()},deck);
  await act("toll");await page.locator('[data-action="sacrifice"]').first().click();
  assert.match(await page.locator("#consequence-preview").innerText(),/Ditinggalkan:.*\(Relawan\)/s);
  await confirm();await page.waitForFunction('state().removed.length===2 && !busy');assert.match(await page.locator("#sheet .feedback").innerText(),/Ditinggalkan:.*\(Relawan\)/s);await confirm();
  await page.locator("#resources-tab").click();await page.locator('[data-action="resource-tab"][data-value="deck"]').click();
  assert.equal(await page.locator(".full-deck .member-owned").count(),1);
  assert.equal(await page.locator(".full-deck .member-candidate").count(),6);
  assert.equal(await page.locator(".full-deck .member-removed .membership").filter({hasText:"Sudah keluar"}).count(),2);
  await page.locator('[data-action="resource-tab"][data-value="stats"]').click();assert.match(await page.locator(".composition-legend").innerText(),/Sudah keluar/);
  await openJournal();assert.match(await page.locator(".journal").innerText(),/Ditinggalkan:.*\(Relawan\)/s);
  assert(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"));
  // Orientation and retry copy must reflect current state, not promise a reset deadline.
  await page.evaluate(async deck=>{let s=(await rpc("new",{deck,seed:12})).state;s.location="12";s.elapsed=14;setData(await rpc("screen",{state:s}));tab="adventure";render()},deck);
  await act("retreat");assert.match(await page.locator("#consequence-preview").innerText(),/Game Over/);
  await choose("10");await page.waitForFunction('state().status==="game_over" && !busy');
  assert.match(await page.locator(".epilogue").innerText(),/Terlambat/);
  assert.match(await page.locator(".epilogue").innerText(),/Naga menuju desa/);assert.equal(await page.locator(".location-intro,.activity-row,.feedback").count(),0);
  assert(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"));
  // Rewind is a deliberate location-only action; choose a completed checkpoint.
  await page.evaluate(async deck=>{let s=(await rpc("new",{deck,seed:12})).state;let x=await rpc("commit",{state:s,aid:"move",index:0,inputs:{destination:"02"},revision:s.revision});x=await rpc("commit",{state:x.state,aid:"study",index:0,inputs:{},revision:x.state.revision});setData(x);tab="adventure";render()},deck);
  await page.locator(".knowledge-entry").click();
  await page.locator('[data-action="knowledge-question"][data-value="M27"]').click();
  await page.locator('[data-action="knowledge-save"]').click();
  await page.locator('#sheet [data-action="close"]').click();
    assert.equal(await page.locator('.available-activities .activity-row[data-action="rewind-open"]').count(),1);assert.equal(await page.locator('[data-action="rewind-open"] [data-icon="good"],[data-action="rewind-open"] [data-icon="bad"]').count(),2);await page.locator('[data-action="rewind-open"]').click();
  assert.match(await page.locator("#sheet").innerText(),/tidak bisa kembali/i);
  await page.locator('[data-action="rewind-select"]').first().click();
  await page.locator('[data-action="rewind-confirm"]').click();
  await page.waitForFunction(()=>state().memory.rewind_used&&!busy);
  assert.equal(await page.evaluate(()=>state().inventory.information),0);
  assert.equal(await page.evaluate(()=>savedKnowledge()["M27@02"]),"02");
  assert.deepEqual(await page.evaluate(()=>state().deeds),{good:true,bad:true});
  await confirm();
  assert.equal(await page.locator('.unavailable-activities [data-action="rewind-locked"]').count(),1);
  await page.reload();await page.locator('[data-action="rewind-locked"]').waitFor({timeout:60000});
  assert.equal(await page.locator('.unavailable-activities [data-action="rewind-locked"]').count(),1);
  // Direct Battle, loss recap, reload before and after accepting mandatory retry.
  await page.evaluate(async()=>{const ids=["Anchor","Arbitrator","Immortal","Ronin","Deflector","Blue Mage","Bard","Proctor","Technomancer"].map(n=>cards.find(c=>c.name===n).id);let s=(await rpc("new",{deck:ids,seed:42})).state;s.location="13";s.party=ids.slice(0,3);s.pool=ids.slice(3);s.inventory.potion=2;setData(await rpc("screen",{state:s}));tab="adventure";render()});
  await act("fight-spiders");await page.locator('[data-action="deploy"]').first().click();
  assert.match(await page.locator(".battle-resources").innerText(),/2 Potion/);
  assert.doesNotMatch(await page.locator("#consequence-preview").innerText(),/Weapon: \+/);
  await confirm();await page.locator('.resolution[data-kind="battle"]').waitFor();
  assert.equal(await page.locator('[data-action="retry-accept"]').count(),0);
  assert(await page.locator('#sheet [data-action="confirm"]').isDisabled());
  await page.keyboard.press("Escape");assert(await page.locator("#sheet").isVisible());
  await page.locator('.resolution.done').waitFor();
  assert.deepEqual(await page.locator('[data-total]').allTextContents(),await page.evaluate(()=>state().last.battle.totals.map(String)));
  assert.match(await page.locator('.resolution-outcome').innerText(),/LOSE/);
  if(process.env.M1_SCREENSHOTS)await page.screenshot({path:process.env.M1_SCREENSHOTS+'/battle-'+width+'.png'});
  const battleRevision=await page.evaluate(()=>state().revision);
  await page.reload();await page.locator('.resolution.done').waitFor({timeout:60000});
  assert.equal(await page.evaluate(()=>state().revision),battleRevision);
  await confirm();await page.locator('[data-action="retry-accept"]').waitFor();
  assert.match(await page.locator("#sheet").innerText(),/Menolak Tumbang/);
  await page.reload();await page.locator('[data-action="retry-accept"]').waitFor({timeout:60000});
  await page.locator('[data-action="retry-accept"]').click();
  await page.locator('[data-action="deploy"]').first().waitFor();
  await page.reload();await page.locator('[data-action="deploy"]').first().waitFor({timeout:60000});
  assert.equal(await page.locator('#sheet [data-action="close"]').count(),0);
  await page.locator('[data-action="deploy"]').first().click();
  await page.locator('[data-action="choose-potion"]').click();
  await page.locator('[data-action="back-deploy"]').waitFor();
  assert(await page.locator(".status-effect .ico-protect,.status-effect .ico-silence").count()>0);
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.locator('[data-action="back-deploy"]').click();await page.waitForFunction(()=>modal?.stage==="deploy"&&!busy);
  await confirm();await page.locator(".resolution.done").waitFor();await confirm();await page.waitForFunction(()=>state().status==="game_over"&&!busy);
  assert.equal(await page.evaluate(()=>state().elapsed),2);assert.match(await page.locator(".epilogue .narrative").innerText(),/menjadi santapan/);assert.equal(await page.locator(".location-intro,.activity-row").count(),0);
  // Terminal timeout in a village suppresses ordinary ambience even on reload.
  await page.evaluate(async deck=>{let s=(await rpc("new",{deck,seed:12})).state;s.location="05";s.elapsed=14;setData(await rpc("commit",{state:s,aid:"brew",index:0,inputs:{},revision:s.revision}));render()},deck);
  assert.match(await page.locator(".epilogue .narrative").innerText(),/Naga itu telah datang/);
  assert.equal(await page.locator(".location-intro,.activity-row,.feedback").count(),0);
  await page.reload();await page.locator(".epilogue").waitFor({timeout:60000});
  assert.match(await page.locator(".epilogue").innerText(),/Time 15\/15/);
  // Final losses in Bandit/Witch have distinct fatal narratives, not generic location copy.
  for(const [loc,aid,word] of [["11","fight-bandits","menghabisi"],["14","fight-witch","untuk selamanya"]]){
    await page.evaluate(async ([loc,aid])=>{const ids=["Anchor","Arbitrator","Immortal","Ronin","Deflector","Blue Mage","Bard","Proctor","Technomancer"].map(n=>cards.find(c=>c.name===n).id);let s=(await rpc("new",{deck:ids,seed:42})).state;s.location=loc;s.party=ids.slice(0,3);s.pool=ids.slice(3);s.elapsed=13;for(const cid of s.party){const d=await rpc("commit",{state:s,aid,index:0,inputs:{deploy:[cid]},revision:s.revision});if(d.state.status==="game_over"){setData(d);render();return}}throw Error("No terminal losing formation")},[loc,aid]);
    assert.match(await page.locator(".epilogue .narrative").innerText(),new RegExp(word));
    assert.equal(await page.locator(".location-intro,.activity-row").count(),0);
    assert(await page.locator('.epilogue [data-action="result"]').isVisible());
  }
  // Chief speaks only as an active party member, never if removed.
  await page.evaluate(async deck=>{const ids=["Anchor","Arbitrator","Immortal","Ronin","Deflector","Blue Mage","Bard","Proctor","Technomancer"].map(n=>cards.find(c=>c.name===n).id);let s=(await rpc("new",{deck:ids,seed:42})).state;s.party=ids.slice(0,5);s.pool=ids.slice(5);setData(await rpc("commit",{state:s,aid:"chief",index:0,inputs:{recruit:[ids[7]]},revision:s.revision}));render()},deck);
  assert.match(await page.locator(".location-intro").innerText(),/Kepala desa yang kini bersama kalian/);
  await page.evaluate(async()=>{const s=state(),cid=Object.keys(s.identities).find(id=>s.identities[id]==="Village Chief");s.party=s.party.filter(id=>id!==cid);s.removed.push(cid);setData(await rpc("screen",{state:s}));render()});
  assert.doesNotMatch(await page.locator(".location-intro").innerText(),/Kepala desa yang kini bersama kalian|menyambut kalian/);
  // Special items: stable catalog, explicit purchase/owner, mobile modal, save,
  // optional enemy-target potion with zero ordinary Potion.
  await page.evaluate(async()=>{const ids=["Anchor","Arbitrator","Immortal","Ronin","Deflector","Blue Mage","Bard","Proctor","Technomancer"].map(n=>cards.find(c=>c.name===n).id);let s=(await rpc("new",{deck:ids,seed:42})).state;s.location="05";s.party=ids.slice(0,3);s.pool=ids.slice(3);s.inventory.gold=13;setData(await rpc("screen",{state:s}));tab="adventure";render()});
  await act("special-potion");
  assert.equal(await page.locator(".special-option").count(),5);
  assert(await page.locator('#sheet [data-action="confirm"]').isDisabled());
  const offer=await page.locator(".special-option").allTextContents();
  await page.locator('#sheet [data-action="close"]').click();await act("special-potion");
  assert.deepEqual(await page.locator(".special-option").allTextContents(),offer);
  await page.locator(".special-option").first().click();
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await confirm();await page.waitForFunction(()=>state().special?.potion&&!busy);
  assert.equal(await page.evaluate(()=>state().inventory.gold),6);await confirm();
  await page.evaluate(async()=>{let s=state();s.location="06";setData(await rpc("screen",{state:s}));render()});
  await act("special-weapon");assert.equal(await page.locator(".special-option").count(),9);
  await page.locator(".special-option").first().click();
  assert(await page.locator('#sheet [data-action="confirm"]').isDisabled());
  await page.locator('[data-action="special-owner"]').first().click();await confirm();
  await page.waitForFunction(()=>state().special?.weapon&&!busy);
  assert.equal(await page.evaluate(()=>state().inventory.gold),0);await confirm();
  await page.reload();await page.locator('h1.location-title').waitFor({timeout:60000});
  await page.locator("#resources-tab").click();assert.match(await page.locator(".special-inventory").innerText(),/Ramuan Spesial.*Senjata Spesial/s);
  await page.locator("#story-tab").click();
  assert.equal(await page.locator('[data-action="activity"][data-value="steal"] .summary .ico-terminal').count(),1);
  assert.doesNotMatch(await page.locator('[data-action="activity"][data-value="steal"]').innerText(),/Tertangkap berarti Game Over/);
  await page.evaluate(async()=>{let s=state();s.location="13";setData(await rpc("screen",{state:s}));render()});
  await act("fight-spiders");await page.locator('[data-action="deploy"]').first().click();
  assert.match(await page.locator(".battle-resources").innerText(),/1 Ramuan Spesial/);
  assert(await page.locator('[data-action="choose-potion"]').isEnabled());
  await page.locator('[data-action="choose-potion"]').click();
  await page.locator('[data-action="special-target"][data-value="1,0"]').waitFor();
  await page.locator('[data-action="special-target"][data-value="1,0"]').click();
  await page.waitForFunction(()=>modal?.inputs.special_target?.join()==="1,0"&&!busy);
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await confirm();await page.waitForFunction(()=>state().special.potion.used&&!busy);
  assert.equal(await page.evaluate(()=>state().last.battle_evidence.special_potion.side),1);
  await page.locator(".resolution.done").waitFor();
  assert.match(await page.locator(".resolution-consequence").innerText(),/Digunakan pada/);
  await confirm();
  // M1: actual dice evidence, saved checkpoint, and route gating.
  await page.evaluate(async deck=>{close();let s=(await rpc("new",{deck,seed:12})).state;s.location="12";s.inventory.information=12;setData(await rpc("screen",{state:s}));tab="adventure";render()},deck);
  await act("unmarked-trail");await page.locator('[data-action="step"][data-value="count:1"]').click();
  const expectedRolls=await page.evaluate(async()=>{const s=structuredClone(state());return (await rpc("commit",{state:s,aid:"unmarked-trail",index:0,inputs:{count:2},revision:s.revision})).state.last.rolls});
  await confirm();await page.locator('.resolution[data-kind="dice"]').waitFor();
  assert.equal(await page.locator('[data-action="pending-route"]').count(),0);
  assert(await page.locator('#sheet [data-action="confirm"]').isDisabled());
  await page.locator('.resolution.done').waitFor();
  assert.deepEqual(await page.locator('.resolution-dice .die').allTextContents(),expectedRolls.map(String));
  assert.deepEqual(await page.evaluate(()=>state().last.rolls),expectedRolls);
  if(process.env.M1_SCREENSHOTS)await page.screenshot({path:process.env.M1_SCREENSHOTS+'/dice-'+width+'.png'});
  await page.reload();await page.locator('.resolution.done').waitFor({timeout:60000});
  assert.deepEqual(await page.locator('.resolution-dice .die').allTextContents(),expectedRolls.map(String));
  await confirm();await page.locator('[data-action="pending-route"]').first().waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(key))._resolution),undefined);
  // LAW source, actual status, score, WIN and no early route choices.
  await page.evaluate(async()=>{close();const ids=["Anchor","Immortal","Ronin","Arbitrator","Deflector","Blue Mage","Bard","Proctor","Technomancer"].map(n=>cards.find(c=>c.name===n).id);let s=(await rpc("new",{deck:ids,seed:42})).state;s.location="14";s.party=ids.slice(0,3);s.pool=ids.slice(3);s.inventory.weapon=30;setData(await rpc("screen",{state:s}));tab="adventure";render()});
  await act("fight-witch");for(const btn of await page.locator('[data-action="deploy"]').all())await btn.click();
  await confirm();await page.locator('.resolution[data-kind="battle"]').waitFor();
  await page.locator('.resolution.done').waitFor();
  const actual=await page.evaluate(()=>state().last.battle);
  assert.equal(actual.outcome,"WIN");assert.equal(actual.active_law.side,1);
  assert.equal(await page.locator('.resolution-card.law-source').count(),1);
  assert.equal(await page.locator('.resolution-card.status-silenced').count(),actual.teams.flat().filter(c=>c.status==="Silenced").length);
  assert.deepEqual(await page.locator('[data-total]').allTextContents(),actual.totals.map(String));
  if(process.env.M1_SCREENSHOTS)await page.screenshot({path:process.env.M1_SCREENSHOTS+'/law-'+width+'.png'});
  assert(await page.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await confirm();
  assert.deepEqual(errors,[]);await page.close();
 }
 // Desktop layout and shared shell smoke (same actual browser runtime).
 const desktop=await browser.newPage({viewport:{width:1366,height:900}});
 await desktop.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:8765/")?r.continue():r.abort());
 await desktop.goto("http://127.0.0.1:8765/");
 await desktop.locator("#random").waitFor({timeout:60000});
 if(process.env.UI_SCREENSHOTS)await desktop.screenshot({path:process.env.UI_SCREENSHOTS+"/desktop-prolog.png"});
 for(let i=0;i<3;i++)await desktop.locator('[data-action="volunteer"]').nth(i).click();
 await desktop.locator("#start").click();
 await desktop.getByRole("heading",{name:"Balai Desa",exact:true}).waitFor();
 assert(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 if(process.env.UI_SCREENSHOTS)await desktop.screenshot({path:process.env.UI_SCREENSHOTS+"/desktop-story.png"});
 await desktop.locator('[data-action="activity"][data-value="move"]').click();
 assert(await desktop.locator("#sheet").evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 if(process.env.UI_SCREENSHOTS)await desktop.screenshot({path:process.env.UI_SCREENSHOTS+"/desktop-route.png"});
 await desktop.close();
 console.log("PASS private HTTP preview, actual Pyodide, recruitment, locked state, save, marketplace flavor at 320/390");
} finally {await browser.close()}







