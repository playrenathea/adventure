import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
 for (const width of [320,390]) {
  const page = await browser.newPage({viewport:{width,height:844}});
  const errors=[]; page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",r=>r.request().url().startsWith("http://127.0.0.1:8765/")?r.continue():r.abort());
  await page.goto("http://127.0.0.1:8765/");
  await page.locator("#random").waitFor({timeout:60000});
  const deck=["P1 - Priestess","P1 - Sentinel","P1 - Adventurer","P1 - Witch","P1 - Fighter","P1 - Ranger","P1 - Fallen Guardian","P1 - Iron Guardian","P1 - Hermit"];
  await page.evaluate(async deck=>{setData(await rpc("new",{deck,seed:12}));tab="adventure";render()},deck);
  assert.equal(await page.locator(".journey-track .current").count(),1);
  assert.equal(await page.locator("nav.footer").count(),0);
  assert.equal(await page.locator("#adventure-floating").isVisible(),false);
  assert.match(await page.locator("#journal-open").innerText(),/Journal/);
  assert.match(await page.locator(".head-time").innerText(),/Time 0\/15/);
  await page.locator('[data-action="help"][data-value="weapon"]').click();
  assert.match(await page.locator("#sheet").innerText(),/3 Power/);
  await page.locator('#sheet [data-action="close"]').click();
  await page.locator("#party-open").click();
  assert.match(await page.locator(".deed-effect").innerText(),/Protect dan Silence/);
  assert(await page.evaluate(()=>{const h=[...document.querySelectorAll("#main h2")].map(x=>x.textContent);return h.indexOf("Bekal")<h.findIndex(x=>x.startsWith("Recruitment Pool"))}));
  assert(await page.locator("#adventure-floating").isVisible());
  await page.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));
  assert(await page.locator("#adventure-floating").evaluate(el=>{const b=el.getBoundingClientRect();return b.bottom<=innerHeight&&b.top>=0&&Math.abs(b.left+b.width/2-innerWidth/2)<2}));
  await page.locator("#adventure-floating").click();
  assert.equal(await page.locator("#adventure-floating").isVisible(),false);
  assert(await page.locator(".activity-row").first().isVisible());
  // Direct support-view navigation must not consume Time or mutate the save.
  const beforeNav=await page.evaluate(()=>JSON.stringify(state()));
  await page.locator("#party-open").click();
  assert.equal(await page.locator("#party-open").getAttribute("aria-current"),"page");
  await page.locator("#journal-open").click();
  await page.locator(".logbook-prose").waitFor();
  assert.equal(await page.locator("#journal-open").getAttribute("aria-current"),"page");
  await page.locator('[data-action="journal-mode"][data-value="history"]').click();
  await page.locator("#party-open").click();
  await page.locator("#journal-open").click();
  assert(await page.locator("#journal-member").isVisible());
  await page.locator("#adventure-floating").click();
  assert.equal(await page.evaluate(()=>JSON.stringify(state())),beforeNav);
  await page.locator("#journal-open").click();
  await page.locator('[data-action="journal-mode"][data-value="logbook"]').click();
  await page.locator("#adventure-floating").click();
  for(const [good,bad,cls,effects] of [[true,false,"good","Protect saja"],[false,true,"bad","Silence saja"],[true,true,"neutral","Protect dan Silence"],[false,false,"neutral","Protect dan Silence"]]){
    await page.evaluate(async ([good,bad])=>{let s=structuredClone(state());s.deeds={good,bad};setData(await rpc("screen",{state:s}))},[good,bad]);
    assert(await page.locator("#party-open").evaluate((el,cls)=>el.classList.contains(cls),cls));
    if(cls==="neutral")assert.equal(await page.locator(".party-alignment").count(),0);else assert.equal(await page.locator(".party-alignment").innerText(),cls==="good"?"Protect":"Silence");
    await page.locator("#party-open").click();assert.match(await page.locator(".deed-effect").innerText(),new RegExp(effects));await page.locator("#party-back").click();
  }
  assert.match(await page.locator(".journey-label").innerText(),/Page 1\/30.*Village/);
  assert.match(await page.locator('[data-action="activity"][data-value="chief"] .summary').innerText(),/Recruit 1 dengan Law.*3 Information/s);
  await page.locator('[data-action="activity"][data-value="chief"]').click();
  assert.equal(await page.locator("#sheet .requirements").count(),0);
  assert.match(await page.locator("#sheet .reward-group").innerText(),/Reward.*Recruit 1 dengan Law.*3 Information.*Syarat/s);
  await page.locator('#sheet [data-action="close"]').click();
  const act=aid=>page.locator('[data-action="activity"][data-value="'+aid+'"]').click();
  const choose=loc=>page.locator('[data-action="destination"][data-value="'+loc+'"]').click();
  const confirm=()=>page.locator('#sheet [data-action="confirm"]').click();
  await page.locator('[data-action="activity"][data-value="move"]').focus();await page.keyboard.press("Enter");await choose("02");assert.equal(await page.locator('[data-action="destination"][data-value="02"]').getAttribute("aria-pressed"),"true");assert.equal(await page.locator('[data-action="destination"][data-value="02"]').evaluate(el=>el===document.activeElement),true);assert.match(await page.locator("#consequence-preview").innerText(),/RUSH · Time 0\/15/);assert.match(await page.locator("#consequence-preview").innerText(),/Temple/);await confirm();await page.waitForFunction('state().location==="02" && !busy');
  assert.equal(await page.locator(".activity-row .condition-list").count(),0);assert.match(await page.locator('[data-action="activity"][data-value="study"] .reward-base').innerText(),/3 Information/);assert.match(await page.locator('[data-action="activity"][data-value="study"] .reward-extra').innerText(),/Additional Reward.*2 Information/);await act("study");assert.match(await page.locator("#sheet").innerText(),/Additional Reward:\s*2 Information/);assert.match(await page.locator("#sheet").innerText(),/Punya Magic/);assert.match(await page.locator("#sheet").innerText(),/Punya Support/);assert.equal(await page.locator("#sheet .reward-group").filter({hasText:"Additional Reward:"}).locator(".condition-item").count(),2);await page.locator('#sheet [data-action="close"]').click();await act("calling");await page.locator('[data-action="recruit"][data-value="P1 - Witch"]').click();await confirm();await page.waitForFunction('state().party.includes("P1 - Witch") && !busy');
  await confirm();await act("calling");assert.equal(await page.locator('#sheet [data-action="confirm"]').count(),0);await page.locator('#sheet [data-action="close"]').click();
  await page.reload();await page.getByRole("heading",{name:"Temple",exact:true}).waitFor({timeout:60000});assert(await page.evaluate('state().party.includes("P1 - Witch")'));
  await page.locator("#journal-open").click();await page.locator(".logbook-prose").waitFor();assert.match(await page.locator(".logbook-prose").innerText(),/naga/);assert.match(await page.locator(".logbook-prose").innerText(),/penghuni kuil \(Witch\)/i);await page.locator('[data-action="journal-mode"][data-value="history"]').click();assert.equal(await page.locator(".journal-entry").count(),3);assert.match(await page.locator(".journal").innerText(),/Bergabung:.*Witch/);await page.locator("#journal-member").selectOption("P1 - Witch");assert.equal(await page.locator(".journal-entry").count(),1);assert(await page.locator("#adventure-floating").isVisible());await page.locator("#adventure-floating").click();assert.equal(await page.locator("#adventure-floating").isVisible(),false);assert(await page.locator('[data-value="calling"]').isVisible());
  await act("move");await choose("01");await confirm();await page.waitForFunction('state().location==="01" && !busy');assert.equal(await page.locator(".page-memory").count(),1);assert.equal(await page.locator('[data-value="move"] .activity-memory').count(),1);
  await act("move");await choose("04");await confirm();await page.waitForFunction('state().location==="04" && !busy');
  for(const aid of ["catch","pickpocket","trade","move"]){
    const flavor=page.locator('[data-action="activity"][data-value="'+aid+'"] .flavor');
    assert(await flavor.isVisible());assert((await flavor.innerText()).length>0);
    await act(aid);assert((await page.locator("#sheet").innerText()).length>0);await page.locator('#sheet [data-action="close"]').click();
  }
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="12";s.visit={attempts:{},successes:{}};setData(await rpc("screen",{state:s}))});await act("left-path");assert.doesNotMatch(await page.locator("#sheet").innerText(),/Lost Woods/);await page.locator('#sheet [data-action="close"]').click();
  await page.evaluate(async()=>{let s=structuredClone(state());s.location="13";s.status="active";s.inventory.potion=6;s.inventory.information=12;s.pending=null;s.visit={attempts:{},successes:{}};setData(await rpc("screen",{state:s}))});
  assert.match(await page.locator(".journey-label").innerText(),/Page 13\/30.*Forest/);
  await act("fight-spiders");assert.match(await page.locator("#sheet").innerText(),/Game Over/);await page.locator('#sheet [data-action="close"]').click();await act("sleeping-brew");assert.match(await page.locator("#consequence-preview").innerText(),/6 → 0/);assert.match(await page.locator("#consequence-preview").innerText(),/RUSH/);await confirm();await page.waitForFunction('state().pending?.kind==="route" && !busy');
  await page.reload();await page.locator("#sheet-title").filter({hasText:"Exit the Woods"}).waitFor({timeout:60000});
  await page.locator('[data-action="pending-route"][data-value="0"]').click();await confirm();await page.waitForFunction('state().status==="segment_complete" && !busy');
  assert.match(await page.locator(".journey-label").innerText(),/Page 15\/30.*River/);
  await confirm();await page.locator("#sheet").waitFor({state:"hidden"});
  await page.locator("#journal-open").click();await page.locator(".logbook-prose").waitFor();assert.match(await page.locator(".logbook-prose").innerText(),/mencapai sungai/);await page.locator('[data-action="journal-mode"][data-value="history"]').click();assert.match(await page.locator(".journal").innerText(),/Pilihan perjalanan/);assert.match(await page.locator(".journal").innerText(),/Lost Woods → River/);await page.locator("#journal-back").click();
  assert(await page.evaluate("document.documentElement.scrollWidth<=innerWidth"));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log("PASS private HTTP preview, actual Pyodide, recruitment, locked state, save, marketplace flavor at 320/390");
} finally {await browser.close()}
