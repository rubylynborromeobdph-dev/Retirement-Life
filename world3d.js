import * as THREE from './vendor/three.module.js';

(() => {
  'use strict';
  const view = document.getElementById('world3d');
  if (!view) return;
  const bridge = () => window.__STILLWATER_VIEW__ || null;
  let renderer, scene, camera, water, boat, line, float, hookedFish, targetRipple;
  let waterUniformTime = { value: 0 };
  let last = performance.now(), cameraYaw = 0, cameraZoom = 1;
  let dragging = false, pointerX = 0;
  const clock = new THREE.Clock();
  const fishMeshes = [], npcBoats = [], ripples = [], creatureMeshes = [];
  const mats = {};
  const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
  const mat = (color, roughness=.7, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
  const makeMesh = (geometry, material, parent=scene) => { const m=new THREE.Mesh(geometry,material); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m; };
  const sphere = (parent, color, scale, pos, roughness=.7) => { const m=makeMesh(new THREE.SphereGeometry(1,24,16),mat(color,roughness),parent);m.scale.set(...scale);m.position.set(...pos);return m; };
  const cylinder = (parent,color,r1,r2,h,pos,segments=12) => {const m=makeMesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat(color),parent);m.position.set(...pos);return m;};
  const rodBetween = (parent,a,b,r,color) => {const d=new THREE.Vector3().subVectors(b,a),m=makeMesh(new THREE.CylinderGeometry(r,r,d.length(),8),mat(color,.48),parent);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;};

  try {
    renderer = new THREE.WebGLRenderer({canvas:view,antialias:true,alpha:false,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.85));
    renderer.setSize(innerWidth,innerHeight,false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#b9d8d5');
    scene.fog = new THREE.Fog('#b9d8d5',62,145);
    camera = new THREE.PerspectiveCamera(43,innerWidth/innerHeight,.1,220);
    camera.position.set(0,8,13);

    scene.add(new THREE.HemisphereLight('#f2fbff','#78946c',2.25));
    const sun = new THREE.DirectionalLight('#fff3d9',3.6);
    sun.position.set(-24,34,-18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
    sun.shadow.camera.left=-42;sun.shadow.camera.right=42;sun.shadow.camera.top=42;sun.shadow.camera.bottom=-42;
    sun.shadow.bias=-.00018;scene.add(sun);

    const waterMaterial = new THREE.MeshPhysicalMaterial({color:'#48b9bd',roughness:.19,metalness:.025,clearcoat:1,clearcoatRoughness:.12,transparent:false,opacity:1,depthWrite:true});
    waterMaterial.onBeforeCompile = shader => {
      shader.uniforms.uTime = waterUniformTime;
      shader.vertexShader = shader.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;');
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        float waveA = sin(position.x * 0.24 + uTime * 0.75) * 0.075;
        float waveB = cos(position.y * 0.19 - uTime * 0.53) * 0.055;
        float waveC = sin((position.x + position.y) * 0.11 + uTime * 0.34) * 0.04;
        transformed.z += waveA + waveB + waveC;`);
    };
    waterMaterial.customProgramCacheKey=()=> 'stillwater-soft-waves-v1';
    water=makeMesh(new THREE.PlaneGeometry(130,130,120,120),waterMaterial);
    water.rotation.x=-Math.PI/2;water.position.y=-.22;water.receiveShadow=true;

    const seabed=makeMesh(new THREE.PlaneGeometry(130,130),mat('#a7b8a0',1));seabed.rotation.x=-Math.PI/2;seabed.position.y=-1.15;
    buildShore();
    buildDecor();
    boat=buildBoat('#e79a70','#f0c977',true);
    boat.position.set(0,.18,0);
    npcBoats.push(buildBoat('#d58b78','#ead09b',false));
    npcBoats[0].position.set(-12,.15,-10);npcBoats[0].rotation.y=.65;
    npcBoats.push(buildBoat('#8ba8c7','#f0dfb5',false));
    npcBoats[1].position.set(13,.15,-4);npcBoats[1].rotation.y=-.75;
    npcBoats.push(buildBoat('#b89bc4','#e8c98d',false));
    npcBoats[2].position.set(10,.15,13);npcBoats[2].rotation.y=2.3;
    buildFishSchools();
    buildFishingRig();
    buildRipples();
    buildSeaCreatures();

    view.addEventListener('pointerdown',e=>{dragging=true;pointerX=e.clientX;view.setPointerCapture?.(e.pointerId);});
    view.addEventListener('pointermove',e=>{if(!dragging)return;cameraYaw+=(e.clientX-pointerX)*.004;pointerX=e.clientX;});
    view.addEventListener('pointerup',()=>dragging=false);
    view.addEventListener('pointercancel',()=>dragging=false);
    view.addEventListener('wheel',e=>{cameraZoom=THREE.MathUtils.clamp(cameraZoom+e.deltaY*.001,.78,1.45);},{passive:true});
    window.addEventListener('resize',resize);
    window.__STILLWATER_3D__={active:true,engine:'Three.js',camera:'third-person'};
    renderer.setAnimationLoop(render);
  } catch (error) {
    console.error('Stillwater 3D could not start:',error);
    view.style.display='none';
    const fallback=document.getElementById('world');
    if(fallback)fallback.style.opacity='1';
    window.__STILLWATER_3D__={active:false,error:String(error)};
  }

  function resize(){if(!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false);}

  function organicBlob(parent,color,scale,pos,seed=1,roughness=.82){
    const geo=new THREE.SphereGeometry(1,32,24),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.045*Math.sin(x*7+seed)*Math.cos(y*5+seed*.7)+.025*Math.sin(z*11+seed*2);p.setXYZ(i,x*n,y*n,z*n);}
    geo.computeVertexNormals();const m=makeMesh(geo,mat(color,roughness),parent);m.scale.set(...scale);m.position.set(...pos);return m;
  }
  function taperedBranch(parent,a,b,r1,r2,color){const d=new THREE.Vector3().subVectors(b,a),m=makeMesh(new THREE.CylinderGeometry(r2,r1,d.length(),10),mat(color,.9),parent);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return m;}
  function buildShore(){
    const sand=mat('#e8d2a7',.92),grass=mat('#83b879',.96),grassLight=mat('#a3ca8c',.95),rock=mat('#9eaa9b',.88);
    const banks=[[-25,-22,12,10],[25,-22,12,10],[-27,21,12,10],[27,21,12,10],[-36,0,7,18],[36,0,7,18]];
    banks.forEach(([x,z,sx,sz],i)=>{
      const beach=makeMesh(new THREE.SphereGeometry(1,48,32),sand);beach.scale.set(sx,.9,sz);beach.position.set(x,-.12,z);
      const island=makeMesh(new THREE.SphereGeometry(1,36,20),grass);island.scale.set(sx*.87,.75,sz*.86);island.position.set(x,.26,z);
      for(let j=0;j<7;j++){const a=j/7*Math.PI*2;const r=.55+Math.random()*.25;const b=makeMesh(new THREE.SphereGeometry(.55+Math.random()*.35,20,14),rock);b.scale.set(1,.6,.8);b.position.set(x+Math.cos(a)*sx*.72,.12,z+Math.sin(a)*sz*.72);b.rotation.set(Math.random(),Math.random(),Math.random());}
      if(i%2===0){for(let j=0;j<5;j++)makeTree(x+(Math.random()-.5)*sx*1.2,z+(Math.random()-.5)*sz*1.2,.7+Math.random()*.55);}
    });
  }

  function makeTree(x,z,s){
    const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
    const greens=['#5f9e62','#70ad68','#83ba72','#9ac77d','#72a965'];
    taperedBranch(g,V(0,0,0),V(.08,2.25*s,0),.27*s,.12*s,'#80543a');
    taperedBranch(g,V(.02,1.05*s,0),V(-.68*s,2.35*s,.08*s),.12*s,.055*s,'#80543a');
    taperedBranch(g,V(.04,1.45*s,0),V(.72*s,2.65*s,-.06*s),.11*s,.045*s,'#80543a');
    taperedBranch(g,V(.06,1.8*s,0),V(.12*s,3.05*s,.05*s),.09*s,.035*s,'#80543a');
    const clusters=[[-.68,2.55,.04,.88,.9,.82],[-.25,3.0,.2,1,1.05,.9],[.45,2.72,-.12,.95,.92,.88],[.12,3.55,.05,1,1.05,.92],[-.55,3.45,-.18,.72,.78,.72],[.7,3.45,.16,.72,.8,.74],[0,4,-.1,.63,.65,.66]];
    clusters.forEach((v,i)=>organicBlob(g,greens[i%greens.length],[v[3]*s,v[4]*s,v[5]*s],[v[0]*s,v[1]*s,v[2]*s],i+Math.round(x*3)));
    for(let i=0;i<18;i++){const a=i*2.399,r=(.35+Math.random()*.75)*s,y=(2.65+Math.random()*1.2)*s;organicBlob(g,i%4===0?'#a6cf82':greens[i%greens.length],[.19*s,.13*s,.2*s],[Math.cos(a)*r,y,Math.sin(a)*r],i+33,.9);}
  }
  function buildDecor(){
    const reedMat=mat('#527f68'),flowerMat=mat('#f2e4c2');
    for(let i=0;i<46;i++){
      const side=i%4,along=(Math.random()-.5)*22;
      const x=side===0?-29+Math.random()*4:side===1?29-Math.random()*4:along;
      const z=side===2?-27+Math.random()*4:side===3?27-Math.random()*4:along;
      const stem=makeMesh(new THREE.CylinderGeometry(.025,.045,.8+Math.random()*.8,5),reedMat);stem.position.set(x,.35,z);stem.rotation.z=(Math.random()-.5)*.3;
      if(i%4===0){const bloom=makeMesh(new THREE.SphereGeometry(.12,8,8),flowerMat);bloom.position.set(x,.85,z);}
    }
    for(let i=0;i<22;i++){
      const rock=makeMesh(new THREE.SphereGeometry(.48+Math.random()*.45,24,18),mat(i%2?'#9da99c':'#b4b8a7'));
      const a=Math.random()*Math.PI*2,r=25+Math.random()*10;rock.position.set(Math.cos(a)*r,.05,Math.sin(a)*r);rock.scale.set(1,.55,.85);
    }
    for(let i=0;i<7;i++){
      const cloud=new THREE.Group();scene.add(cloud);
      const x=(i-3)*16,z=-38-Math.random()*13;
      for(let j=0;j<4;j++){const puff=makeMesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial({color:'#f6f3e9',roughness:1,transparent:true,opacity:.76}));puff.scale.set(2.8,1.15,1.5);puff.position.set((j-1.5)*1.8,17+(j%2)*.6,0);cloud.add(puff);}
      cloud.position.set(x,0,z);
    }
  }

  function buildBoat(shirt,hat,isPlayer){
    const g=new THREE.Group();scene.add(g);
    const wood=mat(isPlayer?'#8a5839':'#805a43',.42),trim=mat('#c89a62',.5),inside=mat('#e9d4a5',.68);
    const hullShape=new THREE.Shape();hullShape.moveTo(0,-2.2);hullShape.bezierCurveTo(1.2,-1.8,1.55,-.5,1.25,1.1);hullShape.quadraticCurveTo(.8,2.05,0,2.35);hullShape.quadraticCurveTo(-.8,2.05,-1.25,1.1);hullShape.bezierCurveTo(-1.55,-.5,-1.2,-1.8,0,-2.2);
    const hullGeo=new THREE.ExtrudeGeometry(hullShape,{depth:.72,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:.18,bevelThickness:.14,curveSegments:16});
    hullGeo.rotateX(-Math.PI/2);hullGeo.translate(0,.05,0);
    const hull=makeMesh(hullGeo,wood,g);hull.position.y=-.05;
    const floor=makeMesh(new THREE.BoxGeometry(1.75,.12,2.8),inside,g);floor.position.set(0,.42,.05);
    for(let i=0;i<5;i++){const plank=makeMesh(new THREE.BoxGeometry(1.55,.025,.36),trim,g);plank.position.set(0,.49,-.8+i*.42);}
    const seat=makeMesh(new THREE.BoxGeometry(1.45,.16,.4),wood,g);seat.position.set(0,.72,.3);
    const gunwale=makeMesh(new THREE.BoxGeometry(1.95,.16,3.35),trim,g);gunwale.position.set(0,.53,.02);gunwale.material=mat('#c18a54',.55);
    for(const side of [-1,1]){const rail=makeMesh(new THREE.BoxGeometry(.12,.2,2.9),wood,g);rail.position.set(side*.92,.62,.05);for(let j=0;j<3;j++){const rib=makeMesh(new THREE.BoxGeometry(.08,.3,.12),trim,g);rib.position.set(side*.91,.57,-1.05+j*1.05);}sphere(g,'#e8d7b2',[.13,.13,.18],[side*1.04,.48,1.1],.75);}
    for(let j=0;j<6;j++){const seam=makeMesh(new THREE.BoxGeometry(1.62,.012,.018),mat('#a8794c',.9),g);seam.position.set(0,.505,-1.15+j*.46);}
    sphere(g,'#e5b99b',[.19,.2,.17],[0,.82,.02],.88);
    sphere(g,shirt,[.43,.56,.34],[0,1.18,-.03],.84);sphere(g,'#f5dfbd',[.22,.12,.27],[0,1.48,-.17],.88);
    sphere(g,shirt,[.17,.3,.18],[-.39,1.2,-.04],.86);sphere(g,shirt,[.17,.3,.18],[.39,1.2,-.04],.86);
    taperedBranch(g,V(-.42,1.13,-.05),V(-.2,.9,-.35),.105,.075,'#f0c4a3');taperedBranch(g,V(.42,1.13,-.05),V(.2,.9,-.35),.105,.075,'#f0c4a3');
    sphere(g,'#f0c4a3',[.09,.09,.1],[-.2,.9,-.35],.86);sphere(g,'#f0c4a3',[.09,.09,.1],[.2,.9,-.35],.86);
    sphere(g,'#465a64',[.2,.16,.29],[-.22,.68,.25],.88);sphere(g,'#465a64',[.2,.16,.29],[.22,.68,.25],.88);
    sphere(g,'#5b4638',[.17,.09,.25],[-.22,.57,-.03],.9);sphere(g,'#5b4638',[.17,.09,.25],[.22,.57,-.03],.9);
    sphere(g,'#f0c4a3',[.31,.34,.3],[0,1.78,-.34],.86);sphere(g,'#76523f',[.32,.17,.31],[0,1.99,-.34],.9);
    sphere(g,'#fff8e9',[.055,.065,.035],[-.11,1.8,-.605],.45);sphere(g,'#fff8e9',[.055,.065,.035],[.11,1.8,-.605],.45);
    sphere(g,'#4b5148',[.026,.035,.02],[-.11,1.8,-.636],.35);sphere(g,'#4b5148',[.026,.035,.02],[.11,1.8,-.636],.35);
    const cap=sphere(g,hat,[.38,.13,.4],[0,2.02,-.38]);
    const brim=makeMesh(new THREE.CylinderGeometry(.35,.35,.065,32),mat(hat),g);brim.position.set(0,1.9,-.42);
    const rodStart=V(.32,1.55,-.05),rodEnd=V(.78,3.5,-1.35);
    rodBetween(g,rodStart,rodEnd,.045,'#5c4735');
    const reel=cylinder(g,'#b8a17a',.11,.11,.12,[.27,1.45,-.05],12);reel.rotation.z=Math.PI/2;
    g.userData={isPlayer,shirt,hat,rodEnd};
    return g;
  }

  function buildFishSchools(){
    const palette=['#e6bd76','#7eabb1','#d88d78','#a7a6c8','#82b39a','#d8c48a'];
    for(let i=0;i<24;i++){
      const g=new THREE.Group();scene.add(g);
      const c=palette[i%palette.length];
      const body=sphere(g,c,[.34,.19,.62],[0,0,0],.32);
      const tail=makeMesh(new THREE.ConeGeometry(.2,.32,5),mat(c,.5),g);tail.position.z=.55;tail.rotation.x=Math.PI/2;
      const fin=makeMesh(new THREE.ConeGeometry(.12,.32,3),mat('#eaf1dc'),g);fin.position.set(0,.17,-.04);fin.rotation.x=Math.PI;
      g.position.set((Math.random()-.5)*42,-.75,(Math.random()-.5)*38);
      g.userData={speed:(Math.random()-.5)*.8,phase:Math.random()*6.28,home:g.position.clone(),scale:.65+Math.random()*.75};
      g.scale.setScalar(g.userData.scale);fishMeshes.push(g);
    }
  }

  function buildFishingRig(){
    line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(0,0,0)]),new THREE.LineBasicMaterial({color:'#fff8e9',transparent:true,opacity:.92}));
    scene.add(line);
    float=makeMesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshStandardMaterial({color:'#f28d74',roughness:.32}),scene);float.visible=false;
    const white=mat('#f7e9ce');
    hookedFish=new THREE.Group();scene.add(hookedFish);
    hookedFish.userData.body=sphere(hookedFish,'#e5b66e',[.34,.18,.62],[0,0,0],.38);
    const tail=makeMesh(new THREE.ConeGeometry(.2,.32,5),mat('#e5b66e'),hookedFish);tail.position.z=.62;tail.rotation.x=Math.PI/2;
    sphere(hookedFish,'#fff5d8',[.07,.07,.07],[.2,.03,-.23]);
    hookedFish.visible=false;
    targetRipple=makeMesh(new THREE.TorusGeometry(.55,.035,6,48),new THREE.MeshBasicMaterial({color:'#f7fff1',transparent:true,opacity:.75}),scene);targetRipple.rotation.x=Math.PI/2;targetRipple.visible=false;
  }
  function buildRipples(){
    for(let i=0;i<12;i++){const r=makeMesh(new THREE.TorusGeometry(.35,.025,5,32),new THREE.MeshBasicMaterial({color:'#e9fbf2',transparent:true,opacity:.22}),scene);r.rotation.x=Math.PI/2;r.position.set((Math.random()-.5)*35,-.08,(Math.random()-.5)*34);r.userData={phase:Math.random()*6.28};ripples.push(r);}
  }
  function buildSeaCreatures(){
    const crab=new THREE.Group();scene.add(crab);
    sphere(crab,'#d87959',[.55,.2,.4],[0,0,0]);
    for(let i=0;i<6;i++){const side=i%2?1:-1,leg=rodBetween(crab,V(side*.25,-.03,(i-2.5)*.17),V(side*.75,-.1,(i-2.5)*.22),.055,'#bd684e');}
    crab.position.set(-13,-.55,10);creatureMeshes.push(crab);crab.userData.creature='crab';
    const turtle=new THREE.Group();scene.add(turtle);
    sphere(turtle,'#548c75',[.65,.22,.9],[0,0,0]);
    sphere(turtle,'#a0a66b',[.46,.12,.66],[0,.14,0]);
    sphere(turtle,'#7ea98a',[.2,.18,.22],[0,.08,-.88]);
    for(const [x,z] of [[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]])sphere(turtle,'#78a68a',[.25,.12,.34],[x,-.03,z]);
    turtle.position.set(13,-.58,10);creatureMeshes.push(turtle);turtle.userData.creature='turtle';
    const jelly=new THREE.Group();scene.add(jelly);
    const dome=makeMesh(new THREE.SphereGeometry(.48,20,14,0,Math.PI*2,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:'#b8b3e5',transparent:true,opacity:.7,roughness:.15,metalness:.08}),jelly);dome.position.y=.15;
    for(let i=0;i<6;i++){const t=rodBetween(jelly,V(Math.cos(i)*.24,0,Math.sin(i)*.24),V(Math.cos(i)*.35,-.8,Math.sin(i)*.35),.035,'#c4bce9');}
    jelly.position.set(0,-.2,-15);creatureMeshes.push(jelly);jelly.userData.creature='jelly';
    const dolphin=new THREE.Group();scene.add(dolphin);
    sphere(dolphin,'#829fb4',[.45,.35,1.25],[0,0,0]);
    const nose=makeMesh(new THREE.ConeGeometry(.24,.8,12),mat('#829fb4'),dolphin);nose.rotation.x=-Math.PI/2;nose.position.z=-1.25;
    dolphin.position.set(0,-.35,18);creatureMeshes.push(dolphin);dolphin.userData.creature='dolphin';
  }

  function worldPosition(x,y){return V((x-.5)*48,-.02,(y-.5)*40);}
  function render(){
    const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
    const api=bridge(),s=api?.state;
    waterUniformTime.value=now*.001;
    if(s&&boat){
      const p=worldPosition(s.boatX,s.boatY);
      boat.position.x=THREE.MathUtils.damp(boat.position.x,p.x,7,dt);
      boat.position.z=THREE.MathUtils.damp(boat.position.z,p.z,7,dt);
      boat.position.y=.16+Math.sin(now*.0024)*.035;
      boat.rotation.y=api.heading||0;
      const forward=V(Math.sin(boat.rotation.y),0,-Math.cos(boat.rotation.y));
      const right=V(Math.cos(boat.rotation.y),0,Math.sin(boat.rotation.y));
      const follow=boat.position.clone().addScaledVector(forward,-10*cameraZoom).add(V(0,6.4*cameraZoom,0)).addScaledVector(right,2.4);
      const look=boat.position.clone().addScaledVector(forward,3.8).add(V(0,1.05,0));
      const orbit=follow.clone().sub(look).applyAxisAngle(V(0,1,0),cameraYaw);
      camera.position.lerp(look.clone().add(orbit),1-Math.exp(-dt*3.5));
      camera.lookAt(look);
      updateFishing(s,api,now);
      const spot=s.spot;
      const colors={willow:'#3caeb5',coral:'#35b8b7',moon:'#567fae'};
      water.material.color.set(colors[spot]||colors.willow);
      scene.fog.color.set(spot==='moon'?'#aebfd2':'#b9d8d5');scene.background.set(spot==='moon'?'#aebfd2':'#b9d8d5');
      const unlocked=s.creaturesUnlocked||[];
      creatureMeshes.forEach(c=>{const id=c.userData.creature;c.visible=(id==='crab'&&unlocked.includes('crab'))||(id==='turtle'&&unlocked.includes('turtle'))||(id==='jelly'&&unlocked.includes('jelly'))||(id==='dolphin'&&unlocked.includes('dolphin'));c.rotation.y+=dt*.12;});
      fishMeshes.forEach(f=>{f.position.x+=f.userData.speed*dt;f.position.y=-.75+Math.sin(now*.0015+f.userData.phase)*.07;if(f.position.x>25)f.position.x=-25;if(f.position.x< -25)f.position.x=25;f.rotation.y=f.userData.speed>0?Math.PI:0;});
    }
    npcBoats.forEach((b,i)=>{b.position.y=.15+Math.sin(now*.0015+i)*.035;b.rotation.z=Math.sin(now*.001+i)*.012;});
    ripples.forEach((r,i)=>{const pulse=1+Math.sin(now*.0018+r.userData.phase)*.13;r.scale.setScalar(pulse);r.material.opacity=.1+(.12+Math.sin(now*.001+r.userData.phase)*.05);});
    renderer.render(scene,camera);
  }

  function updateFishing(s,api,now){
    const active=['casting','waiting','bite','reeling'].includes(s.castState);
    if(!active||!api.target){line.visible=false;float.visible=false;targetRipple.visible=false;hookedFish.visible=false;return;}
    const boatScreen=api.boatScreen||{x:innerWidth*.5,y:innerHeight*.62};
    const dx=(api.target.x-boatScreen.x)/innerWidth*48;
    const dz=(api.target.y-boatScreen.y)/innerHeight*40;
    const boatP=boat.position.clone();
    const start=boatP.clone().add(V(.6,2.4,-1.2));
    const end=boatP.clone().add(V(dx,-.1,dz));
    if(s.castState==='casting'){
      const t=Math.min(1,(now-api.castStartedAt)/520);end.lerpVectors(start,end,t);
    }
    const points=[start,start.clone().lerp(end,.5).add(V(0,.45,0)),end];
    line.geometry.dispose();line.geometry=new THREE.BufferGeometry().setFromPoints(points);line.visible=true;
    float.position.copy(end).add(V(0,.13,0));float.visible=s.castState!=='casting';
    float.position.y+=s.castState==='bite'?Math.abs(Math.sin(now*.018))*.35:Math.sin(now*.004)*.035;
    targetRipple.position.set(end.x,-.05,end.z);targetRipple.visible=true;targetRipple.scale.setScalar(1+Math.sin(now*.005)*.12);
    if(s.castState==='bite'||s.castState==='reeling'){
      hookedFish.visible=true;
      const t=s.castState==='reeling'?THREE.MathUtils.clamp((now-api.reelStartedAt)/1050,0,1):0;
      const p=end.clone().lerp(start,t*t*(3-2*t)).add(V(0,.38+Math.sin(now*.035)*.14,0));
      hookedFish.position.copy(p);hookedFish.rotation.y=Math.sin(now*.03)*.7;hookedFish.rotation.z=Math.sin(now*.04)*.3;
    }else hookedFish.visible=false;
  }
})();