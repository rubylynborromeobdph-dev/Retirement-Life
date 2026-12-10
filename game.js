import * as THREE from './vendor/three.module.js';
(() => {
'use strict';
const $ = id => document.getElementById(id);
const canvas = $('world3d');
const qaMode = new URLSearchParams(location.search).get('qa')==='1';

const SAVE_KEY='farmstead-idle-save-v1';
const OLD_KEY='stillwater-save-v1';
const DAY_MS=86400000;
const now=()=>Date.now();
const crops=[
 {id:'carrot',name:'Carrot',emoji:'🥕',level:1,coins:8,xp:5,time:25000,color:[1,.48,.22]},
 {id:'tomato',name:'Tomato',emoji:'🍅',level:1,coins:10,xp:6,time:32000,color:[.92,.28,.22]},
 {id:'corn',name:'Sweet Corn',emoji:'🌽',level:2,coins:14,xp:8,time:42000,color:[.98,.78,.25]},
 {id:'strawberry',name:'Strawberry',emoji:'🍓',level:3,coins:20,xp:10,time:52000,color:[.92,.25,.39]},
 {id:'pumpkin',name:'Pumpkin',emoji:'🎃',level:5,coins:30,xp:14,time:68000,color:[.98,.49,.19]},
 {id:'blueberry',name:'Blueberry',emoji:'🫐',level:7,coins:42,xp:18,time:85000,color:[.36,.43,.82]},
 {id:'peach',name:'Peach',emoji:'🍑',level:10,coins:58,xp:22,time:105000,color:[1,.58,.46]}
];
const fish=[
 {id:'bluegill',name:'Bluegill',emoji:'🐟',level:1,coins:16,xp:8},
 {id:'goldfish',name:'Goldfish',emoji:'🐠',level:1,coins:20,xp:10},
 {id:'koi',name:'Golden Koi',emoji:'🎏',level:3,coins:42,xp:16},
 {id:'puffer',name:'Pufferfish',emoji:'🐡',level:5,coins:65,xp:22},
 {id:'moonfish',name:'Moonfish',emoji:'🐟',level:8,coins:105,xp:32},
 {id:'rainbow',name:'Rainbow Trout',emoji:'🌈',level:12,coins:160,xp:45}
];
const recipes=[
 {id:'salad',name:'Garden Salad',emoji:'🥗',level:1,needs:{carrot:1,tomato:1},time:18000,coins:38,xp:14},
 {id:'fishstew',name:'Cozy Fish Stew',emoji:'🍲',level:2,needs:{bluegill:1,carrot:1},time:28000,coins:65,xp:22},
 {id:'cornbread',name:'Sweet Cornbread',emoji:'🍞',level:4,needs:{corn:2,tomato:1},time:32000,coins:78,xp:26},
 {id:'berrypie',name:'Berry Pie',emoji:'🥧',level:6,needs:{strawberry:2,blueberry:1},time:42000,coins:120,xp:38},
 {id:'koiroll',name:'Golden Koi Roll',emoji:'🍣',level:9,needs:{koi:1,carrot:1},time:50000,coins:175,xp:52},
 {id:'peachcake',name:'Peach Cloud Cake',emoji:'🍰',level:12,needs:{peach:2,blueberry:1},time:62000,coins:245,xp:70}
];
const customers=[
 {id:'neighbor',name:'Mia',emoji:'👩🏻‍🌾',level:1,tip:1},
 {id:'baker',name:'Theo',emoji:'🧑🏼‍🍳',level:2,tip:1.15},
 {id:'artist',name:'Luna',emoji:'👩🏽‍🎨',level:4,tip:1.3},
 {id:'traveler',name:'Kai',emoji:'🧑🏻‍🦱',level:6,tip:1.5},
 {id:'royal',name:'Duchess Rose',emoji:'👸🏻',level:10,tip:2}
];
const taskTemplates=[
 {kind:'harvest',title:'Fresh from the earth',target:3,reward:35,xp:22},
 {kind:'fish',title:'A little fishing trip',target:2,reward:40,xp:24},
 {kind:'cook',title:'Something smells lovely',target:2,reward:45,xp:28},
 {kind:'serve',title:'Make someone smile',target:2,reward:55,xp:32},
 {kind:'earn',title:'A thriving little business',target:100,reward:60,xp:36},
 {kind:'harvest',title:'Garden helper',target:5,reward:55,xp:34},
 {kind:'fish',title:'Daily catch',target:4,reward:65,xp:40},
 {kind:'cook',title:'Kitchen magic',target:3,reward:70,xp:44},
 {kind:'serve',title:'Happy customers',target:4,reward:80,xp:48},
 {kind:'collect',title:'Gather your goods',target:6,reward:50,xp:30}
];
const starterState=()=>({
 version:3,storySeen:false,tutorialStep:0,tutorialDone:false,coins:180,gems:0,level:1,xp:0,inventory:{carrot:2,tomato:2},caught:{},totalFish:0,
 plots:Array.from({length:6},(_,i)=>({crop:i<2?'carrot':'tomato',readyAt:now()+i*2200})),
 boatReturnAt:0,boatTrips:0,cooking:[],customers:[{id:'c1',type:'neighbor',arrivedAt:now()}],
 served:0,harvested:0,cooked:0,earned:0,taskDay:new Date().toLocaleDateString(),tasks:[],tasksDone:0,
 lastSeen:now(),sound:false
});
let state=starterState(),sceneTime=0,toastTimer=0,modalOpen=false;
function dayKey(){return new Date().toLocaleDateString()}
function cropBy(id){return crops.find(x=>x.id===id)}
function recipeBy(id){return recipes.find(x=>x.id===id)}
function unlockedCustomers(){return customers.filter(x=>state.level>=x.level)}
function unlockedCrops(){return crops.filter(x=>state.level>=x.level)}
function unlockedFish(){return fish.filter(x=>state.level>=x.level)}
function unlockedRecipes(){return recipes.filter(x=>state.level>=x.level)}
function save(){state.lastSeen=now();try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}catch(e){}}
function migrateOld(old){
 const s=starterState();s.coins=Math.max(s.coins,Number(old.coins)||0);s.level=Math.max(1,Number(old.level)||1);
 s.xp=Math.max(0,Number(old.xp)||0);
 Object.keys(old.caught||{}).forEach(k=>{s.caught[k]=old.caught[k];});
 s.totalFish=Number(old.totalCaught)||Object.values(s.caught).reduce((a,b)=>a+b,0);
 s.inventory.bluegill=Math.min(30,s.totalFish);
 return s;
}
function orderForCustomer(){const pool=recipes.filter(r=>r.level<=state.level);return pool[Math.floor(Math.random()*pool.length)]?.id||'salad';}
function load(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(raw){const parsed=JSON.parse(raw);state=Object.assign(starterState(),parsed);}
  else {const old=JSON.parse(localStorage.getItem(OLD_KEY)||'null');if(old)state=migrateOld(old);}
 }catch(e){state=starterState()}
 if(state.storySeen===undefined)state.storySeen=false;if(state.tutorialStep===undefined)state.tutorialStep=0;if(state.tutorialDone===undefined)state.tutorialDone=false;
 state.customers.forEach((c,i)=>{if(!c.orderId)c.orderId=orderForCustomer();if(!c.status)c.status='waiting';if(['ordering','ordered','foodReady','seating'].includes(c.status))c.status='waiting';if(c.status==='carrying'||c.status==='leaving'){c.walkPath=null;c.walkStep=0;}if(c.status==='waiting'){c.seatIndex=undefined;c.arrived=false;c.worldPosition=[1.15,.04,3.75];}});waiterJob=null;
 if(state.taskDay!==dayKey()){state.taskDay=dayKey();state.tasksDone=0;state.tasks=[];}
 if(!Array.isArray(state.tasks)||!state.tasks.length)makeDailyTasks();
 const away=Math.min(8*60*60*1000,Math.max(0,now()-(state.lastSeen||now())));
 if(state.boatReturnAt&&state.boatReturnAt<=now()){const n=Math.min(6,Math.max(1,Math.floor(away/25000)));state.inventory.bluegill=(state.inventory.bluegill||0)+n;state.caught.bluegill=(state.caught.bluegill||0)+n;state.totalFish+=n;state.boatReturnAt=0;state.coins+=n*8;}
 state.cooking.forEach(d=>{if(d.readyAt<=now())d.ready=true;});
}
function makeDailyTasks(){
 state.tasks=Array.from({length:30},(_,i)=>{const t=taskTemplates[i%taskTemplates.length];return {id:'d'+dayKey()+i,kind:t.kind,title:t.title,target:t.target,progress:0,reward:t.reward+(Math.floor(i/10)*12),xp:t.xp+(Math.floor(i/10)*5),done:false};});
}
function toast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function addXP(amount){
 state.xp+=amount;
 while(state.xp>=xpNeed()){
  state.xp-=xpNeed();state.level++;const reward=90+state.level*25;state.coins+=reward;
  toast('LEVEL '+state.level+'! +'+reward+' coins and a new perk ✨');
  levelPerk(state.level);
 }
 renderStats();save();
}
function xpNeed(){return 90+(state.level-1)*45}
function levelPerk(level){
 const crop=crops.find(x=>x.level===level),f=fish.find(x=>x.level===level),dish=recipes.find(x=>x.level===level),customer=customers.find(x=>x.level===level);
 if(crop)toast(crop.emoji+' Unlocked '+crop.name+' seeds!');
 if(f){state.inventory[f.id]=(state.inventory[f.id]||0)+1;toast(f.emoji+' New fish unlocked: '+f.name+'!');}
 if(dish)toast(dish.emoji+' New recipe: '+dish.name+'!');
 if(customer)toast(customer.emoji+' New customer '+customer.name+' will visit!');
 if(level%3===0){state.coins+=50;toast('Perk: faster production and +50 bonus coins!')}
}
function taskProgress(kind,amount=1){
 if(state.tasksDone>=30)return;
 for(const t of state.tasks){if(t.done||t.kind!==kind)continue;t.progress=Math.min(t.target,t.progress+amount);if(t.progress>=t.target){t.done=true;state.tasksDone++;state.coins+=t.reward;toast('Task complete! +'+t.reward+' coins');addXP(t.xp);if(state.tasksDone>=30)break;}}
 renderStats();save();
}
function earn(amount){state.coins+=amount;state.earned+=amount;taskProgress('earn',amount);renderStats()}
function harvest(index){
 const p=state.plots[index];if(!p)return;
 if(p.readyAt>now()){toast('This little plot is still growing 🌱');return;}
 const available=unlockedCrops();let crop=cropBy(p.crop)||available[0];if(crop.level>state.level)crop=available[0];
 state.inventory[crop.id]=(state.inventory[crop.id]||0)+1;state.harvested++;
 const choices=available.filter(item=>item.id!==crop.id),pool=choices.length?choices:available,next=pool[Math.floor(Math.random()*pool.length)];p.crop=next.id;p.readyAt=now()+crop.time;
 if(scene)rebuildDynamic3D();
 earn(crop.coins);addXP(crop.xp);taskProgress('harvest');taskProgress('collect');
 toast(crop.emoji+' '+crop.name+' harvested!');
}
function sendBoat(){
 if(state.boatReturnAt>now()){toast('Your boat is already out fishing!');return;}
 state.boatReturnAt=now()+22000;state.boatTrips++;toast('Off you go, little boat! Back with a catch soon 🛶');save();renderStats();
}
function claimBoat(){
 if(!state.boatReturnAt||state.boatReturnAt>now()){sendBoat();return;}
 const pool=unlockedFish(),f=pool[Math.floor(Math.random()*pool.length)];
 state.inventory[f.id]=(state.inventory[f.id]||0)+1;state.caught[f.id]=(state.caught[f.id]||0)+1;state.totalFish++;state.boatReturnAt=0;
 earn(f.coins);addXP(f.xp);taskProgress('fish');taskProgress('collect');
 toast(f.emoji+' The boat brought back '+f.name+'!');
 save();renderAll();
}
function cookRandomDish(){
 if(state.cooking.length>=3){toast('The kitchen is full. Serve a dish first!');return}
 const available=recipes.filter(r=>r.level<=state.level&&Object.entries(r.needs).every(([item,n])=>(state.inventory[item]||0)>=n));
 if(!available.length){toast('The kitchen needs ingredients. Harvest a plot or bring home a fish!');return}
 const dish=available[Math.floor(Math.random()*available.length)];cookDish(dish.id);
}
function cookDish(id,silent=false){
 const r=recipeBy(id);if(!r||r.level>state.level)return;
 if(state.cooking.length>=3){toast('The kitchen is full. Serve a dish first!');return;}
 for(const [item,n] of Object.entries(r.needs)){if((state.inventory[item]||0)<n){toast('You need '+n+' more '+item+' to make '+r.name+'.');return;}}
 Object.entries(r.needs).forEach(([item,n])=>state.inventory[item]-=n);
 state.cooking.push({id:r.id,startedAt:now(),readyAt:now()+r.time,ready:false});
 state.cooked++;taskProgress('cook');if(!silent)toast(r.emoji+' '+r.name+' is cooking!');
 save();renderAll();
}
function staffMove(mesh,target,speed,t,phase=0){
 if(!mesh||!target)return false;
 const delta=target.clone().sub(mesh.position),distance=delta.length();
 if(distance>.09){mesh.position.add(delta.normalize().multiplyScalar(Math.min(distance,speed*sceneMoveDt)));mesh.rotation.y=Math.atan2(delta.x,delta.z);const stride=Math.sin(t*12+phase)*.58;mesh.userData.legs?.forEach((limb,n)=>limb.rotation.x=(n===0?1:-1)*stride);mesh.userData.arms?.forEach((limb,n)=>limb.rotation.x=(n===0?-1:1)*stride*.45);mesh.position.y=.045+Math.abs(Math.sin(t*12+phase))*.035;return false;}
 mesh.position.copy(target);mesh.position.y=.04;mesh.userData.legs?.forEach(l=>l.rotation.x=0);return true;
}
function updateRestaurantStaff(){
 if(state.level<5)return;
 if(!waiterJob){
  const next=state.customers.find(c=>c.status==='waiting'&&c.arrived);
  if(next){
   const used=state.customers.filter(c=>c!==next&&c.seatIndex!==undefined&&['ordering','ordered','foodReady','seating','eating','paying','leaving'].includes(c.status)).map(c=>c.seatIndex);
   const count=state.level>=12?8:state.level>=8?6:state.level>=4?4:2;
   const seat=Array.from({length:count},(_,i)=>i).find(i=>!used.includes(i));
   if(seat!==undefined){
    next.status='ordering';next.seatIndex=seat;next.orderTakenAt=now();
    const guest=customerMeshes.find(m=>m.userData.customerId===next.id);
    const pos=guest?guest.position.clone():new THREE.Vector3(1.1,.04,2.65);
    waiterJob={customerId:next.id,dishId:next.orderId,stage:'taking',target:new THREE.Vector3(pos.x,.04,pos.z),reached:false};
    renderCustomers();save();
   }
  }
 }
 if(!waiterJob)return;
 const c=state.customers.find(x=>x.id===waiterJob.customerId);
 if(!c){waiterJob=null;if(waiterTray)waiterTray.visible=false;return;}
 if(waiterJob.stage==='taking'&&waiterJob.reached){c.status='ordered';waiterJob.stage='toKitchen';waiterJob.target=new THREE.Vector3(.95,.04,-3.85);waiterJob.reached=false;renderCustomers();save();}
 if(waiterJob.stage==='toKitchen'&&waiterJob.reached){waiterJob.stage='waitingForFood';waiterJob.reached=false;}
 if(waiterJob.stage==='waitingForFood'){
  const ready=state.cooking.find(d=>d.id===waiterJob.dishId&&(d.ready||d.readyAt<=now()));
  if(ready){state.cooking.splice(state.cooking.indexOf(ready),1);c.status='foodReady';waiterJob.stage='delivering';const table=diningTables[c.seatIndex>>1];waiterJob.target=new THREE.Vector3((table?.position.x||4.9)-.15,.04,(table?.position.z||-2.25)+.55);waiterJob.reached=false;waiterTray.visible=true;renderCooking();renderCustomers();save();}
  else if(!state.cooking.some(d=>d.id===waiterJob.dishId)&&state.cooking.length<3){
   const dish=recipeBy(waiterJob.dishId);
   if(dish&&dish.level<=state.level&&Object.entries(dish.needs).every(([item,n])=>(state.inventory[item]||0)>=n)){cookDish(dish.id,true);cookMotion=1;}
   else if(!waiterJob.ingredientNotice){toast('🥕 The cook needs ingredients for '+(dish?.name||'this order')+'. Harvest or fish to restock!');waiterJob.ingredientNotice=true;}
  }
 }
 if(waiterJob.stage==='delivering'&&waiterJob.reached){
  const table=diningTables[c.seatIndex>>1],side=c.seatIndex%2,seatZ=(table?.position.z||.4)+(side===0?-1.12:1.12);
  c.status='seating';c.servedDish=c.orderId;c.walkPath=[new THREE.Vector3(table?.position.x||3.15,.04,seatZ)];c.walkStep=0;c.eatUntil=0;
  waiterTray.visible=false;waiterJob.stage='returning';waiterJob.target=new THREE.Vector3(2.45,.04,-3.15);waiterJob.reached=false;renderCustomers();save();
 }
 if(waiterJob.stage==='returning'&&waiterJob.reached){waiterJob=null;save();}
}
function animateRestaurantStaff(t){
 if(!cookMesh||!waiterMesh)return;
 if(staffGroup)staffGroup.visible=true;
 const cooking=state.cooking.some(d=>!(d.ready||d.readyAt<=now()));
 cookMesh.position.set(.05,.04,-3.18);cookMesh.rotation.y=Math.sin(t*1.7)*.06;
 const prep=cookMesh.userData.prep,phase=cooking?Math.floor(t*1.35)%3:0,beat=t*9;
 cookMesh.userData.arms?.forEach((arm,n)=>{
  const swing=cooking?(phase===0?Math.sin(beat)*.42:phase===1?Math.sin(beat*.72+n)*.28:Math.sin(beat*.65+n)*.18):Math.sin(t*1.8+n)*.045;
  arm.rotation.x=cooking?(phase===0?-.48+Math.max(0,Math.sin(beat))*-.55:phase===1?-.72+Math.sin(beat*.72+n)*.16:-.56+Math.sin(beat*.65+n)*.12):swing;
  arm.rotation.z=(n===0?-.22:.22)+(cooking?(phase===0?Math.sin(beat)*.18:phase===1?Math.sin(beat*.72+n)*.2:Math.sin(beat*.65+n)*.12):0);
 });
 if(prep){
  prep.knife.rotation.x=cooking&&phase===0?-.65+Math.max(0,Math.sin(beat))*-.5:-.12;
  prep.knife.rotation.z=cooking&&phase===0?Math.sin(beat)*.12:0;
  prep.spoon.rotation.y=cooking&&phase===1?Math.sin(beat*.72)*.9:0;
  prep.pot.rotation.y=cooking&&phase===1?Math.sin(beat*.72)*.12:Math.sin(t*1.2)*.025;
  prep.plating.scale.setScalar(cooking&&phase===2?1+Math.sin(beat*.65)*.035:1);
  prep.steam.forEach((p,i)=>{const wave=(t*.65+i/3)%1;p.position.y=.14+wave*.42;p.position.x=.02+Math.sin(t*2+i)*.045;p.material.opacity=cooking&&phase===1?Math.sin(Math.PI*wave)*.48:0;p.scale.setScalar(.7+wave*.9);});
 }
 cookMesh.userData.legs?.forEach(l=>l.rotation.x=0);
 if(waiterJob){waiterJob.reached=staffMove(waiterMesh,waiterJob.target,4.2,t,1);if(waiterTray)waiterTray.visible=waiterJob.stage==='delivering';}
 else{waiterMesh.position.set(2.45,.045+Math.sin(t*2.2)*.018,-3.15);waiterMesh.rotation.y=Math.sin(t*1.6)*.08;waiterMesh.userData.arms?.forEach((arm,n)=>{arm.rotation.x=Math.sin(t*2+n)*.04;arm.rotation.z=n===0?-.12:.12;});if(waiterTray)waiterTray.visible=false;}
}
function spawnCustomer(){
 if(state.customers.length>=4)return;
 const pool=unlockedCustomers(),type=pool[Math.floor(Math.random()*pool.length)];
 state.customers.push({id:'c'+now()+Math.random().toString(16).slice(2,5),type:type.id,arrivedAt:now(),orderId:orderForCustomer(),status:'waiting',worldPosition:[1.15,.04,3.75],arrived:false,nextWanderAt:0});
 if(scene)rebuildDynamic3D();
}
function serveCustomer(id){
 const c=state.customers.find(x=>x.id===id);if(!c)return;
 if(c.status&&c.status!=='waiting'){toast('They are enjoying their meal. 🍽️');return;}
 const wanted=recipeBy(c.orderId)||recipeBy(orderForCustomer());
 const ready=state.cooking.findIndex(d=>d.id===wanted.id&&(d.ready||d.readyAt<=now()));
 if(ready<0){toast((wanted.emoji||'🍽️')+' '+(wanted.name||'Their order')+' is what they want. Cook that dish first!');return;}
 const seatCount=state.level>=12?8:state.level>=8?6:state.level>=4?4:2;
 const used=state.customers.filter(x=>x!==c&&x.seatIndex!==undefined&&x.status!=='waiting').map(x=>x.seatIndex);
 let seat=Array.from({length:seatCount},(_,i)=>i).find(i=>!used.includes(i));
 if(seat===undefined){toast('All dining seats are occupied. Let a guest finish first!');return;}
 state.cooking.splice(ready,1);c.status='carrying';c.seatIndex=seat;c.servedDish=wanted.id;c.serveStartedAt=now();c.eatUntil=0;c.walkStep=0;c.paidOut=false;c.walkPath=null;
 rebuildDynamic3D();
 toast('🍽️ '+(customers.find(x=>x.id===c.type)||customers[0]).name+' is carrying '+wanted.name+' to their table!');
 save();renderAll();
}
function openPanel(name){
 modalOpen=true;$('modal').classList.add('show');$('modal').setAttribute('aria-hidden','false');
 if(name==='tasks')renderTasks();else if(name==='kitchen')renderKitchen();else if(name==='inventory')renderInventory();else if(name==='perks')renderPerks();else if(name==='journal')renderJournal();
}
function openGardenPopup(index){harvest(index);}
function openBoatPopup(){if(state.boatReturnAt&&state.boatReturnAt<=now())claimBoat();else if(!state.boatReturnAt)sendBoat();else toast('Your boat is out fishing. Come back for your catch! 🐟');}
function openCustomerPopup(id){serveCustomer(id);}
function closePanel(){modalOpen=false;$('modal').classList.remove('show');$('modal').setAttribute('aria-hidden','true')}
function renderAll(){renderStats();renderPlots();renderBoat();renderCooking();renderCustomers();renderServingTable()}
function renderStats(){
 $('coins').textContent=Math.floor(state.coins).toLocaleString();$('level').textContent=state.level;
 $('xpText').textContent=state.xp+' / '+xpNeed();$('xpFill').style.width=Math.min(100,state.xp/xpNeed()*100)+'%';
 $('taskCount').textContent=state.tasksDone+'/30';$('fishCount').textContent=state.totalFish;
 $('servedCount').textContent=state.served;$('servedCountBottom').textContent=state.served;$('harvestCount').textContent=state.harvested;$('taskCountBottom').textContent=30-state.tasksDone;$('soundBtn').textContent=state.sound?'♫ Sound on':'♫ Sound off';
}
function renderTasks(){
 const done=state.tasks.filter(t=>t.done).length;
 $('modalContent').innerHTML='<h2>☀️ Today at the farm</h2><p>Complete up to 30 little goals today. Your board refreshes each new day.</p><div class="task-meter">'+done+' / 30 completed</div><div class="task-grid">'+state.tasks.map(t=>'<article class="task '+(t.done?'done':'')+'"><b>'+(t.done?'✓ ':'')+t.title+'</b><small>'+t.progress+' / '+t.target+' · '+t.reward+' coins · '+t.xp+' XP</small><div class="meter"><i style="width:'+Math.min(100,t.progress/t.target*100)+'%"></i></div></article>').join('')+'</div>';
}
function renderKitchen(){
 $('modalContent').innerHTML='<h2>🍳 Little kitchen</h2><p>Choose a recipe. Your ingredients are collected from the garden and fishing boat.</p><div class="recipe-grid">'+recipes.filter(r=>r.level<=state.level).map(r=>'<article class="recipe"><span>'+r.emoji+'</span><b>'+r.name+'</b><small>'+Object.entries(r.needs).map(([k,v])=>v+' '+k).join(' + ')+'</small><small>Ready in '+Math.round(r.time/1000)+' sec · '+r.coins+' coins</small><button class="pill-button" data-cook="'+r.id+'">Cook</button></article>').join('')+'</div>';
}
function renderInventory(){
 $('modalContent').innerHTML='<h2>🧺 Your pantry</h2><p>Everything you gather for your little business.</p><div class="inventory-grid">'+[...crops,...fish].filter(x=>x.level<=state.level).map(x=>'<div class="inventory-item"><span>'+x.emoji+'</span><b>'+x.name+'</b><small>× '+(state.inventory[x.id]||0)+'</small></div>').join('')+'</div>';
}
function renderPerks(){
 const items=Array.from({length:Math.max(0,state.level-1)},(_,i)=>i+2).map(l=>{
  const c=crops.find(x=>x.level===l),f=fish.find(x=>x.level===l),r=recipes.find(x=>x.level===l),u=customers.find(x=>x.level===l);
  const label=c?c.emoji+' '+c.name+' seeds':f?f.emoji+' '+f.name:r?r.emoji+' '+r.name:u?u.emoji+' '+u.name:'🪙 Bonus coins and faster production';
  return '<div class="perk-row"><b>Level '+l+'</b><span>'+label+'</span></div>';
 }).join('')||'<p>Your first level perk is just around the corner!</p>';
 $('modalContent').innerHTML='<h2>✨ Farm progress</h2><p>Every level brings a reward and opens something new.</p><div class="perk-list">'+items+'</div>';
}
function renderPlots(){
 $('plots').innerHTML=state.plots.map((p,i)=>{const c=cropBy(p.crop)||crops[0],ready=p.readyAt<=now(),progress=ready?100:Math.max(0,100-(p.readyAt-now())/c.time*100);return '<button class="plot-button '+(ready?'ready':'growing')+'" data-plot="'+i+'"><span class="plot-crop">'+(ready?c.emoji:'🌱')+'</span><b>'+c.name+'</b><small>'+(ready?'Tap to harvest':Math.ceil((p.readyAt-now())/1000)+'s')+'</small><i><em style="width:'+progress+'%"></em></i></button>'}).join('');
}
function renderBoat(){
 const out=state.boatReturnAt>now(),ready=state.boatReturnAt>0&&!out;$('boatAction').innerHTML=out?'<span>🛶</span><b>Fishing trip</b><small id="boatTimer">'+Math.ceil((state.boatReturnAt-now())/1000)+' sec left</small>':ready?'<span>🐟</span><b>Collect your catch</b><small>Your boat is back!</small>':'<span>🐟</span><b>Send fishing boat</b><small>Tap to bring home a catch</small>';
 $('boatAction').classList.toggle('returning',out);
}
function renderCooking(){
 $('cookingTray').innerHTML=state.cooking.map(d=>{const r=recipeBy(d.id),ready=d.ready||d.readyAt<=now();return '<div class="tray-item '+(ready?'ready':'')+'"><span>'+r.emoji+'</span><b>'+r.name+'</b><small>'+(ready?'Ready to serve':'Cooking '+Math.ceil((d.readyAt-now())/1000)+'s')+'</small></div>'}).join('')||'<span class="empty-note">Your kitchen is waiting for its first order ✨</span>';
 renderServingTable();
}
function renderServingTable(){
 const ready=state.cooking.filter(d=>d.ready||d.readyAt<=now());
 const active=state.cooking.filter(d=>!(d.ready||d.readyAt<=now()));
 $('readyTotal').textContent=ready.length+' ready';
 $('cookingCount').textContent=active.length+' cooking';
 $('cookingStatus').textContent=active.length?'🔥 Kitchen is cooking':'🍃 Kitchen is resting';
 $('servingStock').innerHTML=recipes.filter(r=>r.level<=state.level).map(r=>{
  const count=ready.filter(d=>d.id===r.id).length,working=active.filter(d=>d.id===r.id).length;
  if(!count&&!working)return '';
  return '<div class="stock-row"><span class="stock-dish">'+r.emoji+'</span><span class="stock-name">'+r.name+'</span><b class="stock-ready">× '+count+'</b><small>'+(working?'+'+working+' cooking':'Ready')+'</small></div>';
 }).join('')||'<span class="stock-empty">No dishes in stock yet. Cook a recipe to fill the table!</span>';
}
function renderCustomers(){
 $('customerQueue').innerHTML=state.customers.map(c=>{const t=customers.find(x=>x.id===c.type)||customers[0],r=recipeBy(c.orderId)||recipes[0];const status=c.status==='ordering'?'Waiter taking order…':c.status==='ordered'?'Order sent to kitchen…':c.status==='foodReady'?'Fresh food is on its way…':c.status==='seating'?'Finding a seat…':c.status==='carrying'?'Walking to their table…':c.status==='eating'?'Seated and eating':c.status==='paying'?'Paying the bill…':c.status==='leaving'?'Heading home…':r.emoji+' Wants '+r.name;return '<div class="customer-button '+(c.status&&c.status!=='waiting'?'customer-busy':'')+'"><span>'+t.emoji+'</span><b>'+t.name+'</b><small>'+status+'</small></div>'}).join('')||'<span class="empty-note">A quiet moment. Customers will arrive soon.</span>';
}
let sceneUiClock=0,customerClock=now()+18000,sceneMoveDt=.033;
function updateScene(){
 const t=now();let cropChanged=false;state.plots.forEach(p=>{if(p.readyAt>0&&p.readyAt<=t){p.readyAt=0;cropChanged=true;}});
 if(cropChanged&&scene)rebuildDynamic3D();
 state.cooking.forEach(d=>{if(d.readyAt<=t)d.ready=true;});
 if(t>=customerClock&&state.customers.length<4){spawnCustomer();customerClock=t+42000;}
 updateRestaurantStaff();
 sceneUiClock+=1;if(sceneUiClock%12===0){renderPlots();renderBoat();renderCooking();renderCustomers();renderServingTable();}
}
const guideSteps=[['Welcome to Willowbrook!','This little island is your fresh start. Tap the garden plots to gather your first harvest.'],['A little fishing trip','Tap the wooden boat to send it out. Tap it again when it returns to collect your catch.'],['Gather what you need','Your crops and fish become ingredients. The pantry keeps track of everything you collect.'],['A kitchen of your own','At level 5, your seaside kitchen opens. Tap the restaurant to cook a dish from your ingredients.'],['A table of their own','Each customer has a food request above their head. When their exact dish is ready, tap them. They will collect it, carry it to their own table, sit down, and enjoy their meal.']];
function showGuide(){if(state.tutorialDone){$('tutorialGuide').hidden=true;return;}const step=guideSteps[Math.min(state.tutorialStep,guideSteps.length-1)];$('guideTitle').textContent=step[0];$('guideText').textContent=step[1];$('tutorialGuide').hidden=false;}
function advanceGuide(){if(state.tutorialStep<guideSteps.length-1)state.tutorialStep++;else state.tutorialDone=true;save();showGuide();}
function openJournal(){openPanel('journal');}
function renderJournal(){$('modalContent').innerHTML='<h2>📖 The Willowbrook Journal</h2><p><b>Chapter 1 · A new beginning</b><br>After leaving a draining office job behind, she sets sail for a quiet break. A storm carries her to Willowbrook Island, where a kind neighbor offers her a place to stay and a neglected little farm to tend.</p><p><b>Chapter 2 · Roots and ripples</b><br>She learns to grow vegetables, fish the clear pond, and trade the things she gathers. Every harvest brings the island a little closer to home.</p><p><b>Chapter 3 · The seaside kitchen</b><br>At level 5, the old kitchen opens. Fresh ingredients become comforting meals, and the first customers arrive. One day, the tiny café may become the heart of the island.</p><p><b>How to play</b><br>Tap ready garden plots to harvest. Tap the boat to fish and again to collect. Reach level 5 to unlock the kitchen, tap it to cook, then tap waiting customers to serve. Daily tasks, levels, and perks help your farm grow.</p><button class="pill-button" id="replayGuide">Replay tutorial</button>';
}
function boot(){
 load();rebuildDynamic3D();renderAll();wire();resize();window.__FARMSTEAD_READY__=true;requestAnimationFrame(frame);
 const old=localStorage.getItem(OLD_KEY);if(old)toast('Welcome back! Your fishing progress was carried into the new farm.');
 if(!state.storySeen){$('storyIntro').classList.add('show');$('storyIntro').setAttribute('aria-hidden','false');}else showGuide();
}
function wire(){
 $('beginStory').addEventListener('click',()=>{$('storyIntro').classList.remove('show');$('storyIntro').setAttribute('aria-hidden','true');state.storySeen=true;state.tutorialStep=0;save();showGuide();});
 $('guideNext').addEventListener('click',advanceGuide);
 $('guideSkip').addEventListener('click',()=>{state.tutorialDone=true;save();showGuide();});
 $('journalBtn').addEventListener('click',openJournal);
 $('boatAction').addEventListener('click',()=>{if(state.boatReturnAt&&state.boatReturnAt<=now())claimBoat();else if(!state.boatReturnAt)sendBoat();});
 $('plots').addEventListener('click',e=>{const b=e.target.closest('[data-plot]');if(b)harvest(Number(b.dataset.plot));});
 $('customerQueue').addEventListener('click',()=>toast('Your waiter is taking care of the guests! 🛎️'));
 $('cookingTray').addEventListener('click',()=>openPanel('kitchen'));
 $('tasksBtn').addEventListener('click',()=>openPanel('tasks'));
 $('inventoryBtn').addEventListener('click',()=>openPanel('inventory'));
 $('perksBtn').addEventListener('click',()=>openPanel('perks'));
 $('modal').addEventListener('click',e=>{
  if(e.target.id==='replayGuide'){closePanel();state.tutorialStep=0;state.tutorialDone=false;save();showGuide();return;}
  if(e.target.dataset.close==='modal')closePanel();
  const cook=e.target.closest('[data-cook]');if(cook){cookDish(cook.dataset.cook);renderKitchen();return;}
  const harvestBtn=e.target.closest('[data-harvest]');if(harvestBtn){harvest(Number(harvestBtn.dataset.harvest));closePanel();return;}
  const boatBtn=e.target.closest('[data-boat-action]');if(boatBtn){if(state.boatReturnAt&&state.boatReturnAt<=now()){claimBoat();closePanel();}else if(!state.boatReturnAt){sendBoat();openBoatPopup();}return;}
  const serveBtn=e.target.closest('[data-serve]');if(serveBtn){serveCustomer(serveBtn.dataset.serve);closePanel();}
 });
 $('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').textContent=state.sound?'♫ Sound on':'♫ Sound off';if(state.sound)tone(660,.12);save()});
 $('closeModal').addEventListener('click',closePanel);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});
 setInterval(()=>{save();renderAll()},5000);
}
function tone(freq,dur){if(!state.sound)return;try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.06,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur);o.onended=()=>a.close()}catch(e){}}
function frame(t){const last=frame.lastDraw===undefined?t-33:frame.lastDraw,elapsed=Math.max(0,t-last),dt=Math.min(.05,elapsed/1000);sceneMoveDt=Math.min(.16,elapsed/1000);if(elapsed>=33){sceneTime+=dt;updateScene();animateScene(sceneTime);renderer.render(scene,camera);frame.lastDraw=t;}requestAnimationFrame(frame)}
function resize(){if(!renderer||!camera)return;const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/Math.max(1,h);if(w<700){camera.position.set(17,22,26);camera.fov=56}else{camera.position.set(10.5,13.5,16.5);camera.fov=39}camera.lookAt(0,.35,0);camera.updateProjectionMatrix();camera.updateMatrixWorld(true)}
window.addEventListener('resize',resize);


/* Three.js scene: smooth, rounded geometry, warm materials and soft shadows. */
let renderer=null,scene=null,camera=null,waterMesh=null,boatGroup=null,fisherGroup=null,customerGroup=null,kitchenSmokeGroup=null,diningGroup=null,staffGroup=null,cookMesh=null,waiterMesh=null,waiterTray=null;const smokePuffs=[];
let waiterJob=null,cookMotion=0;
const cropMeshes=[],fishMeshes=[],customerMeshes=[],plotGroups=[],diningTables=[];
let plotCoords=[];
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const sphereGeo=new THREE.SphereGeometry(1,48,32);
const mats={};
function material(color,rough=.72){const key=String(color)+rough;if(!mats[key])mats[key]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:0});return mats[key]}
function physical(color){return new THREE.MeshPhysicalMaterial({color,roughness:.66,metalness:0,sheen:.22,sheenColor:0xffc5a8})}
function ellipsoid(parent,x,y,z,sx,sy,sz,color,rough=.72){const m=new THREE.Mesh(sphereGeo,material(color,rough));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=false;m.receiveShadow=true;parent.add(m);return m}
function capsule(parent,x,y,z,r,length,color,rotation=0){const g=new THREE.CapsuleGeometry(r,length,8,32),m=new THREE.Mesh(g,material(color));m.position.set(x,y,z);m.rotation.z=rotation;m.castShadow=false;m.receiveShadow=true;parent.add(m);return m}
function roundedCharacter(parent,x,z,shirt,hair,skin=0xffc8a8,scale=1){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
 capsule(g,0,.43,0,.19,.42,shirt);
 ellipsoid(g,0,.94,0,.34,.36,.31,skin,.62);
 ellipsoid(g,-.08,1.16,.015,.29,.16,.29,hair);
 ellipsoid(g,.17,1.1,-.02,.2,.22,.24,hair);
 ellipsoid(g,-.3,.96,.015,.055,.075,.045,skin);ellipsoid(g,.3,.96,.015,.055,.075,.045,skin);
 ellipsoid(g,-.12,.96,.276,.055,.075,.045,0x17212b,.28);ellipsoid(g,.12,.96,.276,.055,.075,.045,0x17212b,.28);
 ellipsoid(g,-.137,.985,.316,.019,.024,.012,0xffffff,.2);ellipsoid(g,.105,.985,.316,.019,.024,.012,0xffffff,.2);
 ellipsoid(g,-.22,.85,.265,.075,.04,.025,0xf28c92);ellipsoid(g,.22,.85,.265,.075,.04,.025,0xf28c92);
 ellipsoid(g,0,.895,.325,.035,.028,.025,0xe99b8e,.55);
 // tiny curved lash strokes above the glossy eyes
 const lashMat=material(0x34252a,.8);
 [-.12,.12].forEach(ex=>{const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(ex-.055,1.045,.30),new THREE.Vector3(ex,1.075,.32),new THREE.Vector3(ex+.05,1.045,.30)]);const lash=new THREE.Mesh(new THREE.TubeGeometry(curve,10,.012,6,false),lashMat);g.add(lash)});
 // Articulated arms and legs make walking and seated actions readable at game-camera distance.
 const arms=[],legs=[];
 [-1,1].forEach(side=>{const arm=new THREE.Group();arm.position.set(side*.2,.61,0);g.add(arm);capsule(arm,0,-.14,0,.075,.22,shirt,side*.12);ellipsoid(arm,0,-.29,.025,.065,.07,.065,skin);arms.push(arm);
  const leg=new THREE.Group();leg.position.set(side*.105,.27,0);g.add(leg);capsule(leg,0,-.13,0,.075,.2,0x6b5549);ellipsoid(leg,0,-.255,.07,.095,.055,.15,0x805c49);legs.push(leg);
 });
 g.userData.arms=arms;g.userData.legs=legs;
 return g;
}
function tree(parent,x,z,s=1){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);parent.add(g);
 capsule(g,0,.5,0,.18,.65,0x936143);
 ellipsoid(g,0,1.45,0,.76,.82,.72,0x4d9b62);
 ellipsoid(g,-.43,1.3,.06,.52,.58,.52,0x66b975);
 ellipsoid(g,.4,1.35,-.08,.54,.62,.53,0x5aa968);
 ellipsoid(g,.04,1.83,.02,.52,.55,.5,0x72bd79);
 g.children[0].castShadow=true;g.children[1].castShadow=true;
 return g;
}
function fishModel(parent,x,y,z,color=0xf6a95e,s=1){
 const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
 ellipsoid(g,0,0,0,.34,.17,.13,color,.48);
 const tail=new THREE.Mesh(new THREE.ConeGeometry(.16,.3,32),material(color,.55));tail.position.x=-.38;tail.rotation.z=-Math.PI/2;g.add(tail);
 ellipsoid(g,.16,.045,.105,.045,.045,.025,0xffffff,.25);ellipsoid(g,.18,.045,.128,.022,.025,.014,0x24333a,.25);
 return g;
}
function buildScene(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0xbce4e5);scene.fog=new THREE.Fog(0xbce4e5,24,48);
 camera=new THREE.PerspectiveCamera(39,canvas.clientWidth/Math.max(1,canvas.clientHeight),.1,90);camera.position.set(10.5,13.5,16.5);camera.lookAt(0,.35,0);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(qaMode?1:Math.min(devicePixelRatio||1,1.5));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
 renderer.shadowMap.enabled=!qaMode;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const hemi=new THREE.HemisphereLight(0xe7fbff,0x6f8c60,2.0);scene.add(hemi);
 const sun=new THREE.DirectionalLight(0xffe2b7,3.1);sun.position.set(-7,13,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-13;sun.shadow.camera.right=13;sun.shadow.camera.top=13;sun.shadow.camera.bottom=-13;sun.shadow.bias=-.00025;sun.shadow.radius=3;scene.add(sun);
 const fill=new THREE.DirectionalLight(0xc6f2ff,.85);fill.position.set(8,7,-9);scene.add(fill);
 // Rounded island lawn and soft sandy edge, with no sharp cube silhouettes.
 ellipsoid(scene,0,-.56,0,8.6,.64,7.3,0x9bc77d);
 ellipsoid(scene,0,-.28,0,8.3,.48,7.0,0x75b86f);
 ellipsoid(scene,0,-.1,0,7.9,.28,6.65,0x8fc878);
 // Pond and shallow shoreline.
 ellipsoid(scene,-3.1,-.01,-1.8,3.25,.19,2.35,0xd8c18e);
 waterMesh=ellipsoid(scene,-3.1,.105,-1.8,3.03,.13,2.15,0x5fc5d0,.3);waterMesh.material= new THREE.MeshPhysicalMaterial({color:0x64c8d2,roughness:.22,metalness:.05,clearcoat:.55,clearcoatRoughness:.2});
 // Small lily pads and ripples.
 for(let i=0;i<8;i++){const a=i*2.4;const pad=ellipsoid(scene,-3.1+Math.cos(a)*2,.25,-1.8+Math.sin(a)*1.25,.22,.035,.17,0x5aab77);pad.rotation.y=a;}
 // Winding path.
 const pathMat=material(0xe5c99b);for(let i=0;i<8;i++){const p=ellipsoid(scene,.05+i*.23,-.02,2.4+i*.34,.55,.055,.25,0xe7d0a5);p.rotation.y=-.38;}
 // garden rows and soil beds
 plotCoords=[];plotGroups.length=0;
 for(let i=0;i<6;i++){const x=2.1+(i%3)*1.15,z=.05+Math.floor(i/3)*1.25;plotCoords.push([x,z]);const pg=new THREE.Group();pg.position.set(x,0,z);pg.userData.plotIndex=i;scene.add(pg);plotGroups.push(pg);const bed=ellipsoid(pg,0,.16,0,.51,.16,.49,0x9b6542);ellipsoid(pg,0,.27,0,.45,.09,.43,0x61482f);bed.castShadow=true;}
 // garden border herbs
 for(let i=0;i<10;i++){const x=1.45+(i%5)*.82,z=2.0+Math.floor(i/5)*.3;ellipsoid(scene,x,.3,z,.09,.17,.09,0x4f9a59);}
 // trees frame the little world.
 [[-6,-4.7,1.1],[-4.9,4.4,.85],[6.3,4.5,1.05],[-1.1,-5.5,.78],[4.7,4.9,.7],[-5.5,1.5,.7]].forEach(a=>tree(scene,a[0],a[1],a[2]));
 // flower clusters around the garden.
 for(let i=0;i<14;i++){const x=-5.6+(i%7)*1.08,z=3.6+Math.floor(i/7)*.5;ellipsoid(scene,x,.18,z,.07,.07,.07,i%2?0xffd77d:0xf49aab);}
 // Open-front garden restaurant with the kitchen and staff visible from the normal game camera.
 const house=new THREE.Group();house.position.set(.15,0,-4.55);house.userData.station='restaurant';scene.add(house);
 // No central platform or solid floor block: the cafe sits directly on the lawn.
 // A few small, separated stepping stones mark the service area without forming a slab.
 [[-1.45,.95],[-.75,.95],[.75,.95],[1.45,.95],[-1.45,1.48],[1.45,1.48]].forEach(([x,z],i)=>{
  const stone=new THREE.Mesh(new THREE.CylinderGeometry(.24,.27,.045,8),material(i%2?0xd9c69f:0xcbb58d));
  stone.position.set(x,-.025,z);stone.rotation.y=i*.31;stone.receiveShadow=true;house.add(stone);
 });
 // Fully open garden seating, no roof, canopy, enclosing posts or raised platform.
 
 
 // Open service counter with timber panels and a slim countertop.
 const counterFront=new THREE.Mesh(new THREE.BoxGeometry(2.55,.62,.28),material(0x95603f));counterFront.position.set(0,.43,.62);counterFront.castShadow=true;house.add(counterFront);
 const counterTop=new THREE.Mesh(new THREE.BoxGeometry(2.72,.09,.48),material(0xf2d7aa));counterTop.position.set(0,.79,.62);counterTop.castShadow=true;house.add(counterTop);
 [-1.08,1.08].forEach(x=>{const trim=new THREE.Mesh(new THREE.BoxGeometry(.045,.5,.3),material(0xc58a5b));trim.position.set(x,.43,.62);house.add(trim);});
 const menuHeader=new THREE.Mesh(new THREE.BoxGeometry(1.5,.42,.08),material(0x64866a));menuHeader.position.set(0,1.25,.88);house.add(menuHeader);
 const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=160;
 const signCtx=signCanvas.getContext('2d');signCtx.fillStyle='#55795d';signCtx.font='bold 64px system-ui';signCtx.textAlign='center';signCtx.textBaseline='middle';signCtx.fillText('GARDEN CAFE',256,80);
 const signTex=new THREE.CanvasTexture(signCanvas);signTex.colorSpace=THREE.SRGBColorSpace;
 const signFace=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.32),new THREE.MeshBasicMaterial({map:signTex,depthTest:false}));signFace.position.set(0,1.25,.93);house.add(signFace);
 // Flowering planters and herb pots frame the open-air counter.
 [-1.72,1.72].forEach((x,i)=>{ellipsoid(house,x,.18,.28,.3,.18,.3,0x8b6548);for(let n=0;n<4;n++){const a=n*Math.PI/2;ellipsoid(house,x+Math.cos(a)*.13,.42,.28+Math.sin(a)*.13,.09,.2,.09,0x5b9a60);}ellipsoid(house,x,.62,.28,.09,.07,.09,i?0xf2a4a8:0xffd37c);});
 // Menu board beside the open entrance.
 ellipsoid(house,1.83,.83,.5,.22,.48,.08,0x80553d);ellipsoid(house,1.83,.83,.59,.18,.42,.025,0xffedc9);
 const menuCanvas=document.createElement('canvas');menuCanvas.width=256;menuCanvas.height=512;
 const menuCtx=menuCanvas.getContext('2d');menuCtx.fillStyle='#55795d';menuCtx.font='bold 42px system-ui';menuCtx.textAlign='center';menuCtx.fillText('MENU',128,78);menuCtx.font='30px system-ui';['SOUP','SALAD','PIE','TEA'].forEach((v,i)=>menuCtx.fillText(v,128,170+i*82));
 const menuTex=new THREE.CanvasTexture(menuCanvas);menuTex.colorSpace=THREE.SRGBColorSpace;
 const menuFace=new THREE.Mesh(new THREE.PlaneGeometry(.32,.68),new THREE.MeshBasicMaterial({map:menuTex,depthTest:false}));menuFace.position.set(1.83,.83,.62);house.add(menuFace);
 
 
 
 // Staff stand in front of the counter, not hidden inside the building.
 staffGroup=new THREE.Group();staffGroup.visible=true;scene.add(staffGroup);
 cookMesh=roundedCharacter(staffGroup,.05,-3.18,0xf4eee2,0x563d32,0xffc9ad,1.05);cookMesh.userData.role='cook';
 ellipsoid(cookMesh,0,1.36,.015,.23,.19,.22,0xffffff);ellipsoid(cookMesh,0,1.22,.015,.28,.07,.25,0xe8e2d7);
 ellipsoid(cookMesh,0,.52,.205,.22,.29,.035,0x7ba99a);
 // Miniature prep station with a chopping board, fresh vegetables, simmering pot and plating dish.
 const prepBoard=new THREE.Group();prepBoard.position.set(-.39,.59,.34);cookMesh.add(prepBoard);
 ellipsoid(prepBoard,0,0,0,.29,.045,.22,0xb98253);ellipsoid(prepBoard,0,.038,0,.25,.018,.18,0xe2b77f);
 ellipsoid(prepBoard,-.07,.07,.015,.09,.055,.07,0xe87943);ellipsoid(prepBoard,.055,.07,-.025,.07,.045,.06,0x79a85d);
 const knife=new THREE.Group();knife.position.set(-.31,.64,.42);cookMesh.add(knife);
 capsule(knife,0,-.12,0,.025,.22,0x8b654a,.12);const blade=new THREE.Mesh(new THREE.BoxGeometry(.025,.22,.11),material(0xdce5e5,.28));blade.position.set(0,.045,.035);blade.rotation.z=-.12;knife.add(blade);
 const pot=new THREE.Group();pot.position.set(.02,.61,.38);cookMesh.add(pot);
 ellipsoid(pot,0,0,0,.22,.12,.2,0x789b9b,.4);ellipsoid(pot,0,.09,0,.23,.035,.21,0x547d80,.35);
 capsule(pot,-.24,.015,0,.035,.18,0x547d80,Math.PI/2);capsule(pot,.24,.015,0,.035,.18,0x547d80,Math.PI/2);
 ellipsoid(pot,0,.13,0,.045,.018,.045,0xe8c58c);
 const spoon=new THREE.Group();spoon.position.set(.3,.62,.42);cookMesh.add(spoon);
 capsule(spoon,0,-.12,0,.018,.25,0x8d684b,.08);ellipsoid(spoon,0,-.25,.015,.045,.065,.025,0xc7d5d1,.35);
 const plating=ellipsoid(cookMesh,.39,.61,.34,.2,.025,.16,0xfff7e8);
 ellipsoid(cookMesh,.39,.65,.34,.085,.035,.07,0xe38b4c);
 ellipsoid(cookMesh,.32,.68,.37,.045,.025,.04,0x77a75a);ellipsoid(cookMesh,.45,.68,.31,.04,.025,.04,0xf1c66d);
 const steam=[];for(let i=0;i<3;i++){const puff=new THREE.Mesh(new THREE.SphereGeometry(.055,16,12),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:0,roughness:1,depthWrite:false}));puff.position.set(.02+i*.035,.2+i*.12,.38);cookMesh.add(puff);steam.push(puff);}
 cookMesh.userData.prep={board:prepBoard,knife,pot,spoon,plating,steam};
 // A finished meal is visible on the waiter's tray while it travels to the patio.
 waiterMesh=roundedCharacter(staffGroup,2.45,-3.15,0x6eaa91,0x49312c,0xffc9ad,1.02);waiterMesh.userData.role='waiter';
 waiterTray=new THREE.Group();waiterTray.position.set(.3,.62,.36);waiterMesh.add(waiterTray);
 ellipsoid(waiterTray,0,0,0,.22,.025,.17,0xfff7e8);ellipsoid(waiterTray,0,.045,0,.105,.05,.09,0xd58a4e);
 ellipsoid(waiterTray,-.07,.065,.035,.065,.025,.05,0x79a85d);ellipsoid(waiterTray,.075,.065,-.025,.055,.025,.045,0xf0c66d);waiterTray.visible=false;
 // A tidy garden-cafe patio: round pedestal tables, matching chairs and clear walking space.
 diningGroup=new THREE.Group();diningGroup.position.set(0,0,0);scene.add(diningGroup);diningTables.length=0;
 const tableSpots=[[3.15,-4.1],[5.65,-4.1],[3.15,-1.55],[5.65,-1.55]];
 tableSpots.forEach(([tx,tz],i)=>{const set=new THREE.Group();set.position.set(tx,0,tz);set.userData.tableIndex=i;diningGroup.add(set);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.64,.64,.105,40),material(0x98603d));top.position.y=.79;top.castShadow=true;top.receiveShadow=true;set.add(top);
  const inset=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.018,40),material(0xd5a66d));inset.position.y=.85;set.add(inset);
  const stem=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,.68,16),material(0x815039));stem.position.y=.39;set.add(stem);
  const foot=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.075,24),material(0x815039));foot.position.y=.075;set.add(foot);
  const chairs=[];[-1,1].forEach((side,j)=>{const chair=new THREE.Group();chair.position.set(0,0,side*1.12);chair.rotation.y=side===1?Math.PI:0;set.add(chair);const wood=j%2?0x80b8aa:0xe9a07c;
   const seat=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.085,28),material(wood));seat.position.y=.43;seat.castShadow=true;chair.add(seat);
   const back=new THREE.Mesh(new THREE.BoxGeometry(.52,.48,.085),material(wood));back.position.set(0,.72,-side*.22);back.castShadow=true;chair.add(back);
   [-1,1].forEach(x=>[-1,1].forEach(z=>{const leg=new THREE.Mesh(new THREE.CylinderGeometry(.025,.032,.4,10),material(0x815039));leg.position.set(x*.19,.21,z*.19);chair.add(leg);}));
   const rail=new THREE.Mesh(new THREE.BoxGeometry(.52,.055,.1),material(0x815039));rail.position.set(0,.98,-side*.22);chair.add(rail);chairs.push(chair);
  });
  const plate=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.025,28),material(0xfff8e8));plate.position.y=.89;set.add(plate);
  const food=new THREE.Group();food.position.set(0,.91,0);food.visible=false;ellipsoid(food,0,.035,0,.15,.055,.13,0xd58a4e);ellipsoid(food,-.065,.06,.035,.07,.035,.06,0x79a95b);ellipsoid(food,.07,.055,-.035,.06,.03,.06,0xf0c56e);set.add(food);
  plate.visible=false;set.userData.plate=plate;set.userData.food=food;set.userData.chairs=chairs;diningTables.push(set);
 });
 // dock planks and boat.
 const dock=new THREE.Group();dock.position.set(-4.1,.16,-.15);scene.add(dock);
 for(let i=0;i<5;i++){const plank=ellipsoid(dock,i*.42,0,0,.23,.09,1.05,0x9a6844);plank.rotation.y=.02;}
 boatGroup=new THREE.Group();boatGroup.userData.station='boat';boatGroup.position.set(-3.1,.44,-1.8);boatGroup.rotation.y=-.34;scene.add(boatGroup);
 ellipsoid(boatGroup,0,0,0,.95,.22,.48,0x8a4f35);
 ellipsoid(boatGroup,0,.14,0,.78,.09,.34,0xc28a52);
 ellipsoid(boatGroup,0,.23,-.06,.42,.07,.22,0x6d4a35);
 // smooth curved bow and stern caps
 ellipsoid(boatGroup,0,.04,.43,.35,.16,.19,0xa96743);ellipsoid(boatGroup,0,.04,-.43,.35,.16,.19,0xa96743);boatGroup.children[0].castShadow=true;boatGroup.children[1].castShadow=true;
 fisherGroup=roundedCharacter(boatGroup,0,.02,0xd8796e,0x49312c,0xffc9ac,.84);fisherGroup.position.set(0,.24,0);
 // a little fishing pole and line
 capsule(boatGroup,.43,.58,-.08,.035,.75,0x8b6448,-.65);
 const lineCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(.48,.9,-.1),new THREE.Vector3(.65,.55,-.6),new THREE.Vector3(.78,.22,-1.0)]);
 const line=new THREE.Mesh(new THREE.TubeGeometry(lineCurve,20,.009,6,false),material(0xf8f2dc));boatGroup.add(line);
 // Customer chibis waiting beside the restaurant.
 customerGroup=new THREE.Group();scene.add(customerGroup);
 // Small underwater fish, animated in a loose school.
 for(let i=0;i<4;i++)fishMeshes.push(fishModel(scene,-4.5+(i%3)*1.1,.28,-2.4+Math.floor(i/3)*.8,i%2?0xf6b36d:0xf08e80,.65+Math.random()*.25));
 // Clouds are rounded sphere clusters.
 for(let i=0;i<4;i++){const cloud=new THREE.Group();cloud.position.set(-7+i*4.4,5.7+(i%2)*.55,-5.8);scene.add(cloud);ellipsoid(cloud,0,0,0,1.0,.35,.42,0xf8fff3);ellipsoid(cloud,.65,.06,.02,.68,.31,.36,0xf8fff3);ellipsoid(cloud,-.62,.04,.04,.6,.29,.34,0xf8fff3);}
 rebuildDynamic3D();
}
function orderSprite(emoji){const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle='#fff9e9';x.beginPath();x.arc(64,64,57,0,Math.PI*2);x.fill();x.strokeStyle='#e8c995';x.lineWidth=5;x.stroke();x.font='72px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(emoji,64,67);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sp.position.set(0,2.12,.02);sp.scale.set(.48,.48,1);return sp;}
function rebuildDynamic3D(){
 const tableCount=state.level>=12?4:state.level>=8?3:state.level>=4?2:1;
 diningTables.forEach((g,i)=>{g.visible=i<tableCount;g.userData.plate.visible=false;g.userData.food.visible=false;});
 cropMeshes.forEach(g=>g.parent?.remove(g));cropMeshes.length=0;
 state.plots.forEach((p,i)=>{const [x,z]=plotCoords[i]||[2+i,.1];const g=new THREE.Group();g.position.set(0,0,0);plotGroups[i]?.add(g);const c=cropBy(p.crop)||crops[0];if(p.readyAt<=now()){ellipsoid(g,0,.56,0,.2,.25,.2,new THREE.Color(c.color[0],c.color[1],c.color[2]));ellipsoid(g,-.16,.45,.04,.15,.18,.12,0x4f9d59);ellipsoid(g,.15,.44,-.05,.15,.18,.12,0x69b86a)}else{capsule(g,0,.43,0,.055,.26,0x4d9a55);ellipsoid(g,-.13,.48,0,.14,.06,.09,0x65b76a);ellipsoid(g,.13,.48,0,.14,.06,.09,0x65b76a)}cropMeshes.push(g)});
 customerMeshes.forEach(g=>customerGroup.remove(g));customerMeshes.length=0;
 state.customers.slice(0,4).forEach((c,i)=>{const type=customers.find(x=>x.id===c.type)||customers[0];const g=roundedCharacter(customerGroup,1.1+i*.58,2.65,i%2?0x83a8cf:0xe7a17e,i%2?0x4d3b34:0x6c4a37,0xffc9ad,.72);g.userData.customerId=c.id;if(!Array.isArray(c.worldPosition)){c.worldPosition=[1.15,.04,3.75];c.arrived=false;}g.position.set(c.worldPosition[0],c.worldPosition[1],c.worldPosition[2]);g.userData.customerId=c.id;
  const dish=recipeBy(c.orderId)||recipes[0];const req=orderSprite(dish.emoji);g.add(req);const handPlate=new THREE.Group();handPlate.position.set(.29,.58,.39);handPlate.visible=c.status==='carrying';ellipsoid(handPlate,0,0,0,.19,.025,.15,0xfff7e7);ellipsoid(handPlate,0,.055,0,.105,.075,.09,0xd58a4e);g.add(handPlate);g.userData.handPlate=handPlate;const handFood=new THREE.Group();handFood.position.set(.29,.635,.39);handFood.visible=c.status==='carrying';ellipsoid(handFood,0,0,0,.105,.065,.085,0xd58a4e);ellipsoid(handFood,-.045,.025,.025,.05,.035,.045,0x79a95b);ellipsoid(handFood,.05,.02,-.025,.045,.03,.04,0xf0c56e);handPlate.add(handFood);g.userData.handFood=handFood;customerMeshes.push(g);
  if(c.status==='eating'||c.status==='carrying'||c.status==='seating'){const ti=diningTables[c.seatIndex>>1];if(ti&&ti.visible){ti.userData.plate.visible=c.status==='eating';ti.userData.food.visible=c.status==='eating';}}
 });
}
function animateScene(t){
 animateRestaurantStaff(t);
 if(waterMesh){waterMesh.position.y=.105+Math.sin(t*1.5)*.025;waterMesh.scale.y=.13+Math.sin(t*1.2)*.012;}
 const activelyCooking=state.cooking.some(d=>!(d.ready||d.readyAt<=now()));
 smokePuffs.forEach((p,i)=>{const phase=(t*.72+i/smokePuffs.length)%1;p.visible=activelyCooking;p.position.set(Math.sin(phase*5+i)*(.05+phase*.16),.12+phase*.78,Math.cos(phase*4+i)*.04);p.scale.setScalar(.65+phase*1.6);p.material.opacity=activelyCooking?Math.sin(Math.PI*phase)*.28:0;});
 if(boatGroup){boatGroup.position.y=.44+Math.sin(t*1.8)*.055;boatGroup.rotation.z=Math.sin(t*1.3)*.018;}
 if(fisherGroup)fisherGroup.rotation.z=Math.sin(t*2.1)*.035;
 fishMeshes.forEach((f,i)=>{f.position.x=-4.5+(i%3)*1.1+Math.sin(t*.8+i)*.2;f.position.y=.28+Math.sin(t*2+i)*.035;f.rotation.y=Math.sin(t+i)*.15});
 cropMeshes.forEach((g,i)=>{g.rotation.z=Math.sin(t*1.4+i)*.035});
 customerMeshes.forEach((g,i)=>{const c=state.customers.find(x=>x.id===g.userData.customerId);if(!c)return;
  const table=diningTables[c.seatIndex>>1],side=c.seatIndex%2;
  const seatZ=(table?.position.z||.4)+(side===0?-.91:.91);
  const seat=new THREE.Vector3(table?.position.x||4.9,.04,seatZ);
  const approach=new THREE.Vector3((table?.position.x||3.15)-1.35,.04,seatZ);
  const exit=new THREE.Vector3(1.15,.04,3.75);
  if(c.status==='carrying'||c.status==='seating'){
   if(!c.walkPath)c.walkPath=[approach,seat];
   const target=c.walkPath[Math.min(c.walkStep||0,c.walkPath.length-1)],delta=target.clone().sub(g.position);
   const moving=delta.length()>.12;
   if(moving){g.position.add(delta.normalize().multiplyScalar(Math.min(delta.length(),4.2*sceneMoveDt)));g.rotation.y=Math.atan2(delta.x,delta.z);
    const stride=Math.sin(t*12+i)*.62;
    g.userData.legs?.forEach((limb,n)=>{limb.rotation.x=(n===0?1:-1)*stride;});
    g.userData.arms?.forEach((limb,n)=>{limb.rotation.x=(n===0?-1:1)*stride*.45;});
    g.position.y=.045+Math.abs(Math.sin(t*12+i))*.045;
   }else{g.position.copy(target);g.position.y=.04;g.rotation.y=side===0?0:Math.PI;g.userData.legs?.forEach(l=>l.rotation.x=0);g.userData.arms?.forEach((l,n)=>l.rotation.x=n===0?-.22:.22);
    if((c.walkStep||0)<c.walkPath.length-1)c.walkStep=(c.walkStep||0)+1;
    else{c.status='eating';c.eatUntil=now()+8500;g.scale.y=.78;g.rotation.x=.16;if(g.userData.handPlate)g.userData.handPlate.visible=false;if(table){table.userData.plate.visible=true;table.userData.food.visible=true;}renderCustomers();save();}
   }
   if(g.userData.handPlate)g.userData.handPlate.visible=c.status==='carrying';
  }else if(c.status==='eating'){
   g.position.y=.015+Math.sin(t*2.8+i)*.012;g.rotation.x=.04+Math.sin(t*3.5+i)*.012;g.rotation.y=side===0?0:Math.PI;
   g.userData.legs?.forEach(limb=>{limb.rotation.x=side===0?-.72:.72;});g.userData.arms?.forEach((limb,n)=>{limb.rotation.x=(side===0?-.72:.72)+Math.sin(t*3.2+i+n)*.12;limb.rotation.z=(n===0?-.16:.16);});
   if(c.eatUntil&&now()>=c.eatUntil){const r=recipeBy(c.servedDish)||recipes[0],type=customers.find(x=>x.id===c.type)||customers[0];state.served++;earn(Math.round(r.coins*type.tip));addXP(r.xp);taskProgress('serve');if(table){table.userData.plate.visible=false;table.userData.food.visible=false;}c.status='paying';c.payUntil=now()+1200;g.scale.y=1;g.rotation.x=0;toast('🪙 '+type.name+' paid '+Math.round(r.coins*type.tip)+' coins, including a tip!');renderAll();save();}
  }else if(c.status==='paying'){
   g.position.y=.05+Math.sin(t*2+i)*.02;g.userData.arms?.forEach((limb,n)=>{limb.rotation.z=(n===0?-.55:.55);limb.rotation.x=-.2;});
   if(now()>=(c.payUntil||0)){c.status='leaving';c.walkPath=[new THREE.Vector3(approach.x,.04,approach.z),exit];c.walkStep=0;}
  }else if(c.status==='leaving'){
   if(!c.walkPath){c.walkPath=[approach,exit];c.walkStep=0;}
   const target=c.walkPath[Math.min(c.walkStep||0,c.walkPath.length-1)],delta=target.clone().sub(g.position);
   if(delta.length()>.12){g.position.add(delta.normalize().multiplyScalar(.055));g.rotation.y=Math.atan2(delta.x,delta.z);const stride=Math.sin(t*12+i)*.62;g.userData.legs?.forEach((limb,n)=>limb.rotation.x=(n===0?1:-1)*stride);g.position.y=.045+Math.abs(Math.sin(t*12+i))*.045;}
   else{g.position.copy(target);g.position.y=.04;if((c.walkStep||0)<c.walkPath.length-1)c.walkStep++;else{state.customers=state.customers.filter(x=>x.id!==c.id);if(Math.random()<.9)spawnCustomer();rebuildDynamic3D();renderAll();save();}}
  }else if(c.status==='waiting'){
   const queueX=1.1+i*.58,queueZ=2.65;
   if(!c.arrived&&!c.idleTarget)c.idleTarget=[queueX,.04,queueZ];
   if(c.arrived&&!c.idleTarget&&now()>=(c.nextWanderAt||0)){const angle=Math.random()*Math.PI*2,radius=.45+Math.random()*.3;c.idleTarget=[queueX+Math.cos(angle)*radius,.04,queueZ+Math.sin(angle)*radius*.72];}
   if(c.idleTarget){const target=new THREE.Vector3(c.idleTarget[0],c.idleTarget[1],c.idleTarget[2]),delta=target.clone().sub(g.position);
    if(delta.length()>.09){g.position.add(delta.normalize().multiplyScalar(Math.min(delta.length(),2.0*sceneMoveDt)));g.rotation.y=Math.atan2(delta.x,delta.z);const stride=Math.sin(t*9+i)*.58;g.userData.legs?.forEach((limb,n)=>limb.rotation.x=(n===0?1:-1)*stride);g.userData.arms?.forEach((limb,n)=>limb.rotation.x=(n===0?-1:1)*stride*.25);g.position.y=.045+Math.abs(Math.sin(t*9+i))*.025;}
    else{g.position.copy(target);g.position.y=.04;c.idleTarget=null;c.arrived=true;c.nextWanderAt=now()+1800+Math.random()*1800;g.userData.legs?.forEach(l=>l.rotation.x=0);}
   }else{g.position.y=.045+Math.sin(t*2.5+i)*.018;g.rotation.x=Math.sin(t*2+i)*.012;g.userData.arms?.forEach((limb,n)=>{limb.rotation.z=(n===0?-.06:.06);limb.rotation.x=Math.sin(t*2+i+n)*.035;});}
  }else{g.position.y=.05+Math.sin(t*2+i)*.025;g.rotation.x=0;g.scale.y=1;}
  c.worldPosition=[g.position.x,g.position.y,g.position.z];
 });;
}
function handleSceneTap(event){
 const rect=canvas.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);
 const hits=raycaster.intersectObjects(scene.children,true);
 for(const hit of hits){let o=hit.object;while(o&&o!==scene){if(o.userData.plotIndex!==undefined){harvest(o.userData.plotIndex);return}if(o.userData.customerId){toast('Your waiter is taking care of the guests! 🛎️');return}if(o.userData.station==='boat'){if(state.boatReturnAt&&state.boatReturnAt<=now())claimBoat();else if(!state.boatReturnAt)sendBoat();else toast('Your little boat is still fishing 🐟');return}if(o.userData.station==='restaurant'){if(state.level<5){toast('Reach level 5 to restore the seaside kitchen! 🌷');return}cookRandomDish();return}o=o.parent}}
}
window.__FARMSTEAD_QA__={
 state:()=>JSON.parse(JSON.stringify({coins:state.coins,level:state.level,xp:state.xp,inventory:state.inventory,caught:state.caught,totalFish:state.totalFish,plots:state.plots,boatReturnAt:state.boatReturnAt,cooking:state.cooking,customers:state.customers,served:state.served,harvested:state.harvested,cooked:state.cooked,tasks:state.tasks,tasksDone:state.tasksDone,taskDay:state.taskDay})),
 staffInfo:()=>({cook:cookMesh?{x:cookMesh.position.x,y:cookMesh.position.y,z:cookMesh.position.z}:null,waiter:waiterMesh?{x:waiterMesh.position.x,y:waiterMesh.position.y,z:waiterMesh.position.z}:null,stage:waiterJob?.stage||'idle',visible:staffGroup?.visible===true,carrying:!!waiterTray?.visible,cookWorking:state.cooking.some(d=>!(d.ready||d.readyAt<=now())),prepStation:!!cookMesh?.userData.prep,prepProps:cookMesh?.userData.prep?Object.keys(cookMesh.userData.prep).filter(k=>k!=='steam'):[],prepAction:state.cooking.some(d=>!(d.ready||d.readyAt<=now()))?['chopping','stirring','plating'][Math.floor(sceneTime*1.35)%3]:'resting',steamPuffs:cookMesh?.userData.prep?.steam.length||0}),
 debugStaff:()=>({job:waiterJob?{...waiterJob,target:waiterJob.target?{x:waiterJob.target.x,z:waiterJob.target.z}:null}:null,customers:state.customers.map(c=>({id:c.id,status:c.status,seatIndex:c.seatIndex,walkStep:c.walkStep,path:c.walkPath?.map(p=>({x:p.x,z:p.z}))})),positions:customerMeshes.map(m=>({id:m.userData.customerId,x:m.position.x,z:m.position.z}))}),
 customerPosition:(id)=>{const m=customerMeshes.find(x=>x.userData.customerId===id);return m?{x:m.position.x,y:m.position.y,z:m.position.z}:null},
 renderInfo:()=>({three:THREE.REVISION,calls:renderer.info.render.calls,objects:scene.children.length,staff:staffGroup?.children.length||0,smokePuffs:smokePuffs.length,diningTables:diningTables.filter(t=>t.visible).length,diningSeats:diningTables.filter(t=>t.visible).length*2,visibleTablePlates:diningTables.filter(t=>t.visible&&t.userData.plate.visible).length,visibleTableMeals:diningTables.filter(t=>t.visible&&t.userData.food.visible).length,carriedPlates:customerMeshes.filter(c=>c.userData.handPlate?.visible).length,payingCustomers:state.customers.filter(c=>c.status==='paying').length,leavingCustomers:state.customers.filter(c=>c.status==='leaving').length}),
 servingStock:()=>({ready:state.cooking.filter(d=>d.ready||d.readyAt<=now()).map(d=>d.id),cooking:state.cooking.filter(d=>!(d.ready||d.readyAt<=now())).map(d=>d.id)}),
 tutorial:()=>({storySeen:state.storySeen,tutorialStep:state.tutorialStep,tutorialDone:state.tutorialDone}),
 setPlotReady:i=>{state.plots[i].readyAt=0;rebuildDynamic3D();renderPlots()},
 harvest,sendBoat,claimBoat,cookDish,serveCustomer,addXP,
 setBoatReady:()=>{state.boatReturnAt=now()-1;renderBoat()},
 readyCooking:()=>{state.cooking.forEach(d=>{d.ready=true;d.readyAt=0});renderCooking()},
 finishCookingNow:()=>{state.cooking.forEach(d=>{d.ready=true;d.readyAt=0});renderCooking();},
 setLevel:n=>{state.level=n;renderStats();rebuildDynamic3D()},
 setCustomerOrder:(id,order)=>{const c=state.customers.find(x=>x.id===id);if(c)c.orderId=order;rebuildDynamic3D();renderCustomers()},
 seatCustomerNow:(id)=>{const c=state.customers.find(x=>x.id===id);if(!c||c.seatIndex===undefined)return;const table=diningTables[c.seatIndex>>1];c.status='eating';c.eatUntil=now()+7500;rebuildDynamic3D();const mesh=customerMeshes.find(m=>m.userData.customerId===id);if(mesh){mesh.position.set(table.position.x,.04,table.position.z+(c.seatIndex%2===0?-1.12:1.12));mesh.rotation.y=c.seatIndex%2===0?0:Math.PI;mesh.userData.legs?.forEach(l=>l.rotation.x=c.seatIndex%2===0?-.72:.72);mesh.userData.arms?.forEach(l=>l.rotation.x=c.seatIndex%2===0?-.72:.72);if(mesh.userData.handPlate)mesh.userData.handPlate.visible=false;}},
  finishMealNow:(id)=>{const c=state.customers.find(x=>x.id===id);if(c&&c.status==='eating')c.eatUntil=now()-1;},
 setInventory:(id,n)=>{state.inventory[id]=n;save()},
 save,
 projectWorld:(x,y,z)=>{const p=new THREE.Vector3(x,y,z).project(camera),r=canvas.getBoundingClientRect();return{x:r.left+(p.x*.5+.5)*r.width,y:r.top+(-p.y*.5+.5)*r.height}},
 reset:()=>{localStorage.removeItem(SAVE_KEY);state=starterState();makeDailyTasks();rebuildDynamic3D();renderAll();save()}
};
buildScene();
canvas.addEventListener('pointerdown',handleSceneTap);

boot();
})();
