(()=>{
"use strict";
const canvas=document.querySelector("#game"),menu=document.querySelector("#menu"),hud=document.querySelector("#hud"),overlay=document.querySelector("#overlay");
let THREE,scene,camera,renderer,hero,clock,playing=false,world=0,parts=0,keys={},mouseDown=false,dragX=0,dragY=0,yaw=Math.PI/2,pitch=.48,camDist=12,velY=0,onGround=true,paused=false,worldGroup,collectibles=[],platforms=[],goal,portalParts=[],heroParts={},soundOn=true,nextLevel=false,toastTimer=0,ambientPoints=null,ambientBase=null,ambientPhase=null;
const names=["CIRCUITO CENTRAL","JUNGLA DIGITAL","CIUDAD NEÓN","OCÉANO DE CRISTAL","FÁBRICA DE JUGUETES"];
const worlds=[
 {sky:0x9acde5,fog:0x9acde5,ground:0x58785d,path:0xb8b09a,accent:0x42c8d8,emissive:0x087d93,kind:"circuit"},
 {sky:0x9abf91,fog:0x9abf91,ground:0x426b43,path:0x9a8055,accent:0x8be08b,emissive:0x236b35,kind:"jungle"},
 {sky:0x282c4c,fog:0x45406f,ground:0x252a3b,path:0x4b4d63,accent:0xff69c8,emissive:0xd32994,kind:"city"},
 {sky:0x8acbd4,fog:0x8acbd4,ground:0xc2b68e,path:0xd8cda7,accent:0x67f2ed,emissive:0x20bfc9,kind:"ocean"},
 {sky:0xd6a66f,fog:0xd6a66f,ground:0x76513b,path:0xc98d55,accent:0xffca53,emissive:0xe98725,kind:"factory"}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gameKeyCodes=new Set(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space","ShiftLeft","ShiftRight","KeyQ","KeyC"]);
function clearControls(){keys=Object.create(null);mouseDown=false;}
function toast(t){const el=document.querySelector("#toast");if(!el)return;el.textContent=t;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200)}
function loadThree(){return new Promise((ok,no)=>{if(window.THREE)return ok(window.THREE);const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js";s.onload=()=>window.THREE?ok(window.THREE):no(Error("Three.js no se ha iniciado."));s.onerror=()=>no(Error("No se pudo cargar el motor 3D. Comprueba la conexión a Internet."));document.head.appendChild(s)})}
function mat(color,rough=.72,metal=.02,emissive=0,glow=0){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:glow})}
function textured(color,detail,repeat=14){const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");x.fillStyle="#"+color.toString(16).padStart(6,"0");x.fillRect(0,0,256,256);for(let i=0;i<2300;i++){const a=.025+Math.random()*.12;x.fillStyle="rgba(255,255,255,"+a+")";const r=Math.random()*2.2;x.fillRect(Math.random()*256,Math.random()*256,r,r)}for(let i=0;i<420;i++){x.fillStyle="rgba(0,0,0,"+(Math.random()*.1)+")";x.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*4,1+Math.random()*4)}const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeat,repeat);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.92,metalness:0})}
function add(parent,obj){parent.add(obj);obj.castShadow=true;obj.receiveShadow=true;return obj}
function box(parent,x,y,z,w,h,d,material,bevel=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);return add(parent,m)}
function sphere(parent,x,y,z,rx,ry,rz,material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),material);m.position.set(x,y,z);m.scale.set(rx,ry,rz);return add(parent,m)}
function cylinder(parent,x,y,z,rt,rb,h,material,segments=16){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);return add(parent,m)}
function cone(parent,x,y,z,r,h,material,segments=9){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,segments),material);m.position.set(x,y,z);return add(parent,m)}
function torus(parent,x,y,z,r,t,material,rotY=0){const m=new THREE.Mesh(new THREE.TorusGeometry(r,t,14,56),material);m.position.set(x,y,z);m.rotation.y=rotY;return add(parent,m)}
function clearWorld(){if(worldGroup)scene.remove(worldGroup);worldGroup=new THREE.Group();scene.add(worldGroup);collectibles=[];platforms=[];portalParts=[];ambientPoints=null;ambientBase=null;ambientPhase=null}
function makePath(cfg){
 const pts=[new THREE.Vector3(-43,0,0),new THREE.Vector3(-30,0,0),new THREE.Vector3(-17,0,1.5),new THREE.Vector3(-4,0,2),new THREE.Vector3(10,0,-1),new THREE.Vector3(25,0,-.5),new THREE.Vector3(42,0,0)];
 const curve=new THREE.CatmullRomCurve3(pts),verts=[],uv=[],indices=[],steps=160,width=2.5;
 for(let i=0;i<=steps;i++){const p=curve.getPointAt(i/steps),t=curve.getTangentAt(i/steps),side=new THREE.Vector3(-t.z,0,t.x).normalize();for(const s of [-1,1]){verts.push(p.x+side.x*width,p.y+.035,p.z+side.z*width);uv.push(i/steps*18,(s+1)/2)}if(i<steps){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const mesh=new THREE.Mesh(g,textured(cfg.path,0,8));worldGroup.add(mesh);mesh.receiveShadow=true;
 const edgeMat=mat(cfg.accent,.35,.3,cfg.emissive,.2);
 for(const side of [-1,1]){const edgePts=[];for(let i=0;i<=steps;i+=3){const p=curve.getPointAt(i/steps),t=curve.getTangentAt(i/steps);edgePts.push(new THREE.Vector3(p.x-t.z*width*side,.09,p.z+t.x*width*side))}const edge=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts),100,.045,7,false),edgeMat);worldGroup.add(edge)}
}
function makeTree(x,z,scale,leafColor,style){
 const trunk=mat(style==="jungle"?0x60432f:0x6a5139,.93),leaf=mat(leafColor,.88),g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);worldGroup.add(g);
 cylinder(g,0,1.15,0,.24,.34,2.3,trunk,10);
 if(style==="jungle"){for(let i=0;i<6;i++){const a=i*Math.PI/3;const l=cone(g,Math.cos(a)*.45,2.5,Math.sin(a)*.45,.8,2.2,leaf,7);l.rotation.z=Math.cos(a)*-.48;l.rotation.x=Math.sin(a)*.48} sphere(g,0,3.3,0,1.25,.95,1.2,leaf)}
 else {sphere(g,0,2.65,0,1.05,.95,1.05,leaf);sphere(g,-.65,2.35,.1,.7,.65,.7,leaf);sphere(g,.62,2.4,-.08,.72,.68,.72,leaf)}
}
function makeCrystal(x,y,z,size,color){const g=new THREE.Group();g.position.set(x,y,z);worldGroup.add(g);const crystal=mat(color,.18,.32,color,.48);const c=new THREE.Mesh(new THREE.OctahedronGeometry(size,0),crystal);c.scale.y=1.8;c.rotation.set(.15,.3,.2);add(g,c);const base=cylinder(g,0,-size*.8,0,size*.38,size*.55,size*.35,mat(0x667c85,.55,.3),7);return g}
function makeBuilding(x,z,h,w,color){const g=new THREE.Group();g.position.set(x,0,z);worldGroup.add(g);const body=mat(color,.58,.2),glass=mat(0x91a9cd,.22,.52),lit=mat(0xffc875,.28,.22,0xff9a42,.45);box(g,0,h/2,0,w,h,w,body);for(let y=1.2;y<h-.5;y+=1.35){for(let s of [-1,1]){box(g,s*w*.22,y,w*.505,w*.22,.72,.035,glass);box(g,s*w*.22,y+.4,w*.505,.05,.04,.04,lit)}}box(g,0,h+.25,0,w*.35,.5,w*.35,mat(0x4a4b67,.3,.6));}
function makeGear(x,z,r,color){const g=new THREE.Group();g.position.set(x,.35,z);worldGroup.add(g);const metal=mat(color,.3,.72);const disk=cylinder(g,0,0,0,r*.78,r*.78,.24,metal,12);disk.rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i*Math.PI/5;const tooth=box(g,Math.cos(a)*r*.9,0,Math.sin(a)*r*.9,r*.35,.27,r*.23,metal);tooth.rotation.y=-a}torus(g,0,.15,0,r*.38,.08,mat(0xffdf8a,.25,.6));}
function decorateWorld(cfg){
 const groundMat=textured(cfg.ground,0,18);const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;worldGroup.add(ground);
 makePath(cfg);
 const rockMat=mat(cfg.kind==="ocean"?0x8a9b91:cfg.kind==="city"?0x3e455d:0x68735d,.92);
 for(let i=0;i<32;i++){const x=((i*37)%87)-43,z=((i*19)%28)-14;if(Math.abs(z)<4.4&&x>-40&&x<40)continue;const s=.35+((i*13)%10)/13;const r=sphere(worldGroup,x,s*.42,z,s*1.1,s*.75,s,rockMat);r.rotation.set(i*.3,i*.8,i*.21)}
 if(cfg.kind==="circuit"){
  const treeColors=[0x4d9864,0x71aa68,0x3d8565];for(let i=0;i<16;i++){const x=-39+(i*17%78),z=(i%2?1:-1)*(7+(i*7%12));makeTree(x,z,.72+(i%4)*.13,treeColors[i%3],"round")}
  for(let i=0;i<10;i++){const x=-36+i*8,z=i%2?6.2:-6.2;const p=new THREE.Group();p.position.set(x,0,z);worldGroup.add(p);cylinder(p,0,1.25,0,.32,.5,2.5,mat(0x71899a,.36,.72),10);torus(p,0,2.05,0,.55,.11,mat(cfg.accent,.22,.4,cfg.emissive,.75));sphere(p,0,2.65,0,.3,.3,.3,mat(0xffffff,.16,.2,cfg.accent,.9))}
  for(let i=0;i<5;i++){const x=-30+i*15;makeBuilding(x, i%2?14:-15,5+(i%3)*2,2.2,0x778da0)}
 }else if(cfg.kind==="jungle"){
  for(let i=0;i<24;i++){const x=-42+(i*23%84),z=(i%2?1:-1)*(7+(i*11%14));makeTree(x,z,1.15+(i%5)*.24,[0x2d7645,0x43894b,0x5c9b50][i%3],"jungle")}
  const vine=mat(0x397d42,.9);for(let i=0;i<12;i++){const x=-38+i*7,z=i%2?5.7:-5.7;const v=new THREE.Mesh(new THREE.CatmullRomCurve3([new THREE.Vector3(x,4,z),new THREE.Vector3(x+1,3,z),new THREE.Vector3(x+.2,1.7,z+.5)]).getPoints(18).length?new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x,4,z),new THREE.Vector3(x+1,3,z),new THREE.Vector3(x+.2,1.7,z+.5)]),24,.055,6,false):new THREE.BoxGeometry(),vine);worldGroup.add(v)}
 }else if(cfg.kind==="city"){
  for(let i=0;i<16;i++){const x=-43+i*5.7;makeBuilding(x, i%2?11:-12,8+(i*7%13),3.2,[0x41445f,0x343a56,0x55516f][i%3])}
  for(let i=0;i<18;i++){const x=-40+(i*11%80),z=(i%2?1:-1)*(6+(i*3%4));const pole=cylinder(worldGroup,x,2.2,z,.09,.13,4.4,mat(0x6b7896,.28,.72));sphere(worldGroup,x,4.5,z,.24,.24,.24,mat(0xff80d2,.2,.1,0xff3ab4,1.3))}
  for(let i=0;i<22;i++){const x=-40+(i*17%80),z=(i%2?1:-1)*(8+(i*5%7));sphere(worldGroup,x,7+(i%4)*1.8,z,.055,.055,.055,mat(0xa6c9ff,.1,.2,0x779bff,1.8))}
 }else if(cfg.kind==="ocean"){
  const waterMat=new THREE.MeshStandardMaterial({color:0x32aebc,roughness:.2,metalness:.18,transparent:true,opacity:.58});const water=new THREE.Mesh(new THREE.PlaneGeometry(160,160),waterMat);water.rotation.x=-Math.PI/2;water.position.y=-.34;worldGroup.add(water);
  for(let i=0;i<24;i++){const x=-42+(i*19%84),z=(i%2?1:-1)*(7+(i*13%16));makeCrystal(x,.1,z,1+(i%4)*.45,[0x54d9de,0x7cebe3,0x76aee8][i%3])}
  const coral=mat(0xf18a7d,.48,.08);for(let i=0;i<16;i++){const x=-40+i*5,z=i%2?6.2:-6.2;for(let b=0;b<3;b++){const branch=cylinder(worldGroup,x+b*.22,.5,z,.11,.17,1.2,coral,7);branch.rotation.z=(b-1)*.38}}
  for(let i=0;i<12;i++){const x=-38+i*7,z=i%2?12:-13;const rock=sphere(worldGroup,x,.5,z,2,.75,1.6,mat(0x7d9d9a,.93));rock.rotation.y=i}
 }else{
  const wood=textured(0x91613d,0,10);for(let i=0;i<14;i++){const x=-42+i*6.4;box(worldGroup,x,.18,7.2,3.4,.36,2,wood);box(worldGroup,x,.18,-7.2,3.4,.36,2,wood)}
  for(let i=0;i<9;i++){const x=-35+i*9,z=i%2?6.1:-6.1;makeGear(x,z,1.15+(i%3)*.25,[0xffbd51,0xd78a4c,0x75b4b1][i%3])}
  for(let i=0;i<12;i++){const x=-40+(i*17%80),z=(i%2?1:-1)*(9+(i*7%7));const c=box(worldGroup,x,1.2,z,2.2,2.4,2.2,mat([0xd76b51,0x5c94cb,0xe6b84f,0x6eaa78][i%4],.48,.08));c.rotation.y=i*.4;box(worldGroup,x,2.45,z,2.4,.18,2.4,mat(0xf0d4a0,.62,.03))}
 }
}
function scatterGrass(){
 if(world!==0&&world!==1)return;
 const count=120,geometry=new THREE.ConeGeometry(.055,.62,5);geometry.translate(0,.31,0);
 const palettes=world===1?[0x327b42,0x4c9850]:[0x4e8d55,0x78a567];
 const meshes=palettes.map(color=>{const mesh=new THREE.InstancedMesh(geometry,mat(color,.98),count);mesh.castShadow=false;mesh.receiveShadow=false;worldGroup.add(mesh);return mesh});
 const dummy=new THREE.Object3D();
 for(let i=0;i<count*2;i++){
  const x=-46+Math.random()*92,z=(Math.random()<.5?-1:1)*(4.7+Math.random()*13.5);
  dummy.position.set(x,0,z);dummy.rotation.set((Math.random()-.5)*.12,Math.random()*Math.PI*2,(Math.random()-.5)*.12);
  const h=.55+Math.random()*.95;dummy.scale.set(.65+Math.random()*.55,h,.65+Math.random()*.55);dummy.updateMatrix();
  meshes[i%2].setMatrixAt(Math.floor(i/2),dummy.matrix);
 }
 meshes.forEach(m=>m.instanceMatrix.needsUpdate=true);
}
function createAmbient(){
 const count=world===2?125:world===3?100:75;
 const positions=new Float32Array(count*3);ambientBase=new Float32Array(count*3);ambientPhase=new Float32Array(count);
 for(let i=0;i<count;i++){
  const k=i*3;const x=-45+Math.random()*90,y=.4+Math.random()*7.2,z=-16+Math.random()*32;
  positions[k]=ambientBase[k]=x;positions[k+1]=ambientBase[k+1]=y;positions[k+2]=ambientBase[k+2]=z;ambientPhase[i]=Math.random()*Math.PI*2;
 }
 const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
 const canvas=document.createElement("canvas");canvas.width=canvas.height=64;const ctx=canvas.getContext("2d");const gradient=ctx.createRadialGradient(32,32,0,32,32,31);gradient.addColorStop(0,"rgba(255,255,255,1)");gradient.addColorStop(.24,"rgba(255,255,255,.72)");gradient.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
 const texture=new THREE.CanvasTexture(canvas),cfg=worlds[world];
 const material=new THREE.PointsMaterial({color:cfg.accent,size:world===2 ? .24 : .19,map:texture,transparent:true,opacity:.52,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
 ambientPoints=new THREE.Points(geometry,material);worldGroup.add(ambientPoints);
}
function createPlatform(x,y,z,w=4.2,d=4.2){
 const m=world===2?mat(0x474763,.3,.45):world===3?mat(0x91d9d5,.24,.3,0x3aafb0,.16):mat(worlds[world].accent,.36,.25);
 const p=box(worldGroup,x,y-.22,z,w,.44,d,m);const top=box(worldGroup,x,y+.015,z,w-.16,.08,d-.16,mat(world===1?0x789f5d:world===4?0xf3cb83:0xd6e5e8,.78,.04));platforms.push({x,z,w,d,top:y+.055});
 for(const dx of [-1,1])for(const dz of [-1,1])cylinder(worldGroup,x+dx*(w/2-.28),y-.52,z+dz*(d/2-.28),.11,.16,.62,mat(0x44576a,.38,.42),8);
}
function makeCollectible(x,z,index){
 const g=new THREE.Group();g.position.set(x,1.65,z);worldGroup.add(g);
 const ring=torus(g,0,0,0,.58,.09,mat(0xffe6a1,.17,.55,0xffb52b,.85));
 const core=sphere(g,0,0,0,.3,.3,.3,mat(0xffffff,.12,.25,0xffd33f,1.2));
 const halo=torus(g,0,0,0,.83,.025,mat(worlds[world].accent,.18,.25,worlds[world].emissive,.8));halo.rotation.x=Math.PI/2;
 const light=new THREE.PointLight(0xffd16b,1.25,4);g.add(light);
 collectibles.push({group:g,ring,core,halo,baseY:1.65,phase:index*.9,active:true});
}
function buildPortal(){
 const g=new THREE.Group();g.position.set(39,0,0);worldGroup.add(g);
 cylinder(g,0,.18,0,2.1,2.35,.34,mat(world===3?0x9ac9c6:0x586579,.36,.5),48);
 const base=torus(g,0,.38,0,1.9,.13,mat(worlds[world].accent,.2,.45,worlds[world].emissive,.65));base.rotation.x=Math.PI/2;
 const ring=torus(g,0,2.2,0,1.55,.18,mat(0xe4fdff,.16,.35,worlds[world].accent,1.1),Math.PI/2);portalParts.push(ring);
 const inner=torus(g,0,2.2,0,1.28,.045,mat(0xffffff,.15,.1,worlds[world].emissive,1.5),Math.PI/2);portalParts.push(inner);
 const disk=new THREE.Mesh(new THREE.CircleGeometry(1.34,48),new THREE.MeshBasicMaterial({color:worlds[world].accent,transparent:true,opacity:.17,side:THREE.DoubleSide}));disk.position.set(0,2.2,0);disk.rotation.y=Math.PI/2;g.add(disk);portalParts.push(disk);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;const s=sphere(g,Math.cos(a)*1.8,2.2+Math.sin(a)*1.8,0,.09,.09,.09,mat(0xffffff,.15,.1,worlds[world].accent,1.6));portalParts.push(s)}
 goal=new THREE.Vector3(39,1.2,0);
}
function updateCamera(dt=0,snap=false){
 const target=new THREE.Vector3(hero.position.x,hero.position.y+1.55,hero.position.z);
 const horizontal=camDist*Math.cos(pitch);
 const desired=new THREE.Vector3(
  hero.position.x-Math.sin(yaw)*horizontal,
  hero.position.y+1.55+Math.sin(pitch)*camDist,
  hero.position.z-Math.cos(yaw)*horizontal
 );
 if(snap)camera.position.copy(desired);
 else camera.position.lerp(desired,1-Math.exp(-18*Math.max(dt,0)));
 camera.lookAt(target);
}
function buildWorld(){
 clearWorld();const cfg=worlds[world];scene.background=new THREE.Color(cfg.sky);scene.fog=new THREE.Fog(cfg.fog,48,125);
 const groundBase=mat(cfg.ground,.94);decorateWorld(cfg);scatterGrass();createAmbient();
 const props=[[-19,1.1,3.8,4.4],[-5,1.5,-3.9,4.2],[9,1.05,4.1,4.3],[23,1.7,-3.8,4.5]];
 props.forEach(p=>createPlatform(p[0],p[1],p[2],p[3],p[3]));
 for(let i=0;i<5;i++){const x=-29+i*14.1,z=[0,.8,1.2,-.5,0][i];makeCollectible(x,z,i)}
 buildPortal();hero.position.set(-42,0,0);hero.rotation.set(0,Math.PI/2,0);velY=0;onGround=true;yaw=Math.PI/2;pitch=.48;camDist=12;parts=0;keys={};updateCamera(1,true);
 document.querySelector("#worldName").textContent="MUNDO "+(world+1)+" / 5 · "+names[world];document.querySelector("#worldIcon").src="assets/worlds/"+["circuitos","jungla","neon","oceano","fabrica"][world]+".svg";document.querySelector("#objective").textContent="Encuentra los 5 núcleos y activa el portal.";document.querySelector("#count").textContent="0";document.querySelector("#countMax").textContent="5";
}
function capsule(parent,r,len,material){const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,5,10),material);return add(parent,m)}
function createHero(){
 hero=new THREE.Group();scene.add(hero);heroParts={};
 const skin=mat(0xeab994,.82),hair=mat(0x49332b,.94),jacket=mat(0x1689c8,.58,.05),jacketLight=mat(0x53c6e8,.5,.08),pants=mat(0x26374d,.82),shoe=mat(0xf3f5f7,.48,.04),sole=mat(0x26394b,.72),gold=mat(0xffc64a,.4,.18),eye=mat(0x172b3b,.3,.02),white=mat(0xffffff,.3);
 const torso=capsule(hero,.39,.66,jacket);torso.position.y=1.22;torso.scale.set(1,.98,.82);
 const neck=cylinder(hero,0,1.72,0,.14,.15,.25,skin,12);
 const head=sphere(hero,0,2.03,0,.37,.43,.34,skin);
 const cap=sphere(hero,0,2.32,-.035,.39,.23,.38,hair);
 const fringe=sphere(hero,0,2.24,.25,.3,.12,.16,hair);
 for(const x of [-.135,.135]){sphere(hero,x,2.055,.302,.048,.062,.025,white);sphere(hero,x,2.055,.327,.025,.038,.016,eye)}
 sphere(hero,0,1.965,.357,.045,.045,.04,skin);
 for(const x of [-.37,.37])sphere(hero,x,2.04,0,.075,.105,.07,skin);
 const backpack=box(hero,0,1.26,-.37,.49,.59,.28,gold);backpack.rotation.x=-.07;
 box(hero,-.29,1.26,-.12,.09,.48,.12,jacketLight);box(hero,.29,1.26,-.12,.09,.48,.12,jacketLight);
 box(hero,0,1.39,.326,.065,.37,jacketLight);
 const badge=cylinder(hero,.22,1.42,.335,.09,.09,.035,gold,12);badge.rotation.x=Math.PI/2;
 for(const side of [-1,1]){
  const arm=new THREE.Group();arm.position.set(side*.47,1.48,0);hero.add(arm);heroParts[side<0?"leftArm":"rightArm"]=arm;
  const upper=capsule(arm,.145,.49,jacket);upper.position.y=-.31;const hand=sphere(arm,0,-.68,.02,.14,.15,.14,skin);
  const leg=new THREE.Group();leg.position.set(side*.2,.82,0);hero.add(leg);heroParts[side<0?"leftLeg":"rightLeg"]=leg;
  const thigh=capsule(leg,.17,.47,pants);thigh.position.y=-.31;
  const foot=sphere(leg,0,-.68,.12,.2,.13,.32,shoe);box(leg,0,-.77,.16,.35,.07,.45,sole);
  box(leg,0,-.68,.36,.14,.035,.04,jacketLight);
 }
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.65,32),new THREE.MeshBasicMaterial({color:0x12212b,transparent:true,opacity:.22,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;hero.add(shadow);heroParts.shadow=shadow;
}
function init(){
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,220);
 scene.add(new THREE.HemisphereLight(0xeaf6ff,0x53604d,1.45));scene.add(new THREE.AmbientLight(0xffffff,.22));
 const sun=new THREE.DirectionalLight(0xfff0d7,2.45);sun.position.set(-24,38,-18);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-48;sun.shadow.camera.right=48;sun.shadow.camera.top=48;sun.shadow.camera.bottom=-48;sun.shadow.bias=-.00015;scene.add(sun);
 const rim=new THREE.DirectionalLight(0x8edfff,.65);rim.position.set(20,12,25);scene.add(rim);
 createHero();clock=new THREE.Clock();buildWorld();
 window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
 canvas.addEventListener("contextmenu",e=>{e.preventDefault();e.stopPropagation()});
 canvas.addEventListener("dragstart",e=>e.preventDefault());
 canvas.addEventListener("pointerdown",e=>{if(e.button===2){e.preventDefault();return;}clearControls();mouseDown=true;dragX=e.clientX;dragY=e.clientY;canvas.setPointerCapture?.(e.pointerId)});
 window.addEventListener("pointerup",()=>mouseDown=false);window.addEventListener("pointercancel",()=>mouseDown=false);window.addEventListener("pointermove",e=>{if(mouseDown&&playing&&!paused){yaw-=(e.clientX-dragX)*.0055;pitch=clamp(pitch+(e.clientY-dragY)*.005, .30, 1.05);dragX=e.clientX;dragY=e.clientY}});
 canvas.addEventListener("wheel",e=>{camDist=clamp(camDist+e.deltaY*.008,8,17)},{passive:true});
 document.addEventListener("contextmenu",e=>{if(playing){e.preventDefault();e.stopPropagation()}});
 window.addEventListener("keydown",e=>{if(e.code==="Escape"&&playing){paused=!paused;clearControls();overlay.style.display=paused?"grid":"none";document.querySelector("#overKicker").textContent="PAUSA";document.querySelector("#overTitle").textContent="Respira un momento";document.querySelector("#overText").textContent="Tu aventura seguirá aquí.";document.querySelector("#resume").textContent="CONTINUAR";document.querySelector("#resume").style.display="inline-block";nextLevel=false;return;}if(!playing||paused||!gameKeyCodes.has(e.code))return;keys[e.code]=true;if(e.code==="Space"||e.code.startsWith("Arrow"))e.preventDefault();},true);
 window.addEventListener("keyup",e=>{if(gameKeyCodes.has(e.code)){delete keys[e.code];if(e.code==="Space"||e.code.startsWith("Arrow"))e.preventDefault();}},true);
 window.addEventListener("blur",clearControls);window.addEventListener("focus",clearControls);window.addEventListener("pagehide",clearControls);document.addEventListener("visibilitychange",()=>{if(document.hidden)clearControls()});
 document.querySelector("#play").onclick=()=>{playing=true;menu.style.display="none";hud.style.display="block";buildWorld()};
 document.querySelector("#fullscreen").onclick=()=>document.documentElement.requestFullscreen?.();
 document.querySelector("#resume").onclick=()=>{if(nextLevel){nextLevel=false;paused=false;clearControls();overlay.style.display="none";document.querySelector("#resume").textContent="CONTINUAR";buildWorld()}else{paused=false;clearControls();overlay.style.display="none"}};
 document.querySelector("#restart").onclick=()=>{world=0;paused=false;nextLevel=false;overlay.style.display="none";document.querySelector("#resume").textContent="CONTINUAR";buildWorld()};
 document.querySelector("#mute").onclick=()=>{soundOn=!soundOn;toast(soundOn?"Sonido activado":"Sonido desactivado")};
 document.querySelector("#fullHud").onclick=()=>document.documentElement.requestFullscreen?.();
 animate();
}
function update(dt){
 const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
 const moving=playing&&!paused&&(forward!==0||side!==0);let speed=(keys.ShiftLeft||keys.ShiftRight?12.5:8.2)*(keys.KeyQ?1.8:1);
 let len=Math.hypot(forward,side)||1;const f=forward/len,s=side/len;
 const dx=(Math.sin(yaw)*f-Math.cos(yaw)*s)*speed*dt,dz=(Math.cos(yaw)*f+Math.sin(yaw)*s)*speed*dt;
 if(moving){hero.position.x=clamp(hero.position.x+dx,-47,47);hero.position.z=clamp(hero.position.z+dz,-30,30);hero.rotation.y=Math.atan2(dx,dz);const swing=Math.sin(clock.elapsedTime*10)*.62*(keys.KeyQ?1.35:1);heroParts.leftLeg.rotation.x=swing;heroParts.rightLeg.rotation.x=-swing;heroParts.leftArm.rotation.x=-swing*.75;heroParts.rightArm.rotation.x=swing*.75}else{for(const k of ["leftLeg","rightLeg","leftArm","rightArm"])heroParts[k].rotation.x+=(0-heroParts[k].rotation.x)*Math.min(1,dt*9)}
 const oldY=hero.position.y;if(keys.Space&&onGround){velY=9.4;onGround=false}velY-=22*dt;hero.position.y+=velY*dt;
 if(velY<=0){let landed=false;for(const p of platforms){if(oldY>=p.top-.08&&hero.position.y<=p.top&&Math.abs(hero.position.x-p.x)<p.w/2+.24&&Math.abs(hero.position.z-p.z)<p.d/2+.24){hero.position.y=p.top;velY=0;onGround=true;landed=true;break}}if(!landed&&hero.position.y<=0){hero.position.y=0;velY=0;onGround=true}}
 if(keys.KeyC){yaw=Math.PI/2;pitch=.48;camDist=12;keys.KeyC=false}
 for(const c of collectibles){if(c.active){c.group.rotation.y+=dt*.85;c.ring.rotation.x+=dt*.7;c.halo.rotation.z-=dt*.8;c.group.position.y=c.baseY+Math.sin(clock.elapsedTime*2+c.phase)*.18;if(hero.position.distanceTo(c.group.position)<1.9){c.active=false;c.group.visible=false;parts++;document.querySelector("#count").textContent=String(parts);toast("Núcleo conseguido · "+parts+"/5")}}}
 if(parts===5&&hero.position.distanceTo(goal)<3.1){paused=true;nextLevel=true;overlay.style.display="grid";document.querySelector("#overKicker").textContent="PORTAL ACTIVADO";document.querySelector("#overTitle").textContent=world===4?"¡Mundos completados!":"¡Mundo superado!";document.querySelector("#overText").textContent=world===4?"Has recorrido los cinco mundos. ¡Gran aventura!":"El siguiente mundo te espera: "+names[world+1];document.querySelector("#resume").textContent=world===4?"VOLVER A EMPEZAR":"SIGUIENTE MUNDO";document.querySelector("#resume").style.display=world===4?"none":"inline-block";if(world===4){document.querySelector("#restart").textContent="REPETIR AVENTURA"}else{world++}}
}
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(playing&&!paused)update(dt);
 if(playing){for(const p of portalParts){p.rotation.y+=dt*.45}if(ambientPoints){const a=ambientPoints.geometry.attributes.position.array;for(let i=0;i<ambientPhase.length;i++){const k=i*3,phase=ambientPhase[i],t=clock.elapsedTime*.55+phase;a[k]=ambientBase[k]+Math.sin(t*.7)*.22;a[k+1]=world===3 ? .35+((ambientBase[k+1]+clock.elapsedTime*.58)%7.5) : ambientBase[k+1]+Math.sin(t)*.32;a[k+2]=ambientBase[k+2]+Math.cos(t*.8)*.2}ambientPoints.geometry.attributes.position.needsUpdate=true}updateCamera(dt);renderer.render(scene,camera)}
 else renderer.render(scene,camera);
}
loadThree().then(t=>{THREE=t;init()}).catch(e=>{const b=document.createElement("div");b.style.cssText="position:fixed;inset:auto 16px 16px;background:#fff0ee;color:#7a261b;padding:18px;border-radius:16px;z-index:99;font:16px system-ui";b.textContent=e.message;document.body.appendChild(b)});
})();