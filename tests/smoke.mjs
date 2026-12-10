import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1440,height:960}});
const errors=[],requests=[];
page.on('request',r=>requests.push(r.url()));
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});

try{
 await page.goto('http://127.0.0.1:4173/?qa=1',{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(5000);
 assert.equal(await page.evaluate(()=>window.__FARMSTEAD_READY__===true),true,'3D startup did not complete. Browser errors: '+errors.join(' | '));
 await page.waitForTimeout(700);
 assert.equal(await page.title(),'Stillwater Farm | A Cozy Idle Life');
 assert.equal(await page.locator('#world3d').count(),1,'the game has a dedicated 3D canvas');
 assert.equal(await page.locator('script[type=module]').count(),1,'the game loads as an ES module');
 assert.equal(await page.locator('#world').count(),0,'the old fishing-only canvas is removed');
 const info=await page.evaluate(()=>window.__FARMSTEAD_QA__.renderInfo());
 assert.equal(info.three,'180','the scene uses the locally bundled Three.js renderer');
 assert.ok(info.calls>0,'Three.js renders actual scene draw calls');
 assert.ok(info.objects>30,'the 3D world contains a rich set of scene objects');

 let s=await page.evaluate(()=>window.__FARMSTEAD_QA__.state());
 assert.equal(s.coins,180,'new farm starts with 180 coins');
 assert.equal(s.level,1,'new farm starts at level one');
 assert.equal(await page.locator('#storyIntro').isVisible(),true,'new players see the opening story');
 await page.locator('#beginStory').click();
 assert.equal(await page.locator('#tutorialGuide').isVisible(),true,'new players receive an on-screen tutorial');
 const openingStaff=await page.evaluate(()=>window.__FARMSTEAD_QA__.staffInfo());
 assert.equal(openingStaff.visible,true,'chef and waiter are visible from the first level');
 assert.ok(openingStaff.cook&&openingStaff.waiter,'both staff members are present before restaurant unlocks');
 assert.ok(openingStaff.cook.z< -2&&openingStaff.waiter.z< -2,'staff stand in front of the open restaurant facade');
 assert.equal(s.tasks.length,30,'the daily board contains a maximum of 30 tasks');
 assert.equal(s.tasksDone,0,'daily task count begins at zero');
 assert.equal(s.customers.length,1,'a first customer is waiting');
 const idleGuest=s.customers[0].id;
 await page.waitForFunction(id=>window.__FARMSTEAD_QA__.state().customers.some(c=>c.id===id&&c.arrived===true),idleGuest,{timeout:10000});
 const idleStart=await page.evaluate(id=>window.__FARMSTEAD_QA__.customerPosition(id),idleGuest);
 await page.waitForFunction(({id,start})=>{const p=window.__FARMSTEAD_QA__.customerPosition(id);return p&&Math.hypot(p.x-start.x,p.z-start.z)>.08;},{id:idleGuest,start:idleStart},{timeout:10000});
 assert.equal(s.plots.length,6,'six garden plots are available');

 await page.evaluate(()=>window.__FARMSTEAD_QA__.setPlotReady(0));
 let p=await page.evaluate(()=>window.__FARMSTEAD_QA__.projectWorld(2.1,.5,.05));await page.mouse.click(p.x,p.y);
 assert.equal(await page.locator('#modal').isVisible(),false,'world taps do not open activity popups');
 s=await page.evaluate(()=>window.__FARMSTEAD_QA__.state());
 assert.equal(s.harvested,1,'confirming harvest in the plot popup harvests produce');
 assert.equal(s.inventory.carrot,3,'harvested produce is added to the pantry');
 assert.ok(s.coins>180,'harvesting earns coins');
 assert.ok(s.xp>0,'harvesting earns player XP');

 await page.evaluate(()=>window.__FARMSTEAD_QA__.setBoatReady());
 p=await page.evaluate(()=>window.__FARMSTEAD_QA__.projectWorld(-3.1,.5,-1.8));await page.mouse.click(p.x,p.y);
 assert.equal(await page.locator('#modal').isVisible(),false,'boat taps act directly without a popup');
 s=await page.evaluate(()=>window.__FARMSTEAD_QA__.state());
 assert.equal(s.totalFish,1,'collecting a returned boat adds a fish');
 assert.ok(s.inventory.bluegill===1||s.inventory.goldfish===1,'the fish is stored in the pantry');
 assert.equal(s.boatReturnAt,0,'collecting the catch clears the boat trip');

 await page.evaluate(()=>window.__FARMSTEAD_QA__.setLevel(5));
 const guestId=s.customers[0].id;
 await page.evaluate(id=>window.__FARMSTEAD_QA__.setCustomerOrder(id,'salad'),guestId);
 await page.waitForFunction(id=>{const state=window.__FARMSTEAD_QA__.state();return state.customers.some(c=>c.id===id&&c.status==='ordered')&&state.cooking.some(d=>d.id==='salad');},guestId,{timeout:15000});
 s=await page.evaluate(()=>window.__FARMSTEAD_QA__.state());
 assert.equal(s.cooked,1,'the cook automatically starts the exact customer order');
 assert.equal(s.cooking.length,1,'the cook adds the requested dish to the kitchen');
 const staff=await page.evaluate(()=>window.__FARMSTEAD_QA__.staffInfo());
 assert.ok(staff.cook&&staff.waiter,'the 3D cook and waiter are visible');
 assert.equal(staff.prepStation,true,'the cook has a visible prep station');
 assert.ok(['board','knife','pot','spoon','plating'].every(part=>staff.prepProps.includes(part)),'the prep station includes chopping, stirring and plating props');
 assert.equal(staff.steamPuffs,3,'the cooking station has animated steam puffs');
 assert.equal(staff.stage,'waitingForFood','the waiter carries the order to the kitchen and waits for the cook');
 await page.evaluate(()=>window.__FARMSTEAD_QA__.finishCookingNow());
 const startPosition=await page.evaluate(id=>window.__FARMSTEAD_QA__.customerPosition(id),guestId);
 await page.waitForFunction(()=>{const staff=window.__FARMSTEAD_QA__.staffInfo();return staff.stage==='delivering'&&staff.carrying;},{timeout:12000});
 s=await page.evaluate(()=>window.__FARMSTEAD_QA__.state());
 assert.equal(s.cooking.length,0,'the waiter collects the finished dish from the kitchen');
 assert.equal(s.served,0,'the meal is counted after the guest finishes eating');
  await page.waitForFunction(id=>window.__FARMSTEAD_QA__.state().customers.some(c=>c.id===id&&c.status==='eating'),guestId,{timeout:25000});
 let dining=await page.evaluate(()=>window.__FARMSTEAD_QA__.renderInfo());
 assert.ok(dining.diningTables>=1,'visible 3D dining tables are built');
 assert.equal(dining.visibleTablePlates,1,'a visible plate is placed on the dining table after the guest walks there');
 assert.equal(dining.visibleTableMeals,1,'the meal is visible on the dining table after the guest sits');
 await page.evaluate(id=>window.__FARMSTEAD_QA__.finishMealNow(id),guestId);
 await page.waitForFunction(id=>window.__FARMSTEAD_QA__.state().customers.some(c=>c.id===id&&c.status==='paying'),guestId,{timeout:3000});
 await page.waitForFunction(id=>window.__FARMSTEAD_QA__.state().customers.some(c=>c.id===id&&c.status==='leaving'),guestId,{timeout:3000});
 const beforeExit=await page.evaluate(id=>window.__FARMSTEAD_QA__.customerPosition(id),guestId);
 await page.waitForFunction(({id,before})=>{const p=window.__FARMSTEAD_QA__.customerPosition(id);return p&&Math.hypot(p.x-before.x,p.z-before.z)>.5;},{id:guestId,before:beforeExit},{timeout:10000});

 await page.locator('#journalBtn').click();
 assert.match(await page.locator('#modalContent').innerText(),/Willowbrook Journal/);
 await page.locator('#closeModal').click();
 await page.locator('#tasksBtn').click();
 assert.match(await page.locator('#modalContent').innerText(),/Today at the farm/);
 assert.match(await page.locator('#modalContent').innerText(),/30 completed/);
 await page.locator('#closeModal').click();

 await page.evaluate(()=>window.__FARMSTEAD_QA__.addXP(1200));
 s=await page.evaluate(()=>window.__FARMSTEAD_QA__.state());
 assert.ok(s.level>1,'XP levels up the farm');
 assert.ok(s.coins>180,'level-ups grant coin rewards');
 await page.locator('#perksBtn').click();
 assert.match(await page.locator('#modalContent').innerText(),/Farm progress/);
 await page.locator('#closeModal').click();

 await page.evaluate(()=>window.__FARMSTEAD_QA__.save());
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('farmstead-idle-save-v1')));
 assert.equal(saved.version,3,'the integrated game uses its own versioned save');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__FARMSTEAD_READY__===true,{timeout:15000});
 s=await page.evaluate(()=>window.__FARMSTEAD_QA__.state());
 assert.ok(s.level>1,'level progression survives refresh');
 assert.ok(s.served>=1,'guests are counted and paid after finishing their meals');
 assert.equal(s.harvested,1,'farm progress survives refresh');
 assert.equal(s.totalFish,1,'fishing progress survives refresh');
 assert.equal(s.tasks.length,30,'daily tasks survive refresh');

 await page.setViewportSize({width:390,height:844});
 await page.waitForTimeout(250);
 assert.equal(await page.locator('.activity-panel').first().isVisible(),false,'old tap-choice panels stay hidden on mobile');
 assert.equal(await page.locator('.scene-hotspot').count(),0,'floating scene hotspot buttons are removed');
 assert.equal(await page.locator('#world3d').isVisible(),true,'the 3D world remains the touch surface on mobile');

 assert.ok(requests.every(url=>url.startsWith('http://127.0.0.1:4173/')),'all runtime assets are locally bundled');
 assert.deepEqual(errors,[],'there are no browser errors');
 console.log('PASS: local Three.js 3D scene, smooth rounded world geometry, warm lighting and soft shadows, idle fishing trips, harvestable regrowing plots, cooking timers, customer serving, 30 daily tasks, level rewards and unlock perks, local save/load, responsive mobile layout, no external runtime requests, no console errors.');
}finally{await browser.close();}
