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
 // Isometric-style 2D projection: a tilted, illustrated world, not a 3D scene.
 ctx.save();ctx.translate(w*.5,h*.5);ctx.transform(.92,.38,-.92,.38,0,0);ctx.scale(1.18,1.18);ctx.translate(-w*.5,-h*.5);
 const waterTop=h*.055,waterBottom=h*.94;
 const palettes={
  willow:{water:'#35b9e8',deep:'#168dc5',shore:'#f0d7a0',land:'#8fcf85',rock:'#a8b8b6',leaf:'#4caa78'},
  coral:{water:'#36c9cf',deep:'#1599a9',shore:'#f4d6a0',land:'#8bd4a0',rock:'#9bbec0',leaf:'#38a987'},
  moon:{water:'#568bd2',deep:'#355da7',shore:'#c5c5db',land:'#789ab4',rock:'#9daec6',leaf:'#698eaa'}
 };
 const p=palettes[spot.id]||palettes.willow;
 // Bright, clear water with a soft depth gradient.
 const sea=ctx.createLinearGradient(0,0,w,h);sea.addColorStop(0,p.water);sea.addColorStop(.56,p.deep);sea.addColorStop(1,p.water);
 ctx.fillStyle=sea;ctx.fillRect(0,0,w,h);
 // Soft underwater light patches.
 for(let i=0;i<10;i++){
  const x=(i*179+now*.008)%(w+180)-90,y=h*(.12+(i%5)*.17)+Math.sin(now*.0005+i)*18;
  ctx.fillStyle='#d9fbff12';ctx.beginPath();ctx.ellipse(x,y,50+(i%3)*20,22+(i%2)*12,-.35,0,Math.PI*2);ctx.fill();
 }
 // Curved sandy islands and rocky banks around the fishing lagoon.
 ctx.fillStyle=p.shore;
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w*.26,0);ctx.quadraticCurveTo(w*.18,h*.12,w*.09,h*.24);ctx.quadraticCurveTo(-w*.04,h*.37,0,h*.47);ctx.lineTo(0,0);ctx.fill();
 ctx.beginPath();ctx.moveTo(w,0);ctx.lineTo(w*.79,0);ctx.quadraticCurveTo(w*.88,h*.13,w*.94,h*.25);ctx.quadraticCurveTo(w*1.04,h*.4,w,h*.53);ctx.lineTo(w,0);ctx.fill();
 ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(w*.25,h);ctx.quadraticCurveTo(w*.16,h*.91,w*.08,h*.81);ctx.quadraticCurveTo(-w*.03,h*.69,0,h*.58);ctx.lineTo(0,h);ctx.fill();
 ctx.beginPath();ctx.moveTo(w,h);ctx.lineTo(w*.77,h);ctx.quadraticCurveTo(w*.87,h*.9,w*.94,h*.79);ctx.quadraticCurveTo(w*1.03,h*.67,w,h*.57);ctx.lineTo(w,h);ctx.fill();
 // Grassy island tops.
 ctx.fillStyle=p.land;
 const landShapes=[
  [w*.05,h*.12,w*.16,h*.16],[w*.95,h*.12,w*.15,h*.17],
  [w*.035,h*.86,w*.14,h*.15],[w*.96,h*.86,w*.15,h*.16]
 ];
 landShapes.forEach(([x,y,rx,ry])=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()});
 // Rocks scattered along the shore.
 for(let i=0;i<26;i++){
  const side=i%4, t=(Math.floor(i/4)+.4)/7;
  let x,y;
  if(side===0){x=w*(.02+t*.2);y=h*(.03+Math.sin(t*4)*.12)}
  else if(side===1){x=w*(.98-t*.2);y=h*(.04+Math.sin(t*4)*.12)}
  else if(side===2){x=w*(.02+t*.2);y=h*(.96-Math.sin(t*4)*.12)}
  else{x=w*(.98-t*.2);y=h*(.96-Math.sin(t*4)*.12)}
  const r=7+(i%4)*3;
  ctx.fillStyle=p.rock;ctx.beginPath();ctx.ellipse(x,y,r*1.25,r*.82,(i%3)*.3,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffffff40';ctx.beginPath();ctx.ellipse(x-r*.2,y-r*.18,r*.55,r*.22,-.2,0,Math.PI*2);ctx.fill();
 }
 // Little trees and bushes on the islands.
 function bush(x,y,r){
  ctx.fillStyle='#00000020';ctx.beginPath();ctx.ellipse(x+3,y+r*.55,r*1.1,r*.35,0,0,Math.PI*2);ctx.fill();
  [[-.5,0,.72], [0,-.32,1], [.52,.05,.75],[-.12,.4,.72]].forEach(([dx,dy,k],i)=>{
   ctx.fillStyle=i%2?'#63b77b':p.leaf;ctx.beginPath();ctx.arc(x+dx*r,y+dy*r,r*k,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#ffffff26';ctx.beginPath();ctx.arc(x+dx*r-r*.18,y+dy*r-r*.22,r*k*.34,0,Math.PI*2);ctx.fill();
  });
 }
 [[.06,.08,26],[.14,.2,18],[.92,.09,27],[.88,.25,18],[.06,.77,25],[.14,.91,19],[.93,.78,24],[.86,.92,20]].forEach(([x,y,r])=>bush(w*x,h*y,r));
 // Reeds, flowers and tiny shore details.
 for(let i=0;i<18;i++){
  const x=(i%2?w*.91:w*.09)+(Math.sin(i*4)*w*.035),y=h*(.12+(i%7)*.12);
  if((i%2===0&&x>w*.5)||(i%2===1&&x<w*.5))continue;
  ctx.strokeStyle='#4d9b76';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+9);ctx.quadraticCurveTo(x-8,y-5,x-3,y-19);ctx.stroke();
  ctx.fillStyle='#f8f1d3';ctx.beginPath();ctx.arc(x-3,y-20,3,0,Math.PI*2);ctx.fill();
 }
 // Fish schools are visible below the surface.
 swimmers.forEach((f,i)=>{
  f.x+=f.speed*(1+state.rodLevel*.015)*dt*.55;
  if(f.x<-.1)f.x=1.1;if(f.x>1.1)f.x=-.1;
  const xx=f.x*w,yy=f.y*h+Math.sin(now*.001+f.phase)*7;
  drawFish(xx,yy,f.scale*23,f.color,f.speed<0,.68);
  if(i%4===0){ctx.strokeStyle='#e8ffff70';ctx.lineWidth=1;ctx.beginPath();ctx.arc(xx,yy+10,5+Math.sin(now*.004+i)*2,0,Math.PI*2);ctx.stroke()}
 });
 // Newly unlocked sea creatures become visible visitors in the lagoon.
 const visibleCreatures=creatureCatalog.filter(creature=>state.creaturesUnlocked.includes(creature.id)).slice(0,3);
 visibleCreatures.forEach((creature,i)=>{
  const cx=w*(.22+i*.25),cy=h*(.22+(i%2)*.12)+Math.sin(now*.001+i)*5;
  ctx.save();ctx.globalAlpha=.88;ctx.font='25px serif';ctx.textAlign='center';ctx.fillText(creature.emoji,cx,cy);ctx.restore();
 });
 // Glowing fishing spots with little fish shadows and bubbles.
 for(let i=0;i<3;i++){
  const x=w*(.23+i*.27),y=h*(.31+(i%2)*.25),r=Math.min(43,w*.065);
  const pulse=1+Math.sin(now*.003+i)*.07;
  ctx.fillStyle='#e8fbff18';ctx.beginPath();ctx.arc(x,y,r*1.35*pulse,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=i===1?'#b8f4ff99':'#e5ffff88';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r*pulse,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#ffffff50';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,r*.78,0,Math.PI*2);ctx.stroke();
  for(let b=0;b<5;b++){
   const a=b*Math.PI*2/5+now*.0005;ctx.fillStyle='#f2ffffa8';ctx.beginPath();ctx.arc(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,2.2,0,Math.PI*2);ctx.fill();
  }
  drawFish(x-r*.22,y+2,13,i===1?'#8bcbd8':'#9bd7d0',i%2===0,.58);
 }
 // Drifting bubbles and ripples.
 for(let i=0;i<18;i++){
  const x=(i*113+now*.012)%(w+20)-10,y=(i*79+now*.018)%(h*.85)+h*.08;
  ctx.strokeStyle='#e4ffff66';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.stroke();
 }
 // Cute chibi anglers in tiny wooden skiffs, drawn entirely in 2D.
 function drawBoat(x,y,scale,angle,shirt,hat,label,level,player=false){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);
  // Soft boat shadow and shimmering wake.
  ctx.fillStyle='#174e5b24';ctx.beginPath();ctx.ellipse(2,31,31,48,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#e8ffff48';ctx.beginPath();ctx.ellipse(0,37,24,43,0,0,Math.PI*2);ctx.fill();
  // Rounded wooden hull with a warm golden rim.
  ctx.fillStyle='#76503b';ctx.beginPath();ctx.moveTo(0,-47);ctx.bezierCurveTo(29,-36,34,10,22,39);ctx.quadraticCurveTo(0,57,-22,39);ctx.bezierCurveTo(-34,10,-29,-36,0,-47);ctx.fill();
  ctx.fillStyle=player?'#e9bd69':'#d5a16d';ctx.beginPath();ctx.moveTo(0,-41);ctx.bezierCurveTo(24,-32,27,9,17,34);ctx.quadraticCurveTo(0,48,-17,34);ctx.bezierCurveTo(-27,9,-24,-32,0,-41);ctx.fill();
  ctx.strokeStyle='#fff0c2';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-18,-22);ctx.quadraticCurveTo(-25,10,-14,31);ctx.moveTo(18,-22);ctx.quadraticCurveTo(25,10,14,31);ctx.stroke();
  // Seat and little body.
  ctx.fillStyle='#8c5e42';ctx.beginPath();ctx.roundRect(-14,12,28,7,4);ctx.fill();
  ctx.fillStyle=shirt;ctx.beginPath();ctx.ellipse(0,9,14,16,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff4df';ctx.beginPath();ctx.moveTo(-9,0);ctx.lineTo(0,8);ctx.lineTo(9,0);ctx.lineTo(5,15);ctx.lineTo(-5,15);ctx.closePath();ctx.fill();
  ctx.fillStyle=hat;ctx.beginPath();ctx.arc(0,-15,19,Math.PI,Math.PI*2);ctx.quadraticCurveTo(20,-5,0,-1);ctx.quadraticCurveTo(-20,-5,-19,-15);ctx.fill();
  // Hair peeks around a round face.
  ctx.fillStyle='#704a3e';ctx.beginPath();ctx.ellipse(0,-13,18,20,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f7c9a9';ctx.beginPath();ctx.ellipse(0,-12,15,16,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#704a3e';ctx.beginPath();ctx.arc(-13,-15,6,0,Math.PI*2);ctx.arc(13,-15,6,0,Math.PI*2);ctx.fill();
  // Huge glossy eyes, long lashes, rosy cheeks and a tiny smile.
  for(const ex of [-6,6]){
   ctx.strokeStyle='#513a38';ctx.lineWidth=1.8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ex-2,-17);ctx.quadraticCurveTo(ex,-22,ex+2,-18);ctx.stroke();
   ctx.fillStyle='#fffdf7';ctx.beginPath();ctx.ellipse(ex,-13,3.4,4.4,0,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#68463b';ctx.beginPath();ctx.arc(ex,-12.5,2.6,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#211d26';ctx.beginPath();ctx.arc(ex,-12,1.8,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(ex-1,-14,1.1,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#513a38';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ex-2,-17);ctx.lineTo(ex-4,-20);ctx.moveTo(ex+1,-17);ctx.lineTo(ex+3,-20);ctx.stroke();
  }
  ctx.fillStyle='#ef9997';ctx.beginPath();ctx.ellipse(-10,-6,3.4,1.8,0,0,Math.PI*2);ctx.ellipse(10,-6,3.4,1.8,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#a75f60';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,-7,3,0.25,Math.PI-.25);ctx.stroke();
  // Little cap, flower pin and fishing rod.
  ctx.fillStyle=hat;ctx.beginPath();ctx.ellipse(0,-28,17,6,0,Math.PI,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff0d6';ctx.beginPath();ctx.arc(0,-31,3,0,Math.PI*2);ctx.fill();
  for(let j=0;j<5;j++){ctx.fillStyle='#fff0df';ctx.beginPath();ctx.arc(Math.cos(j*1.256)*2.5,-31+Math.sin(j*1.256)*2.5,1.8,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='#694b38';ctx.lineWidth=2.6;ctx.beginPath();ctx.moveTo(12,3);ctx.quadraticCurveTo(25,-15,31,-55);ctx.stroke();
  ctx.strokeStyle='#efffffcc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(31,-55);ctx.lineTo(45,-68);ctx.stroke();
  ctx.restore();
  if(label){
   ctx.textAlign='center';ctx.font='bold 12px Trebuchet MS';ctx.lineWidth=3;ctx.strokeStyle='#164e6a99';ctx.strokeText(label,x,y+scale*65);
   ctx.fillStyle='#ffffff';ctx.fillText(label,x,y+scale*65);
   if(player){ctx.font='bold 10px Trebuchet MS';ctx.fillStyle='#f5dc70';ctx.fillText('LEVEL '+level,x,y+scale*78)}
  }
 }
 // Other anglers have their own boats, like a small friendly fishing world.
 drawBoat(w*.22,h*.36,.78,-.28,'#e78c75','#f0d18b','Milo',3,false);
 drawBoat(w*.79,h*.43,.7,.34,'#8daed0','#f3dfb1','Pip',5,false);
 drawBoat(w*.75,h*.72,.62,-.18,'#bd9acb','#e6c58b','Sunny',2,false);
 // The player can steer freely around the open water in every unlocked area.
 const boatX=state.boatX*w+Math.sin(now*.00028)*w*.004;
 const boatY=state.boatY*h+Math.sin(now*.00125)*3;
 const boatScale=Math.min(1.18,w/620);
 drawBoat(boatX,boatY,boatScale,boatHeading||Math.sin(now*.00055)*.045,'#ef9c70','#f5cf78','You',state.level,true);
 // The fishing sequence is staged: rod cast, line splash, float bite, fish struggle, then reel-in.
 const rodX=boatX+boatScale*24,rodY=boatY-boatScale*46;
 const target=castTarget||{x:boatX+boatScale*104,y:boatY-boatScale*112};
 const castProgress=castState==='casting'?Math.min(1,(Date.now()-castStartedAt)/520):1;
 const showLine=['casting','waiting','bite','reeling'].includes(castState);
 if(showLine){
  const lineX=castState==='casting'?rodX+(target.x-rodX)*castProgress:target.x+Math.sin(now*.004)*2;
  const lineY=castState==='casting'?rodY+(target.y-rodY)*castProgress:target.y+(castState==='bite'?Math.sin(now*.025)*5:Math.sin(now*.003)*2);
  ctx.strokeStyle='#f2ffffdd';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(rodX,rodY);ctx.quadraticCurveTo((rodX+lineX)/2-8,(rodY+lineY)/2-14,lineX,lineY);ctx.stroke();
  if(castState!=='casting'){
   const dip=castState==='bite'?Math.abs(Math.sin(now*.018))*13:0;
   ctx.fillStyle='#f6f1d8';ctx.beginPath();ctx.arc(lineX,lineY+dip,5,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#f28c72';ctx.beginPath();ctx.arc(lineX,lineY+dip-3,4,Math.PI,Math.PI*2);ctx.fill();
  }
  if(castState==='bite'){
   const pulse=1+Math.sin(now*.02)*.18;ctx.strokeStyle='#fff4b5';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(target.x,target.y+9,17*pulse,8*pulse,0,0,Math.PI*2);ctx.stroke();
   if(currentCatch){const fishY=target.y+22+Math.sin(now*.022)*4;ctx.save();ctx.translate(target.x,fishY);ctx.rotate(Math.sin(now*.035)*.7);drawFish(0,0,27,currentCatch.color||'#f4b86b',Math.sin(now*.03)>0,1);ctx.restore();ctx.fillStyle='#f4ffff';ctx.globalAlpha=.9;ctx.beginPath();ctx.arc(target.x-14,fishY-11,3,0,Math.PI*2);ctx.arc(target.x+13,fishY-8,2,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;}
  }else if(castState==='reeling'&&currentCatch){
   const progress=Math.min(1,(Date.now()-reelStartedAt)/1050),ease=progress*progress*(3-2*progress);
   const fishX=target.x+(rodX-target.x)*ease,fishY=target.y+(rodY-target.y)*ease-16*Math.sin(progress*Math.PI);
   ctx.save();ctx.translate(fishX,fishY);ctx.rotate(Math.sin(now*.045)*.65);drawFish(0,0,29,currentCatch.color||'#f4b86b',Math.sin(now*.035)>0,1);ctx.restore();
   for(let i=0;i<3;i++){ctx.globalAlpha=1-progress;ctx.strokeStyle='#f5ffff';ctx.beginPath();ctx.ellipse(fishX+(i-1)*9,fishY+12,8+i*4,3+i,0,0,Math.PI*2);ctx.stroke()}ctx.globalAlpha=1;
  }
 }
 ctx.restore();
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
 wakeTimer-=dt;if(wakeTimer<=0){emitWake(state.boatX*width-dx*28,state.boatY*height-dy*28);wakeTimer=.12;}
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
 ctx.save();ctx.translate(width*.5,height*.5);ctx.transform(.92,.38,-.92,.38,0,0);ctx.scale(1.18,1.18);ctx.translate(-width*.5,-height*.5);
 drawWaterEffects(dt);ctx.restore();requestAnimationFrame(animate);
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