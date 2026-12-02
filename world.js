import * as THREE from './vendor/three.module.js';
import {PEOPLE} from './data.js';
const C={grass:0x7dbb72,grass2:0x8fb56b,sand:0xead6ab,path:0xf1e6cd,road:0x91aaa4,wood:0xb58a60,leaf:0x73aa80,dark:0x315b56};
export function createWorld(host,onSelect){
const scene=new THREE.Scene();scene.background=new THREE.Color(0xb9e2e2);scene.fog=new THREE.Fog(0xb9e2e2,65,150);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.setClearColor(0xb9e2e2);host.append(renderer.domElement);
const canvas=renderer.domElement;canvas.setAttribute('aria-label','Interactive 3D island. Use the resident buttons below for keyboard access.');
const camera=new THREE.OrthographicCamera(-20,20,15,-15,.1,180);
const ambient=new THREE.HemisphereLight(0xfffae9,0x729d8e,1.9);scene.add(ambient);const sun=new THREE.DirectionalLight(0xfff5df,2.4);sun.position.set(-18,35,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:85});sun.shadow.normalBias=.04;sun.shadow.bias=-.00015;scene.add(sun);
const mats=new Map();function mat(color){if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.9,metalness:0}));return mats.get(color)}
function mesh(geo,color,parent=scene,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(w,h,d,color,x,y,z,parent=scene){return mesh(new THREE.BoxGeometry(w,h,d),color,parent,x,y,z)}
function ball(r,color,x,y,z,parent=scene,detail=1){return mesh(new THREE.IcosahedronGeometry(r,detail),color,parent,x,y,z)}
function cyl(rt,rb,h,color,x,y,z,parent=scene,n=12){return mesh(new THREE.CylinderGeometry(rt,rb,h,n),color,parent,x,y,z)}
function line(points,color,parent=scene){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color}));parent.add(l);return l}
function group(x=0,y=0,z=0,parent=scene){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}
const island=group();cyl(13.1,13.6,.65,C.sand,0,-.6,0,island,64);cyl(12.55,13.1,.42,C.grass,0,-.13,0,island,64);cyl(13.8,14.2,.08,0xa8d8d7,0,-.94,0,island,64);
const sea=box(400,.1,400,0xb9e2e2,0,-1.05,0);sea.receiveShadow=false;sea.material=new THREE.MeshBasicMaterial({color:0xb9e2e2,toneMapped:false});
// A walkable-looking network of stone paths, a plaza and planted garden beds.
box(19,.07,2.0,C.path,0,.12,-1.7);box(2,.07,18,C.path,3,.13,0);box(11,.08,7.5,0xe3dfc9,-1.5,.1,2.5);box(4,.08,8,C.path,-6,.1,-4);
for(let i=-9;i<10;i+=1.15){box(.03,.01,1.8,0xded4bf,i,.165,-1.7)}for(let z=-8;z<9;z+=1.15)box(1.8,.01,.03,0xded4bf,3,.175,z);
for(let x=-6;x<4;x+=1.5)for(let z=-.5;z<6;z+=1.5){box(.025,.01,1.4,0xd2d1bb,x,.15,z);box(1.4,.01,.025,0xd2d1bb,x,.15,z)}
function tree(x,z,scale=1,color=C.leaf){const g=group(x,0,z);cyl(.1,.16,1.5,0x9b8264,0,.7,0,g,6);ball(.85,color,0,1.85,0,g,0);ball(.55,color,.35,2.4,0,g,0);g.scale.setScalar(scale);return g}
const treeCoords=[[-10,3,1.15],[-9,6,.9],[-7,8,1.2],[-2,9,1],[2,10,1.1],[6,8,.85],[9,5,1.2],[10,0,1],[9,-4,1.2],[6,-9,.9],[1,-10,1],[-4,-9,1.15],[-9,-5,1.2],[-10,-1,.8]];treeCoords.forEach(([x,z,s],i)=>tree(x,z,s,[0x78aa7e,0x98b985,0xe4b8b2,0xa4b1b9][i%4]));
function flower(x,z,color=0xe9a1b1,parent=scene){cyl(.02,.025,.25,0x608c58,x,.25,z,parent,4);ball(.1,color,x,.42,z,parent,0);ball(.06,0xf0cc61,x,.47,z,parent,0)}
for(let i=0;i<3;i++){box(3.4,.13,.85,0x9d805d,-.7,.18,-5-i*1.25);for(let j=0;j<6;j++)flower(-2.1+j*.55,-5-i*1.25,[0xf0c75e,0xf1a5ad,0xc0aed3][i]);}
const random=(i)=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n)};
for(let i=0;i<55;i++){const a=random(i)*Math.PI*2,r=9.2+random(i+100)*2.8;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x-3)<1.4||Math.abs(z+1.7)<1.3)continue;box(.04,.15,.04,0x769a64,x,.22,z);box(.04,.19,.04,0x83a16c,x+.13,.24,z+.06);if(i%3===0)flower(x+.2,z,0xf0e3a4)}
function house(x,z,w,d,color,roofColor,rotation=0){const g=group(x,0,z);g.rotation.y=rotation;box(w+.2,.28,d+.2,0xd6cdb6,0,.18,0,g);box(w,2.5,d,color,0,1.5,0,g);box(w+.2,.15,d+.2,0xfff5df,0,2.65,0,g);
const roof=new THREE.BufferGeometry();const a=w/2+.25,b=d/2+.25;const verts=[-a,0,-b,a,0,-b,0,1.3,-b, -a,0,b,0,1.3,b,a,0,b, -a,0,-b,0,1.3,-b,0,1.3,b,-a,0,-b,0,1.3,b,-a,0,b, a,0,-b,a,0,b,0,1.3,b,a,0,-b,0,1.3,b,0,1.3,-b];roof.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roof.computeVertexNormals();const roofMesh=mesh(roof,roofColor,g,0,2.75,0);roofMesh.material=new THREE.MeshStandardMaterial({color:roofColor,roughness:.9,side:THREE.DoubleSide});box(.35,.8,.35,roofColor,w*.25,3.5,-d*.2,g);
for(let xx of [-w*.28,w*.28])for(let yy of [1.1,2.0]){box(.65,.64,.07,0xfff8e5,xx,yy,d/2+.035,g);box(.46,.44,.08,0x9dc8c9,xx,yy,d/2+.08,g);box(.045,.5,.02,0xfff8e5,xx,yy,d/2+.13,g);box(.5,.04,.02,0xfff8e5,xx,yy,d/2+.13,g)}box(.5,1,.1,0x607f73,0,.78,d/2+.06,g);box(.7,.1,.55,0xc8bca0,0,.3,d/2+.25,g);for(const side of [-1,1])for(const zz of [-d*.25,d*.25]){box(.08,.7,.6,0xfff6dd,side*(w/2+.025),1.9,zz,g);box(.09,.5,.4,0x9dc8c9,side*(w/2+.05),1.9,zz,g);}
for(const xx of [-w*.28,w*.28]){for(const side of [-1,1])box(.15,.68,.09,roofColor,xx+side*.42,2,d/2+.08,g);box(.75,.18,.26,0xb48760,xx,1.6,d/2+.15,g);for(let f=0;f<3;f++)ball(.085,[0xec9a9a,0xf2c65c,0xc4add4][f],xx-.22+f*.22,1.8,d/2+.18,g,0);}
ball(.045,0xd7bb73,.15,.84,d/2+.14,g);box(w+.3,.1,.12,0xf8edce,0,2.72,d/2+.15,g);
// Roof tile seams follow the pitched roof, instead of flat painted lines.
for(let j=1;j<5;j++){const u=j/5;const xx=a*(1-u),yy=2.77+1.3*u;for(const sign of [-1,1])line([[sign*xx,yy,-b],[sign*xx,yy,b]],roofColor,g);}
return g}
house(-6.8,-7.4,3.1,2.6,0xf3d7a0,0xc98261);house(3.8,-8.0,3.2,2.6,0xe5d5bd,0x82a5a1);house(7.6,-5,2.7,2.7,0xc8d5bd,0xa897b7,-Math.PI/2);house(8.2,-.9,2.6,2.6,0xf1c8b7,0xc79e58,-Math.PI/2);
// Café striped awning and terrace.
box(3.3,.12,2.2,0xc6a77f,-6.6,.21,-4.5);for(let i=0;i<8;i++)box(.4,.13,1.4,i%2?0xf5edda:0x669f92,-8+i*.4,2.0,-5.5);cyl(.04,.04,1.8,C.wood,-8,1.1,-5);cyl(.04,.04,1.8,C.wood,-4.9,1.1,-5);
function bench(x,z,rot=0){const g=group(x,0,z);g.rotation.y=rot;for(let i=0;i<3;i++)box(1.65,.09,.15,C.wood,0,.53,-.2+i*.17,g);box(1.65,.45,.1,C.wood,0,.9,-.32,g);for(const xx of [-.62,.62]){box(.1,.55,.1,C.dark,xx,.25,0,g);box(.08,.9,.08,C.dark,xx,.45,-.3,g)}return g}
bench(-8,0,-Math.PI/2);bench(-7,4,.35);bench(0,7,0);bench(6,6.5,-.3);
function table(x,z){cyl(.5,.5,.1,0xefdec0,x,.87,z);cyl(.05,.08,.75,0x7c8e7b,x,.45,z);cyl(.3,.3,.08,0x7c8e7b,x,.13,z)}table(-7,-3.5);table(-5,-4.5);
const fountain=group(-1.1,0,2.2);cyl(1.2,1.3,.32,0xe8e1ca,0,.25,0,fountain,24);cyl(1.07,1.07,.07,0x7ab9c2,0,.44,0,fountain,32);cyl(.18,.3,1,0xdddac7,0,.85,0,fountain);cyl(.63,.5,.15,0xe8e1ca,0,1.3,0,fountain);cyl(.53,.53,.06,0x88c7cc,0,1.4,0,fountain);ball(.16,0xe7cc7b,0,1.7,0,fountain);
const waterDrops=[];for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const d=ball(.035,0xb2e3e1,Math.cos(a)*.4,1.2,Math.sin(a)*.4,fountain,0);waterDrops.push(d)}
// Pond and tiny ducks.
const pond=group(7,0,4);const p=cyl(1.65,1.8,.12,0xe0d3ab,0,.15,0,pond,32);p.scale.z=.7;const pw=cyl(1.5,1.5,.08,0x78b9c2,0,.23,0,pond,32);pw.scale.z=.7;for(let i=0;i<2;i++){ball(.19,0xf0d17b,-.65+i*.9,.39,.1,pond);ball(.11,0xf0d17b,-.5+i*.9,.55,.1,pond);box(.15,.04,.08,0xd89852,-.36+i*.9,.53,.1,pond)}
function lamp(x,z){cyl(.04,.07,2.1,0x53766c,x,1.15,z);box(.28,.36,.28,0xf7e8b4,x,2.24,z);box(.4,.08,.4,0x53766c,x,2.46,z)}[[-4,-1],[4,-3],[4,5],[-5,6],[1,-3]].forEach(a=>lamp(...a));
// Little stage, bunting and decorative boats.
box(2.5,.3,2.1,0xc8a57a,1,.25,1);for(let i=0;i<2;i++)box(.35,.65,.35,0x52736d,-.35+i*2.7,.6,.7);
line([[-2,2.6,-.5],[1,2.2,-.5],[4,2.6,-.5]],0x657f70);for(let i=0;i<9;i++){const x=-1.7+i*.66,y=2.23+Math.abs(x-1)*.12;const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute([-.18,0,0,.18,0,0,0,-.34,0],3));geom.computeVertexNormals();const flag=mesh(geom,[0xd9988f,0xe3c56a,0x89af9c][i%3],scene,x,y,-.48);flag.material=new THREE.MeshStandardMaterial({color:[0xd9988f,0xe3c56a,0x89af9c][i%3],side:THREE.DoubleSide})}
function boat(x,z,rot){const g=group(x,-.62,z);g.rotation.y=rot;const hull=ball(.7,0xe3ae7d,0,0,0,g,0);hull.scale.set(.6,.35,1.8);cyl(.025,.025,1.9,0x906e50,0,.9,0,g);const sail=new THREE.BufferGeometry();sail.setAttribute('position',new THREE.Float32BufferAttribute([0,1.8,0,0,.45,0,0,.45,1.1],3));sail.computeVertexNormals();const s=mesh(sail,0xfff1d5,g);s.material=new THREE.MeshStandardMaterial({color:0xfff1d5,side:THREE.DoubleSide});return g}const boats=[boat(-14,7,.3),boat(13,-9,-.9)];
for(let i=0;i<30;i++){const a=random(i+800)*Math.PI*2,r=15+random(i+900)*14;box(.5+random(i)*1.4,.01,.035,0xd4eeeb,Math.cos(a)*r,-.97,Math.sin(a)*r).castShadow=false}
// Waterfront: timber pier, mooring ropes, striped lighthouse and lifebuoy.
const pier=group(0,0,11.6);for(let j=0;j<12;j++)box(2,.1,.24,0xb78f66,0,.3,j*.28,pier);for(const x of [-.86,.86])for(const z of [0,1.7,3.1]){cyl(.07,.09,1.4,0x8d755b,x,0,z,pier);ball(.09,0xd7c5a0,x,.73,z,pier,0)}
for(const x of [-.86,.86])line([[x,.62,0],[x,.5,.85],[x,.62,1.7],[x,.49,2.4],[x,.62,3.1]],0xe8d8ad,pier);
const lifebuoy=mesh(new THREE.TorusGeometry(.26,.065,8,20),0xe49071,pier,-.92,.4,1.5);lifebuoy.rotation.y=Math.PI/2;
const tower=group(-3.1,0,-10.6);cyl(.65,.85,.3,0xd8d2b9,0,.3,0,tower,16);for(let i=0;i<5;i++)cyl(.39-i*.025,.42-i*.025,.53,i%2?0xd08c72:0xf8efda,0,.7+i*.53,0,tower,16);cyl(.56,.56,.12,0x546f69,0,3.1,0,tower);cyl(.27,.27,.48,0xe6d5a1,0,3.4,0,tower);for(let i=0;i<6;i++){const a=i*Math.PI/3;box(.045,.5,.045,0x49645e,Math.sin(a)*.3,3.4,Math.cos(a)*.3,tower)}cyl(0,.52,.38,0x64867b,0,3.81,0,tower,8);ball(.07,0xd5b460,0,4.04,0,tower);box(.27,.55,.06,0x66887e,0,.73,.41,tower);
// Garden fences and vegetable rows, a wheelbarrow and market baskets.
function fence(x,z,length,rotation=0){const g=group(x,0,z);g.rotation.y=rotation;for(let i=0;i<=length;i+=.5)box(.08,.68,.09,0xeae3cd,i,.44,0,g);for(const y of [.35,.65])box(length,.06,.06,0xeae3cd,length/2,y,0,g)}
fence(-2.7,-8.6,4.5);fence(-2.7,-8.6,3.6,Math.PI/2);
const barrow=group(1.5,.2,-6.4);const tray=box(.65,.26,.9,0x7c9b87,0,.43,0,barrow);tray.rotation.x=-.13;mesh(new THREE.TorusGeometry(.2,.055,8,16),0x526c60,barrow,0,.18,-.48).rotation.y=Math.PI/2;for(const x of [-.25,.25]){box(.035,.035,.85,0xb1956d,x,.44,.65,barrow);box(.04,.42,.04,0x526c60,x,.2,.34,barrow)}
for(let row=0;row<2;row++)for(let j=0;j<5;j++){ball(.11,0x769551,-1.8+j*.6,.35,-7.4+row*.6,scene,0);ball(.09,0xd69b54,-1.8+j*.6,.36,-7.32+row*.6,scene,0)}
for(let i=0;i<3;i++){box(.55,.3,.5,0xbd9567,-8.1+i*.65,.38,-4.1);for(let j=0;j<3;j++)ball(.1,[0xda8a65,0xdbbf65,0x8eaa5c][i],-8.25+i*.65+j*.16,.59,-4.1,scene,0)}
// Cafe umbrella, cups, chairs and chalkboard. No baked-in language on signs.
const umbrella=group(-5.2,0,-3.2);cyl(.035,.04,2.2,0x8b795f,0,1.25,0,umbrella);cyl(0,1,.45,0xe5b780,0,2.35,0,umbrella,12);ball(.06,0xaa8d68,0,2.61,0,umbrella);
for(const [x,z]of [[-7.4,-3.8],[-5,-4.6]]){cyl(.07,.05,.12,0xfff1d5,x,.99,z);cyl(.1,.1,.025,0xf8e9c8,x,.92,z)}
for(const [x,z]of [[-7.8,-3.4],[-6.7,-4.2],[-4.5,-4.7]]){box(.4,.07,.4,0x789580,x,.55,z);box(.4,.4,.05,0x789580,x,.75,z-.18);for(const a of [-.15,.15])for(const b of [-.15,.15])box(.04,.45,.04,0x678473,x+a,.3,z+b)}
const board=group(-8.1,.3,-2.9);box(.6,.8,.07,0x556f61,0,.6,0,board);for(const x of [-.35,.35])box(.05,1.2,.06,0xb0906a,x,.5,0,board);for(let j=0;j<3;j++)box(.35-j*.05,.018,.015,0xc6d9be,0,.8-j*.16,.05,board);
// Small arched bridge at the pond, reeds, stepping stones and hedges.
const bridge=group(8.4,0,3);bridge.rotation.y=.35;for(let i=0;i<9;i++){const z=-.8+i*.2,y=.4+Math.sin(i/8*Math.PI)*.18;box(.85,.08,.17,0xba9169,0,y,z,bridge)}for(const x of [-.44,.44]){for(const z of [-.8,0,.8])box(.045,.65,.045,0xb18b64,x,.7,z,bridge);line([[x,.98,-.8],[x,1.14,0],[x,.98,.8]],0xb18b64,bridge)}
for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const x=7+Math.cos(a)*1.7,z=4+Math.sin(a)*1.2;const stone=ball(.17,0xb8bba6,x,.23,z,scene,0);stone.scale.set(1.3,.6,1);if(i%2===0){cyl(.018,.022,.55,0x8d9d67,x,.48,z,scene,5);cyl(.045,.045,.17,0xa58b5b,x,.77,z,scene,6)}}
for(const [x,z] of [[-4,-8.4],[6,-6.7],[9.8,-1.7],[-9,1.5]]){for(let i=0;i<4;i++){const h=ball(.35,0x699d74,x+i*.45,.53,z,scene,1);h.scale.y=.8}}
// Extra street furniture: mailbox, waste bins, picnic blanket and bicycle rack.
box(.16,.85,.16,0x7a8c76,5.6,.55,-7);box(.45,.4,.33,0xd59072,5.6,1.12,-7);box(.26,.045,.02,0x775e4c,5.6,1.15,-6.82);
for(const [x,z]of [[-4.9,5.8],[4,-3.2]]){cyl(.17,.15,.5,0x6e8f7d,x,.4,z,scene,10);cyl(.19,.19,.05,0x526c5d,x,.68,z,scene,10)}
box(1.7,.025,1.4,0xe8b6a1,-5,.23,8);for(let j=0;j<5;j++)box(.1,.01,1.4,0xf2e4c2,-5.65+j*.32,.25,8);cyl(.2,.18,.23,0xba9264,-5.1,.4,8);ball(.12,0xf0cb6a,-4.7,.37,8.2,scene,1);
// Birds and butterflies provide subtle movement without obscuring the residents.
const birds=[];for(let i=0;i<3;i++){const g=group();const a=box(.38,.035,.14,0xf1eee1,-.2,0,0,g),b=box(.38,.035,.14,0xf1eee1,.2,0,0,g);a.rotation.z=.2;b.rotation.z=-.2;ball(.09,0xf1eee1,0,0,0,g,1);birds.push(g)}
const butterflies=[];for(let i=0;i<4;i++){const g=group(-1.8+i*.65,1,-5.4);const a=ball(.1,[0xe6b66f,0xb4a1cb][i%2],-.09,0,0,g,0),b=ball(.1,[0xe6b66f,0xb4a1cb][i%2],.09,0,0,g,0);a.scale.z=.22;b.scale.z=.22;butterflies.push(g)}
const nightLights=[];for(const [x,z]of [[-6,-4],[0,2],[7,-3]]){const l=new THREE.PointLight(0xffd799,0,10,1.8);l.position.set(x,2.8,z);scene.add(l);nightLights.push(l)}
function setNight(value){night=value;ambient.intensity=value?.65:1.9;sun.intensity=value?.45:2.4;sun.color.set(value?0xa8bcf0:0xfff5df);const seaColor=value?0x354d70:0xb9e2e2;sea.material.color.set(seaColor);scene.background.set(seaColor);scene.fog.color.set(seaColor);nightLights.forEach(l=>l.intensity=value?7:0);for(const color of [0x9dc8c9,0xf7e8b4,0xe6d5a1]){const m=mat(color);m.emissive.set(0xffc879);m.emissiveIntensity=value?.6:0;}}


// Routes follow the plaza edges and promenades, avoiding the fountain and buildings.
const ROUTES={
lily:[[-7,4],[-5.4,4],[-5.4,6],[-3.5,6],[-3.5,4],[-7,4]],
leo:[[-3,1],[-4,1],[-4,5],[2,5],[2,-.5],[-3,-.5],[-3,1]],
mia:[[7,5],[7,6.3],[4.6,6.3],[3.2,6.3],[3.2,0],[4.6,0],[4.6,6.3],[7,6.3],[7,5]],
noah:[[-7,-3],[-6,-3],[-6,-1.7],[-3,-1.7],[-3,0],[-4,0],[-4,-1.7],[-6,-1.7],[-6,-3],[-7,-3]],
max:[[1,1],[2,1],[2,5],[.5,5],[.5,3.7],[2,3.7],[2,1],[1,1]],
ava:[[-1,-6],[-2.5,-6],[-2.5,-4.4],[1,-4.4],[1,-6],[-1,-6]],
ben:[[6,1],[4.3,1],[4.3,7],[2.7,7],[2.7,-1.7],[2.7,-7.5],[2.7,-1.7],[-4.5,-1.7],[-4.5,5.7],[2.7,5.7],[4.3,5.7],[4.3,1],[6,1]],
zoe:[[1,4],[2,4],[2,-.5],[-3.6,-.5],[-3.6,4.8],[1,4.8],[1,4]],
oliver:[[-4,6],[2.5,6],[2.5,-1.7],[-4.5,-1.7],[-4.5,6],[-4,6]],
sophie:[[-5,-5],[-4,-5],[-4,-2],[-6,-2],[-6,-3],[-5,-3],[-5,-5]]
};
function advanceResident(c,dt){
const route=ROUTES[c.p.id];if(!route||!animation)return c.walking;
const continuous=['run','bike'].includes(c.p.action);
// Keep the action being asked about visible, without a marker or camera movement.
if(questionTarget===c.p.id&&!continuous){c.walking=false;return false;}
if(!continuous&&c.hold>0){c.hold-=dt;c.walking=false;return false;}
const destination=route[c.routeIndex],dx=destination[0]-c.root.position.x,dz=destination[1]-c.root.position.z,distance=Math.hypot(dx,dz);
const speed=c.p.action==='bike'?1.85:c.p.action==='run'?1.45:.62;
if(distance<speed*dt+.035){c.root.position.x=destination[0];c.root.position.z=destination[1];c.routeIndex=(c.routeIndex+1)%route.length;if(!continuous&&c.routeIndex%2===0)c.hold=5+(c.phase%3);c.walking=continuous||c.hold<=0;}
else{c.root.position.x+=dx/distance*speed*dt;c.root.position.z+=dz/distance*speed*dt;const angle=Math.atan2(dx,dz)-(c.p.action==='bike'?Math.PI/2:0);let delta=angle-c.root.rotation.y;delta=Math.atan2(Math.sin(delta),Math.cos(delta));c.root.rotation.y+=delta*Math.min(1,dt*6);c.walking=true;}
return c.walking;
}

const characters=new Map(),pickables=[];
function limb(parent,x,y,z,length,color){const pivot=group(x,y,z,parent);cyl(.075,.065,length,color,0,-length/2,0,pivot,7);ball(.075,color,0,-length,0,pivot,0);return pivot}
function person(p,index){const root=group(p.x,.2,p.z);root.userData.personId=p.id;root.rotation.y=[.25,-.2,.1,.5,-.5,0,.4,0,0,.8,.3,0][index];const body=group(0,0,0,root);const skin=[0xe9b68b,0x9f7256,0xf0c7a2,0xc58c62][index%4];const shirt=p.color;
const torso=cyl(.21,.28,.58,shirt,0,.86,0,body,9);const head=ball(.25,skin,0,1.42,0,body,2);const hair=ball(.262,[0x6b4d39,0x4a3c32,0xc39b58,0x493a33][index%4],0,1.52,-.04,body,1);hair.scale.set(1,.65,1);
for(const xx of [-.085,.085]){ball(.024,0x2d3e3a,xx,1.43,.226,body,1)}const nose=ball(.04,skin,0,1.36,.25,body,1);
for(const side of [-1,1])ball(.065,skin,side*.25,1.4,0,body,1);
line([[-.05,1.3,.24],[0,1.28,.255],[.05,1.3,.24]],0x9a5f4a,body);
if(index%3===0){for(const side of [-1,1])mesh(new THREE.TorusGeometry(.065,.012,6,16),0x4a655e,body,side*.09,1.43,.242);box(.045,.016,.018,0x4a655e,0,1.43,.25,body);}
if(['paint','water','tea'].includes(p.action)){box(.32,.4,.035,0xf3e6c6,0,.82,.25,body);box(.19,.1,.04,0xc3aa83,0,.78,.28,body);}
if(['run','football'].includes(p.action)){cyl(.265,.265,.09,0xf1df9a,0,1.56,-.025,body,16);}
if(['kite','dance'].includes(p.action)){ball(.16,0x765744,.22,1.6,-.09,body);ball(.06,p.color,.2,1.65,.02,body);}
for(let button=0;button<2;button++)ball(.022,0xf9eedb,0,.96-button*.13,.22,body,0);
const leftArm=limb(body,-.25,1.09,0,.4,skin),rightArm=limb(body,.25,1.09,0,.4,skin);const leftLeg=limb(body,-.13,.61,0,.4,0x506b70),rightLeg=limb(body,.13,.61,0,.4,0x506b70);box(.17,.13,.26,0xf4ebd7,0,-.43,.05,leftLeg);box(.17,.13,.26,0xf4ebd7,0,-.43,.05,rightLeg);
const ring=mesh(new THREE.RingGeometry(.46,.52,36),0xf1cc70,root,0,.02,0);ring.rotation.x=-Math.PI/2;ring.material=new THREE.MeshBasicMaterial({color:0xf3d36e,side:THREE.DoubleSide,transparent:true,opacity:.9});ring.visible=false;const props={};
if(p.action==='read'){leftArm.rotation.x=-1.1;rightArm.rotation.x=-1.1;const book=group(0,1.04,.36,body);box(.27,.045,.32,0xf2e8c9,-.14,0,0,book).rotation.z=.15;box(.27,.045,.32,0xf2e8c9,.14,0,0,book).rotation.z=-.15;box(.59,.03,.35,0x688b8e,0,-.035,0,book);props.book=book;}
if(p.action==='football'){props.ball=ball(.22,0xf5eee0,.3,.23,.55,root);for(let i=0;i<5;i++){const patch=ball(.065,0x496a63,Math.sin(i*1.3)*.17,.1+Math.cos(i*1.3)*.1,.16,props.ball,0)} }
if(p.action==='kite'){rightArm.rotation.x=-2.3;const kite=group(1,3.9,-.1,root);const shape=new THREE.BufferGeometry();shape.setAttribute('position',new THREE.Float32BufferAttribute([0,.6,0,-.4,0,0,0,-.65,0, 0,.6,0,0,-.65,0,.4,0,0],3));shape.computeVertexNormals();const k=mesh(shape,0xd99586,kite);k.material=new THREE.MeshStandardMaterial({color:0xd99586,side:THREE.DoubleSide});line([[0,.6,.02],[0,-.65,.02]],0xe9d7b1,kite);line([[-.4,0,.02],[.4,0,.02]],0xe9d7b1,kite);line([[0,-.65,0],[.15,-.95,0],[-.1,-1.3,0],[.08,-1.6,0]],0x739281,kite);line([[.3,1.3,.2],[1,3.3,-.1]],0x698c80,root);props.kite=kite;}
if(p.action==='tea'||p.action==='apple'){rightArm.rotation.x=-1.5;props.food=group(0,-.38,0,rightArm);if(p.action==='tea'){cyl(.09,.07,.14,0xf5e3bb,0,0,0,props.food);const handle=mesh(new THREE.TorusGeometry(.06,.018,6,12),0xf5e3bb,props.food,.1,.02,0);}else{ball(.11,0xd88571,0,0,0,props.food);box(.02,.1,.02,0x708758,0,.12,0,props.food)}}
if(p.action==='paint'){const easel=group(0,0,.7,root);for(const x of [-.33,.33])box(.05,1.6,.05,C.wood,x,.83,0,easel);box(.87,.84,.08,0xf7ecd2,0,1.15,0,easel);box(.9,.06,.17,C.wood,0,.71,0,easel);ball(.17,0x85a992,.1,1.15,-.055,easel);ball(.13,0xd8a17b,-.15,1.35,-.055,easel);rightArm.rotation.x=-1.2;box(.025,.38,.025,0x655d43,0,-.44,0,rightArm);leftArm.rotation.x=-.6;const palette=ball(.18,0xe4cb96,0,-.44,0,leftArm);palette.scale.y=.2;}
if(p.action==='guitar'){const guitar=group(.12,.78,.29,body);const b=ball(.23,0xd6ac65,0,0,0,guitar);b.scale.set(1,1.3,.35);ball(.06,0x705c40,0,.04,.1,guitar);box(.09,.65,.07,0x8d7151,.05,.43,0,guitar).rotation.z=-.2;rightArm.rotation.x=-1;leftArm.rotation.x=-1.4;props.guitar=guitar;}
if(p.action==='water'){rightArm.rotation.x=-.9;const can=group(0,-.4,0,rightArm);cyl(.13,.13,.22,0x7bafb1,0,0,0,can);box(.27,.05,.05,0x7bafb1,.2,.04,0,can);const tor=mesh(new THREE.TorusGeometry(.13,.025,6,10),0x7bafb1,can,0,.16,0);props.drops=[];for(let i=0;i<4;i++)props.drops.push(ball(.025,0x83bec6,.56,.1+i*.14,.3,root,0));}
if(p.action==='bike'){const bike=group(0,.1,.12,root);for(const x of [-.55,.55]){const wheel=mesh(new THREE.TorusGeometry(.32,.045,8,20),0x456b66,bike,x,.32,0);mesh(new THREE.TorusGeometry(.26,.015,5,18),0xc1cfc1,bike,x,.32,0);line([[x-.27,.32,0],[x+.27,.32,0]],0xb9c8b9,bike)}line([[-.55,.32,0],[-.2,.82,0],[.15,.32,0],[-.55,.32,0],[.25,.82,0],[.55,.32,0]],0xdca36a,bike);box(.3,.07,.18,0x5c6c5c,-.2,.84,0,bike);line([[.25,.82,0],[.3,1.03,0],[.5,1.03,0]],0x627d70,bike);body.position.y=.2;leftLeg.rotation.x=-.8;rightLeg.rotation.x=.8;rightArm.rotation.z=-1;leftArm.rotation.z=-1;}
if(p.action==='sleep'){root.rotation.y=-Math.PI/2;body.rotation.z=Math.PI/2;body.position.set(.7,.65,0);leftArm.rotation.z=-.2;rightArm.rotation.z=.2;}
root.traverse(o=>{if(o.isMesh&&o!==ring){o.userData.personId=p.id;pickables.push(o)}});const label=document.createElement('div');label.className='person-label';label.textContent=p.name;document.querySelector('#labels').append(label);
characters.set(p.id,{p,root,body,leftArm,rightArm,leftLeg,rightLeg,ring,props,label,phase:index*.7,routeIndex:1,hold:['run','bike'].includes(p.action)?0:3+index*.6,walking:false,basePose:{bodyPosition:body.position.clone(),bodyRotation:body.rotation.clone(),leftArm:leftArm.rotation.clone(),rightArm:rightArm.rotation.clone(),leftLeg:leftLeg.rotation.clone(),rightLeg:rightLeg.rotation.clone()}});}
PEOPLE.forEach(person);
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let selected=null,mission=null,questionTarget=null,learning=false,hovered=null,animation=true,showNames=true,night=false,yaw=.623,targetYaw=.623,zoomLevel=1,focus=new THREE.Vector3(0,.5,0),targetFocus=focus.clone();let width=1,height=1,drag=false,moved=false,lastX=0,lastY=0,pointerStart=null;const pointers=new Map();let pinchDistance=0;
function updateCamera(){const aspect=width/height;const size=Math.max(12.8,15/aspect)/zoomLevel;camera.left=-size*aspect;camera.right=size*aspect;camera.top=size;camera.bottom=-size;camera.position.copy(focus).add(new THREE.Vector3(Math.sin(yaw)*39.4,29,Math.cos(yaw)*39.4));camera.lookAt(focus);camera.updateProjectionMatrix();}
function resize(){width=host.clientWidth;height=host.clientHeight;if(!width||!height)return;renderer.setSize(width,height);updateCamera()}new ResizeObserver(resize).observe(host);resize();
function hit(e){const rect=canvas.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(pickables,false);return hits[0]?.object.userData.personId||null}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag=true;lastX=e.clientX;lastY=e.clientY;pointerStart={x:e.clientX,y:e.clientY};moved=false;if(pointers.size===2){const ps=[...pointers.values()];pinchDistance=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);moved=true}});
canvas.addEventListener('pointermove',e=>{if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const ps=[...pointers.values()],d=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);if(pinchDistance>0)setZoom(zoomLevel*d/pinchDistance);pinchDistance=d;moved=true;return}if(drag){const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;if(pointerStart&&Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>5)moved=true;if(moved){pan(dx,dy);canvas.style.cursor='grabbing'}}else{hovered=hit(e);canvas.style.cursor=hovered?'pointer':'grab'}});
function endPointer(e){const wasMulti=pointers.size>1;pointers.delete(e.pointerId);if(!moved&&!wasMulti&&e.type!=='pointercancel'){const id=hit(e);if(id)onSelect(id)}if(pointers.size){const pt=[...pointers.values()][0];lastX=pt.x;lastY=pt.y;moved=true}else{drag=false;pointerStart=null}pinchDistance=0;canvas.style.cursor='grab'}canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);canvas.addEventListener('pointerleave',()=>{hovered=null});
canvas.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoomLevel*Math.exp(-e.deltaY*.001))},{passive:false});
function pan(dx,dy){const s=(camera.top-camera.bottom)/height;targetFocus.x-=dx*s*Math.cos(yaw);targetFocus.z+=dx*s*Math.sin(yaw);targetFocus.x+=dy*s*Math.sin(yaw);targetFocus.z+=dy*s*Math.cos(yaw);targetFocus.x=THREE.MathUtils.clamp(targetFocus.x,-11,11);targetFocus.z=THREE.MathUtils.clamp(targetFocus.z,-11,11)}
function setZoom(value){zoomLevel=THREE.MathUtils.clamp(value,.7,2.5);updateCamera()}
function select(id,focusCamera=true){selected=id;for(const [key,c]of characters)c.ring.visible=!learning&&key===id;const c=characters.get(id);if(c&&focusCamera){targetFocus.set(c.root.position.x*.72,1.5,c.root.position.z*.72);zoomLevel=1.4;updateCamera()}}
function home(){targetFocus.set(0,.5,0);zoomLevel=1;targetYaw=.623;updateCamera()}
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement?.tagName)||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d','+','=','-','home'].includes(k)){e.preventDefault();if(k==='arrowleft'||k==='a')pan(35,0);if(k==='arrowright'||k==='d')pan(-35,0);if(k==='arrowup'||k==='w')pan(0,35);if(k==='arrowdown'||k==='s')pan(0,-35);if(k==='+'||k==='=')setZoom(zoomLevel*1.15);if(k==='-')setZoom(zoomLevel/1.15);if(k==='home')home()}});
const pos=new THREE.Vector3();let previous=performance.now(),time=0,frame=0;function render(now){requestAnimationFrame(render);const dt=Math.min((now-previous)/1000,.05);previous=now;if(document.hidden)return;if(animation)time+=dt;focus.lerp(targetFocus,1-Math.exp(-dt*6));yaw+=(targetYaw-yaw)*(1-Math.exp(-dt*5));updateCamera();
for(const [id,c]of characters){const t=time+c.phase,{body,leftArm,rightArm,leftLeg,rightLeg,props,root,p}=c;const active=animation;const walking=advanceResident(c,animation?dt:0);body.position.copy(c.basePose.bodyPosition);body.rotation.copy(c.basePose.bodyRotation);leftArm.rotation.copy(c.basePose.leftArm);rightArm.rotation.copy(c.basePose.rightArm);leftLeg.rotation.copy(c.basePose.leftLeg);rightLeg.rotation.copy(c.basePose.rightLeg);
if(p.action==='run'){body.position.y=Math.abs(Math.sin(t*6))*.1;leftLeg.rotation.x=Math.sin(t*6)*.7;rightLeg.rotation.x=-Math.sin(t*6)*.7;leftArm.rotation.x=-Math.sin(t*6)*.7;rightArm.rotation.x=Math.sin(t*6)*.7;}
if(p.action==='dance'){body.rotation.y=Math.sin(t*2)*.35;body.position.y=Math.abs(Math.sin(t*3))*.12;leftArm.rotation.z=.7+Math.sin(t*3)*.4;rightArm.rotation.z=-.7-Math.cos(t*3)*.4;leftLeg.rotation.x=Math.sin(t*3)*.25;rightLeg.rotation.x=-Math.sin(t*3)*.25;}
if(p.action==='football'){rightLeg.rotation.x=Math.sin(t*2)*.45;props.ball.position.z=.75+Math.sin(t*2)*.3;props.ball.rotation.x=t;}
if(p.action==='kite'){props.kite.rotation.z=Math.sin(t*1.7)*.12;props.kite.position.x=1+Math.sin(t)*.1;}
if(p.action==='tea'||p.action==='apple'){rightArm.rotation.x=-1.45-Math.max(0,Math.sin(t*1.3))*.65;}
if(p.action==='paint')rightArm.rotation.z=Math.sin(t*2)*.22;
if(p.action==='guitar')rightArm.rotation.z=Math.sin(t*5)*.2;
if(p.action==='water')props.drops.forEach((d,i)=>{d.position.y=.9-((t*.5+i*.2)% .8)});
if(p.action==='bike'){leftLeg.rotation.x=Math.sin(t*3)*.45;rightLeg.rotation.x=-Math.sin(t*3)*.45;}
if(p.action==='sleep')body.scale.y=1+Math.sin(t*1.7)*.018;
if(p.action==='read')body.rotation.x=Math.sin(t)*.025;
if(walking&&!['run','bike'].includes(p.action)){const stride=Math.sin(t*5);leftLeg.rotation.x=stride*.48;rightLeg.rotation.x=-stride*.48;body.position.y=c.basePose.bodyPosition.y+Math.abs(stride)*.035;if(!['read','tea','apple','guitar','kite','water'].includes(p.action)){leftArm.rotation.x=-stride*.4;rightArm.rotation.x=stride*.4;}}
if(props.drops)props.drops.forEach(d=>d.visible=!walking);
c.label.classList.toggle('selected',!learning&&selected===id);c.label.classList.toggle('mission',!learning&&mission===id&&selected!==id);c.label.style.opacity=(showNames||selected===id||mission===id||hovered===id)?'1':'0';pos.copy(root.position);pos.y+=2;pos.project(camera);c.label.style.left=`${(pos.x*.5+.5)*width}px`;c.label.style.top=`${(-pos.y*.5+.5)*height}px`;c.label.hidden=Math.abs(pos.x)>1.1||Math.abs(pos.y)>1.1;}
birds.forEach((bird,i)=>{const a=time*.13+i*2;bird.position.set(Math.sin(a)*12,4.4+Math.sin(time*.8+i)*.3,Math.cos(a)*10);bird.rotation.y=-a;bird.children[0].rotation.z=Math.sin(time*4+i)*.23;bird.children[1].rotation.z=-Math.sin(time*4+i)*.23});
butterflies.forEach((b,i)=>{b.position.y=.9+Math.sin(time*2+i)*.16;b.rotation.y=time*.7+i;b.children[0].rotation.y=Math.sin(time*8)*.7;b.children[1].rotation.y=-Math.sin(time*8)*.7});
waterDrops.forEach((d,i)=>{d.position.y=1.25-((time*.4+i*.1)%.8)});boats.forEach((b,i)=>{b.rotation.z=Math.sin(time*.7+i)*.04;b.position.y=-.62+Math.sin(time+i)*.05});renderer.render(scene,camera);frame++;}
requestAnimationFrame(render);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();document.querySelector('#webgl-error').hidden=false});canvas.addEventListener('webglcontextrestored',()=>location.reload());
return{select,home,setLearning:value=>{learning=value;for(const c of characters.values())c.ring.visible=!learning&&c.p.id===selected;},setQuestionTarget:id=>questionTarget=id,rotate:()=>targetYaw+=Math.PI/4,setNames:value=>showNames=value,setNight,zoom:factor=>setZoom(zoomLevel*factor),setMotion:value=>animation=value,setMission:id=>mission=id,rename:lang=>{for(const c of characters.values())c.label.textContent=lang==='zh'?c.p.zhName:c.p.name},getDiagnostics:()=>({night,showNames,learning,positions:Object.fromEntries([...characters].map(([id,c])=>[id,{x:+c.root.position.x.toFixed(3),z:+c.root.position.z.toFixed(3),walking:c.walking,highlighted:c.ring.visible}])),characters:characters.size,meshes:renderer.info.render.calls,frames:frame,width,height})};
}
