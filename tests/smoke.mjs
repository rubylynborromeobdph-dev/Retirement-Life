import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=swiftshader','--enable-webgl']});
const page = await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];
const requests=[];
page.on('request',r=>requests.push(r.url()));
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});

try {
  await page.goto('http://127.0.0.1:4173/?qa=1',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('canvas',{timeout:30000});
  for (const asset of ['/vendor/three.module.js','/vendor/controls/OrbitControls.js','/vendor/geometries/RoundedBoxGeometry.js']) { const response=await page.request.get('http://127.0.0.1:4173'+asset); assert.equal(response.status(),200,'bundled dependency loads: '+asset); }
  await page.waitForFunction(()=>!!window.__RETIREMENT_LIFE_QA__,{timeout:30000});
  await page.locator('#skipStory').click();
  await page.waitForFunction(()=>document.querySelector('#intro').style.display==='none');

  const initial=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state());
  assert.equal(initial.coins,120,'new game starts with 120 coins');

  const residentStart=initial.villagers;
  await page.waitForTimeout(7500);
  const residentMoved=(await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state())).villagers;
  assert.ok(residentMoved.some((v,i)=>Math.hypot(v.x-residentStart[i].x,v.z-residentStart[i].z)>.1),'island villagers wander away from their idle positions');

  await page.evaluate(()=>{const q=window.__RETIREMENT_LIFE_QA__;q.plant(0,'tomato');q.plant(1,'lettuce');q.plant(2,'carrot')});
  let planted=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state());
  assert.equal(planted.plots.slice(0,3).filter(p=>p.crop).length,3,'three crops can be planted');

  await page.evaluate(()=>{const q=window.__RETIREMENT_LIFE_QA__;q.water(1)});
  let watered=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state());
  assert.equal(watered.plots[1].watered,true,'watering changes crop state');

  await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.setReady(0));
  await page.waitForFunction(()=>window.__RETIREMENT_LIFE_QA__.state().plots[0].ready,{timeout:5000});
  await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.harvest(0));
  let harvested=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state());
  assert.equal(harvested.inventory.tomato,1,'harvesting adds produce to inventory');
  assert.equal(harvested.seedInventory.tomato,4,'planting consumes a seed from stock');

  await page.locator('#tasksBtn').click();
  assert.match(await page.locator('#modalContent').innerText(),/Task complete|Next island task|Progress/i);
  await page.locator('#closeModal').click();

  await page.locator('#animalsBtn').click();
  await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.setAnimalTimer('chicken',31));
  await page.waitForFunction(()=>!document.querySelector('#collectAnimals').disabled,{timeout:5000});
  await page.locator('#collectAnimals').click();
  let animalState=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state());
  assert.ok(animalState.inventory.eggs>=2,'animal production can be collected');

  await page.evaluate(()=>{const q=window.__RETIREMENT_LIFE_QA__;q.addXP(240);q.setInventory({tomato:2,lettuce:1})});
  await page.waitForFunction(()=>window.__RETIREMENT_LIFE_QA__.state().level>=5);
  await page.locator('#closeModal').click();
  await page.locator('#recipeBtn').click();
  await page.locator('[data-cook="0"]').click();
  await page.waitForFunction(()=>window.__RETIREMENT_LIFE_QA__.state().cookingRemaining>0,{timeout:5000});
  await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.finishCookingForTest());
  await page.waitForFunction(()=>window.__RETIREMENT_LIFE_QA__.state().customerState==='waiting',{timeout:5000});
  await page.locator('#closeModal').click();
  const beforePayment=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state().coins);
  await page.locator('#orderBtn').click();
  await page.waitForFunction(()=>window.__RETIREMENT_LIFE_QA__.state().customerState==='walking',{timeout:3000});
  await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.finishCustomerForTest());
  await page.waitForFunction((startingCoins)=>window.__RETIREMENT_LIFE_QA__.state().coins>startingCoins,beforePayment,{timeout:5000});

  await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.setInventory({tomato:2}));
  const beforeMove=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state().player);
  await page.keyboard.down('w');await page.waitForTimeout(500);await page.keyboard.up('w');
  const afterMove=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state().player);
  assert.notEqual(afterMove.z,beforeMove.z,'keyboard movement changes player position');

  await page.locator('#bagBtn').click();
  await page.locator('[data-buyseed="tomato"]').click();
  const seedStock=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state().seedInventory.tomato);
  assert.equal(seedStock,7,'buying seeds increases seed stock');
  await page.locator('#closeModal').click();
  await page.locator('#shopBtn').click();
  await page.locator('[data-buy="table"]').click();
  await page.locator('#closeModal').click();
  await page.locator('#save').click();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('retirementLifeSaveV2')));
  assert.equal(saved.version,3,'save schema is versioned');
  assert.ok(Array.isArray(saved.furnitures),'furniture is saved with identity and position');
  assert.ok(saved.player,'player position is saved');

  const beforeReload=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state());
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForSelector('canvas',{timeout:30000});
  await page.waitForFunction(()=>!!window.__RETIREMENT_LIFE_QA__,{timeout:30000});
  const restored=await page.evaluate(()=>window.__RETIREMENT_LIFE_QA__.state());
  assert.equal(restored.xp,saved.xp,'XP is stored in the save');
  assert.equal(restored.level,beforeReload.level,'level survives refresh');
  assert.ok(restored.inventory.tomato>=2,'inventory survives refresh');
  assert.equal(restored.seedInventory.tomato,7,'seed stock survives refresh');

  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(300);
  const toolbar=await page.locator('#toolbar').boundingBox();
  assert.ok(toolbar && toolbar.x>=0 && toolbar.x+toolbar.width<=390,'mobile toolbar stays within viewport');
  assert.equal(await page.locator('#touchPad').isVisible(),true,'mobile movement pad is visible');

  await page.locator('#settingsBtn').click();
  page.once('dialog',d=>d.accept());
  await page.locator('#resetSave').click();
  await page.waitForFunction(()=>!localStorage.getItem('retirementLifeSaveV2'),{timeout:5000});

  assert.ok(requests.every(url=>!url.includes('cdn.jsdelivr.net')),'runtime does not request the CDN');
  assert.deepEqual(errors,[],'no browser console or page errors during smoke test');
  console.log('PASS: load, story skip, planting, watering, harvesting, task UI, animal products, cooking, customer service, movement, shop, save/load, mobile layout, reset; no console errors.');
} finally {
  await browser.close();
}
