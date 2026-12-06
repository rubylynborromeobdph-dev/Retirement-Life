(() => {
'use strict';
const $ = id => document.getElementById(id);
const canvas = $('world3d');
const gl = canvas.getContext('webgl', {antialias:true, alpha:false, powerPreference:'high-performance'});
if (!gl) { $('fallback').hidden=false; throw new Error('WebGL is not available in this browser.'); }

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
 {kind:'fish',title:'The day's catch',target:4,reward:65,xp:40},
 {kind:'cook',title:'Kitchen magic',target:3,reward:70,xp:44},
 {kind:'serve',title:'Happy customers',target:4,reward:80,xp:48},
 {kind:'collect',title:'Gather your goods',target:6,reward:50,xp:30}
];
const starterState=()=>({
 version:2,coins:180,gems:0,level:1,xp:0,inventory:{carrot:2,tomato:2},caught:{},totalFish:0,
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
function load(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);
  if(raw){const parsed=JSON.parse(raw);state=Object.assign(starterState(),parsed);}
  else {const old=JSON.parse(localStorage.getItem(OLD_KEY)||'null');if(old)state=migrateOld(old);}
 }catch(e){state=starterState()}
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
 let crop=cropBy(p.crop)||unlockedCrops()[0];if(crop.level>state.level)crop=unlockedCrops()[0];
 state.inventory[crop.id]=(state.inventory[crop.id]||0)+1;state.harvested++;p.readyAt=now()+crop.time;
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
function cookDish(id){
 const r=recipeBy(id);if(!r||r.level>state.level)return;
 if(state.cooking.length>=3){toast('The kitchen is full. Serve a dish first!');return;}
 for(const [item,n] of Object.entries(r.needs)){if((state.inventory[item]||0)<n){toast('You need '+n+' more '+item+' to make '+r.name+'.');return;}}
 Object.entries(r.needs).forEach(([item,n])=>state.inventory[item]-=n);
 state.cooking.push({id:r.id,startedAt:now(),readyAt:now()+r.time,ready:false});
 state.cooked++;taskProgress('cook');toast(r.emoji+' '+r.name+' is cooking!');
 save();renderAll();
}
function spawnCustomer(){
 if(state.customers.length>=4)return;
 const pool=unlockedCustomers(),type=pool[Math.floor(Math.random()*pool.length)];
 state.customers.push({id:'c'+now()+Math.random().toString(16).slice(2,5),type:type.id,arrivedAt:now()});
}
function serveCustomer(id){
 const index=state.customers.findIndex(c=>c.id===id);if(index<0)return;
 const ready=state.cooking.findIndex(d=>d.ready||d.readyAt<=now());
 if(ready<0){toast('Cook something first. Your customer is waiting patiently!');return;}
 const dish=state.cooking.splice(ready,1)[0],r=recipeBy(dish.id),c=state.customers[index],type=customers.find(x=>x.id===c.type)||customers[0];
 const reward=Math.round(r.coins*type.tip);state.served++;state.customers.splice(index,1);
 earn(reward);addXP(r.xp);taskProgress('serve');toast(type.emoji+' Served '+r.name+' to '+type.name+'! +'+reward+' coins');
 if(Math.random()<.9)spawnCustomer();save();renderAll();
}
function openPanel(name){
 modalOpen=true;$('modal').classList.add('show');$('modal').setAttribute('aria-hidden','false');
 if(name==='tasks')renderTasks();else if(name==='kitchen')renderKitchen();else if(name==='inventory')renderInventory();else if(name==='perks')renderPerks();
}
function closePanel(){modalOpen=false;$('modal').classList.remove('show');$('modal').setAttribute('aria-hidden','true')}
function renderStats(){
 $('coins').textContent=Math.floor(state.coins).toLocaleString();$('level').textContent=state.level;
 $('xpText').textContent=state.xp+' / '+xpNeed();$('xpFill').style.width=Math.min(100,state.xp/xpNeed()*100)+'%';
 $('taskCount').textContent=state.tasksDone+'/30';$('fishCount').textContent=state.totalFish;
 $('servedCount').textContent=state.served;$('harvestCount').textContent=state.harvested;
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
 $('modalContent').innerHTML='<h2>✨ Farm progress</h2><p>Every level brings a reward and opens something new.</p><div class="perk-list">'+Array.from({length:Math.max(0,state.level-1)},(_,i)=>i+2).map(l=>{const c=crops.find(x=>x.level===l),f=fish.find(x=>x.level===l),r=recipes.find(x=>x.level===l),u=customers.find(x=>x.level===l);return '<div class="perk-row"><b>Level '+l+'</b><span>'+(c?c.emoji+' '+c.name+' seeds':f?f.emoji+' '+f.name:r?r.emoji+' '+r.name:u?u.emoji+' '+u.name:'🪙 Bonus coins and faster production')+'</span></div>'}).join('')||'<p>Your first level perk is just around the corner!</p>'}</div>';
}
function renderAll(){renderStats();renderPlots();renderBoat();renderCooking();renderCustomers()}
function renderPlots(){
 $('plots').innerHTML=state.plots.map((p,i)=>{const c=cropBy(p.crop)||crops[0],ready=p.readyAt<=now(),progress=ready?100:Math.max(0,100-(p.readyAt-now())/c.time*100);return '<button class="plot-button '+(ready?'ready':'growing')+'" data-plot="'+i+'"><span class="plot-crop">'+(ready?c.emoji:'🌱')+'</span><b>'+c.name+'</b><small>'+(ready?'Tap to harvest':Math.ceil((p.readyAt-now())/1000)+'s')+'</small><i><em style="width:'+progress+'%"></em></i></button>'}).join('');
}
function renderBoat(){
 const out=state.boatReturnAt>now(),ready=state.boatReturnAt>0&&!out;$('boatAction').innerHTML=out?'<span>🛶</span><b>Fishing trip</b><small id="boatTimer">'+Math.ceil((state.boatReturnAt-now())/1000)+' sec left</small>':ready?'<span>🐟</span><b>Collect your catch</b><small>Your boat is back!</small>':'<span>🐟</span><b>Send fishing boat</b><small>Tap to bring home a catch</small>';
 $('boatAction').classList.toggle('returning',out);
}
function renderCooking(){
 $('cookingTray').innerHTML=state.cooking.map((d,i)=>{const r=recipeBy(d.id),ready=d.ready||d.readyAt<=now();return '<button class="tray-item '+(ready?'ready':'')+'" data-kitchen="1"><span>'+r.emoji+'</span><b>'+r.name+'</b><small>'+(ready?'Ready to serve':'Cooking '+Math.ceil((d.readyAt-now())/1000)+'s')+'</small></button>'}).join('')||'<span class="empty-note">Your kitchen is waiting for its first order ✨</span>';
}
function renderCustomers(){
 $('customerQueue').innerHTML=state.customers.map(c=>{const t=customers.find(x=>x.id===c.type)||customers[0];return '<button class="customer-button" data-customer="'+c.id+'"><span>'+t.emoji+'</span><b>'+t.name+'</b><small>Tap to serve</small></button>'}).join('')||'<span class="empty-note">A quiet moment. Customers will arrive soon.</span>';
}
let sceneUiClock=0,customerClock=now()+18000;
function updateScene(){
 const t=now();state.plots.forEach(p=>{if(p.readyAt<=t)p.readyAt=0;});
 state.cooking.forEach(d=>{if(d.readyAt<=t)d.ready=true;});
 if(t>=customerClock&&state.customers.length<4){spawnCustomer();customerClock=t+42000;}
 sceneUiClock+=1;if(sceneUiClock%24===0){renderPlots();renderBoat();renderCooking();renderCustomers();}
}
function boot(){
 load();renderAll();wire();resize();requestAnimationFrame(frame);
 const old=localStorage.getItem(OLD_KEY);if(old)toast('Welcome back! Your fishing progress was carried into the new farm.');
}
function wire(){
 $('boatAction').addEventListener('click',()=>{if(state.boatReturnAt&&state.boatReturnAt<=now())claimBoat();else if(!state.boatReturnAt)sendBoat();});
 $('plots').addEventListener('click',e=>{const b=e.target.closest('[data-plot]');if(b)harvest(Number(b.dataset.plot));});
 $('customerQueue').addEventListener('click',e=>{const b=e.target.closest('[data-customer]');if(b)serveCustomer(b.dataset.customer);});
 $('cookingTray').addEventListener('click',()=>openPanel('kitchen'));
 $('restaurantHotspot').addEventListener('click',()=>openPanel('kitchen'));
 $('tasksBtn').addEventListener('click',()=>openPanel('tasks'));
 $('inventoryBtn').addEventListener('click',()=>openPanel('inventory'));
 $('perksBtn').addEventListener('click',()=>openPanel('perks'));
 $('modal').addEventListener('click',e=>{if(e.target.dataset.close==='modal')closePanel();const b=e.target.closest('[data-cook]');if(b){cookDish(b.dataset.cook);renderKitchen();}});
 $('soundBtn').addEventListener('click',()=>{state.sound=!state.sound;$('soundBtn').textContent=state.sound?'♫ Sound on':'♫ Sound off';if(state.sound)tone(660,.12);save()});
 $('closeModal').addEventListener('click',closePanel);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel()});
 setInterval(()=>{save();renderAll()},5000);
}
function tone(freq,dur){if(!state.sound)return;try{const a=new AudioContext(),o=a.createOscillator(),g=a.createGain();o.frequency.value=freq;o.type='sine';g.gain.setValueAtTime(.06,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur);o.onended=()=>a.close()}catch(e){}}
function frame(t){const dt=Math.min(.05,(t-(frame.last||t))/1000);frame.last=t;sceneTime+=dt;updateScene();drawScene(sceneTime);requestAnimationFrame(frame)}
function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(canvas.clientWidth*d);canvas.height=Math.floor(canvas.clientHeight*d);gl.viewport(0,0,canvas.width,canvas.height);if(scene.program)scene.resize()}
window.addEventListener('resize',resize);

/* Lightweight WebGL renderer: smooth parametric meshes, soft normals and an orthographic storybook camera. */
const vs='attribute vec3 p;attribute vec3 n;uniform mat4 mvp;uniform mat4 model;varying vec3 vN;varying vec3 vP;void main(){vec4 w=model*vec4(p,1.0);vP=w.xyz;vN=mat3(model)*n;gl_Position=mvp*vec4(p,1.0);}';
const fs='precision mediump float;uniform vec3 color;uniform float rough;varying vec3 vN;varying vec3 vP;void main(){vec3 N=normalize(vN);vec3 L=normalize(vec3(-.5,1.0,.4));float sun=max(dot(N,L),0.0);float hemi=.48+.18*N.y;vec3 c=color*(hemi+sun*.48);float rim=pow(1.0-max(dot(N,normalize(vec3(0.0,1.0,5.0))),0.0),3.0)*.08;c+=rim;gl_FragColor=vec4(c,1.0);}';
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const loc={p:gl.getAttribLocation(program,'p'),n:gl.getAttribLocation(program,'n'),mvp:gl.getUniformLocation(program,'mvp'),model:gl.getUniformLocation(program,'model'),color:gl.getUniformLocation(program,'color'),rough:gl.getUniformLocation(program,'rough')};
function sphereMesh(lat=32,lon=40){const v=[],idx=[];for(let y=0;y<=lat;y++){const a=y/lat*Math.PI;for(let x=0;x<=lon;x++){const b=x/lon*Math.PI*2,X=Math.sin(a)*Math.cos(b),Y=Math.cos(a),Z=Math.sin(a)*Math.sin(b);v.push(X,Y,Z,X,Y,Z)}}for(let y=0;y<lat;y++)for(let x=0;x<lon;x++){const i=y*(lon+1)+x;idx.push(i,i+lon+1,i+1,i+1,i+lon+1,i+lon+2)}return {v:new Float32Array(v),i:new Uint16Array(idx)}}
function cylinderMesh(seg=40){const v=[],idx=[];for(let y=0;y<=1;y++)for(let x=0;x<=seg;x++){const a=x/seg*Math.PI*2,r=y===0?1:.78;v.push(Math.cos(a)*r,y-.5,Math.sin(a)*r,Math.cos(a),0,Math.sin(a))}for(let x=0;x<seg;x++){const i=x;idx.push(i,i+seg+1,i+1,i+1,i+seg+1,i+seg+2)}return {v:new Float32Array(v),i:new Uint16Array(idx)}}
function meshBuffers(data){const b=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data.v,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.i,gl.STATIC_DRAW);return {b,e,count:data.i.length}}
const meshes={sphere:meshBuffers(sphereMesh()),cylinder:meshBuffers(cylinderMesh())};
function identity(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
function mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
function model(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){const cx=Math.cos(rx),sxr=Math.sin(rx),cy=Math.cos(ry),syr=Math.sin(ry),cz=Math.cos(rz),szr=Math.sin(rz);const Rz=[cz,szr,0,0,-szr,cz,0,0,0,0,1,0,0,0,0,1],Rx=[1,0,0,0,0,cx,sxr,0,0,-sxr,cx,0,0,0,0,1],Ry=[cy,0,-syr,0,0,1,0,0,syr,0,cy,0,0,0,0,1],S=[sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1];return mul(mul(mul(Ry,Rx),Rz),S)}
function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),nf=1/(near-far);return [f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0]}
function lookAt(eye,center,up){const z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const scene={program,resize(){this.aspect=canvas.width/Math.max(1,canvas.height)}};
function draw(mesh,mvp,mod,color){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.e);gl.enableVertexAttribArray(loc.p);gl.enableVertexAttribArray(loc.n);gl.vertexAttribPointer(loc.p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(loc.n,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(loc.mvp,false,new Float32Array(mvp));gl.uniformMatrix4fv(loc.model,false,new Float32Array(mod));gl.uniform3fv(loc.color,new Float32Array(color));gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0)}
function ball(vp,x,y,z,sx,sy,sz,color,ry=0){const m=model(x,y,z,sx,sy,sz,0,ry,0);draw(meshes.sphere,mul(vp,m),m,color)}
const C={grass:[.34,.62,.36],grass2:[.48,.73,.42],water:[.22,.66,.72],sand:[.91,.76,.52],wood:[.57,.34,.2],roof:[.86,.4,.27],cream:[1,.88,.67],leaf:[.19,.49,.29],leaf2:[.32,.65,.36],skin:[1,.72,.57],hair:[.22,.14,.13],pink:[.98,.43,.53],white:[1,.96,.86],eye:[.08,.11,.16],gold:[1,.76,.3],blue:[.3,.55,.8]};
function drawScene(t){
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.63,.84,.91,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const aspect=canvas.width/Math.max(1,canvas.height),P=perspective(.68,aspect,.1,80),V=lookAt([9,11,13],[0,0,0],[0,1,0]),vp=mul(P,V);
 ball(vp,0,-.6,0,7.6,.55,6.8,C.grass);
 ball(vp,-3.1,-.2,-1.8,3.0,.24,2.0,C.water);
 ball(vp,-3.1,-.08,-1.8,2.8,.16,1.85,[.31,.74,.78]);
 // rounded island banks and winding path
 ball(vp,0,-.14,0,6.9,.28,6.1,C.sand);
 ball(vp,0,.02,0,6.65,.3,5.9,C.grass);
 ball(vp,1.5,.08,2.2,2.9,.16,1.3,[.85,.7,.49]);
 // garden beds
 for(let i=0;i<6;i++){const x=2.2+(i%3)*1.15,z=.2+Math.floor(i/3)*1.25;ball(vp,x,.25,z,.49,.18,.48,[.43,.27,.17]);ball(vp,x,.34,z,.43,.1,.42,[.24,.39,.22]);const p=state.plots[i],c=cropBy(p.crop)||crops[0];if(p.readyAt<=now()){ball(vp,x,.61,z,.18,.3,.18,c.color);ball(vp,x-.16,.57,z+.05,.14,.2,.14,C.leaf);ball(vp,x+.16,.57,z-.05,.14,.2,.14,C.leaf2)}else{ball(vp,x,.54,z,.11,.18,.11,C.leaf);ball(vp,x+.1,.53,z,.1,.13,.1,C.leaf2)}}
 // trees and orchard
 for(let i=0;i<7;i++){const x=-5.3+(i%4)*3.25,z=-4.5+Math.floor(i/4)*8.2;ball(vp,x,.4,z,.24,.85,.24,C.wood);ball(vp,x,.1+1.0+Math.sin(t*.001+i)*.03,z,.9,1.0,.86,i%2?C.leaf:C.leaf2);ball(vp,x-.48,1.05,z+.1,.58,.65,.58,C.leaf2);ball(vp,x+.45,1.1,z-.12,.56,.6,.56,C.leaf)}
 // restaurant, rounded walls, curved roof impression
 ball(vp,.15,.65,4.45,1.75,1.15,1.25,[.98,.83,.63]);
 ball(vp,.15,1.65,4.45,1.95,.65,1.4,C.roof);
 ball(vp,.15,2.02,4.45,1.45,.3,1.12,[.96,.65,.43]);
 ball(vp,-.52,.6,3.28,.42,.55,.1,[.34,.22,.17]);
 ball(vp,.62,.85,3.24,.42,.45,.1,[.53,.75,.83]);
 // chimney
 ball(vp,1.05,2.0,4.6,.26,.65,.26,[.78,.42,.29]);
 // dock and boat
 for(let i=0;i<4;i++)ball(vp,-4.0+i*.48,.18,-.05,.24,.1,1.2,C.wood);
 const bob=Math.sin(t*.002)*.08;
 ball(vp,-3.1,.42+bob,-1.8,.95,.2,.48,[.47,.25,.16],-.25);
 ball(vp,-3.1,.59+bob,-1.8,.64,.11,.31,[.86,.55,.26],-.25);
 // chibi fisher, smooth sphere body/head, big eyes, cheeks
 ball(vp,-3.1,.91+bob,-1.8,.29,.4,.27,[.94,.48,.42]);
 ball(vp,-3.1,1.42+bob,-1.8,.48,.48,.43,C.skin);
 ball(vp,-3.1,1.68+bob,-1.83,.5,.25,.44,C.hair);
 ball(vp,-3.3,1.47+bob,-1.43,.09,.12,.055,C.eye);ball(vp,-2.91,1.47+bob,-1.43,.09,.12,.055,C.eye);
 ball(vp,-3.33,1.51+bob,-1.38,.035,.04,.02,C.white);ball(vp,-2.94,1.51+bob,-1.38,.035,.04,.02,C.white);
 ball(vp,-3.43,1.34+bob,-1.4,.11,.07,.04,C.pink);ball(vp,-2.77,1.34+bob,-1.4,.11,.07,.04,C.pink);
 // customer queue: three tiny chibi people outside restaurant
 for(let i=0;i<Math.min(3,state.customers.length);i++){const x=1.8+i*.65,z=3.25;ball(vp,x,.58,z,.2,.28,.19,[.38,.57,.83]);ball(vp,x,.98,z,.27,.28,.25,C.skin);ball(vp,x,1.14,z-.02,.28,.13,.26,C.hair);ball(vp,x-.09,.99,z-.22,.04,.055,.025,C.eye);ball(vp,x+.09,.99,z-.22,.04,.055,.025,C.eye)}
 // decorative flower clumps
 for(let i=0;i<14;i++){const x=-5+(i%7)*1.55,z=2.8+Math.floor(i/7)*.8;ball(vp,x,.22,z,.1,.1,.1,C.gold)}
}

function project(x,y,z){
 const aspect=canvas.width/Math.max(1,canvas.height),P=perspective(.68,aspect,.1,80),V=lookAt([9,11,13],[0,0,0],[0,1,0]);
 const m=mul(P,V),v=[x,y,z,1],o=[0,0,0,0];
 for(let r=0;r<4;r++)o[r]=m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]*v[3];
 return {x:(o[0]/o[3]*.5+.5)*100,y:(1-(o[1]/o[3]*.5+.5))*100};
}
function positionHotspots(){
 const spots=[['boatHotspot',-3.1,1.7,-1.8],['farmHotspot',3.2,1.0,1.1],['restaurantHotspot',.15,2.6,4.45]];
 spots.forEach(([id,x,y,z])=>{const p=project(x,y,z),el=$(id);el.style.left=p.x+'%';el.style.top=p.y+'%';});
}
function completeBoot(){
 positionHotspots();renderAll();save();
}
$('boatHotspot').addEventListener('click',()=>{if(state.boatReturnAt&&state.boatReturnAt<=now())claimBoat();else if(!state.boatReturnAt)sendBoat();});
$('farmHotspot').addEventListener('click',()=>{$('plots').scrollIntoView({behavior:'smooth',block:'center'});toast('Tap a ready garden bed to harvest 🌱')});
boot();
})();
