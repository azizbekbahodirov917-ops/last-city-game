import './style.css';
import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87908a);
scene.fog = new THREE.FogExp2(0x87908a, 0.009);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
$('game').appendChild(renderer.domElement);

const ambient = new THREE.HemisphereLight(0xc8d7dc, 0x34362f, 1.25); scene.add(ambient);
const sun = new THREE.DirectionalLight(0xffdfbd, 2.4); sun.position.set(-25, 45, 28); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -48; sun.shadow.camera.right = 48; sun.shadow.camera.top = 48; sun.shadow.camera.bottom = -48; sun.shadow.bias = -0.0004; scene.add(sun);
const fill = new THREE.DirectionalLight(0xa6c8d6, 0.35); fill.position.set(30, 12, -30); scene.add(fill);
const mat = (color, roughness = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const groundMat = mat(0x505751); const roadMat = mat(0x343b3a); const concrete = [0x666d68,0x777b74,0x595f5c,0x827d70].map(c=>mat(c));
const darkWindow = mat(0x242f31, .45, { metalness: .18 }); const warmWindow = mat(0xd29b67, .5, { emissive: 0x54351c, emissiveIntensity: .28 });
const world = new THREE.Group(); scene.add(world);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(150,150), groundMat); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; world.add(floor);
const road = new THREE.Mesh(new THREE.PlaneGeometry(150, 11), roadMat); road.rotation.x=-Math.PI/2; road.position.y=.012; road.receiveShadow=true; world.add(road);
const road2 = road.clone(); road2.rotation.z=Math.PI/2; road2.scale.set(1,1,1); road2.position.y=.014; world.add(road2);
const laneMat=mat(0xc4a981,.8,{emissive:0x493a25,emissiveIntensity:.12});
for(let i=-65;i<70;i+=10){const stripe=new THREE.Mesh(new THREE.PlaneGeometry(3,.13),laneMat);stripe.rotation.x=-Math.PI/2;stripe.position.set(i,.03,0);world.add(stripe);const stripe2=new THREE.Mesh(new THREE.PlaneGeometry(3,.13),laneMat);stripe2.rotation.x=-Math.PI/2;stripe2.position.set(0,.031,i);world.add(stripe2);}

const obstacles=[]; const nodes=[]; const zombies=[]; const decor=[];
function box(parent, size, material, pos, cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.position.set(...pos);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;}
function addBuilding(x,z,w,d,h,seed){
  const group=new THREE.Group(); group.position.set(x,0,z); world.add(group);
  const building=box(group,[w,h,d],concrete[(seed*7)%concrete.length],[0,h/2,0]);
  // Flat roof ledges, broken parapet and rows of dark windows.
  box(group,[w+.5,.25,d+.5],concrete[(seed*7)%concrete.length],[0,h+.08,0]);
  const cols=Math.max(2,Math.floor(w/2.5)), rows=Math.max(2,Math.floor(h/2.8));
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const wx=-w/2+(c+.5)*w/cols, wy=1.4+r*2.7;
    if(wy>h-1||((c*7+r*3+seed)%9===0))continue;
    const window=box(group,[Math.min(1.05,w/cols*.48),1.25,.045,],[((c+r+seed)%7===0)?warmWindow:darkWindow],[wx,wy,d/2+.028],false);
    if((c+r+seed)%5===0)box(group,[.08,1.3,.07],mat(0x444946),[wx,wy,d/2+.07],false);
  }
  // occasional side windows
  if(seed%2===0)for(let r=0;r<Math.floor(h/3);r++)for(let c=0;c<Math.max(1,Math.floor(d/3));c++)box(group,[.04,1.2,.9],darkWindow,[w/2+.025,1.5+r*2.7,-d/2+(c+.5)*d/Math.max(1,Math.floor(d/3))],false);
  if(seed%3===0){box(group,[.08,h*.6,.08],mat(0x4c504c),[w*.28,h*.7,0]);box(group,[w*.22,.08,.08],mat(0x4c504c),[w*.2,h*.85,0]);}
  obstacles.push({x,z,rx:w/2+.35,rz:d/2+.35});
}
// Deliberate empty streets create navigable lanes through the procedural blocks.
let seed=17; const rand=()=>{seed=(seed*9301+49297)%233280;return seed/233280;};
for(let gx=-3;gx<=3;gx++)for(let gz=-3;gz<=3;gz++){
  if(Math.abs(gx)<=1&&Math.abs(gz)<=1)continue;
  const x=gx*19+(rand()-.5)*3,z=gz*19+(rand()-.5)*3,w=8+rand()*5,d=8+rand()*5,h=9+rand()*23;
  addBuilding(x,z,w,d,h,Math.floor(rand()*10));
}
// Rubble, abandoned cars, street lamps, and the extraction mast.
const rubbleMat=[mat(0x77766d),mat(0x545b58),mat(0x8c8170)];
for(let i=0;i<48;i++){const x=(rand()-.5)*120,z=(rand()-.5)*120;if(Math.abs(x)<8||Math.abs(z)<8)continue;const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+rand()*.65,0),rubbleMat[i%3]);r.position.set(x,.35,z);r.rotation.set(rand()*2,rand()*3,rand()*2);r.scale.y=.5+rand();r.castShadow=true;r.receiveShadow=true;world.add(r);}
const carMats=[mat(0x59645f,.55,{metalness:.25}),mat(0x7d5140,.55,{metalness:.2}),mat(0x42494e,.5,{metalness:.3})];
for(let i=0;i<12;i++){const x=(rand()-.5)*90,z=(rand()-.5)*90;if(Math.abs(x)<9&&Math.abs(z)<9)continue;const car=new THREE.Group();car.position.set(x,.35,z);car.rotation.y=rand()*Math.PI;world.add(car);box(car,[3.5,.9,1.7],carMats[i%3],[0,.25,0]);box(car,[2.1,.8,1.5],carMats[i%3],[0,1.05,0]);for(const wx of [-1.15,1.15])for(const wz of [-.9,.9]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,.22,10),mat(0x202323));wheel.rotation.z=Math.PI/2;wheel.position.set(wx,.1,wz);wheel.castShadow=true;car.add(wheel);}obstacles.push({x,z,rx:2.1,rz:1.25});}
// A cold-blue beacon marks the escape point, visible through the fog.
const beacon=new THREE.Group();beacon.position.set(56,0,-56);world.add(beacon);
const beaconBase=new THREE.Mesh(new THREE.CylinderGeometry(1.5,2,.55,8),mat(0x545d59));beaconBase.position.y=.28;beaconBase.castShadow=true;beacon.add(beaconBase);
const beaconPole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,10,8),mat(0x78827b,.65,{metalness:.35}));beaconPole.position.y=5;beaconPole.castShadow=true;beacon.add(beaconPole);
const beaconLight=new THREE.PointLight(0x63d2d3,0,24);beaconLight.position.y=10;beacon.add(beaconLight);
const beaconBulb=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),mat(0x55d4d4,.3,{emissive:0x21cccc,emissiveIntensity:1}));beaconBulb.position.y=10;beacon.add(beaconBulb);
const beaconRing=new THREE.Mesh(new THREE.TorusGeometry(2.4,.07,6,24),mat(0x62d2cf,.4,{emissive:0x1caeaa,emissiveIntensity:.7}));beaconRing.rotation.x=Math.PI/2;beaconRing.position.y=.45;beacon.add(beaconRing);

const player=new THREE.Group();world.add(player);
const bodyMat=mat(0x343e3b), coatMat=mat(0x6e4939), skinMat=mat(0xc2916d), gearMat=mat(0x252c2b);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.62,4,8),coatMat);torso.position.y=1.23;torso.castShadow=true;player.add(torso);
const chest=new THREE.Mesh(new THREE.BoxGeometry(.8,.35,.48),bodyMat);chest.position.set(0,1.35,-.06);chest.castShadow=true;player.add(chest);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),skinMat);head.position.set(0,1.98,-.02);head.castShadow=true;player.add(head);
const hood=new THREE.Mesh(new THREE.SphereGeometry(.29,12,8,0,Math.PI*2,0,Math.PI*.57),gearMat);hood.position.set(0,2.01,-.05);hood.castShadow=true;player.add(hood);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.44,.55,.23),gearMat);pack.position.set(0,1.35,.35);pack.castShadow=true;player.add(pack);
const limbs=[];for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.5,3,6),coatMat);arm.position.set(side*.51,1.27,-.04);arm.rotation.z=side*-.12;arm.castShadow=true;player.add(arm);limbs.push(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,3,6),bodyMat);leg.position.set(side*.21,.48,0);leg.castShadow=true;player.add(leg);limbs.push(leg);}
player.position.set(0,0,0);

const resourceMats={water:mat(0x67c7d7,.4,{emissive:0x175b62,emissiveIntensity:.35}),food:mat(0xd9b35d,.65,{emissive:0x634918,emissiveIntensity:.22}),scrap:mat(0xc3916c,.55,{metalness:.35,emissive:0x49301c,emissiveIntensity:.2}),wood:mat(0xa89068),med:mat(0xe57a68,.5,{emissive:0x681b19,emissiveIntensity:.3})};
function makeNode(type,x,z){const g=new THREE.Group();g.position.set(x,0,z);world.add(g);let mesh;
  if(type==='water'){mesh=new THREE.Mesh(new THREE.CylinderGeometry(.28,.34,.7,8),resourceMats.water);mesh.position.y=.45;mesh.rotation.z=.06;}
  else if(type==='food'){mesh=new THREE.Mesh(new THREE.BoxGeometry(.7,.55,.55),resourceMats.food);mesh.position.y=.35;}
  else if(type==='scrap'){mesh=new THREE.Mesh(new THREE.DodecahedronGeometry(.42,0),resourceMats.scrap);mesh.position.y=.42;mesh.rotation.set(.3,.4,.2);}
  else if(type==='wood'){mesh=new THREE.Mesh(new THREE.CylinderGeometry(.13,.16,1.3,7),resourceMats.wood);mesh.position.y=.18;mesh.rotation.z=Math.PI/2;}
  else {mesh=new THREE.Mesh(new THREE.BoxGeometry(.42,.4,.34),resourceMats.med);mesh.position.y=.32;}
  mesh.castShadow=true;g.add(mesh);const halo=new THREE.Mesh(new THREE.TorusGeometry(.45,.025,5,20),new THREE.MeshBasicMaterial({color:type==='water'?0x71d2db:type==='scrap'?0xe3a475:0xd9bd76,transparent:true,opacity:.6}));halo.rotation.x=Math.PI/2;halo.position.y=.07;g.add(halo);
  nodes.push({group:g,type,baseY:mesh.position.y,mesh,phase:rand()*6.28});
}
const nodeTypes=['water','food','scrap','wood','scrap','water','food','wood','scrap','med'];
for(let i=0;i<34;i++){let x,z,tries=0;do{x=(rand()-.5)*110;z=(rand()-.5)*110;tries++;}while(tries<30&&(Math.hypot(x,z)<8||obstacles.some(o=>Math.abs(x-o.x)<o.rx+1&&Math.abs(z-o.z)<o.rz+1)));makeNode(nodeTypes[i%nodeTypes.length],x,z);}

const zombieMats=[mat(0x68776d),mat(0x777a68),mat(0x596a64)];
function spawnZombie(x,z){const g=new THREE.Group();g.position.set(x,0,z);world.add(g);const shade=zombieMats[Math.floor(rand()*zombieMats.length)];const torsoZ=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.62,4,7),shade);torsoZ.position.y=1.15;torsoZ.castShadow=true;g.add(torsoZ);const headZ=new THREE.Mesh(new THREE.SphereGeometry(.25,10,8),mat(0x87907a));headZ.position.set(0,1.83,-.06);headZ.castShadow=true;g.add(headZ);for(const s of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.52,3,6),shade);arm.position.set(s*.48,1.15,-.17);arm.rotation.z=s*.48;arm.castShadow=true;g.add(arm);}const eyeMat=new THREE.MeshBasicMaterial({color:0xe75d43});for(const s of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,6,6),eyeMat);eye.position.set(s*.09,1.87,-.285);g.add(eye);}const zed={group:g,hp:3,speed:1.0+rand()*.35,attackTimer:rand(),phase:rand()*6.28,alive:true};zombies.push(zed);return zed;}
for(let i=0;i<7;i++){const a=rand()*Math.PI*2,r=15+rand()*16;spawnZombie(Math.cos(a)*r,Math.sin(a)*r);}

const state={running:false,ended:false,health:100,hunger:100,thirst:100,water:0,food:0,med:1,scrap:0,wood:0,day:1,time:8*60,elapsed:0,kills:0,attackCooldown:0,damageCooldown:0,toastTimer:0,selected:1};
const keys={};let yaw=0,pitch=.23,cameraDistance=8,nearNode=null,last=performance.now(),moveBlend=0;
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
function setToast(text){$('toast').textContent=text;$('toast').classList.add('show');state.toastTimer=2.1;}
function updateHud(){for(const key of ['health','hunger','thirst']){$(`${key}-fill`).style.width=`${state[key]}%`;$(`${key}-value`).textContent=Math.ceil(state[key]);}
  $('water-count').textContent=state.water;$('food-count').textContent=state.food;$('med-count').textContent=state.med;$('scrap-count').textContent=state.scrap;$('wood-count').textContent=state.wood;
  $('scrap-progress').textContent=`SCRAP ${Math.min(state.scrap,5)} / 5`;$('day-progress').textContent=`NIGHT ${Math.min(state.day,3)} / 3`;
  $('objective-copy').innerHTML=state.scrap<5?'Scavenge <strong>5 scrap</strong> to repair the radio. Survive until night 3.':state.day<3?'Radio fixed. Survive until <strong>night 3</strong>, then reach the signal mast.':'Radio fixed. Reach the <strong>signal mast</strong> in the northeast and press E.';
  $('clock').textContent=`DAY ${String(state.day).padStart(2,'0')} · ${String(Math.floor(state.time/60)).padStart(2,'0')}:${String(Math.floor(state.time%60)).padStart(2,'0')}`;
  const threat=state.day>=3?'CRITICAL':state.day>=2?'ELEVATED':'LOW';$('threat-text').textContent=`THREAT LEVEL: ${threat}`;
  $('coords').textContent=`SECTOR ${String(Math.floor((player.position.x+75)/15)).padStart(2,'0')} · ${String(Math.floor((player.position.z+75)/15)).padStart(2,'0')}`;
  document.querySelectorAll('.slot').forEach(el=>el.classList.toggle('active',Number(el.dataset.slot)===state.selected));
}
function useItem(slot){if(slot===1){if(!state.water)return setToast('NO WATER IN YOUR FIELD KIT');state.water--;state.thirst=clamp(state.thirst+42,0,100);setToast('WATER CONSUMED · THIRST RESTORED');}
  if(slot===2){if(!state.food)return setToast('NO RATIONS IN YOUR FIELD KIT');state.food--;state.hunger=clamp(state.hunger+38,0,100);setToast('RATION CONSUMED · HUNGER RESTORED');}
  if(slot===3){if(!state.med)return setToast('NO MEDKITS LEFT');if(state.health>=96)return setToast('YOU ARE ALREADY IN GOOD SHAPE');state.med--;state.health=clamp(state.health+55,0,100);setToast('MEDKIT USED · WOUNDS PATCHED');}updateHud();}
function nearestNode(){let best=null,dist=2.35;for(const n of nodes){const d=Math.hypot(n.group.position.x-player.position.x,n.group.position.z-player.position.z);if(d<dist){dist=d;best=n;}}return best;}
function interact(){if(!state.running||state.ended)return;
  if(nearNode){const n=nearNode;const idx=nodes.indexOf(n);if(idx>=0)nodes.splice(idx,1);world.remove(n.group);state[n.type]++;const label={water:'CLEAN WATER',food:'CANNED RATIONS',scrap:'SCRAP METAL',wood:'WOOD',med:'MEDKIT'}[n.type];setToast(`SCAVENGED · ${label} +1`);updateHud();return;}
  const d=Math.hypot(player.position.x-beacon.position.x,player.position.z-beacon.position.z);
  if(d<4){if(state.scrap<5){setToast(`RADIO NEEDS ${5-state.scrap} MORE SCRAP`);return;}if(state.day<3){setToast('SIGNAL IS TOO WEAK · SURVIVE UNTIL NIGHT 3');return;}finish(true);}
}
function blocked(x,z){return obstacles.some(o=>Math.abs(x-o.x)<o.rx+.48&&Math.abs(z-o.z)<o.rz+.48);}
function attack(){if(!state.running||state.ended||state.attackCooldown>0)return;state.attackCooldown=.58;let target=null,dist=2.5;for(const z of zombies){if(!z.alive)continue;const d=Math.hypot(z.group.position.x-player.position.x,z.group.position.z-player.position.z);if(d<dist){dist=d;target=z;}}
  player.rotation.y=yaw; if(target){target.hp--;target.group.rotation.x=.15;if(target.hp<=0){target.alive=false;world.remove(target.group);state.kills++;if(rand()<.38){makeNode(rand()<.5?'scrap':'food',target.group.position.x,target.group.position.z);}setToast('INFECTED ELIMINATED');}else setToast('HIT · KEEP MOVING');}else setToast('SWING MISSED · THEY ARE CLOSE');}
function damage(amount){state.health=clamp(state.health-amount,0,100);$('damage-flash').style.opacity='.8';setTimeout(()=>$('damage-flash').style.opacity='0',140);if(state.health<=0)finish(false);updateHud();}
function finish(won){if(state.ended)return;state.ended=true;state.running=false;$('end-screen').classList.remove('hidden');$('end-kicker').textContent=won?'SIGNAL ACQUIRED':'NO SIGNAL';$('end-title').textContent=won?'YOU MADE IT OUT.':'THE CITY GOT YOU.';$('end-copy').textContent=won?'The city fades behind you. You are still alive.':'Your signal went quiet. The city keeps what it takes.';$('end-stats').innerHTML=`<span>${state.day} DAYS SURVIVED</span><span>${state.kills} INFECTED</span><span>${state.scrap} SCRAP</span>`;}
function movePlayer(dt){let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);const len=Math.hypot(f,s);if(len){f/=len;s/=len;const speed=(keys.ShiftLeft||keys.ShiftRight?7.2:4.7);const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*speed*dt,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*s)*speed*dt;const nx=clamp(player.position.x+dx,-72,72),nz=clamp(player.position.z+dz,-72,72);if(!blocked(nx,player.position.z))player.position.x=nx;if(!blocked(player.position.x,nz))player.position.z=nz;player.rotation.y=Math.atan2(dx,-dz);moveBlend=Math.min(1,moveBlend+dt*8);}else moveBlend=Math.max(0,moveBlend-dt*7);
  const bob=Math.sin(state.elapsed*12)*.045*moveBlend;torso.position.y=1.23+bob;head.position.y=1.98+bob;pack.position.y=1.35+bob;}
function updateZombies(dt){for(const z of zombies){if(!z.alive)continue;const dx=player.position.x-z.group.position.x,dz=player.position.z-z.group.position.z,d=Math.hypot(dx,dz);if(d<27){const nx=z.group.position.x+(dx/(d||1))*z.speed*dt,nz=z.group.position.z+(dz/(d||1))*z.speed*dt;if(!blocked(nx,z.group.position.z))z.group.position.x=nx;if(!blocked(z.group.position.x,nz))z.group.position.z=nz;z.group.rotation.y=Math.atan2(dx,-dz);z.group.position.y=Math.sin(state.elapsed*4+z.phase)*.025;
      if(d<1.45&&z.attackTimer<=0){z.attackTimer=1.25;damage(8+state.day*2);setToast('BITTEN · KEEP YOUR DISTANCE');}}
    z.attackTimer-=dt;}}
function updateCamera(dt){const target=new THREE.Vector3(player.position.x,1.3,player.position.z);const horiz=Math.cos(pitch)*cameraDistance;const desired=new THREE.Vector3(target.x+Math.sin(yaw)*horiz,target.y+Math.sin(pitch)*cameraDistance+1.15,target.z+Math.cos(yaw)*horiz);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target);}
function updateDay(dt){state.time+=dt*6.8;if(state.time>=24*60){state.time-=24*60;state.day++;setToast(`DAY ${String(state.day).padStart(2,'0')} · THE DEAD ARE CLOSER`);}
  const hour=state.time/60;const night=hour<6||hour>19;const sunHeight=Math.sin((hour-6)/12*Math.PI);sun.position.set(-25,Math.max(5,sunHeight*45),28);sun.intensity=night?.12:2.4;ambient.intensity=night?.32:1.25;fill.intensity=night?.12:.35;
  const sky=night?new THREE.Color(0x151d27):new THREE.Color(0x87908a);scene.background.copy(sky);scene.fog.color.copy(sky);scene.fog.density=night?.015:.009;beaconLight.intensity=(state.scrap>=5&&state.day>=3)?(night?38:14):0;beaconRing.rotation.z+=dt*.4;
  if(night&&Math.floor(state.elapsed/18)>Math.floor((state.elapsed-dt)/18)&&zombies.filter(z=>z.alive).length<18){const a=rand()*Math.PI*2,r=24+rand()*13;spawnZombie(clamp(player.position.x+Math.cos(a)*r,-70,70),clamp(player.position.z+Math.sin(a)*r,-70,70));}
}
function tick(now){requestAnimationFrame(tick);const dt=Math.min((now-last)/1000,.05);last=now;if(state.running&&!state.ended){state.elapsed+=dt;state.attackCooldown=Math.max(0,state.attackCooldown-dt);state.damageCooldown=Math.max(0,state.damageCooldown-dt);state.toastTimer-=dt;if(state.toastTimer<=0)$('toast').classList.remove('show');
    state.hunger=clamp(state.hunger-dt*.24,0,100);state.thirst=clamp(state.thirst-dt*.38,0,100);if(state.hunger<=0||state.thirst<=0){state.damageCooldown-=dt;if(state.damageCooldown<=0){state.damageCooldown=1.8;damage(2);}}
    movePlayer(dt);updateZombies(dt);updateDay(dt);for(const n of nodes){n.mesh.position.y=n.baseY+Math.sin(state.elapsed*2+n.phase)*.08;n.mesh.rotation.y+=dt*.35;}
    nearNode=nearestNode();const bd=Math.hypot(player.position.x-beacon.position.x,player.position.z-beacon.position.z);if(nearNode){$('prompt-text').textContent=`SCAVENGE ${nearNode.type.toUpperCase()}`;$('prompt').classList.remove('hidden');}else if(bd<4){$('prompt-text').textContent='ACTIVATE THE SIGNAL';$('prompt').classList.remove('hidden');}else $('prompt').classList.add('hidden');
    updateHud();}
  updateCamera(dt);renderer.render(scene,camera);}

let dragging=false,px=0,py=0;renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;px=e.clientX;py=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});renderer.domElement.addEventListener('pointermove',e=>{if(!dragging||!state.running)return;yaw-=(e.clientX-px)*.004;pitch=clamp(pitch+(e.clientY-py)*.003,-.12,.68);px=e.clientX;py=e.clientY;});renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('wheel',e=>{cameraDistance=clamp(cameraDistance+Math.sign(e.deltaY)*.7,5,12);},{passive:true});
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='KeyE')interact();if(e.code==='KeyF'||e.code==='Space')attack();if(e.code==='Digit1'||e.code==='Digit2'||e.code==='Digit3'){state.selected=Number(e.code.slice(-1));useItem(state.selected);}if(e.code==='Escape'&&state.running){setToast('KEEP MOVING · THERE IS NO PAUSE IN THE CITY');}});window.addEventListener('keyup',e=>keys[e.code]=false);window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
function startGame(){state.running=true;$('start-screen').classList.add('hidden');last=performance.now();setToast('FIND SCRAP · WATCH YOUR SIX');}
$('start-button').addEventListener('click',startGame);$('restart-button').addEventListener('click',()=>location.reload());
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));});
updateHud();requestAnimationFrame(()=>{$('loading').classList.add('done');setTimeout(()=>$('loading').remove(),450);});requestAnimationFrame(tick);
