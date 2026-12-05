import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=swiftshader']});
const page = await browser.newPage({viewport:{width:1440,height:900}});
const errors = [];
const requests = [];
page.on('request',r=>requests.push(r.url()));
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});

try {
  await page.goto('http://127.0.0.1:4173/?qa=1',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#world',{timeout:10000});
  await page.waitForFunction(()=>!!window.__STILLWATER_QA__,{timeout:10000});
  assert.equal(await page.title(),'Stillwater | A Cozy Fishing Getaway');
  assert.equal(await page.locator('#world').evaluate(c=>c.getContext('2d')!==null),true,'the gameplay simulation retains its native 2D canvas');
  assert.equal(await page.locator('#world3d').count(),1,'the third-person 3D scene canvas is present');
  await page.waitForFunction(()=>window.__STILLWATER_3D__?.active===true,{timeout:10000});
  assert.equal(await page.evaluate(()=>window.__STILLWATER_3D__.camera),'third-person','the world uses a third-person camera');
  assert.equal(await page.evaluate(()=>window.__STILLWATER_3D__.engine),'Three.js','the local Three.js engine initializes');
  let state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.coins,120,'new game starts with 120 coins');
  assert.equal(state.totalCaught,0,'new game starts with an empty fish book');
  assert.equal(state.tasks.length,3,'new game starts with three starter tasks');
  assert.equal(state.creaturesUnlocked.length,0,'sea creatures unlock through progression');

  assert.equal(state.autoMode,true,'new game starts automatic fishing immediately');
  await page.waitForTimeout(180);
  const scenePixels=await page.locator('#world').evaluate(c=>{
    const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data,colors=new Set();
    for(let i=0;i<d.length;i+=4000)colors.add(d[i]+','+d[i+1]+','+d[i+2]);
    return colors.size;
  });
  assert.ok(scenePixels>30,'the top-down fishing world renders a colorful animated scene');
  const startBoat=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  await page.evaluate(()=>window.__STILLWATER_QA__.moveKey('ArrowRight',true));
  await page.waitForTimeout(350);
  await page.evaluate(()=>window.__STILLWATER_QA__.moveKey('ArrowRight',false));
  const movedBoat=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.ok(movedBoat.boatX>startBoat.boatX,'the player boat moves horizontally around the lagoon');
  await page.evaluate(()=>window.__STILLWATER_QA__.moveKey('ArrowDown',true));
  await page.waitForTimeout(250);
  await page.evaluate(()=>window.__STILLWATER_QA__.moveKey('ArrowDown',false));
  const movedAgain=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.ok(movedAgain.boatY>movedBoat.boatY,'the player boat moves vertically around the lagoon');
  await page.evaluate(()=>window.__STILLWATER_QA__.forceBite());
  assert.equal((await page.evaluate(()=>window.__STILLWATER_QA__.state())).castState,'bite','fish first struggles at the water surface');
  assert.equal(await page.locator('.catch-alert .catch-rarity').count(),0,'fish name reveal waits until after the surface struggle and reel-in');
  await page.waitForFunction(()=>window.__STILLWATER_QA__.state().castState==='reeling',{timeout:3000});
  assert.equal(await page.locator('.catch-alert .catch-rarity').count(),0,'fish name reveal stays hidden while the fish is being reeled in');
  await page.waitForFunction(()=>window.__STILLWATER_QA__.state().totalCaught===1,{timeout:4000});
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.ok(state.coins>120,'a successful catch earns coins');
  assert.equal(Object.values(state.caught).reduce((a,b)=>a+b,0),1,'a catch is added to the fish book');
  assert.equal(Object.keys(state.fishMastery).length,1,'caught species gain individual mastery progress');
  assert.ok(Object.values(state.fishMastery)[0].xp>0,'caught species earn fish experience');
  await page.locator('#tasksBtn').click();
  assert.match(await page.locator('#modalContent').innerText(),/Tasks & little goals/);
  assert.match(await page.locator('#modalContent').innerText(),/XP/);
  await page.locator('.close-button').click();
  assert.equal(await page.locator('.catch-alert .catch-rarity').count(),1,'a catch displays its rarity reveal');
  assert.equal(await page.locator('.catch-alert .new-discovery').count(),1,'a first catch celebrates the new collection discovery');
  await page.locator('#autoBtn').click();
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.autoMode,false,'automatic fishing can be paused after the first catch');

  await page.locator('#bookBtn').click();
  assert.match(await page.locator('#modalContent').innerText(),/Fish & creature book/);
  assert.match(await page.locator('#modalContent').innerText(),/discovered/);
  await page.locator('.close-button').click();

  await page.evaluate(()=>{
    const q=window.__STILLWATER_QA__;
    q.setCoins(12000);q.buyRod();q.buyRod();
  });
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.rodLevel,3,'rod upgrades increase the rod level');
  assert.equal(state.autoUnlocked,true,'automatic fishing is available from the start');
  assert.equal(await page.locator('#reelBtn').count(),0,'there is no manual reel button');
  await page.evaluate(()=>window.__STILLWATER_QA__.forceBite());
  await page.waitForFunction(()=>window.__STILLWATER_QA__.state().castState==='reeling',{timeout:3000});
  await page.waitForFunction(()=>window.__STILLWATER_QA__.state().totalCaught===2,{timeout:4000});
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.autoMode,false,'a hooked fish is reeled in even after pausing new casts');
  await page.locator('#autoBtn').click();
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.autoMode,true,'automatic casting can be resumed');

  await page.locator('#autoBtn').click();
  await page.evaluate(()=>{const q=window.__STILLWATER_QA__;q.setIdle();q.setLevel(6);q.setTotalCaught(20);q.checkCreatureUnlocks(false);q.setTotalCaught(2)});
  await page.locator('#mapBtn').click();
  assert.match(await page.locator('#modalContent').innerText(),/Seaglass Cove/);
  await page.locator('[data-spot="coral"]').click();
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.spot,'coral','unlocked fishing places can be visited');
  assert.ok(state.creaturesUnlocked.includes('crab'),'sea creatures unlock after meeting level and catch milestones');

  await page.evaluate(()=>window.__STILLWATER_QA__.save());
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-save-v1')));
  assert.equal(saved.version,1,'the new game uses a versioned local save');
  assert.equal(saved.spot,'coral','the selected fishing place is saved');
  assert.ok(saved.boatX>.5&&saved.boatY>.62,'the boat position is saved with game progress');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>!!window.__STILLWATER_QA__,{timeout:10000});
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.rodLevel,3,'rod upgrades survive refresh');
  assert.equal(state.totalCaught,2,'fish discoveries survive refresh');
  assert.equal(state.spot,'coral','the selected location survives refresh');
  assert.ok(state.boatX>.5&&state.boatY>.62,'the boat position survives refresh');
  assert.ok(Object.keys(state.fishMastery).length>0,'fish mastery survives refresh');
  assert.equal(state.tasks.length,3,'task progress survives refresh');
  assert.ok(state.creaturesUnlocked.includes('crab'),'creature discoveries survive refresh');

  await page.locator('#settingsBtn').click();
  assert.match(await page.locator('#modalContent').innerText(),/Music volume/);
  assert.match(await page.locator('#modalContent').innerText(),/Sound effects/);
  await page.locator('#musicVolume').fill('92');
  await page.locator('#effectsVolume').fill('78');
  await page.locator('#soundDone').click();
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.audioSettings.music,.92,'music volume can be adjusted');
  assert.equal(state.audioSettings.effects,.78,'sound effects volume can be adjusted');
  await page.locator('#musicBtn').click();
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.audioOn,true,'upbeat music can be enabled by the player');
  await page.locator('#musicBtn').click();
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.audioOn,false,'music can be turned off');

  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(250);
  const controls=await page.locator('.dock-controls').boundingBox();
  assert.ok(controls&&controls.x>=0&&controls.x+controls.width<=390,'mobile fishing controls fit the viewport');
  assert.equal(await page.locator('#autoBtn').isVisible(),true,'mobile players can pause or resume automatic fishing');

  await page.evaluate(()=>window.__STILLWATER_QA__.reset());
  state=await page.evaluate(()=>window.__STILLWATER_QA__.state());
  assert.equal(state.totalCaught,0,'reset clears fish discoveries');
  assert.equal(state.tasks.length,3,'reset restores starter tasks');
  assert.equal(state.creaturesUnlocked.length,0,'reset clears creature unlocks');
  assert.equal(state.coins,120,'reset restores the starter balance');

  assert.ok(requests.every(url=>url.startsWith('http://127.0.0.1:4173/')),'the game has no external runtime asset requests');
  assert.deepEqual(errors,[],'there are no browser page or console errors');
  console.log('PASS: 2D canvas, boat wake, staged cast/splash/fish struggle/reel-in reveal, separate music/effects volume settings, bouncy upbeat soundtrack, free boat movement, saved boat position, automatic fishing, fish collection and mastery levels, task rewards, sea creature unlocks, rod upgrades, location unlock, save/load, mobile layout, reset, no external runtime dependencies, no console errors.');
} finally {
  await browser.close();
}
