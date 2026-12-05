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
const defaultState = () => ({
 version:1,coins:120,level:1,xp:0,rodLevel:1,lureLevel:1,autoUnlocked:true,autoMode:true,
 spot:'willow',caught:{},largest:{},totalCaught:0,lastSaved:Date.now()
});
let state = defaultState();
let width = 0,height = 0,dpr = 1,lastFrame = performance.now(),toastTimer=0,alertTimer=0;
let castState='idle',biteAt=0,biteDeadline=0,nextAutoAt=0,autoBiteAt=0,lastStatus='';
let musicContext=null,musicMaster=null,musicInterval=null,chordIndex=0,audioOn=false;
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
function levelNeed(){return 100+(state.level-1)*35}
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
 el.innerHTML='<span class="fish-emoji">'+fish.emoji+'</span><b>'+fish.name+'</b><small>'+fish.rarity.toUpperCase()+' · '+size.toFixed(1)+' kg · +'+coins+' coins'+(newSpecies?' · New discovery!':'')+'</small>';
 el.classList.add('show');clearTimeout(alertTimer);alertTimer=setTimeout(()=>el.classList.remove('show'),3200);
}
function updateStats(){
 $('coins').textContent=Math.floor(state.coins).toLocaleString();
 $('level').textContent=state.level;
 $('xpText').textContent=state.xp+' / '+levelNeed();
 $('xpFill').style.width=Math.min(100,state.xp/levelNeed()*100)+'%';
 $('spotName').textContent=currentSpot().name;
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
 castState='waiting';const delay=4300+Math.random()*3600-state.rodLevel*180-state.lureLevel*120;
 biteAt=Date.now()+Math.max(2200,delay);biteDeadline=0;
 setStatus('Your line is out. Let the lake surprise you.');
 updateStats();
}
function triggerBite(){
 castState='bite';biteDeadline=Date.now()+3100;setStatus('A little tug! Reeling in your catch automatically. 🐟',true);playChime();
 autoBiteAt=Date.now()+950;
 updateStats();
}
function missBite(){
 castState='idle';autoBiteAt=0;setStatus('It slipped away. The water is still full of surprises.');
 if(state.autoMode)nextAutoAt=Date.now()+1600;
 showToast('A fish got away. Cast again when you like.');
 updateStats();
}
function catchFish(){
 if(castState!=='bite')return;
 const fish=chooseFish(),size=fish.min+Math.random()*(fish.max-fish.min);
 const key=fish.id,isNew=!state.caught[key];
 const sizeBonus=Math.max(0,Math.round(size*2));
 const reward=Math.round(fish.value*(1+(state.rodLevel-1)*.075))+sizeBonus+(isNew?Math.round(fish.value*.65):0);
 state.coins+=reward;state.caught[key]=(state.caught[key]||0)+1;
 state.largest[key]=Math.max(state.largest[key]||0,size);state.totalCaught++;
 castState='idle';autoBiteAt=0;addXP(fish.rarity==='legendary'?28:fish.rarity==='epic'?18:fish.rarity==='rare'?12:8);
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
 let html='<h2>🐟 Little fish book</h2><p>Every fish you meet gets a page here. Some are shy, some are curious, and a few are almost a myth.</p><div class="collection-summary"><span class="summary-pill">'+found+' / '+fishCatalog.length+' discovered</span><span class="summary-pill">'+state.totalCaught+' total catches</span></div><div class="progress-line"><i style="width:'+(found/fishCatalog.length*100)+'%"></i></div><div class="modal-grid">';
 fishCatalog.forEach(f=>{
  const count=state.caught[f.id]||0,largest=state.largest[f.id]||0;
  html+='<article class="fish-card"><span class="emoji">'+(count?f.emoji:'❔')+'</span><b>'+(count?f.name:'Unknown fish')+'</b><small>'+(count?count+' caught · Biggest '+largest.toFixed(1)+' kg':'Not discovered yet')+'</small><span class="rarity '+f.rarity+'">'+f.rarity+'</span></article>';
 });
 html+='</div><p class="modal-footer">There are no deadlines here. Discover them at your own pace.</p>';
 openModal(html);
}
function openUpgrades(){
 const rodCost=Math.round(90*Math.pow(state.rodLevel,1.72)),lureCost=Math.round(65*Math.pow(state.lureLevel,1.68));
 const html='<h2>🪄 A little better gear</h2><p>Small upgrades make each cast feel a little more promising. Nothing needs rushing.</p><div class="modal-grid">'+
 '<article class="upgrade-card"><span class="emoji">🎣</span><b>Fishing rod · Lv. '+state.rodLevel+'</b><small>Shorter wait for a bite and a better chance at special fish.</small><button class="game-button" id="buyRod">Improve · '+rodCost+' 🪙</button></article>'+
 '<article class="upgrade-card"><span class="emoji">🪶</span><b>Lucky lure · Lv. '+state.lureLevel+'</b><small>Attract unusual fish and add a little sparkle to your line.</small><button class="game-button" id="buyLure">Improve · '+lureCost+' 🪙</button></article>'+
 '<article class="upgrade-card"><span class="emoji">🛶</span><b>Little fishing helper</b><small>'+(state.autoUnlocked?'Your helper is '+(state.autoMode?'fishing':'resting')+'.':'Unlock hands-free fishing after rod level 3. Your catches continue while you relax.')+'</small><button class="game-button alt" id="buyAuto">'+(state.autoUnlocked?(state.autoMode?'Pause auto fishing':'Start auto fishing'):'Unlock · 650 🪙')+'</button></article>'+
 '</div><p class="modal-footer">Current balance: '+state.coins.toLocaleString()+' coins. Upgrades are saved in this browser.</p>';
 openModal(html);
 $('buyRod').onclick=()=>buyUpgrade('rod');$('buyLure').onclick=()=>buyUpgrade('lure');$('buyAuto').onclick=()=>buyUpgrade('auto');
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
  state.autoUnlocked=true;state.autoMode=true;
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
function playTone(freq,duration,volume,type){
 if(!musicContext||!musicMaster)return;
 const osc=musicContext.createOscillator(),gain=musicContext.createGain();
 osc.type=type||'sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,musicContext.currentTime);
 gain.gain.exponentialRampToValueAtTime(volume,musicContext.currentTime+.04);
 gain.gain.exponentialRampToValueAtTime(.0001,musicContext.currentTime+duration);
 osc.connect(gain);gain.connect(musicMaster);osc.start();osc.stop(musicContext.currentTime+duration+.05);
}
function playChord(){
 if(!musicContext||!audioOn)return;
 const chords=[[196,246.94,293.66],[174.61,220,261.63],[146.83,185,220],[164.81,207.65,246.94]];
 const chord=chords[chordIndex++%chords.length];
 chord.forEach((n,i)=>playTone(n,6.6,i===0?.018:.012,'sine'));
 playTone(chord[1]*2,2.8,.006,'triangle');
}
function startMusic(){
 const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;
 if(!musicContext){musicContext=new AudioCtx();musicMaster=musicContext.createGain();musicMaster.gain.value=.68;musicMaster.connect(musicContext.destination)}
 musicContext.resume();musicMaster.gain.setTargetAtTime(.68,musicContext.currentTime,.4);audioOn=true;playChord();musicInterval=setInterval(playChord,6200);updateStats();
}
function stopMusic(){
 audioOn=false;if(musicInterval){clearInterval(musicInterval);musicInterval=null}
 if(musicMaster)musicMaster.gain.setTargetAtTime(.0001,musicContext.currentTime,.6);
 updateStats();
}
function playChime(){if(!audioOn)return;playTone(660,.42,.035,'sine');setTimeout(()=>playTone(880,.65,.026,'sine'),100)}
function playCatchSound(rarity){if(!audioOn)return;playTone(rarity==='legendary'?880:rarity==='epic'?740:540,.5,.04,'triangle')}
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
 const w=width,h=height,spot=currentSpot(),waterY=h*.46;
 const sky=ctx.createLinearGradient(0,0,0,waterY);sky.addColorStop(0,spot.sky[0]);sky.addColorStop(1,spot.sky[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,w,waterY+2);
 const sunX=w*.78,sunY=h*.18;
 ctx.fillStyle='#fff0c4';ctx.globalAlpha=.82;ctx.beginPath();ctx.arc(sunX,sunY,Math.min(42,w*.05),0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 drawCloud((w*.16+(now*.006)% (w*1.2)),h*.17,44,.75);drawCloud((w*.54-(now*.003)%(w*1.2)),h*.27,30,.6);
 ctx.fillStyle=spot.id==='moon'?'#7189a2':'#82a88c';
 ctx.beginPath();ctx.moveTo(0,waterY);ctx.quadraticCurveTo(w*.15,waterY-65,w*.3,waterY-9);ctx.quadraticCurveTo(w*.48,waterY-70,w*.66,waterY-4);ctx.quadraticCurveTo(w*.82,waterY-55,w,waterY-3);ctx.lineTo(w,waterY+10);ctx.lineTo(0,waterY+10);ctx.fill();
 // The far bank and little cottage.
 ctx.fillStyle='#8eb49a';ctx.beginPath();ctx.moveTo(0,waterY-4);ctx.quadraticCurveTo(w*.35,waterY+12,w*.58,waterY-4);ctx.quadraticCurveTo(w*.8,waterY-21,w,waterY-6);ctx.lineTo(w,waterY+32);ctx.lineTo(0,waterY+32);ctx.fill();
 const houseX=w*.13,houseY=waterY-46;
 ctx.fillStyle='#f3dfbe';ctx.fillRect(houseX,houseY,52,39);ctx.fillStyle='#c98772';ctx.beginPath();ctx.moveTo(houseX-9,houseY+2);ctx.lineTo(houseX+25,houseY-24);ctx.lineTo(houseX+60,houseY+2);ctx.closePath();ctx.fill();
 ctx.fillStyle='#8ab8b0';ctx.fillRect(houseX+8,houseY+10,12,13);ctx.fillRect(houseX+31,houseY+10,12,13);
 drawTree(w*.055,waterY+14,1.0,now*.001);drawTree(w*.94,waterY+7,.78,now*.001+2);
 // Water body.
 const sea=ctx.createLinearGradient(0,waterY,0,h);sea.addColorStop(0,spot.water);sea.addColorStop(.54,spot.id==='moon'?'#426b80':'#4f9d9d');sea.addColorStop(1,spot.id==='moon'?'#254c64':'#397e83');
 ctx.fillStyle=sea;ctx.fillRect(0,waterY,w,h-waterY);
 // Slow, fine ripples.
 for(let row=0;row<13;row++){
  const y=waterY+15+row*27+(Math.sin(now*.0005+row)*3);
  ctx.strokeStyle=row%2?'#d8f0d8a0':'#e5f4d8a0';ctx.lineWidth=row%3===0?2:1;ctx.beginPath();
  for(let x=-40;x<w+40;x+=6){const yy=y+Math.sin(x*.018+now*.0008+row)*3.2;if(x===-40)ctx.moveTo(x,yy);else ctx.lineTo(x,yy)}ctx.stroke();
 }
 // Underwater light streaks and drifting fish.
 for(let i=0;i<6;i++){
  const x=(i*191+now*.008)%(w+120)-60;ctx.fillStyle='#d4f1d866';ctx.beginPath();ctx.ellipse(x,waterY+90+Math.sin(now*.0007+i)*20,38,4,-.3,0,Math.PI*2);ctx.fill();
 }
 swimmers.forEach((f,i)=>{
  f.x+=f.speed*(1+state.rodLevel*.015)*dt*.55;
  if(f.x<-.1)f.x=1.1;if(f.x>1.1)f.x=-.1;
  const xx=f.x*w,yy=f.y*h+Math.sin(now*.001+f.phase)*6;
  drawFish(xx,yy,f.scale*22,f.color,f.speed<0,.52);
 });
 for(let i=0;i<9;i++){
  const x=(i*137+now*.018)%(w+25)-10,y=waterY+75+(i%4)*66+Math.sin(now*.001+i)*16;
  ctx.strokeStyle='#d9f2e477';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,2+(i%3),0,Math.PI*2);ctx.stroke();
 }
 drawWaterPlant(w*.09,h*.9,1.1,now*.001);drawWaterPlant(w*.88,h*.91,.9,now*.001+3);
 // Lily pads and flowers.
 for(let i=0;i<5;i++){
  const x=w*(.25+i*.12)+Math.sin(now*.0004+i)*7,y=waterY+34+(i%2)*17;
  ctx.fillStyle='#6f9e7e';ctx.beginPath();ctx.ellipse(x,y,15,7,-.1,0,Math.PI*2);ctx.fill();
  if(i===1||i===4){ctx.fillStyle='#f6d6cf';for(let p=0;p<5;p++){const a=p*Math.PI*2/5;ctx.beginPath();ctx.arc(x+Math.cos(a)*5,y-4+Math.sin(a)*4,3,0,Math.PI*2);ctx.fill()}}
 }
 // Nearby anglers drift in little boats of their own.
 anglers.forEach((a,i)=>{
  const x=a.x*w,y=waterY+92+i*30+Math.sin(now*.001+a.phase)*3,sw=58,sh=24;
  ctx.fillStyle='#294f4b33';ctx.beginPath();ctx.ellipse(x,y+10,sw*.58,7,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=i?'#829f9b':'#c99b76';ctx.beginPath();ctx.moveTo(x-sw/2,y);ctx.quadraticCurveTo(x-sw*.42,y+sh,x,y+sh);ctx.quadraticCurveTo(x+sw*.42,y+sh,x+sw/2,y);ctx.quadraticCurveTo(x,y+5,x-sw/2,y);ctx.fill();
  ctx.strokeStyle='#f3d9b3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-sw*.4,y+3);ctx.quadraticCurveTo(x,y+sh+1,x+sw*.4,y+3);ctx.stroke();
  ctx.fillStyle=a.shirt;roundedRect(x-6,y-22,12,20,5,a.shirt);
  ctx.fillStyle='#d8a782';ctx.beginPath();ctx.arc(x,y-28,7,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=a.hat;ctx.beginPath();ctx.ellipse(x,y-34,11,3.5,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#795c4d';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x+5,y-17);ctx.lineTo(x+23,y-42);ctx.stroke();
 });
 // Your little fishing boat, gently bobbing on the lake.
 const boatX=w*.5,boatY=waterY+h*.285+Math.sin(now*.00135)*3,boatW=Math.min(270,w*.66),boatH=boatW*.34;
 const bob=Math.sin(now*.00135)*2;
 ctx.fillStyle='#244d4a38';ctx.beginPath();ctx.ellipse(boatX,boatY+boatH*.65,boatW*.48,boatH*.16,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#9c7657';ctx.beginPath();ctx.moveTo(boatX-boatW*.52,boatY-boatH*.08);ctx.quadraticCurveTo(boatX-boatW*.48,boatY+boatH*.55,boatX,boatY+boatH*.62);ctx.quadraticCurveTo(boatX+boatW*.48,boatY+boatH*.55,boatX+boatW*.52,boatY-boatH*.08);ctx.quadraticCurveTo(boatX,boatY+boatH*.08,boatX-boatW*.52,boatY-boatH*.08);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#e0bd91';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(boatX-boatW*.51,boatY-boatH*.07);ctx.quadraticCurveTo(boatX,boatY+boatH*.2,boatX+boatW*.51,boatY-boatH*.07);ctx.stroke();
 ctx.strokeStyle='#795b46';ctx.lineWidth=2;
 for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(boatX+i*boatW*.15,boatY+boatH*.12);ctx.lineTo(boatX+i*boatW*.12,boatY+boatH*.48);ctx.stroke()}
 ctx.fillStyle='#e8d5b4';roundedRect(boatX-boatW*.3,boatY-boatH*.1,boatW*.6,boatH*.2,7,'#e8d5b4');
 ctx.fillStyle='#d48f79';roundedRect(boatX+boatW*.27,boatY+boatH*.02,boatW*.12,boatH*.23,6,'#d48f79');
 // Seated fisher: bent legs, cozy sweater, face and straw hat.
 const px=boatX-boatW*.075,py=boatY-boatH*.13+bob;
 ctx.strokeStyle='#f0dfc7';ctx.lineWidth=Math.max(7,boatW*.045);ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(px-boatW*.025,py+boatH*.24);ctx.quadraticCurveTo(px-boatW*.13,py+boatH*.3,px-boatW*.2,py+boatH*.25);ctx.stroke();
 ctx.beginPath();ctx.moveTo(px+boatW*.025,py+boatH*.24);ctx.quadraticCurveTo(px+boatW*.13,py+boatH*.3,px+boatW*.2,py+boatH*.25);ctx.stroke();
 ctx.fillStyle='#78a99c';roundedRect(px-boatW*.105,py-boatH*.12,boatW*.21,boatH*.34,boatW*.055,'#78a99c');
 ctx.fillStyle='#d88e78';ctx.beginPath();ctx.arc(px,py-boatH*.28,boatW*.075,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#4b5a54';ctx.beginPath();ctx.arc(px,py-boatH*.31,boatW*.076,Math.PI,Math.PI*2);ctx.fill();
 ctx.fillStyle='#e8c98f';ctx.beginPath();ctx.ellipse(px,py-boatH*.38,boatW*.105,boatH*.045,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#f7e8c9';ctx.beginPath();ctx.ellipse(px,py-boatH*.39,boatW*.055,boatH*.035,0,Math.PI,Math.PI*2);ctx.fill();
 // Fishing rod, line and bobbing float.
 const rodX=px+boatW*.085,rodY=py+boatH*.02,floatX=boatX+boatW*.88,floatY=waterY+h*.16+Math.sin(now*.003)*3;
 ctx.strokeStyle='#785c42';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(rodX,rodY);ctx.quadraticCurveTo(rodX+boatW*.2,rodY-boatH*.6,rodX+boatW*.34,rodY-boatH*1.05);ctx.stroke();
 const rodTipX=rodX+boatW*.34,rodTipY=rodY-boatH*1.05;
 ctx.strokeStyle='#eaf6e3cc';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(rodTipX,rodTipY);ctx.quadraticCurveTo(floatX-boatW*.18,waterY+h*.11,floatX,floatY);ctx.stroke();
 ctx.fillStyle='#f1ece0';ctx.beginPath();ctx.ellipse(floatX,floatY,5,8,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#e58f78';ctx.beginPath();ctx.ellipse(floatX,floatY-5,5,4,0,Math.PI,Math.PI*2);ctx.fill();
 if(castState==='bite'){ctx.strokeStyle='#fff5d9';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(floatX,floatY+9,16+Math.sin(now*.02)*3,5,0,0,Math.PI*2);ctx.stroke()}
 // Soft foreground grasses frame the scene.
 ctx.fillStyle='#719d7c';for(let i=0;i<18;i++){const x=i*(w/17),base=h;ctx.beginPath();ctx.moveTo(x,base);ctx.quadraticCurveTo(x-9,base-24-(i%4)*9,x+Math.sin(now*.001+i)*4,base-34-(i%4)*9);ctx.quadraticCurveTo(x+9,base-20,x+8,base);ctx.fill()}
}
function animate(now){
 const dt=Math.min(.06,(now-lastFrame)/1000);lastFrame=now;
 if(castState==='waiting'&&Date.now()>=biteAt)triggerBite();
 if(castState==='bite'){
  if(Date.now()>=autoBiteAt)catchFish();
  else if(Date.now()>biteDeadline)missBite();
 }
 if(state.autoMode&&castState==='idle'&&Date.now()>=nextAutoAt)beginCast(true);
 drawWorld(now,dt);requestAnimationFrame(animate);
}
function wire(){
 $('autoBtn').addEventListener('click',()=>buyUpgrade('auto'));
 $('upgradeBtn').addEventListener('click',openUpgrades);
 $('bookBtn').addEventListener('click',openBook);
 $('mapBtn').addEventListener('click',openMap);
 $('musicBtn').addEventListener('click',()=>{if(audioOn)stopMusic();else startMusic()});
 $('modal').addEventListener('click',e=>{if(e.target.dataset.close==='modal')closeModal()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame(false)});
 window.addEventListener('beforeunload',()=>saveGame(false));
 setInterval(()=>saveGame(false),20000);
}
function boot(){
 loadGame();resize();wire();updateStats();
 if(state.autoMode)nextAutoAt=Date.now()+1200;
 setStatus(state.totalCaught?'Welcome back. The water kept your place.':'A soft breeze, a quiet lake, and nowhere else to be.');
 if(state.totalCaught===0)showToast('Welcome to Stillwater. Your first cast is waiting. 🌿');
 requestAnimationFrame(animate);
}
if(new URLSearchParams(location.search).get('qa')==='1'){
 window.__STILLWATER_QA__={
  state:()=>({coins:state.coins,level:state.level,xp:state.xp,rodLevel:state.rodLevel,lureLevel:state.lureLevel,autoUnlocked:state.autoUnlocked,autoMode:state.autoMode,spot:state.spot,totalCaught:state.totalCaught,caught:{...state.caught},castState,audioOn}),
  forceBite:()=>{castState='bite';biteDeadline=Date.now()+5000;autoBiteAt=Date.now()+950;updateStats()},
  catchFish,
  setIdle:()=>{castState='idle';autoBiteAt=0;updateStats()},
  setCoins:n=>{state.coins=n;updateStats()},
  setLevel:n=>{state.level=n;updateStats()},
  addXP,

  buyRod:()=>buyUpgrade('rod'),
  buyAuto:()=>buyUpgrade('auto'),
  openBook,
  openMap,
  save:()=>saveGame(false),
  chooseSpot:id=>{state.spot=id;updateStats()},
  reset:()=>{localStorage.removeItem(SAVE_KEY);state=defaultState();castState='idle';updateStats()}
 };
}
boot();
})();