(() => {
'use strict';
const $ = id => document.getElementById(id);
const canvas = $('world');
const ctx = canvas.getContext('2d');
const SAVE_KEY = 'stillwater-save-v1';
const fishCatalog = [
 {id:'bluegill',name:'Bluegill',emoji:'🐟',rarity:'common',value:9,min:0.2,max:1.1,color:'#82a9b6',spots:['willow']},
 {id:'pond_minnow',name:'Pond Minnow',emoji:'🐠',rarity:'common',value:7,min:0.1,max:0.5,color:'#e9b779',spots:['willow']},
 {id:'reed_carp',name:'Reed Carp',emoji:'🐟',rarity:'common',value:12,min:0.6,max:2.4,color:'#c7a66f',spots:['willow']},
 {id:'sunfish',name:'Little Sunfish',emoji:'🐠',rarity:'rare',value:26,min:0.4,max:1.5,color:'#e9a46f',spots:['willow']},
 {id:'golden_carp',name:'Golden Carp',emoji:'🐟',rarity:'epic',value:75,min:1.2,max:4.8,color:'#e7c35f',spots:['willow']},
 {id:'moon_koi',name:'Moonlit Koi',emoji:'🎏',rarity:'legendary',value:180,min:1.8,max:6.5,color:'#f5e5ce',spots:['willow']},
 {id:'clownfish',name:'Clownfish',emoji:'🐠',rarity:'common',value:14,min:0.2,max:1.0,color:'#ed986c',spots:['coral']},
 {id:'reef_tang',name:'Reef Tang',emoji:'🐟',rarity:'common',value:16,min:0.3,max:1.2,color:'#e7d56d',spots:['coral']},
 {id:'butterflyfish',name:'Butterflyfish',emoji:'🐠',rarity:'rare',value:36,min:0.2,max:1.4,color:'#e8ba78',spots:['coral']},
 {id:'parrotfish',name:'Parrotfish',emoji:'🐟',rarity:'rare',value:43,min:0.7,max:2.1,color:'#80b5a0',spots:['coral']},
 {id:'blue_manta',name:'Blue Manta',emoji:'🪽',rarity:'epic',value:105,min:2.0,max:7.0,color:'#7299c9',spots:['coral']},
 {id:'pearl_seahorse',name:'Pearl Seahorse',emoji:'🪸',rarity:'legendary',value:230,min:0.3,max:1.2,color:'#d6a9c6',spots:['coral']},
 {id:'lanternfish',name:'Lanternfish',emoji:'🐟',rarity:'common',value:22,min:0.2,max:0.8,color:'#7b91b9',spots:['moon']},
 {id:'silver_eel',name:'Silver Eel',emoji:'🐍',rarity:'common',value:24,min:1.1,max:3.2,color:'#b6c8c3',spots:['moon']},
 {id:'starlight_trout',name:'Starlight Trout',emoji:'🐟',rarity:'rare',value:58,min:0.8,max:3.4,color:'#97a9cf',spots:['moon']},
 {id:'glass_jelly',name:'Glass Jellyfish',emoji:'🪼',rarity:'epic',value:145,min:0.3,max:1.5,color:'#9db8d6',spots:['moon']},
 {id:'aurora_whale',name:'Aurora Whale',emoji:'🐋',rarity:'legendary',value:350,min:80,max:220,color:'#718eaa',spots:['moon']}
];
const spots = [
 {id:'willow',name:'Willowbend Pond',desc:'A gentle place to begin',unlock:1,price:0,sky:['#f7d9b7','#c5e5d7'],water:'#75bdb8',fish:6},
 {id:'coral',name:'Seaglass Cove',desc:'Warm tides and bright little fish',unlock:5,price:260,sky:['#f5c8b3','#b9dce0'],water:'#55aeb8',fish:6},
 {id:'moon',name:'Moonpetal Lake',desc:'Quiet waters beneath the stars',unlock:10,price:880,sky:['#a9b6d0','#b9c7cf'],water:'#526f8f',fish:5}
];

const creatureCatalog = [
 {id:'crab',name:'Little Shore Crab',emoji:'🦀',level:2,catches:3,desc:'A tiny visitor scuttling along the shallows.'},
 {id:'turtle',name:'Green Sea Turtle',emoji:'🐢',level:3,catches:8,desc:'A gentle swimmer who loves sunny water.'},
 {id:'jelly',name:'Moon Jelly',emoji:'🪼',level:5,catches:14,desc:'A glowing drifter from deeper water.'},
 {id:'seahorse',name:'Golden Seahorse',emoji:'🐉',level:7,catches:22,desc:'A rare little guardian of the seagrass.'},
 {id:'dolphin',name:'Playful Dolphin',emoji:'🐬',level:10,catches:35,desc:'A friendly visitor from the open sea.'},
 {id:'ray',name:'Spotted Eagle Ray',emoji:'🪽',level:12,catches:48,desc:'A graceful shadow gliding over the sand.'},
 {id:'octopus',name:'Curious Octopus',emoji:'🐙',level:15,catches:65,desc:'A clever explorer with a talent for hiding.'},
 {id:'whale',name:'Blue Whale',emoji:'🐋',level:20,catches:100,desc:'A magnificent giant of the deep.'}
];
const taskCatalog = [
 {id:'task_bluegill',title:'A Bluegill Break',desc:'Catch 2 Bluegill',metric:'fish',fish:'bluegill',target:2,reward:55,xp:35},
 {id:'task_catches5',title:'Getting the Hang of It',desc:'Catch 5 fish of any kind',metric:'total',target:5,reward:70,xp:45},
 {id:'task_discover2',title:'Curious Collector',desc:'Discover 2 different fish species',metric:'discoveries',target:2,reward:85,xp:55},
 {id:'task_rare',title:'Something Special',desc:'Catch 1 Rare or better fish',metric:'rare',target:1,reward:95,xp:60},
 {id:'task_carp',title:'Golden Pond',desc:'Catch 2 Reed Carp',metric:'fish',fish:'reed_carp',target:2,reward:65,xp:40},
 {id:'task_catches10',title:'A Lovely Haul',desc:'Catch 10 fish',metric:'total',target:10,reward:120,xp:75},
 {id:'task_new3',title:'New Faces',desc:'Discover 3 fish species',metric:'discoveries',target:3,reward:110,xp:70},
 {id:'task_epic',title:'Shimmering Surprise',desc:'Catch 1 Epic or Legendary fish',metric:'epic',target:1,reward:150,xp:95},
 {id:'task_minnow',title:'Little Minnows',desc:'Catch 3 Pond Minnows',metric:'fish',fish:'pond_minnow',target:3,reward:75,xp:50}
];
const defaultState = () => ({
 version:1,coins:120,level:1,xp:0,rodLevel:1,lureLevel:1,autoUnlocked:true,autoMode:true,
 spot:'willow',boatX:.5,boatY:.62,caught:{},largest:{},totalCaught:0,
 fishMastery:{},tasks:[],taskCycle:0,creaturesUnlocked:[],lastSaved:Date.now()
});
let state = defaultState();
let width = 0,height = 0,dpr = 1,lastFrame = performance.now(),toastTimer=0,alertTimer=0;
let castState='idle',biteAt=0,biteDeadline=0,nextAutoAt=0,autoBiteAt=0,lastStatus='';
let castStartedAt=0,castTarget=null,reelStartedAt=0,currentCatch=null,renderReady=false;
const movementKeys=new Set();
let boatHeading=0;
let musicContext=null,musicMaster=null,effectsMaster=null,musicInterval=null,chordIndex=0,audioOn=false;
const AUDIO_KEY='stillwater-audio-v1';
let audioSettings={music:0.88,effects:0.9,soundOn:true};
try{audioSettings=Object.assign(audioSettings,JSON.parse(localStorage.getItem(AUDIO_KEY)||'{}'));}catch(e){}
let waterEffects=[],wakeTimer=0;
const swimmers = Array.from({length:13},(_,i)=>({
 x:Math.random(),y:.56+Math.random()*.34,scale:.45+Math.random()*.85,
 speed:(.012+Math.random()*.022)*(i%2?1:-1),phase:Math.random()*6.28,
 color:['#e7bd76','#8eafb0','#d78f7a','#a8a9c9','#7fae9e'][i%5]
}));
const anglers = [
 {x:.78,y:.56,shirt:'#d9917b',hat:'#e8c78e',phase:1.2},
 {x:.9,y:.61,shirt:'#879fb7',hat:'#e5d7a9',phase:4.1}
];
function currentSpot(){return spots.find(s=>s.id===state.spot)||spots[0]}
function levelNeed(){return Math.max(65,85+(state.level-1)*24)}
function fishLevelNeed(level){return 45+(level-1)*30}
function initProgression(){
 if(!state.fishMastery)state.fishMastery={};
 if(!state.creaturesUnlocked)state.creaturesUnlocked=[];
 if(!Array.isArray(state.tasks)||!state.tasks.length){
  state.tasks=taskCatalog.slice(0,3).map(t=>({id:t.id,progress:0,done:false}));state.taskCycle=3;
 }
 checkCreatureUnlocks(false);
}
function checkCreatureUnlocks(notify=true){
 creatureCatalog.forEach(creature=>{
  if(!state.creaturesUnlocked.includes(creature.id)&&state.level>=creature.level&&state.totalCaught>=creature.catches){
   state.creaturesUnlocked.push(creature.id);
   if(notify)showToast(creature.emoji+' '+creature.name+' joined your discoveries!');
  }
 });
}
function progressTasks(fish,isNew){
 state.tasks.forEach(task=>{
  if(task.done)return;
  const def=taskCatalog.find(t=>t.id===task.id);if(!def)return;
  let match=false;
  if(def.metric==='fish')match=fish.id===def.fish;
  if(def.metric==='total')match=true;
  if(def.metric==='discoveries')match=isNew;
  if(def.metric==='rare')match=['rare','epic','legendary'].includes(fish.rarity);
  if(def.metric==='epic')match=['epic','legendary'].includes(fish.rarity);
  if(match)task.progress=Math.min(def.target,task.progress+1);
  if(task.progress>=def.target){
   task.done=true;state.coins+=def.reward;
   showToast('Task complete: '+def.title+'! +'+def.reward+' coins and '+def.xp+' XP ✨');
   addXP(def.xp);
  }
 });
 state.tasks=state.tasks.map(task=>{
  if(!task.done||state.taskCycle>=taskCatalog.length)return task;
  const next=taskCatalog[state.taskCycle++];return {id:next.id,progress:0,done:false};
 });
}
function addFishMastery(fish){
 const record=state.fishMastery[fish.id]||(state.fishMastery[fish.id]={level:1,xp:0});
 record.catches=(record.catches||0)+1;record.xp+=30;
 while(record.xp>=fishLevelNeed(record.level)){
  record.xp-=fishLevelNeed(record.level);record.level++;
  state.coins+=12+record.level*3;
  showToast(fish.emoji+' '+fish.name+' reached Fish Lv. '+record.level+'! Bonus coins earned.');
  addXP(12);
 }
}
function setStatus(message,biting=false){
 const card=$('statusCard');if(lastStatus===message&&card.classList.contains('biting')===biting)return;
 lastStatus=message;$('statusText').textContent=message;card.classList.toggle('biting',biting);
}
function showToast(message){
 const el=$('toast');el.textContent=message;el.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400);
}
function showCatch(fish,size,coins,newSpecies){
 const el=$('catchAlert');
 el.className='catch-alert rarity-'+fish.rarity;
 el.innerHTML='<span class="catch-rarity">'+fish.rarity.toUpperCase()+'</span><span class="fish-emoji">'+fish.emoji+'</span><b>'+fish.name+'</b><small>'+size.toFixed(1)+' kg · +'+coins+' coins</small>'+(newSpecies?'<strong class="new-discovery">✦ ADDED TO YOUR COLLECTION ✦</strong>':'');
 el.classList.add('show');clearTimeout(alertTimer);alertTimer=setTimeout(()=>el.classList.remove('show'),3600);
}
function updateStats(){
 $('coins').textContent=Math.floor(state.coins).toLocaleString();
 $('level').textContent=state.level;
 $('xpText').textContent=state.xp+' / '+levelNeed();
 $('xpFill').style.width=Math.min(100,state.xp/levelNeed()*100)+'%';
 $('spotName').textContent=currentSpot().name;
 if($('taskBadge'))$('taskBadge').textContent=state.tasks.filter(t=>!t.done).length;
 $('spotDesc').textContent=currentSpot().desc;
 $('autoCaption').textContent=state.autoMode?'Casting and reeling automatically':'Fishing paused';
 $('autoBtn').querySelector('b').textContent=state.autoMode?'Pause fishing':'Resume fishing';
 $('musicBtn').querySelector('b').textContent=audioOn?'Music on':'Music off';
 $('musicBtn').classList.toggle('active',audioOn);
 $('autoBtn').classList.toggle('selected',state.autoMode);

}
function addXP(amount){
 state.xp+=amount;
 while(state.xp>=levelNeed()){
  state.xp-=levelNeed();state.level++;
  showToast('Level '+state.level+'! New waters are closer ✨');
 }
 updateStats();saveGame(false);
}
function chooseFish(){
 const pool=fishCatalog.filter(f=>f.spots.includes(state.spot));
 const weights={common:65,rare:24,epic:8.5,legendary:2.3};
 const boost=(state.rodLevel-1)*1.4+(state.lureLevel-1)*2.3;
 weights.common=Math.max(28,weights.common-boost*1.9);
 weights.rare+=boost*.9;weights.epic+=boost*.65;weights.legendary+=boost*.35;
 const total=Object.values(weights).reduce((a,b)=>a+b,0);
 let roll=Math.random()*total,rarity='common';
 for(const [name,weight] of Object.entries(weights)){roll-=weight;if(roll<=0){rarity=name;break}}
 let candidates=pool.filter(f=>f.rarity===rarity);
 if(!candidates.length)candidates=pool.filter(f=>f.rarity==='common');
 return candidates[Math.floor(Math.random()*candidates.length)]||pool[0];
}
function beginCast(automatic=false){
 if(castState!=='idle')return;
 castState='casting';castStartedAt=Date.now();currentCatch=null;
 const delay=4300+Math.random()*3600-state.rodLevel*180-state.lureLevel*120;
 castTarget={x:Math.max(24,Math.min(width-24,state.boatX*width+Math.min(1.08,width/720)*104)),y:Math.max(82,Math.min(height-82,state.boatY*height-Math.min(1.08,width/720)*112))};
 biteAt=Date.now()+Math.max(2200,delay)+520;biteDeadline=0;
 setStatus('Casting your line...');updateStats();
}
function triggerBite(){
 castState='bite';biteDeadline=Date.now()+4300;currentCatch=chooseFish();
 setStatus('Something is nibbling! Look at that splash! 🐟',true);playChime();
 emitSplash(castTarget?.x||state.boatX*width+104,castTarget?.y||state.boatY*height-112,1.65);
 autoBiteAt=Date.now()+1650;updateStats();
}
function missBite(){
 castState='idle';autoBiteAt=0;currentCatch=null;castTarget=null;setStatus('It slipped away. The water is still full of surprises.');
 if(state.autoMode)nextAutoAt=Date.now()+1600;
 showToast('A fish got away. Cast again when you like.');
 updateStats();
}
function catchFish(){
 if(castState!=='reeling'||!currentCatch)return;
 const fish=currentCatch,size=fish.min+Math.random()*(fish.max-fish.min);
 const key=fish.id,isNew=!state.caught[key];
 emitSplash(state.boatX*width+54,state.boatY*height-58,2.2);
 const sizeBonus=Math.max(0,Math.round(size*2));
 const reward=Math.round(fish.value*(1+(state.rodLevel-1)*.075))+sizeBonus+(isNew?Math.round(fish.value*.65):0);
 state.coins+=reward;state.caught[key]=(state.caught[key]||0)+1;
 state.largest[key]=Math.max(state.largest[key]||0,size);state.totalCaught++;
 addFishMastery(fish);progressTasks(fish,isNew);
 castState='idle';autoBiteAt=0;currentCatch=null;castTarget=null;addXP(fish.rarity==='legendary'?42:fish.rarity==='epic'?30:fish.rarity==='rare'?20:14);
 checkCreatureUnlocks(true);
 showCatch(fish,size,reward,isNew);
 if(isNew)showToast('First '+fish.name+'! A new page in your fish book.');
 else showToast(fish.name+' caught. Lovely one!');
 playCatchSound(fish.rarity);
 if(state.autoMode)nextAutoAt=Date.now()+1700;
 updateStats();saveGame(false);
}
function buyUpgrade(type){
 if(type==='rod'){
  const cost=Math.round(90*Math.pow(state.rodLevel,1.72));
  if(state.coins<cost){showToast('A few more coins and it is yours.');return}
  state.coins-=cost;state.rodLevel++;showToast('Rod upgraded to level '+state.rodLevel+'! Cast a little farther.');
 }else if(type==='lure'){
  const cost=Math.round(65*Math.pow(state.lureLevel,1.68));
  if(state.coins<cost){showToast('Not quite enough coins yet.');return}
  state.coins-=cost;state.lureLevel++;showToast('A prettier lure. Rare fish may notice!');
 }else if(type==='auto'){
  state.autoUnlocked=true;state.autoMode=!state.autoMode;nextAutoAt=Date.now()+800;
  showToast(state.autoMode?'Automatic fishing resumed. Sit back and relax.':'Fishing paused. Your current catch will still be reeled in.');
 }
 updateStats();saveGame(false);if($('modal').classList.contains('show'))openUpgrades();
}
function openModal(html){
 $('modalContent').innerHTML=html;$('modal').classList.add('show');$('modal').setAttribute('aria-hidden','false');
}
function closeModal(){ $('modal').classList.remove('show');$('modal').setAttribute('aria-hidden','true') }
function openBook(){
 const found=Object.keys(state.caught).length;
 let html='<h2>🐟 Fish & creature book</h2><p>Every catch adds to your fish collection. Each species grows stronger as you catch it, too.</p><div class="collection-summary"><span class="summary-pill">'+found+' / '+fishCatalog.length+' fish discovered</span><span class="summary-pill">'+state.totalCaught+' total catches</span><span class="summary-pill">'+state.creaturesUnlocked.length+' / '+creatureCatalog.length+' creatures</span></div><div class="progress-line"><i style="width:'+(found/fishCatalog.length*100)+'%"></i></div><div class="modal-grid">';
 fishCatalog.forEach(f=>{
  const count=state.caught[f.id]||0,largest=state.largest[f.id]||0,mastery=state.fishMastery[f.id]||{level:1,xp:0};
  html+='<article class="fish-card"><span class="emoji">'+(count?f.emoji:'❔')+'</span><b>'+(count?f.name:'Unknown fish')+'</b><small>'+(count?count+' caught · Biggest '+largest.toFixed(1)+' kg':'Not discovered yet')+'</small>'+(count?'<span class="fish-level">FISH LV. '+mastery.level+' · '+mastery.xp+'/'+fishLevelNeed(mastery.level)+' XP</span>':'')+'<span class="rarity '+f.rarity+'">'+f.rarity+'</span></article>';
 });
 html+='</div><h3 class="collection-heading">🌊 Sea creature discoveries</h3><div class="modal-grid">';
 creatureCatalog.forEach(creature=>{
  const unlocked=state.creaturesUnlocked.includes(creature.id);
  html+='<article class="fish-card creature-card"><span class="emoji">'+(unlocked?creature.emoji:'❔')+'</span><b>'+(unlocked?creature.name:'Mystery creature')+'</b><small>'+(unlocked?creature.desc:'Unlock at Level '+creature.level+' and '+creature.catches+' total catches')+'</small><span class="rarity '+(unlocked?'rare':'')+'">'+(unlocked?'Discovered':'Locked')+'</span></article>';
 });
 html+='</div><p class="modal-footer">Fish species gain experience individually. Keep catching a favorite to level it up!</p>';
 openModal(html);
}
function openTasks(){
 let html='<h2>📋 Tasks & little goals</h2><p>Small adventures for your next fishing trip. Every completed task gives you coins and experience.</p><div class="task-list">';
 state.tasks.forEach(task=>{
  const def=taskCatalog.find(t=>t.id===task.id);if(!def)return;
  const pct=Math.min(100,task.progress/def.target*100);
  html+='<article class="task-card '+(task.done?'task-done':'')+'"><div class="task-top"><b>'+(task.done?'✓ ':'')+def.title+'</b><span>+'+def.reward+' 🪙 · +'+def.xp+' XP</span></div><small>'+def.desc+'</small><div class="task-progress"><i style="width:'+pct+'%"></i></div><small class="task-count">'+(task.done?'Completed':task.progress+' / '+def.target)+'</small></article>';
 });
 html+='</div><p class="modal-footer">Complete a goal to earn bonus rewards. More tasks appear as you finish them.</p>';
 openModal(html);
}
function openUpgrades(){
 const rodCost=Math.round(90*Math.pow(state.rodLevel,1.72)),lureCost=Math.round(65*Math.pow(state.lureLevel,1.68));
 const html='<h2>🪄 A little better gear</h2><p>Small upgrades make each cast feel a little more promising. Nothing needs rushing.</p><div class="modal-grid">'+
 '<article class="upgrade-card"><span class="emoji">🎣</span><b>Fishing rod · Lv. '+state.rodLevel+'</b><small>Shorter wait for a bite and a better chance at special fish.</small><button class="game-button" id="buyRod">Improve · '+rodCost+' 🪙</button></article>'+
 '<article class="upgrade-card"><span class="emoji">🪶</span><b>Lucky lure · Lv. '+state.lureLevel+'</b><small>Attract unusual fish and add a little sparkle to your line.</small><button class="game-button" id="buyLure">Improve · '+lureCost+' 🪙</button></article>'+
 '</div><p class="modal-footer">Current balance: '+state.coins.toLocaleString()+' coins. Upgrades are saved in this browser.</p>';
 openModal(html);
 $('buyRod').onclick=()=>buyUpgrade('rod');$('buyLure').onclick=()=>buyUpgrade('lure');
}
function openMap(){
 let html='<h2>⌖ Quiet places to fish</h2><p>Every place has its own fish and its own kind of quiet. New places open as you grow.</p><div class="modal-grid">';
 spots.forEach(s=>{
  const unlocked=state.level>=s.unlock||state.spot===s.id;
  const current=state.spot===s.id;
  html+='<article class="place-card"><span class="emoji">'+(s.id==='willow'?'🌿':s.id==='coral'?'🐚':'🌙')+'</span><b>'+s.name+'</b><small>'+s.desc+'<br>'+s.fish+' fish species here</small><span class="rarity">'+(current?'Current spot':unlocked?'Available':'Level '+s.unlock+' required')+'</span><button class="game-button '+(!unlocked?'alt':'')+'" data-spot="'+s.id+'" '+(!unlocked?'disabled':'')+'>'+(current?'You are here':unlocked?'Visit':'Locked')+'</button></article>';
 });
 html+='</div><p class="modal-footer">You can return to any place you have unlocked.</p>';
 openModal(html);
 document.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{
  if(castState!=='idle'){showToast('Bring your line in before travelling.');return}
  state.spot=b.dataset.spot;closeModal();updateStats();showToast('Welcome to '+currentSpot().name+'.');saveGame(false);
 });
}
function saveGame(show){
 state.lastSaved=Date.now();
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));if(show)showToast('Your quiet little world is saved.');}catch(e){if(show)showToast('This browser could not save progress.')}
}
function loadGame(){
 try{
  const raw=localStorage.getItem(SAVE_KEY);if(!raw)return;
  const saved=JSON.parse(raw);if(!saved||saved.version!==1)return;
  state=Object.assign(defaultState(),saved);
  state.boatX=Math.max(.16,Math.min(.84,Number(state.boatX)||.5));
  state.boatY=Math.max(.25,Math.min(.79,Number(state.boatY)||.62));
  state.autoUnlocked=true;state.autoMode=true;
  initProgression();
  const away=Math.max(0,Math.min(8*60*60*1000,Date.now()-(saved.lastSaved||Date.now())));
  if(state.autoUnlocked&&state.autoMode&&away>45000){
   const catches=Math.min(180,Math.floor(away/65000));
   if(catches>0){
    let earned=0;
    for(let i=0;i<catches;i++){const fish=fishCatalog.filter(f=>f.spots.includes(state.spot))[Math.floor(Math.random()*fishCatalog.filter(f=>f.spots.includes(state.spot)).length)];if(fish){state.caught[fish.id]=(state.caught[fish.id]||0)+1;state.largest[fish.id]=Math.max(state.largest[fish.id]||0,fish.min+(fish.max-fish.min)*.45);earned+=Math.round(fish.value*.7);}}
    state.coins+=earned;state.totalCaught+=catches;state.xp+=catches*3;
    while(state.xp>=levelNeed()){state.xp-=levelNeed();state.level++}
    setTimeout(()=>showToast('While you were away: '+catches+' little catches and '+earned+' coins. Welcome back.'),900);
   }
  }
 }catch(e){state=defaultState()}
}
function persistAudioSettings(){try{localStorage.setItem(AUDIO_KEY,JSON.stringify(audioSettings))}catch(e){}}
function ensureAudio(){
 const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return false;
 if(!musicContext){
  musicContext=new AudioCtx();musicMaster=musicContext.createGain();effectsMaster=musicContext.createGain();
  musicMaster.connect(musicContext.destination);effectsMaster.connect(musicContext.destination);
 }
 if(musicContext.state==='suspended')musicContext.resume();
 applyAudioVolumes();return true;
}
function applyAudioVolumes(){
 if(!musicContext)return;
 musicMaster.gain.setTargetAtTime(audioOn?audioSettings.music:0,musicContext.currentTime,.08);
 effectsMaster.gain.setTargetAtTime(audioSettings.soundOn?audioSettings.effects:0,musicContext.currentTime,.04);
}
function playTone(freq,duration,volume,type,bus='music'){
 if(!musicContext)return;
 const osc=musicContext.createOscillator(),gain=musicContext.createGain();
 osc.type=type||'sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,musicContext.currentTime);
 gain.gain.exponentialRampToValueAtTime(volume,musicContext.currentTime+.018);
 gain.gain.exponentialRampToValueAtTime(.0001,musicContext.currentTime+duration);
 osc.connect(gain);gain.connect(bus==='effects'?effectsMaster:musicMaster);osc.start();osc.stop(musicContext.currentTime+duration+.04);
}
function playChord(){
 if(!musicContext||!audioOn)return;
 // Bouncy, sunny C-major / G-major / F-major patterns with a light syncopated melody.
 const chords=[[261.63,329.63,392],[196,246.94,293.66],[174.61,220,261.63],[220,277.18,329.63]];
 const bass=[130.81,98,87.31,110];
 const melodies=[
  [784,659,523,659,784,880,784,659,587,659,784,988,880,784,659,587],
  [880,784,659,784,880,988,1046,988,880,784,659,784,880,784,659,587],
  [784,698,587,698,784,880,784,698,659,587,659,784,880,784,698,659],
  [880,784,659,784,880,988,1175,1046,988,880,784,880,988,880,784,659]
 ];
 const index=chordIndex++%chords.length;
 // A brighter little game-loop groove: bouncing bass, offbeat chord chops, and a busy bell-like melody.
 for(let beat=0;beat<8;beat++){
  const at=beat*245;
  setTimeout(()=>{if(audioOn)playTone(bass[index],.22,.052,'triangle')},at);
  if(beat%2===1)setTimeout(()=>{if(audioOn)chords[index].forEach(n=>playTone(n,.18,.015,'triangle'))},at+105);
  setTimeout(()=>{if(audioOn)playTone(105+beat%2*25,.075,.018,'sine')},at+12);
 }
 melodies[index].forEach((note,i)=>setTimeout(()=>{if(audioOn)playTone(note,.19,i%4===0?.04:.032,'triangle')},i*122));
}
function startMusic(){
 if(!ensureAudio())return;
 if(musicInterval)clearInterval(musicInterval);
 audioOn=true;applyAudioVolumes();playChord();musicInterval=setInterval(playChord,1900);updateStats();
}
function stopMusic(){
 audioOn=false;if(musicInterval){clearInterval(musicInterval);musicInterval=null}
 applyAudioVolumes();updateStats();
}
function playChime(){
 if(!audioSettings.soundOn)return;if(!ensureAudio())return;
 playTone(740,.22,.055,'triangle','effects');
 setTimeout(()=>playTone(988,.28,.045,'sine','effects'),90);
}
function playCatchSound(rarity){
 if(!audioSettings.soundOn||!ensureAudio())return;
 const base=rarity==='legendary'?1046.5:rarity==='epic'?880:rarity==='rare'?784:659.25;
 [1,1.25,1.5].forEach((ratio,i)=>setTimeout(()=>playTone(base*ratio,.28,.06-i*.01,'triangle','effects'),i*95));
}
function openSoundSettings(){
 ensureAudio();
 const html='<h2>🔊 Sound & music</h2><p>Make the lagoon sound just right. Your settings are saved on this device.</p>'+
 '<div class="sound-setting"><div class="sound-setting-top"><b>🎵 Music volume</b><strong id="musicVolumeText">'+Math.round(audioSettings.music*100)+'%</strong></div><input id="musicVolume" type="range" min="0" max="100" value="'+Math.round(audioSettings.music*100)+'"></div>'+
 '<div class="sound-setting"><div class="sound-setting-top"><b>💦 Sound effects</b><strong id="effectsVolumeText">'+Math.round(audioSettings.effects*100)+'%</strong></div><input id="effectsVolume" type="range" min="0" max="100" value="'+Math.round(audioSettings.effects*100)+'"></div>'+
 '<label class="sound-toggle"><input id="effectsEnabled" type="checkbox" '+(audioSettings.soundOn?'checked':'')+'> Enable splashes, bites and catch sounds</label>'+
 '<div class="sound-actions"><button class="game-button" id="musicPreview">'+(audioOn?'Pause music':'Play upbeat music')+'</button><button class="game-button alt" id="soundDone">Done</button></div>'+
 '<p class="modal-footer">Tip: browser audio starts after you press Play. Music and effects have separate volume controls.</p>';
 openModal(html);
 $('musicVolume').addEventListener('input',e=>{audioSettings.music=Number(e.target.value)/100;$('musicVolumeText').textContent=e.target.value+'%';persistAudioSettings();if(audioOn)applyAudioVolumes()});
 $('effectsVolume').addEventListener('input',e=>{audioSettings.effects=Number(e.target.value)/100;$('effectsVolumeText').textContent=e.target.value+'%';persistAudioSettings();if(musicContext)applyAudioVolumes()});
 $('effectsEnabled').addEventListener('change',e=>{audioSettings.soundOn=e.target.checked;persistAudioSettings();if(musicContext)applyAudioVolumes()});
 $('musicPreview').addEventListener('click',()=>{if(audioOn){stopMusic();$('musicPreview').textContent='Play upbeat music'}else{startMusic();$('musicPreview').textContent='Pause music'}});
 $('soundDone').addEventListener('click',closeModal);
}
function emitSplash(x,y,power=1){
 const count=Math.round(12*power);
 waterEffects.push({x,y,age:0,life:.72+power*.18,ring:true,power});
 for(let i=0;i<count;i++){
  const angle=Math.random()*Math.PI*2,speed=(35+Math.random()*105)*power;
  waterEffects.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-18*power,age:0,life:.35+Math.random()*.42,size:1.5+Math.random()*3.2,drop:true});
 }
 if(waterEffects.length>180)waterEffects.splice(0,waterEffects.length-180);
}
function emitWake(x,y){
 waterEffects.push({x,y,age:0,life:.8,ring:true,power:.55,wake:true});
}
function drawWaterEffects(dt){
 waterEffects=waterEffects.filter(p=>p.age<p.life);
 waterEffects.forEach(p=>{
  p.age+=dt;const t=Math.min(1,p.age/p.life),fade=1-t;
  if(p.drop){
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=105*dt;
   ctx.globalAlpha=fade;ctx.fillStyle='#f3ffff';ctx.beginPath();ctx.ellipse(p.x,p.y,p.size*.72,p.size*1.25,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  }else{
   const radius=(p.wake?8:5)+t*(p.wake?30:43)*p.power;
   ctx.globalAlpha=fade*.72;ctx.strokeStyle=p.wake?'#d8fbff':'#f5ffff';ctx.lineWidth=p.wake?2:2.5;
   ctx.beginPath();ctx.ellipse(p.x,p.y,radius*1.35,radius*.62,0,0,Math.PI*2);ctx.stroke();
   if(!p.wake){ctx.lineWidth=1.2;ctx.beginPath();ctx.ellipse(p.x,p.y,radius*.8,radius*.38,0,0,Math.PI*2);ctx.stroke()}
   ctx.globalAlpha=1;
  }
 });
}
function resize(){
 dpr=Math.min(window.devicePixelRatio||1,2);width=window.innerWidth;height=window.innerHeight;
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);canvas.style.width=width+'px';canvas.style.height=height+'px';
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
function roundedRect(x,y,w,h,r,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
}
function drawCloud(x,y,s,a){
 ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff8e9';ctx.beginPath();
 ctx.ellipse(x,y,s*1.2,s*.34,0,0,Math.PI*2);ctx.ellipse(x-s*.48,y-s*.12,s*.53,s*.48,0,0,Math.PI*2);ctx.ellipse(x+s*.1,y-s*.22,s*.65,s*.62,0,0,Math.PI*2);ctx.ellipse(x+s*.62,y-s*.04,s*.48,s*.38,0,0,Math.PI*2);ctx.fill();ctx.restore();
}
function drawTree(x,y,s,phase){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 ctx.strokeStyle='#8b715b';ctx.lineWidth=13;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-7,-35,5,-76);ctx.stroke();
 for(let i=0;i<5;i++){
  const angle=-2.8+i*.58+Math.sin(phase+i)*.04;
  ctx.save();ctx.rotate(angle);ctx.fillStyle=i%2?'#739e83':'#83ae8a';
  ctx.beginPath();ctx.moveTo(0,-62);ctx.quadraticCurveTo(36,-93,78,-76);ctx.quadraticCurveTo(46,-65,0,-62);ctx.fill();ctx.restore();
 }
 ctx.restore();
}
function drawFish(x,y,size,color,flip,alpha){
 ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);ctx.globalAlpha=alpha===undefined?1:alpha;
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-size*.55,0);ctx.quadraticCurveTo(-size*.15,-size*.48,size*.42,-size*.12);ctx.quadraticCurveTo(size*.7,0,size*.42,size*.17);ctx.quadraticCurveTo(-size*.15,size*.44,-size*.55,0);ctx.fill();
 ctx.beginPath();ctx.moveTo(-size*.48,0);ctx.lineTo(-size*.86,-size*.28);ctx.lineTo(-size*.84,size*.28);ctx.closePath();ctx.fill();
 ctx.fillStyle='#ffffffa8';ctx.beginPath();ctx.moveTo(-size*.05,-size*.15);ctx.quadraticCurveTo(size*.1,-size*.22,size*.28,-size*.1);ctx.quadraticCurveTo(size*.1,-size*.04,-size*.05,-size*.15);ctx.fill();
 ctx.fillStyle='#385a5d';ctx.beginPath();ctx.arc(size*.29,-size*.025,Math.max(1,size*.035),0,Math.PI*2);ctx.fill();
 ctx.restore();
}
function drawWaterPlant(x,y,s,phase){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#4d9186';ctx.lineWidth=3;ctx.lineCap='round';
 for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(i*5-7,0);ctx.quadraticCurveTo(i*5-12+Math.sin(phase+i)*5,-20,i*5-4,-42-(i%2)*12);ctx.stroke()}
 ctx.restore();
}
function drawWorld(now,dt){
 const w=width,h=height,spot=currentSpot();
 const palettes={
  willow:{sky:'#b8e2df',far:'#83b99b',mid:'#559b78',grass:'#72b77d',lightGrass:'#a4d48b',shore:'#e8d19b',water:'#65c9d4',deep:'#278fae',leaf:'#398b65',rock:'#9ba9a0'},
  coral:{sky:'#b8e8e1',far:'#82c7ad',mid:'#4ba58b',grass:'#77c99a',lightGrass:'#b2df9c',shore:'#f1d6a3',water:'#65d9d0',deep:'#249fa9',leaf:'#31977d',rock:'#a8bdb5'},
  moon:{sky:'#b7c9e8',far:'#718db3',mid:'#526f9d',grass:'#8ba7ba',lightGrass:'#b5c6c9',shore:'#c9c6d5',water:'#719bd0',deep:'#3d609f',leaf:'#547a83',rock:'#9daec6'}
 };
 const p=palettes[spot.id]||palettes.willow;
 const lake={x:w*.5,y:h*.52,rx:w*.365,ry:h*.235};
 const lakePath=(inset=1,drop=0)=>{const cx=lake.x,cy=lake.y+drop,rx=lake.rx*inset,ry=lake.ry*inset;ctx.beginPath();ctx.moveTo(cx,cy-ry);ctx.lineTo(cx+rx,cy);ctx.lineTo(cx,cy+ry);ctx.lineTo(cx-rx,cy);ctx.closePath()};
 const lakePoint=(nx,ny)=>{const u=nx*2-1,v=ny*2-1;return{x:lake.x+(u+v)*lake.rx*.48,y:lake.y+(v-u)*lake.ry*.48}};
 const oval=(x,y,rx,ry,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()};
 const path=(points,fill,stroke,lineWidth=1)=>{ctx.beginPath();points(ctx);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke()}};
 const gradient=(x0,y0,x1,y1,stops)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);stops.forEach(([at,color])=>g.addColorStop(at,color));return g};
 // Warm sky and distant rolling hills establish a real horizon and depth.
 ctx.fillStyle=gradient(0,0,0,h*.58,[[0,p.sky],[1,'#e7e8c7']]);ctx.fillRect(0,0,w,h);
 drawCloud(w*.18+Math.sin(now*.00012)*18,h*.105,Math.max(28,w*.045),.72);
 drawCloud(w*.76+Math.sin(now*.0001+2)*23,h*.16,Math.max(24,w*.036),.56);
 // Distant ridgelines move more slowly than the foreground, giving the scene parallax.
 ctx.save();ctx.translate(Math.sin(now*.00009)*w*.008,0);
 oval(w*.5,h*.265,w*.63,h*.22,p.far);
 oval(w*.08,h*.28,w*.32,h*.25,p.mid);
 oval(w*.92,h*.29,w*.34,h*.24,p.mid);
 ctx.restore();
 // Floating isometric island: visible extruded cliff faces establish a consistent 3/4 diorama camera.
 const island=[{x:w*.5,y:h*.105},{x:w*.985,y:h*.405},{x:w*.5,y:h*.79},{x:w*.015,y:h*.405}];
 const poly=(pts,fill,stroke=null,lw=1)=>{ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}};
 const drop=h*.115;
 // Front and side walls are separate planes, with darker front shading and beveled edges.
 poly([island[3],island[2],{x:island[2].x,y:island[2].y+drop},{x:island[3].x,y:island[3].y+drop}],'#416c58');
 poly([island[2],island[1],{x:island[1].x,y:island[1].y+drop},{x:island[2].x,y:island[2].y+drop}],'#315b4b');
 poly([island[1],island[0],{x:island[0].x,y:island[0].y+drop},{x:island[1].x,y:island[1].y+drop}],'#527b5d');
 poly([island[0],island[3],{x:island[3].x,y:island[3].y+drop},{x:island[0].x,y:island[0].y+drop}],'#6c956b');
 // Grass top plane, inset rim and subtle terrain shading.
 poly(island,gradient(0,h*.12,0,h*.8,[[0,p.lightGrass],[.48,p.grass],[1,'#57936c']]),'#b6d99a',Math.max(3,w*.006));
 ctx.save();ctx.globalAlpha=.13;poly([{x:w*.5,y:h*.14},{x:w*.94,y:h*.405},{x:w*.5,y:h*.74},{x:w*.06,y:h*.405}],'#eaffc5');ctx.restore();
 // Layered shoreline is recessed into the island top, not floating over a flat full-screen lawn.
 ctx.save();ctx.globalAlpha=.18;lakePath(1.16,20);ctx.fillStyle='#244f4330';ctx.fill();ctx.restore();
 lakePath(1.13,12);ctx.fillStyle='#98764e';ctx.fill();
 lakePath(1.075,7);ctx.fillStyle='#c4a675';ctx.fill();
 lakePath(1.025,2);ctx.fillStyle='#f4e0b2';ctx.fill();
 lakePath(1,0);ctx.fillStyle=gradient(0,h*.2,0,h,[[0,'#a7e3dc'],[.22,'#82d5d2'],[.62,p.water],[1,p.deep]]);ctx.fill();
 lakePath(.99,0);ctx.strokeStyle='#f8edc8';ctx.lineWidth=Math.max(7,w*.009);ctx.stroke();
 lakePath(.975,-3);ctx.strokeStyle='#ffffff80';ctx.lineWidth=2;ctx.stroke();
 // Distant tree clusters: smaller, softer silhouettes behind the lake.
 function tree(x,y,s,phase,front=false){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  oval(4,7,32,12,'#244f4330');
  ctx.fillStyle=front?'#765b45':'#8b7457';ctx.beginPath();ctx.moveTo(-5,3);ctx.quadraticCurveTo(-1,-20,2,-42);ctx.lineTo(10,-42);ctx.quadraticCurveTo(8,-16,13,3);ctx.fill();
  const shades=front?['#287b58','#3c9563','#67b879']:['#477f69','#609b78','#83b68a'];
  for(let i=0;i<7;i++){
   const a=i*2.399+phase*.08,rad=11+(i%3)*7,cx=Math.cos(a)*rad,cy=-48+Math.sin(a)*rad*.62;
   const r=17+(i%3)*4;
   const g=ctx.createRadialGradient(cx-r*.35,cy-r*.55,2,cx,cy,r*1.3);
   g.addColorStop(0,shades[i%3]);g.addColorStop(1,front?'#286b50':'#3d765f');
   oval(cx,cy,r*1.12,r*.92,g);
   oval(cx-r*.25,cy-r*.28,r*.43,r*.25,'#ffffff26');
  }
  ctx.restore();
 }
 for(let i=0;i<12;i++){
  const side=i%2===0?-1:1,depth=Math.floor(i/2),x=w*(side<0?.04:.96)+Math.sin(i*3)*w*.035,y=h*(.29+depth*.055),s=.48+depth*.08;
  tree(x,y,s,i,false);
 }
 // Decorative footpaths and a tiny timber pier add recognizable place-making.
 ctx.save();ctx.translate(w*.12,h*.48);ctx.rotate(-.35);
 ctx.fillStyle='#d7bb83';ctx.beginPath();ctx.roundRect(-w*.055,-h*.018,w*.14,h*.038,12);ctx.fill();
 ctx.strokeStyle='#f7e7c0';ctx.lineWidth=3;ctx.stroke();ctx.restore();
 ctx.save();ctx.translate(w*.84,h*.39);ctx.rotate(.08);
 oval(0,13,w*.095,13,'#315b4a35');
 ctx.fillStyle='#936b49';ctx.beginPath();ctx.roundRect(-w*.085,-12,w*.17,25,5);ctx.fill();
 ctx.fillStyle='#c99562';ctx.beginPath();ctx.roundRect(-w*.082,-16,w*.164,18,4);ctx.fill();
 for(let i=0;i<6;i++){ctx.strokeStyle='#8b6245';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-w*.075+i*w*.027,-14);ctx.lineTo(-w*.075+i*w*.027,0);ctx.stroke()}
 for(const x of [-w*.07,w*.07]){oval(x,7,5,8,'#75553e');oval(x,5,3,4,'#b8895a')}
 ctx.restore();
 // Rocks, flowering clumps and fern-like plants on the near bank.
 function rock(x,y,s){
  oval(x+4,y+s*.42,s*1.2,s*.42,'#244d4430');
  ctx.fillStyle=gradient(x,y-s,x,y+s,[[0,'#e0e0cf'],[.55,p.rock],[1,'#788b83']]);
  ctx.beginPath();ctx.moveTo(x-s,y+s*.22);ctx.quadraticCurveTo(x-s*.8,y-s*.55,x-s*.12,y-s*.72);ctx.quadraticCurveTo(x+s*.9,y-s*.8,x+s,y+s*.15);ctx.quadraticCurveTo(x+s*.4,y+s*.6,x-s,y+s*.22);ctx.fill();
  oval(x-s*.22,y-s*.37,s*.38,s*.13,'#ffffff65');
 }
 for(let i=0;i<17;i++){
  const side=i%2===0?-1:1,t=Math.floor(i/2)/8;
  const x=w*(side<0?.04+.10*t:.96-.10*t),y=h*(.43+t*.48);
  rock(x,y,6+(i%4)*2.5);
 }
 function flower(x,y,s,color){
  ctx.strokeStyle='#43875f';ctx.lineWidth=Math.max(1,s*.16);ctx.beginPath();ctx.moveTo(x,y+s*2);ctx.quadraticCurveTo(x-s*.4,y,x,y-s);ctx.stroke();
  oval(x,y-s,s*.26,s*.26,'#e8b84e');
  for(let j=0;j<5;j++){const a=j*Math.PI*2/5;oval(x+Math.cos(a)*s*.52,y-s+Math.sin(a)*s*.52,s*.4,s*.34,color)}
 }
 for(let i=0;i<48;i++){
  const side=i%2===0?-1:1,t=(Math.floor(i/2)%12)/12;
  const x=w*(side<0?.035+t*.16:.965-t*.16),y=h*(.39+t*.55);
  if(i%3===0)flower(x,y,4+(i%4),i%2?'#fff0cf':'#f5a5a3');
  else{
   ctx.strokeStyle=i%2?'#3e966c':'#5ca879';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+8);ctx.quadraticCurveTo(x-8,y-4,x-4,y-16);ctx.stroke();
   oval(x-4,y-16,2,3,'#f4e7b8');
  }
 }
 // Water is clipped to the lake so every highlight sits naturally on its surface.
 ctx.save();lakePath(.99,0);ctx.clip();
 for(let i=0;i<18;i++){
  const x=w*(.14+(i*37%72)/100),y=h*(.32+(i*23%50)/100),wave=Math.sin(now*.001+i)*3;
  ctx.strokeStyle=i%3===0?'#eaffff72':'#d9ffff36';ctx.lineWidth=i%3===0?2:1;
  ctx.beginPath();ctx.ellipse(x,y+wave,13+(i%5)*5,3+(i%3),-.12,0,Math.PI*2);ctx.stroke();
 }
 // Broad soft reflections and underwater light beams.
 for(let i=0;i<9;i++){
  const x=w*(.18+(i*17%65)/100),y=h*(.35+(i*13%45)/100)+Math.sin(now*.0007+i)*5;
  ctx.fillStyle='#e9ffff0b';oval(x,y,25+(i%3)*17,8+(i%2)*5,'#eaffff18');
 }
 // Fish schools swim at different apparent depths.
 swimmers.forEach((f,i)=>{
  f.x+=f.speed*(1+state.rodLevel*.015)*dt*.55;
  if(f.x<-.1)f.x=1.1;if(f.x>1.1)f.x=-.1;
  const xx=w*(.15+f.x*.70),yy=h*(.34+f.y*.49)+Math.sin(now*.001+f.phase)*5;
  const depth=.62+f.y*.48;
  drawFish(xx,yy,f.scale*22*depth,f.color,f.speed<0,.28+f.y*.34);
  if(i%4===0){ctx.strokeStyle='#f2ffff70';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(xx,yy+7,5+Math.sin(now*.004+i)*2,2,0,0,Math.PI*2);ctx.stroke()}
 });
 // A few lily pads and reeds break up the water plane.
 for(let i=0;i<9;i++){
  const x=w*(.19+(i*29%63)/100),y=h*(.37+(i*17%43)/100),s=7+(i%4)*2;
  ctx.fillStyle='#287e67';ctx.beginPath();ctx.ellipse(x,y,s*1.3,s*.8,-.2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#a7d99a';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+s*.8,y-s*.5);ctx.stroke();
  ctx.fillStyle='#f7f0d0';ctx.beginPath();ctx.arc(x+s*.9,y-s*.5,2,0,Math.PI*2);ctx.fill();
 }
 // Glowing fishing hotspots shimmer beneath the surface.
 for(let i=0;i<3;i++){
  const x=w*(.28+i*.22),y=h*(.46+(i%2)*.22),r=Math.min(33,w*.045),pulse=1+Math.sin(now*.003+i)*.08;
  ctx.fillStyle='#efffff18';oval(x,y,r*1.35*pulse,r*.75*pulse,'#eaffff16');
  ctx.strokeStyle='#d9ffff85';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,r*pulse,r*.42*pulse,0,0,Math.PI*2);ctx.stroke();
  drawFish(x-r*.25,y,12,i===1?'#8bcbd8':'#9bd7d0',i%2===0,.62);
 }
 // Newly unlocked sea creatures are visitors in the lake, not flat stickers on top.
 const visibleCreatures=creatureCatalog.filter(creature=>state.creaturesUnlocked.includes(creature.id)).slice(0,3);
 visibleCreatures.forEach((creature,i)=>{
  const x=w*(.30+i*.19),y=h*(.48+(i%2)*.12)+Math.sin(now*.001+i)*4;
  ctx.save();ctx.globalAlpha=.78;ctx.font='23px serif';ctx.textAlign='center';ctx.shadowColor='#174f5a';ctx.shadowBlur=8;ctx.fillText(creature.emoji,x,y);ctx.restore();
 });
 // Friendly chibi anglers in tiny boats. Shadows and hull highlights create volume.
 function drawBoat(x,y,scale,angle,shirt,hat,label,level,player=false,now=0){
  const idle=Math.sin(now*.003+x*.01)*1.35;
  const blink=Math.sin(now*.0017+x*.02)>.985?.65:1;
  ctx.save();
  ctx.translate(x,y+Math.sin(now*.0017+x*.008)*1.8);ctx.rotate(angle+Math.sin(now*.0008+x*.01)*.012);ctx.scale(scale,scale);

  // Soft contact shadow and a little water cushion keep the boat separate from the lake.
  oval(3,43,42,13,'#164e5c42');
  oval(0,38,34,10,'#e7ffff55');

  // Deep, tapered wooden hull. The broad sides and dark underside make it read as a boat,
  // not a flat drawing sitting on the water.
  const hull=ctx.createLinearGradient(-34,-30,34,54);
  hull.addColorStop(0,'#f3d69b');
  hull.addColorStop(.38,player?'#c98b59':'#b77e53');
  hull.addColorStop(1,'#684333');
  ctx.fillStyle='#563b31';
  ctx.beginPath();
  ctx.moveTo(0,-58);
  ctx.bezierCurveTo(29,-51,39,-7,34,25);
  ctx.quadraticCurveTo(29,55,0,61);
  ctx.quadraticCurveTo(-29,55,-34,25);
  ctx.bezierCurveTo(-39,-7,-29,-51,0,-58);
  ctx.closePath();ctx.fill();

  ctx.fillStyle=hull;
  ctx.beginPath();
  ctx.moveTo(0,-52);
  ctx.bezierCurveTo(24,-45,32,-7,28,23);
  ctx.quadraticCurveTo(23,48,0,54);
  ctx.quadraticCurveTo(-23,48,-28,23);
  ctx.bezierCurveTo(-32,-7,-24,-45,0,-52);
  ctx.closePath();ctx.fill();

  // Open inner well with visible floor and seat.
  ctx.fillStyle='#704936';
  ctx.beginPath();
  ctx.moveTo(0,-42);ctx.bezierCurveTo(19,-35,24,-4,20,20);
  ctx.quadraticCurveTo(17,37,0,42);
  ctx.quadraticCurveTo(-17,37,-20,20);
  ctx.bezierCurveTo(-24,-4,-19,-35,0,-42);
  ctx.closePath();ctx.fill();
  const floor=ctx.createLinearGradient(0,-36,0,40);
  floor.addColorStop(0,'#b98758');floor.addColorStop(1,'#80513b');
  ctx.fillStyle=floor;ctx.beginPath();
  ctx.moveTo(0,-37);ctx.bezierCurveTo(16,-31,19,-3,16,18);
  ctx.quadraticCurveTo(13,32,0,37);
  ctx.quadraticCurveTo(-13,32,-16,18);
  ctx.bezierCurveTo(-19,-3,-16,-31,0,-37);
  ctx.closePath();ctx.fill();

  // Rear gunwale and interior trim.
  ctx.strokeStyle='#ffe5b0';ctx.lineWidth=4;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-20,-29);ctx.quadraticCurveTo(-25,-4,-17,18);ctx.stroke();
  ctx.beginPath();ctx.moveTo(20,-29);ctx.quadraticCurveTo(25,-4,17,18);ctx.stroke();
  ctx.strokeStyle='#8c5a3d';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-13,-22);ctx.quadraticCurveTo(0,-27,13,-22);ctx.stroke();

  // Seat and legs are placed low in the well; the torso and face sit clearly above the rim.
  ctx.fillStyle='#573b30';ctx.beginPath();ctx.roundRect(-15,5,30,9,4);ctx.fill();
  ctx.fillStyle='#e7ad86';
  ctx.beginPath();ctx.ellipse(-7,15,6,8,-.12,0,Math.PI*2);ctx.ellipse(7,15,6,8,.12,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#6d5147';
  ctx.beginPath();ctx.ellipse(-7,21,6,3,0,0,Math.PI*2);ctx.ellipse(7,21,6,3,0,0,Math.PI*2);ctx.fill();

  // Cute chibi angler: subtle idle breathing and head bob keep the character alive.
  ctx.save();ctx.translate(0,idle);
  ctx.fillStyle=shirt;ctx.beginPath();ctx.ellipse(0,-12,16,18,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff2dc';ctx.beginPath();
  ctx.moveTo(-8,-23);ctx.lineTo(0,-12);ctx.lineTo(8,-23);ctx.lineTo(5,-7);ctx.lineTo(-5,-7);
  ctx.closePath();ctx.fill();
  ctx.fillStyle='#f2c56f';ctx.beginPath();ctx.moveTo(-2,-13);ctx.lineTo(3,-13);ctx.lineTo(1,-2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#eeb995';
  ctx.beginPath();ctx.ellipse(-15,-8,5,8,-.4,0,Math.PI*2);ctx.ellipse(15,-8,5,8,.4,0,Math.PI*2);ctx.fill();

  // Hair behind the face, then the face itself.
  ctx.fillStyle='#684637';ctx.beginPath();ctx.ellipse(0,-42,22,23,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f8cba9';ctx.beginPath();ctx.ellipse(0,-42,17,18,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#684637';
  ctx.beginPath();ctx.arc(-15,-49,7,0,Math.PI*2);ctx.arc(15,-49,7,0,Math.PI*2);ctx.fill();

  // Oversized glossy eyes, long lashes, blush and a tiny smile.
  for(const ex of [-7,7]){
    ctx.strokeStyle='#533832';ctx.lineWidth=2.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(ex-4,-49);ctx.quadraticCurveTo(ex,-55,ex+4,-50);ctx.stroke();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(ex,-42,4.3,5.6*blink,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#80553f';ctx.beginPath();ctx.ellipse(ex,-41.5,3.3,3.3*blink,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#201c25';ctx.beginPath();ctx.ellipse(ex,-41,2.25,2.25*blink,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex-1.3,-43.5,1.4,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#533832';ctx.lineWidth=1.4;ctx.beginPath();
    ctx.moveTo(ex-2,-49);ctx.lineTo(ex-5,-53);ctx.moveTo(ex+1,-49);ctx.lineTo(ex+4,-52);ctx.stroke();
  }
  oval(-11,-34,4,2.3,'#ef9298');oval(11,-34,4,2.3,'#ef9298');
  ctx.strokeStyle='#a75f60';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(0,-34,3.2,.25,Math.PI-.25);ctx.stroke();

  // A small cap sits above the face instead of swallowing it.
  ctx.fillStyle=hat;ctx.beginPath();ctx.ellipse(0,-57,19,7,0,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillStyle=hat;ctx.beginPath();ctx.ellipse(0,-55,17,5,0,Math.PI,Math.PI*2);ctx.fill();
  oval(0,-60,3,3,'#fff0d6');
  for(let j=0;j<5;j++)oval(Math.cos(j*1.256)*2.4,-60+Math.sin(j*1.256)*2.4,1.5,1.5,'#fff0df');

  // Fishing rod starts at the angler's raised hand, above the boat rim.
  ctx.strokeStyle='#684b39';ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(13,-14);ctx.quadraticCurveTo(27,-37+Math.sin(now*.002+x*.01)*2,33+Math.sin(now*.002+x*.01)*1.5,-69);ctx.stroke();
  ctx.strokeStyle='#fff7dc';ctx.lineWidth=1.3;
  ctx.beginPath();ctx.moveTo(33+Math.sin(now*.002+x*.01)*1.5,-69);ctx.lineTo(46+Math.sin(now*.002+x*.01)*2,-81);ctx.stroke();
  ctx.restore();

  // Foreground bow and front gunwale overlap the lower well, creating real depth.
  ctx.fillStyle='#81543a';ctx.beginPath();
  ctx.moveTo(-24,20);ctx.quadraticCurveTo(0,37,24,20);
  ctx.lineTo(20,34);ctx.quadraticCurveTo(0,49,-20,34);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#ffe5b0';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-24,20);ctx.quadraticCurveTo(0,37,24,20);ctx.stroke();
  ctx.strokeStyle='#f4d39a';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(-16,31);ctx.quadraticCurveTo(0,42,16,31);ctx.stroke();

  // Layered bevels, plank seams and a bright upper rim make the hull read as a small 3D object.
  ctx.strokeStyle='#4f342d';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(-29,16);ctx.quadraticCurveTo(-24,43,0,53);ctx.quadraticCurveTo(24,43,29,16);ctx.stroke();
  ctx.strokeStyle='#dba873';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-27,8);ctx.quadraticCurveTo(-24,31,0,43);ctx.quadraticCurveTo(24,31,27,8);ctx.stroke();
  ctx.strokeStyle='#f8d7a0aa';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(-25,3);ctx.quadraticCurveTo(-28,18,-20,29);
  ctx.moveTo(25,3);ctx.quadraticCurveTo(28,18,20,29);ctx.stroke();
  // Specular glints and a dark underside give the boat a rounded, raised profile.
  oval(-20,18,3,9,'#ffe5b080');oval(20,18,3,9,'#ffe5b080');
  ctx.restore();

  if(label){
    ctx.save();ctx.textAlign='center';ctx.font='bold 12px Trebuchet MS';
    ctx.lineWidth=3;ctx.strokeStyle='#245b60aa';ctx.strokeText(label,x,y+scale*70);
    ctx.fillStyle='#fff9e9';ctx.fillText(label,x,y+scale*70);
    if(player){ctx.font='bold 10px Trebuchet MS';ctx.fillStyle='#ffed9a';ctx.fillText('LEVEL '+level,x,y+scale*83);}
    ctx.restore();
  }
 }
 // Draw NPCs first, then the player. Their scale changes with their distance from the viewer.
 const npcBoats=[
  {...lakePoint(.15,.18),s:.62,a:-.28,shirt:'#e78c75',hat:'#f0d18b',name:'Milo',level:3},
  {...lakePoint(.82,.30),s:.58,a:.34,shirt:'#8daed0',hat:'#f3dfb1',name:'Pip',level:5},
  {...lakePoint(.76,.79),s:.82,a:-.18,shirt:'#bd9acb',hat:'#e6c58b',name:'Sunny',level:2}
 ];
 npcBoats.sort((a,b)=>a.y-b.y).forEach(b=>drawBoat(b.x,b.y,b.s,b.a-.52,b.shirt,b.hat,b.name,b.level,false,now));
 const boat=lakePoint(state.boatX,state.boatY);
 const boatX=boat.x+Math.sin(now*.00028)*w*.003,boatY=boat.y+Math.sin(now*.00125)*2;
 const boatScale=(.72+state.boatY*.28)*Math.min(1.12,w/680);
 drawBoat(boatX,boatY,boatScale,(boatHeading||0)-.52+Math.sin(now*.00055)*.025,'#ef9c70','#f5cf78','You',state.level,true,now);
 // Fishing line, bobber, splash, struggle and reel-in remain tied to the original gameplay states.
 const rodX=boatX+boatScale*24,rodY=boatY-boatScale*72;
 const target=castTarget||{x:boatX+boatScale*104,y:boatY-boatScale*112};
 const castProgress=castState==='casting'?Math.min(1,(Date.now()-castStartedAt)/520):1;
 const showLine=['casting','waiting','bite','reeling'].includes(castState);
 if(showLine){
  const lineX=castState==='casting'?rodX+(target.x-rodX)*castProgress:target.x+Math.sin(now*.004)*2;
  const lineY=castState==='casting'?rodY+(target.y-rodY)*castProgress:target.y+(castState==='bite'?Math.sin(now*.025)*5:Math.sin(now*.003)*2);
  ctx.strokeStyle='#f2ffffdd';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(rodX,rodY);ctx.quadraticCurveTo((rodX+lineX)/2-8,(rodY+lineY)/2-14,lineX,lineY);ctx.stroke();
  if(castState!=='casting'){
   const dip=castState==='bite'?Math.abs(Math.sin(now*.018))*13:0;
   oval(lineX,lineY+dip+4,8,3,'#145d6c36');
   ctx.fillStyle='#f6f1d8';ctx.beginPath();ctx.arc(lineX,lineY+dip,5,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#f28c72';ctx.beginPath();ctx.arc(lineX,lineY+dip-3,4,Math.PI,Math.PI*2);ctx.fill();
  }
  if(castState==='bite'){
   const pulse=1+Math.sin(now*.02)*.18;ctx.strokeStyle='#fff4b5';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(target.x,target.y+9,17*pulse,8*pulse,0,0,Math.PI*2);ctx.stroke();
   if(currentCatch){const fishY=target.y+22+Math.sin(now*.022)*4;ctx.save();ctx.translate(target.x,fishY);ctx.rotate(Math.sin(now*.035)*.7);drawFish(0,0,27,currentCatch.color||'#f4b86b',Math.sin(now*.03)>0,1);ctx.restore();ctx.fillStyle='#f4ffff';ctx.globalAlpha=.9;oval(target.x-14,fishY-11,3,3,'#f4ffff');oval(target.x+13,fishY-8,2,2,'#f4ffff');ctx.globalAlpha=1;}
  }else if(castState==='reeling'&&currentCatch){
   const progress=Math.min(1,(Date.now()-reelStartedAt)/1050),ease=progress*progress*(3-2*progress);
   const fishX=target.x+(rodX-target.x)*ease,fishY=target.y+(rodY-target.y)*ease-16*Math.sin(progress*Math.PI);
   ctx.save();ctx.translate(fishX,fishY);ctx.rotate(Math.sin(now*.045)*.65);drawFish(0,0,29,currentCatch.color||'#f4b86b',Math.sin(now*.035)>0,1);ctx.restore();
   for(let i=0;i<3;i++){ctx.globalAlpha=1-progress;ctx.strokeStyle='#f5ffff';ctx.beginPath();ctx.ellipse(fishX+(i-1)*9,fishY+12,8+i*4,3+i,0,0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1;
  }
 }
 // A raised foreground bank overlaps the lower lake edge. This occlusion is a key 2.5D depth cue.
 ctx.save();
 ctx.beginPath();ctx.moveTo(0,h*.885);ctx.bezierCurveTo(w*.18,h*.83,w*.31,h*.91,w*.49,h*.875);ctx.bezierCurveTo(w*.69,h*.84,w*.82,h*.91,w,h*.86);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();
 ctx.fillStyle=gradient(0,h*.84,0,h,[[0,'#a8c985'],[.22,p.grass],[1,'#356d55']]);ctx.fill();
 ctx.strokeStyle='#e8d39e';ctx.lineWidth=Math.max(8,w*.012);ctx.beginPath();ctx.moveTo(0,h*.885);ctx.bezierCurveTo(w*.18,h*.83,w*.31,h*.91,w*.49,h*.875);ctx.bezierCurveTo(w*.69,h*.84,w*.82,h*.91,w,h*.86);ctx.stroke();
 ctx.strokeStyle='#ffffff55';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,h*.877);ctx.bezierCurveTo(w*.18,h*.822,w*.31,h*.902,w*.49,h*.867);ctx.bezierCurveTo(w*.69,h*.832,w*.82,h*.902,w,h*.852);ctx.stroke();
 // Foreground grass blades sit above the bank surface.
 for(let i=0;i<38;i++){const x=w*i/37,y=h*(.91+(i%5)*.014);ctx.strokeStyle=i%2?'#397e59':'#75a96a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+9);ctx.quadraticCurveTo(x-5,y-2,x+Math.sin(now*.001+i)*5,y-15-(i%3)*3);ctx.stroke();}
 ctx.restore();
 // Foreground foliage frames the lake and gives the scene a clear near/far composition.
 tree(w*.06,h*.94,1.08,now*.0002,true);tree(w*.94,h*.95,1.15,now*.0002+2,true);
 for(let i=0;i<16;i++){
  const side=i%2===0?-1:1,x=w*(side<0?.02+.12*(i/16):.98-.12*(i/16)),y=h*(.76+(i%7)*.032);
  flower(x,y,5+(i%3),i%2?'#fff1d0':'#f3a2a0');
 }
 // A soft vignette and sunlight make the illustration feel like a polished game scene.
 const vignette=ctx.createRadialGradient(w*.5,h*.48,h*.18,w*.5,h*.5,h*.78);
 vignette.addColorStop(0,'#ffffff00');vignette.addColorStop(1,'#214d3c26');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
}
function updateBoat(dt){
 const left=movementKeys.has('ArrowLeft')||movementKeys.has('a');
 const right=movementKeys.has('ArrowRight')||movementKeys.has('d');
 const up=movementKeys.has('ArrowUp')||movementKeys.has('w');
 const down=movementKeys.has('ArrowDown')||movementKeys.has('s');
 let dx=(right?1:0)-(left?1:0),dy=(down?1:0)-(up?1:0);
 if(!dx&&!dy){wakeTimer=0;return false;}
 const length=Math.hypot(dx,dy);dx/=length;dy/=length;
 const speed=260;
 state.boatX=Math.max(.16,Math.min(.84,state.boatX+dx*speed*dt/Math.max(width,1)));
 state.boatY=Math.max(.25,Math.min(.79,state.boatY+dy*speed*dt/Math.max(height,1)));
 boatHeading=Math.atan2(dy,dx)+Math.PI/2;
 wakeTimer-=dt;if(wakeTimer<=0){emitWake(width*(.13+state.boatX*.74)-dx*28,height*(.29+state.boatY*.57)-dy*28);wakeTimer=.12;}
 if(castState!=='idle'){castState='idle';autoBiteAt=0;setStatus('Cruising the lagoon. Stop anywhere to fish. 🛶')}
 return true;
}
function animate(now){
 if(!renderReady){renderReady=true;nextAutoAt=Date.now()+(new URLSearchParams(location.search).get('qa')==='1'?60000:1200);}
 const dt=Math.min(.06,(now-lastFrame)/1000);lastFrame=now;
 const moving=updateBoat(dt);
 if(!moving&&state.autoMode&&castState==='idle'&&nextAutoAt===0)nextAutoAt=Date.now()+700;
 if(castState==='casting'&&Date.now()-castStartedAt>=520){castState='waiting';emitSplash(castTarget.x,castTarget.y,1.15);setStatus('Plop! Your line landed. Watch the little float.')}
 if(castState==='waiting'&&Date.now()>=biteAt)triggerBite();
 if(castState==='bite'){
  if(Date.now()>=autoBiteAt){castState='reeling';reelStartedAt=Date.now();emitSplash(castTarget.x,castTarget.y,1.25);setStatus('A fish! Look at it wriggle! Reeling it in... 🐠',true)}
  else if(Date.now()>biteDeadline)missBite();
 }
 if(castState==='reeling'&&Date.now()-reelStartedAt>=1050)catchFish();
 if(!moving&&state.autoMode&&castState==='idle'&&Date.now()>=nextAutoAt)beginCast(true);
 if(moving&&state.autoMode)nextAutoAt=Date.now()+700;
 drawWorld(now,dt);
 drawWaterEffects(dt);requestAnimationFrame(animate);
}
function wire(){
 $('autoBtn').addEventListener('click',()=>buyUpgrade('auto'));
 $('upgradeBtn').addEventListener('click',openUpgrades);
 $('bookBtn').addEventListener('click',openBook);
 $('tasksBtn').addEventListener('click',openTasks);
 $('mapBtn').addEventListener('click',openMap);
 $('musicBtn').addEventListener('click',()=>{if(audioOn)stopMusic();else startMusic()});
 $('settingsBtn').addEventListener('click',openSoundSettings);
 const movementButtons=document.querySelectorAll('[data-move]');
 movementButtons.forEach(button=>{
  const key=button.dataset.move;
  button.addEventListener('pointerdown',event=>{event.preventDefault();movementKeys.add(key);button.setPointerCapture?.(event.pointerId)});
  const release=()=>movementKeys.delete(key);
  button.addEventListener('pointerup',release);button.addEventListener('pointercancel',release);button.addEventListener('lostpointercapture',release);
 });
 document.addEventListener('keydown',event=>{
  const key=event.key.length===1?event.key.toLowerCase():event.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(key)){event.preventDefault();movementKeys.add(key)}
 });
 document.addEventListener('keyup',event=>{const key=event.key.length===1?event.key.toLowerCase():event.key;movementKeys.delete(key)});
 window.addEventListener('blur',()=>movementKeys.clear());
 $('modal').addEventListener('click',e=>{if(e.target.dataset.close==='modal')closeModal()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame(false)});
 window.addEventListener('beforeunload',()=>saveGame(false));
 setInterval(()=>saveGame(false),20000);
}
function boot(){
 loadGame();initProgression();resize();wire();updateStats();
 if(state.autoMode)nextAutoAt=Date.now()+1200;
 setStatus(state.totalCaught?'Welcome back. The water kept your place.':'A soft breeze, a quiet lake, and nowhere else to be.');
 if(state.totalCaught===0)showToast('Welcome to Stillwater. Your first cast is waiting. 🌿');
 requestAnimationFrame(animate);
}
if(new URLSearchParams(location.search).get('qa')==='1'){
 window.__STILLWATER_QA__={
  state:()=>({coins:state.coins,level:state.level,xp:state.xp,rodLevel:state.rodLevel,lureLevel:state.lureLevel,autoUnlocked:state.autoUnlocked,autoMode:state.autoMode,spot:state.spot,boatX:state.boatX,boatY:state.boatY,totalCaught:state.totalCaught,caught:{...state.caught},fishMastery:{...state.fishMastery},tasks:JSON.parse(JSON.stringify(state.tasks)),creaturesUnlocked:[...state.creaturesUnlocked],castState,audioOn,audioSettings:{...audioSettings},waterEffects:waterEffects.length}),
  forceBite:()=>{castState='bite';currentCatch=chooseFish();castTarget={x:state.boatX*width+104,y:state.boatY*height-112};biteDeadline=Date.now()+5000;autoBiteAt=Date.now()+1650;updateStats()},
  catchFish,
  setCatchStage:stage=>{castState=stage;if(stage==='reeling')reelStartedAt=Date.now();if(stage==='bite'&&!currentCatch)currentCatch=chooseFish();},
  setIdle:()=>{castState='idle';autoBiteAt=0;updateStats()},
  setCoins:n=>{state.coins=n;updateStats()},
  setLevel:n=>{state.level=n;updateStats()},
  setTotalCaught:n=>{state.totalCaught=n;checkCreatureUnlocks(false);updateStats()},
  addXP,
  progressTasks,
  checkCreatureUnlocks,

  buyRod:()=>buyUpgrade('rod'),
  buyAuto:()=>buyUpgrade('auto'),
  openBook,
  openTasks,
  openMap,
  openSoundSettings,
  emitSplash,
  save:()=>saveGame(false),
  chooseSpot:id=>{state.spot=id;updateStats()},
 moveKey:(key,down)=>{if(down)movementKeys.add(key);else movementKeys.delete(key)},
  reset:()=>{localStorage.removeItem(SAVE_KEY);state=defaultState();initProgression();castState='idle';updateStats()}
 };
}
boot();
})();