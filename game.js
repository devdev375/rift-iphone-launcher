import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b8ce);
scene.fog = new THREE.Fog(0x91b8ce, 48, 145);
const camera = new THREE.PerspectiveCamera(68, innerWidth/innerHeight, .1, 220);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7)); renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd8efff,0x52634e,2.0));
const sun=new THREE.DirectionalLight(0xfff1d5,2.4);sun.position.set(-35,55,25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);

const mat=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const groundMat=mat(0x526d4e), rockMat=mat(0x66727a), wallMat=mat(0x89939a), roofMat=mat(0x394858), treeMat=mat(0x344d3b);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(190,190,40,40),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const water=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshStandardMaterial({color:0x397d9b,roughness:.35}));water.rotation.x=-Math.PI/2;water.position.y=-1.15;scene.add(water);

// rolling hills
for(let i=0;i<34;i++){const x=(Math.random()-.5)*150,z=(Math.random()-.5)*150;if(Math.hypot(x,z)<18)continue;const h=2+Math.random()*8;const hill=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),groundMat);hill.scale.set(8+Math.random()*12,h,8+Math.random()*12);hill.position.set(x,h*.35,z);hill.receiveShadow=true;scene.add(hill);}
// buildings
function building(x,z,w,d,h){const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),wallMat);b.position.set(x,h/2,z);b.castShadow=true;b.receiveShadow=true;scene.add(b);const roof=new THREE.Mesh(new THREE.BoxGeometry(w+0.5,.5,d+0.5),roofMat);roof.position.set(x,h+.2,z);roof.castShadow=true;scene.add(roof);const door=new THREE.Mesh(new THREE.BoxGeometry(1.2,2,.12),mat(0x34404b));door.position.set(x,1,z+d/2+.07);scene.add(door);}
building(-12,-15,10,8,5);building(13,-23,8,9,6);building(20,12,11,8,5);building(-22,17,9,10,4);
// trees
for(let i=0;i<95;i++){const x=(Math.random()-.5)*145,z=(Math.random()-.5)*145;if(Math.hypot(x,z)<13)continue;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,2.5,7),mat(0x5b4937));trunk.position.set(x,1.25,z);trunk.castShadow=true;scene.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.8+Math.random(),4+Math.random()*2,7),treeMat);crown.position.set(x,4,z);crown.castShadow=true;scene.add(crown);}
// rocks
for(let i=0;i<28;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1+Math.random()*2,0),rockMat);rock.position.set((Math.random()-.5)*130,.6,(Math.random()-.5)*130);rock.scale.y=.6;rock.castShadow=true;scene.add(rock);}

// player placeholder explorer
const player=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,.9,4,8),mat(0x243b50));body.position.y=1.15;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),mat(0xd2a783));head.position.y=2.05;head.castShadow=true;player.add(head);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.75,.8,.3),mat(0x16a5bd));pack.position.set(0,1.25,-.55);player.add(pack);
player.position.set(0,0,5);scene.add(player);

// crystals
const crystals=[];const crystalMat=new THREE.MeshStandardMaterial({color:0x51eaff,emissive:0x079bc7,emissiveIntensity:2,metalness:.3,roughness:.2});
for(let i=0;i<8;i++){const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.75),crystalMat);let a=i*Math.PI*2/8;gem.position.set(Math.cos(a)*(22+(i%2)*8),1.3,Math.sin(a)*(22+(i%2)*8));gem.castShadow=true;scene.add(gem);crystals.push(gem);}

// simple distant drone targets, purely arcade collectibles
const targets=[];
for(let i=0;i<5;i++){const g=new THREE.Group();const orb=new THREE.Mesh(new THREE.SphereGeometry(.65,16,12),new THREE.MeshStandardMaterial({color:0xffbd62,emissive:0x8b3900,emissiveIntensity:.7}));g.add(orb);const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.08,8,24),mat(0xffe0a2));g.add(ring);g.position.set((Math.random()-.5)*75,3+Math.random()*3,(Math.random()-.5)*75);scene.add(g);targets.push(g);}

let score=0,vy=0,onGround=true,joyX=0,joyY=0,drag=false,lastX=0,yaw=0,pitch=-.18;
const scoreEl=document.getElementById('score'),msg=document.getElementById('message');
function say(t){msg.textContent=t;clearTimeout(say.timer);say.timer=setTimeout(()=>msg.textContent='',1800)}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
const keys={};addEventListener('keydown',e=>keys[e.code]=true);addEventListener('keyup',e=>keys[e.code]=false);
const stick=document.getElementById('stick'),nub=document.getElementById('nub');
function stickMove(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),m=36;if(l>m){dx=dx/l*m;dy=dy/l*m}joyX=dx/m;joyY=dy/m;nub.style.transform=`translate(${dx}px,${dy}px)`}
stick.addEventListener('pointerdown',e=>{drag=true;stick.setPointerCapture(e.pointerId);stickMove(e)});stick.addEventListener('pointermove',e=>{if(drag)stickMove(e)});function stopStick(){drag=false;joyX=joyY=0;nub.style.transform=''}stick.addEventListener('pointerup',stopStick);stick.addEventListener('pointercancel',stopStick);
document.getElementById('jump').addEventListener('pointerdown',()=>{if(onGround){vy=8;onGround=false}});
document.getElementById('run').addEventListener('pointerdown',()=>say('Keep moving — explore the island!'));
addEventListener('pointerdown',e=>{if(e.target===renderer.domElement){lastX=e.clientX}});addEventListener('pointermove',e=>{if(e.buttons&&e.target===renderer.domElement){yaw-=(e.clientX-lastX)*.004;lastX=e.clientX}});
let t=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);t+=dt;
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joyY;
  const side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joyX;
  const speed=(keys.ShiftLeft?10:6)*dt;const dir=new THREE.Vector3(side,0,-forward);if(dir.length()>1)dir.normalize();dir.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);player.position.addScaledVector(dir,speed);
  player.position.x=THREE.MathUtils.clamp(player.position.x,-88,88);player.position.z=THREE.MathUtils.clamp(player.position.z,-88,88);
  if(forward||side)player.rotation.y=Math.atan2(dir.x,dir.z);
  vy-=19*dt;player.position.y+=vy*dt;if(player.position.y<=0){player.position.y=0;vy=0;onGround=true}
  crystals.forEach((g,i)=>{g.rotation.y+=dt*1.4;g.position.y=1.3+Math.sin(t*2+i)*.18;if(g.visible&&g.position.distanceTo(new THREE.Vector3(player.position.x,1,player.position.z))<2.2){g.visible=false;score++;scoreEl.textContent=score;say('RIFT crystal collected!');if(score===8)say('Island explorer complete!')}})
  targets.forEach((g,i)=>{g.position.y=3+Math.sin(t*1.7+i)*.7;g.rotation.y+=dt*.8});
  const target=new THREE.Vector3(player.position.x,player.position.y+2.1,player.position.z);const offset=new THREE.Vector3(Math.sin(yaw)*9,4.3,Math.cos(yaw)*9);camera.position.lerp(target.clone().add(offset),.12);camera.lookAt(target);
  renderer.render(scene,camera);
}
const clock=new THREE.Clock();animate();
setTimeout(()=>{document.getElementById('loading').style.display='none';say('Welcome to RIFT Island!')},900);
