import {town,centerDetails} from './city.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {buildings,trees,paths,bounds,grid,ground,inside,pool,lamps,colors,pads,stars,limit,boundary,blocked} from './game.js'
import {paint} from './surface.js'
export {T}
export const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,innerWidth/innerHeight,.06,420)
export const render=new T.WebGLRenderer({antialias:true,canvas:document.querySelector('#world'),powerPreference:'high-performance'})
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;render.shadowMap.autoUpdate=false;render.shadowMap.needsUpdate=true
export function size(){render.setPixelRatio(Math.min(1.75,devicePixelRatio,Math.sqrt(3300000/innerWidth/innerHeight)));render.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.85?72:58;camera.updateProjectionMatrix()}
size()
scene.background=new T.Color(0x9edbff);scene.fog=new T.FogExp2(0xfff5dd,.0044)
const sun=new T.DirectionalLight(0xffebcb,2.32);sun.position.set(-48,66,32);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-87,right:87,top:87,bottom:-87,near:.1,far:195})
sun.shadow.mapSize.setScalar(2048);sun.shadow.bias=-.00016;sun.shadow.normalBias=.034
scene.add(sun,new T.HemisphereLight(0xfffaff,0xffdfd2,1.92))
let offset=0,blocker=null;const foliage=[];let seed=931;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=a=>a[Math.floor(rand()*a.length)]
const cube=new T.BoxGeometry(),ball=new T.DodecahedronGeometry(1),rock=new T.IcosahedronGeometry(1),pole=new T.CylinderGeometry(1,1,1,10),cone=new T.ConeGeometry(1,1,8)
const mat=new T.MeshLambertMaterial({flatShading:true}), batches=new Map(),dummy=new T.Object3D()
function inst(g,c,x,y,z,w,h,d,ry=0,rz=0,cast=true,rx=0){
 dummy.position.set(x,y+offset,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix()
 if(!batches.has(g))batches.set(g,[[],[]]);batches.get(g)[+cast].push([dummy.matrix.clone(),new T.Color(c),blocker])
}
const box=(...a)=>inst(cube,...a), cyl=(x,y,z,r,h,c)=>inst(pole,c,x,y,z,r,h,r)
const navy=0x102a54,ivory=0xfff0ca,gold=0xffbc15,iron=0x233448
const sky=new T.Mesh(new T.SphereGeometry(360,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying float h;void main(){h=position.y/360.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.82,.944,1.),vec3(.19,.65,.98),smoothstep(-.08,.42,h)),1.);}' }))
scene.add(sky);const clouds=new T.Group();scene.add(clouds);scene.add(sun.target)
function graphic(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 return new T.MeshBasicMaterial({map:tx,transparent:true,side:T.DoubleSide,depthWrite:false})
}
const plane=new T.PlaneGeometry()
function panel(m,x,y,z,w,h,rot=0,parent=scene){let p=new T.Mesh(plane,m);p.position.set(x,y+offset,z);p.scale.set(w,h,1);p.rotation.y=rot;parent.add(p);if(blocker)blocker.plates.push(p);return p}
const shade=graphic(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#37204488');g.addColorStop(.6,'#42325144');g.addColorStop(1,'#412a4200');c.fillStyle=g;c.fillRect(0,0,128,128)})
function shadow(x,z,w,d=w){let p=panel(shade,x,.052,z,w,d);p.rotation.x=-Math.PI/2;return p}
const logo=graphic(256,256,c=>{c.fillStyle='#ffc82a';c.font='900 209px Georgia,serif';c.fillText('I',29,153);c.strokeStyle='#102a54';c.lineWidth=9;c.strokeText('C',57,222);c.fillText('C',57,222)})
function label(s,x,y,z,w,h,rot=0,color='#fff4dc'){let m=graphic(1024,128,c=>{c.fillStyle=color;c.textAlign='center';c.font='900 94px Arial';c.fillText(s.toUpperCase(),512,100,1000)})
 panel(m,x,y,z,w,h,rot)}
for(let i=0;i<29;i++){
 let a=rand()*6.28,x=Math.sin(a)*193,z=Math.cos(a)*193,y=25+rand()*44
 for(let j=-3;j<=3;j++){let q=new T.Mesh(ball,new T.MeshBasicMaterial({color:0xfff9ef,fog:false}));q.position.set(x+j*6,y+rand()*3,z+rand()*5);q.scale.set(13,rand()*3+2+(3-Math.abs(j))*1.5,13);clouds.add(q)}
}
let tex=document.createElement('canvas');tex.width=4096;tex.height=4096
let ctx=tex.getContext('2d');ctx.scale(4096/5000,4096/7000);ctx.translate(2000,3000);paint(ctx)
let land=new T.PlaneGeometry(5000,7000,500,700);land.rotateX(-Math.PI/2);land.translate(500,0,500)
for(let i=0;i<grid.length;i++)land.attributes.position.setY(i,grid[i]/20)
land.computeVertexNormals()
let atlas=new T.CanvasTexture(tex);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=8
const surface=new T.Mesh(land,new T.MeshLambertMaterial({map:atlas}));surface.receiveShadow=true;scene.add(surface)
const patch=document.createElement('canvas');patch.width=patch.height=1536
const detail=new T.CanvasTexture(patch);detail.colorSpace=T.SRGBColorSpace;detail.anisotropy=8
const center=new T.Vector2(-5000,-5000)
function updateDetail(x,z){
 if(Math.abs(center.x-x)<24&&Math.abs(center.y-z)<24)return
 center.set(Math.round(x),Math.round(z))
 let c=patch.getContext('2d');c.setTransform(16,0,0,16,768-16*center.x,768-16*center.y)
 paint(c,false,true,center.x,center.y)
 detail.needsUpdate=true
}
surface.material.onBeforeCompile=s=>{
 s.uniforms.detail={value:detail};s.uniforms.mid={value:center}
 s.fragmentShader='uniform sampler2D detail;uniform vec2 mid;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec2 point=vec2(vMapUv.x*5000.-2000.,4000.-vMapUv.y*7000.)-mid;
 vec4 wide=texture2D(map,vMapUv);
 vec4 fine=texture2D(detail,vec2(.5)+vec2(point.x,-point.y)/96.);
 diffuseColor*=mix(fine,wide,smoothstep(36.,47.,max(abs(point.x),abs(point.y))));
 `)
}

function walls(p,base,top,col){
 for(let i=0;i<p.length;i++){
 let [x,z]=p[i],[a,b]=p[(i+1)%p.length],r=Math.atan2(z-b,a-x)
 box(col,(x+a)/2,(base+top)/2,(z+b)/2,Math.hypot(a-x,b-z)+.18,top-base,.48,r)
 }
}
function roof(p,y,col){
 let geo=new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))));geo.rotateX(-Math.PI/2)
 let m=new T.Mesh(geo,new T.MeshLambertMaterial({color:col,side:T.DoubleSide}));m.position.y=y;m.receiveShadow=true;m.castShadow=true;scene.add(m)
}
for(let [p,n,h,id] of buildings){
 let tower=h>30,chap=n==='Muller Chapel',dc=n==='Dillingham Center'
 let [l,t,r,b]=bounds(p),x=(l+r)/2,z=(b+t)/2,ys=p.map(q=>ground(...q)),base=Math.min(...ys)-1,top=Math.max(...ys)+h
 let brick=tower?0xdac0a2:dc?0xc3a487:chap?0x714633:pick([0xb65d3d,0xb76748,0xa65a43,0xca7b55])
 walls(p,base,top,brick);roof(p,top,0x626779)
 walls(p,top,top+.4,ivory)
 let best=0,front
 for(let i=0;i<p.length;i++){
 let [ax,az]=p[i],[bx,bz]=p[(i+1)%p.length],span=Math.hypot(bx-ax,bz-az)
 if(span<2.1)continue
 let angle=Math.atan2(az-bz,bx-ax)+Math.PI,s=Math.sin(angle),c=Math.cos(angle),X=(ax+bx)/2,Z=(az+bz)/2
 function face(color,u,y,f,w,a,d){box(color,X+u*c+f*s,y,Z-u*s+f*c,w,a,d,angle)}
 let floors=tower?13:Math.max(1,Math.round(h/3.65)),step=h/floors,m=Math.max(1,Math.floor(span/(tower?2.28:3.42)))
 if(dc){
 for(let b=-span/2+.82;b<span/2;b+=1.64)face(0xe8cfb1,b,top-4.8,.84,.23,9.58,.54)
 face(0xd2b59c,0,top-4.8,.42,span,9.6,.65);face(0xeed8b8,0,top-.35,.52,span,.74,.72)}
 for(let j=0;j<floors;j++){
 let y=top-(j+.56)*step
 if(dc&&j<2)continue
 face(tower?0x5c6672:0x8e4d3b,0,y,.25,span-.3,step*.74,.075)
 for(let q=0;q<m;q++){
 let u=(q+.5-m/2)*span/m,w=span/m*(tower?.82:.76)
 face(pick([0x2e465f,0x364b60,0x507491,0x385570]),u,y,.32,w,step*.65,.14)
 face(0x7298b3,u,y+step*.18,.41,w,step*.17,.05)
 face(tower?ivory:0xd5b497,u,y,.427,.078,step*.66,.08)
 }
 face(ivory,0,y-step*.36,.33,span,.15,.36)
 }
 if(tower||dc)for(let q=0;q<=m;q++)face(tower?ivory:0xe2c5a7,(q-m/2)*span/m,dc?top-11.7:top-h/2,.45,.31,dc?8.1:h,.52)
 if(tower){face(0x424d65,0,top+.68,0,span,.8,.55);face(ivory,0,top+1.29,0,span+1.8,.55,2.3)}
 if(span>best){best=span;front=[X,Z,angle,face]}
 }
 if(n&&front&&best>7){
 let [X,Z,a,face]=front,S=Math.sin(a),C=Math.cos(a),y=ground(X,Z),w=Math.min(best*.89,Math.max(6,n.length*.56))
 if(dc){X=-45.7;Z=36.25;a=1.938;S=Math.sin(a);C=Math.cos(a);w=23;y=top-8.1
 for(let j of [-1,1]){
 let B=X+j*22*C,V=Z-j*22*S
 box(navy,B,top-5,V,4.1,8.5,.24,a);box(gold,B,top-8.65,V,4.12,.4,.26,a)
 panel(logo,B+.15*S,top-4.5,V+.15*C,3.8,3.8,a)
 }}
 if(!dc){
 face(iron,0,y+1.57,.42,4.8,3.36,.43)
 for(let j of [-1,1]){face(0x5988a4,j*.92,y+1.4,.67,1.71,2.9,.14);face(ivory,j*2.23,y+1.5,.54,.26,3.4,.45)}
 }
 box(navy,X+S*.7,y+3.75,Z+C*.7,w,dc?2.1:1.14,.8,a)
 label(n,X+S*1.13,y+3.75,Z+C*1.13,w-.18,dc?2:1,a)
 }
 if(dc){box(0xc0a28e,x-2,top+3,z,25,6,29,.35);box(ivory,x-2,top+6,z,26,.41,30,.35)}
 if(chap){for(let s of [-1,1])box(0x384459,x+s*6.1,top+2.6,z,14,.65,22,0,-s*.45)}
 if(n==='Clinton Ford Observatory')inst(ball,ivory,x,top,z,6,6,6)
}
const poolHeight=ground(-21,32)
roof(pool,poolHeight+.33,0x40c9ec);walls(pool,poolHeight-.3,poolHeight+.57,0xf2d7ac)

function groupObstacle(x,z,r,tree=false){
 blocker={x,z,r,tree,parts:[],plates:[],hidden:false};foliage.push(blocker)
}
for(let [x,z] of lamps){
 offset=ground(x,z);groupObstacle(x,z,.78)
 cyl(x,2.35,z,.082,4.7,iron);cyl(x,.31,z,.17,.57,iron);cyl(x,.08,z,.26,.18,iron);cyl(x,4.55,z,.27,.14,iron)
 inst(ball,0xfff8cf,x,4.93,z,.34,.44,.34)
 cyl(x,5.31,z,.29,.1,iron);inst(cone,iron,x,5.48,z,.4,.28,.4);cyl(x,5.67,z,.05,.18,iron)
 let a=Math.sign(x),b=x+a*.73
 box(iron,b,4.38,z,1.64,.065,.07);box(navy,b,3.26,z,1.19,2.15,.065);box(gold,b,2.31,z,1.2,.13,.07)
 for(let s of [-1,1])panel(logo,b,3.37,z+s*.04,1,1,s<0?Math.PI:0)
}

blocker=null;offset=0;
for(let d of [8,29])for(let s of [-1,1]){
 let a=headingWorld(),c=Math.cos(a),v=Math.sin(a),x=34.42-v*d+s*c*4.38,z=16.34-c*d-s*v*4.38
 offset=ground(x,z);groupObstacle(x,z,1)
 cyl(x,2.58,z,.093,5.55,iron);cyl(x,.31,z,.19,.76,iron);cyl(x,.08,z,.28,.22,iron);cyl(x,5.16,z,.28,.2,iron)
 inst(ball,0xfff9de,x,5.58,z,.39,.49,.39);cyl(x,5.97,z,.35,.12,iron);inst(cone,iron,x,6.18,z,.48,.34,.48);cyl(x,6.35,z,.05,.28,iron)
 let X=x+c*s*.91,Z=z-v*s*.91
 box(iron,X,4.92,Z,1.98,.085,.11,a);box(navy,X,3.67,Z,1.47,2.45,.085,a);box(gold,X,2.59,Z,1.49,.145,.09,a)
 for(let j of [-1,1])panel(logo,X+.05*v*j,3.83,Z+.05*c*j,1.28,1.28,j>0?a:a+Math.PI)
 blocker=null
}
function headingWorld(){return 1.9158}
for(let d of [4.5,15.4]){
 let a=headingWorld(),c=Math.cos(a),v=Math.sin(a),x=34.42-v*d-c*4.7,z=16.34-c*d+v*4.7
 offset=ground(x,z)
 for(let i=0;i<5;i++)box(0xb46734,x+(i-2)*c*.14,.49,z-(i-2)*v*.14,.12,.1,2.9,a)
 for(let i=0;i<3;i++)box(0xad5026,x-.34*c,.68+i*.175,z+.34*v,.11,.14,2.9,a)
 for(let j of [-1,1]){box(iron,x+v*j,.21,z+c*j,.68,.62,.14,a);box(iron,x+v*j-.34*c,.64,z+c*j+.34*v,.12,.82,.12,a)}
}
offset=0

const palette=[[0xdf4424,0xf46020,0xff8123,0xb92e21,0xff9933],[0xf5900b,0xffb715,0xffcf26,0xffdf47,0xd9780b],[0x709e24,0x89b72b,0xa7c933,0x608f30,0xadc42c]]
for(let [x,z,k,t] of trees){
 let bark=0x70412b;offset=ground(x,z);groupObstacle(x,z,2.65*k,true)
 cyl(x,2.35*k,z,.235*k,4.7*k,bark)
 for(let i=0;i<3;i++){let a=i*2.4;inst(pole,bark,x+Math.cos(a)*k*.76,(3+rand())*k,z-Math.sin(a)*k*.76,.123*k,2.84*k,.13*k,a,-.73)}
 for(let j=0;j<14;j++){
 let a=j*2.4,r=(j<8?1.4:2.5)*Math.sqrt(rand()),w=(j<8?2.07:1.48)*(.63+rand()*.57)*k
 inst(j%3?ball:rock,pick(palette[t]),x+r*k*Math.cos(a),k*(5.67+rand()*2.55-r*.68),z+r*k*Math.sin(a),w,w*(.78+rand()*.33),w,rand()*6,rand())
 }
 blocker=null;for(let i=0;i<14;i++){
 let a=rand()*6.28,r=1+rand()*5,w=.033+rand()*.097;offset=ground(x+Math.cos(a)*r,z+Math.sin(a)*r)
 inst(rock,pick(palette[t]),x+Math.cos(a)*r,.052,z+Math.sin(a)*r,w,.014,w*.65,a,0,false)
 }
}

offset=0;
for(let i=0;i<1700;i++){
 let x=rand()*1460-600,z=rand()*2110-860
 if(inside(x,z,boundary)||blocked(x,z,3))continue
 let k=rand()*5+5
 inst(cone,pick([0x31705c,0x447554,0x496644,0x789244]),x,ground(x,z)+k/2,z,k*.36,k,k*.36)
}
const spray=new T.BufferGeometry(),drops=new Float32Array(6*110*3)
spray.setAttribute('position',new T.BufferAttribute(drops,3))
const mist=new T.Points(spray,new T.PointsMaterial({size:.096,color:0xfaffff,transparent:true,opacity:.84}));mist.frustumCulled=false;scene.add(mist)
let jets=[]
for(let i=0;i<6;i++){
 let x=-21.4+(i-2.5)*2.75,z=31.55+(i-2.5)*7.55
 jets.push([x,z])
 for(let j=0;j<14;j++)inst(cone,0xc3f4ff,x+(rand()-.5)*.84,poolHeight+3.58,z+(rand()-.5)*.84,.21,6.5+rand()*1.6,.22,rand(),rand()*.18-.09)
 for(let j=0;j<22;j++)inst(ball,0xddffff,x+rand()*3-1.5,poolHeight+.39,z+rand()*3-1.5,.42,rand()*.39,.34,rand())
}
for(let [x,z] of pads){
 let y=ground(x,z)
 let rz=Math.atan((ground(x+1,z)-ground(x-1,z))/2),rx=-Math.atan((ground(x,z+1)-ground(x,z-1))/2)
 box(navy,x,y+.012,z,3,.11,3,0,rz,false,rx)
 for(let a of [-1,1]){box(0x0efffa,x+a*1.4,y+.09+a*1.4*rz,z,.13,.03,3,0,rz,false,rx);for(let i=-1;i<=1;i++)box(0x29ffeb,x+a*.5,y+.1+a*.5*rz-i*.85*rx,z+i*.85,1.25,.05,.31,-a*.5,rz,false,rx)}
}
centerDetails(box,inst,ball,pole,label)
town(scene,inst,box,ball,pole,cube,rand)
for(let [g,arr] of batches)for(let [i,all] of arr.entries()){
 let chunks=new Map()
 for(let item of all){
 let m=item[0].elements,id=Math.floor(m[12]/180)+100*Math.floor(m[14]/180)
 if(!chunks.has(id))chunks.set(id,[])
 chunks.get(id).push(item)
 }
 for(let list of chunks.values()){
 let b=new T.InstancedMesh(g,mat,list.length);list.forEach(([m,c,o],j)=>{if(o)o.parts.push([b,j,m]);b.setMatrixAt(j,m);b.setColorAt(j,c)})
 b.castShadow=!!i;b.receiveShadow=true;scene.add(b)
}
}
batches.clear()
const collapsed=new T.Matrix4().makeScale(0,0,0)
export function clearView(p){
 let vx=camera.position.x-p.x,vz=camera.position.z-p.z,d=vx*vx+vz*vz
 for(let o of foliage){
 let dx=o.x-p.x,dz=o.z-p.z,u=(dx*vx+dz*vz)/(d||.001)
 let near=u>0&&u<1+o.r/Math.sqrt(d)&&Math.hypot(dx-u*vx,dz-u*vz)<o.r
 let hide=near&&(!o.tree||Math.hypot(dx-u*vx,dz-u*vz)<.77||u>.42||camera.position.y>4)
 if(hide===o.hidden)continue
 o.hidden=hide
 for(let [b,j,m] of o.parts){b.setMatrixAt(j,hide?collapsed:m);b.instanceMatrix.needsUpdate=true}
 for(let v of o.plates)v.visible=!hide
 }
}
const starPath=new T.Shape()
for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?.257:.49;starPath[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
starPath.closePath()
const starGeo=new T.ExtrudeGeometry(starPath,{depth:.115,bevelSegments:3,bevelThickness:.048,bevelSize:.048,curveSegments:1});starGeo.translate(0,0,-.06)
const starMat=new T.MeshStandardMaterial({color:0xffcb13,roughness:.29,metalness:.24,emissive:0xff8a00,emissiveIntensity:.42})
const halo=graphic(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff68a99');g.addColorStop(.4,'#ffdc4644');g.addColorStop(1,'#ffca0000');c.fillStyle=g;c.fillRect(0,0,128,128)})
const spark=graphic(128,128,c=>{c.fillStyle='white';c.beginPath();c.moveTo(64,0);for(let i=0;i<4;i++){c.translate(64,64);c.rotate(Math.PI/2);c.translate(-64,-64);c.quadraticCurveTo(64,64,64,0)}c.fill()})
const starMesh=new T.InstancedMesh(starGeo,starMat,stars.length);scene.add(starMesh);starMesh.frustumCulled=false
const pools=Array.from({length:105},()=>[shadow(0,0,1.35,.76),panel(halo,0,1,0,1.84,1.84),panel(spark,0,1,0,.23,.23),panel(spark,0,1,0,.14,.14)])
const leaves=new T.InstancedMesh(rock,mat,210);leaves.frustumCulled=false;scene.add(leaves)
const flutter=Array.from({length:210},(_,i)=>{let [x,z,k,t]=pick(trees);leaves.setColorAt(i,new T.Color(pick(palette[t])));return [x+rand()*9-4.5,z+rand()*8-4,rand()]})
const bits=[]
export function burst(x,y,z,col=0xffcc00,num=14){
 for(let j=0;j<num;j++){let m=new T.Mesh(rock,new T.MeshBasicMaterial({color:j%3?col:0xfff6b7}));scene.add(m);m.position.set(x,y,z);bits.push({m,v:new T.Vector3(Math.random()*5-2.5,Math.random()*5,Math.random()*5-2.5),life:.5})}}
export function animate(t,dt,gone){
 for(let i=bits.length-1;i>=0;i--){let b=bits[i];b.life-=dt;b.v.y-=11*dt;b.m.position.addScaledVector(b.v,dt);b.m.scale.setScalar(b.life*.24);if(b.life<0){scene.remove(b.m);b.m.material.dispose();bits.splice(i,1)}}
 flutter.forEach(([x,z,q],i)=>{dummy.rotation.set(t+i,t*2+i,t*3);dummy.position.set(x+Math.sin(i+t)+1.5*Math.cos(q+t),ground(x,z)+6-((t*.86+q*6)%6),z+Math.sin(i+t));dummy.scale.set(.089,.018,.06);dummy.updateMatrix();leaves.setMatrixAt(i,dummy.matrix)});leaves.instanceMatrix.needsUpdate=true
updateDetail(camera.position.x,camera.position.z);sky.position.copy(camera.position);clouds.position.copy(camera.position)
 if(sun.target.position.distanceTo(camera.position)>28||!sun.userData.ready){
 sun.userData.ready=true;sun.target.position.copy(camera.position);sun.position.copy(camera.position).add(new T.Vector3(-48,66,32));render.shadowMap.needsUpdate=true
 }
 let count=0
 stars.forEach(([x,z],i)=>{
 let d=(camera.position.x-x)**2+(camera.position.z-z)**2
 if(gone.has(i)||d>68*68||d<1.2||count>=pools.length)return
 let [s,g,h,j]=pools[count],alt=ground(x,z)+(inside(x,z,pool)?.34:0),y=alt+1.05+.12*Math.sin(t*2.45+i)
 s.visible=g.visible=h.visible=j.visible=true
 s.position.set(x,alt+.08,z);g.position.set(x,y,z)
 dummy.position.set(x,y,z);dummy.rotation.set(0,Math.sin(t*1.85+i)*.58+Math.atan2(camera.position.x-x,camera.position.z-z),.08*Math.cos(t*2+i));dummy.scale.setScalar(1);dummy.updateMatrix();starMesh.setMatrixAt(count++,dummy.matrix)
 let a=t*2.4+i
 g.position.y=y;g.quaternion.copy(camera.quaternion)
 for(let k of [h,j]){a+=3.48;k.position.set(x+Math.cos(a)*.61,y+.58*Math.sin(a),z);k.quaternion.copy(camera.quaternion);k.scale.setScalar(.1+.18*Math.pow(Math.cos(a*2),6))}
 })
 for(let i=count;i<pools.length;i++)for(let p of pools[i])p.visible=false
 starMesh.count=count;starMesh.instanceMatrix.needsUpdate=true
 for(let i=0;i<660;i++){let [x,z]=jets[Math.floor(i/110)],u=(i*.618+t*.83)%1,r=u*(.35+(i%9)*.17);drops[i*3]=x+r*Math.cos(i*5);drops[i*3+1]=poolHeight+.4+u*(1-u)*(24+i%13);drops[i*3+2]=z+r*Math.sin(i*5)}
 spray.attributes.position.needsUpdate=true
}
const materials=new Map()
function part(group,g,c,x,y,z,w,h,d){
 if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
 let m=new T.Mesh(g,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m}
const rounded=new RoundedBoxGeometry(1,1,1,2,.24),orb=new T.SphereGeometry(1,20,14)
function node(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
export function runner(color){
 const base=node(scene),body=node(base),head=node(body,0,1.49,0),legs=[],arms=[]
 let coat=colors[color],hair=0x452929,skin=[0xf6b27d,0x9c5c3c,0xffcd92,0xb66b41][color%4],jeans=0x203254,shoe=0xfff5e1
 part(body,rounded,coat,0,.99,0,.64,.66,.43)
 part(body,rounded,navy,0,.707,0,.64,.126,.43)
 part(body,rounded,gold,0,.737,0,.643,.042,.437)
 part(body,orb,navy,0,1.265,.045,.37,.126,.287)
 part(body,orb,coat,0,1.27,.067,.37,.118,.292)
 panel(logo,0,.996,.219,.407,.407,0,body)
 part(head,rounded,skin,0,.02,0,.61,.56,.57)
 part(head,rounded,hair,0,.11,.07,.646,.53,.525)
 for(let i=-2;i<=2;i++)part(head,orb,hair,.112*i,-.096,.224,.089,.083,.093)
 part(head,orb,coat,0,.24,.018,.39,.292,.39)
 part(head,pole,coat,0,.214,.012,.389,.108,.39)
 part(head,orb,gold,0,.213,-.326,.38,.035,.28)
 part(head,orb,gold,0,.532,0,.053,.037,.053)
 part(head,rounded,navy,0,.218,.392,.232,.09,.03)
 part(head,rounded,gold,0,.207,.411,.195,.044,.017)
 panel(logo,0,.348,-.361,.205,.193,Math.PI,head)
 for(let a of [-1,1]){
 part(head,orb,skin,a*.308,-.018,-.011,.063,.081,.071)
 part(head,orb,0x221d2b,a*.123,0,-.28,.029,.052,.022)
 part(head,rounded,hair,a*.29,.081,-.103,.069,.198,.136)
 let leg=node(body,a*.178,.68,0),arm=node(body,a*.391,1.193,0);legs.push(leg);arms.push(arm);arm.rotation.z=a*.13
 part(leg,rounded,jeans,0,-.23,0,.266,.535,.317)
 part(leg,rounded,0x132646,0,-.443,0,.269,.1,.32)
 part(leg,rounded,shoe,0,-.56,-.049,.281,.2,.44)
 part(leg,rounded,coat,0,-.54,-.045,.284,.107,.439)
 part(leg,rounded,gold,0,-.533,.172,.156,.068,.028)
 part(arm,rounded,shoe,0,-.174,0,.221,.533,.304)
 part(arm,rounded,coat,0,-.398,0,.227,.109,.298)
 part(arm,rounded,gold,0,-.389,0,.23,.036,.3)
 part(arm,orb,skin,0,-.5,-.014,.108,.12,.117)
 }
 const car=node(base),scoot=node(base),wheels=[]
 const trim=0x17263c,glass=0x294561
 function detail(parent,c,x,y,z,w,h,d){return part(parent,rounded,c,x,y,z,w,h,d)}
 function wheel(parent,x,y,z,r,width){
  let pivot=node(parent,x,y,z)
  for(let [rad,thick,c] of [[1,1,0x141d2a],[.63,1.04,0xc5d4dc],[.33,1.08,trim]]){
   let tire=part(pivot,pole,c,0,0,0,r*rad,width*thick,r*rad);tire.rotation.z=Math.PI/2
  }
  wheels.push([pivot,r])
 }
 detail(car,trim,0,.47,0,1.96,.36,4.04)
 detail(car,coat,0,.8,0,2,.69,4.18)
 detail(car,glass,0,1.28,.23,1.8,.78,2.49)
 detail(car,coat,0,1.68,.2,1.84,.15,2.4)
 detail(car,trim,0,.67,2.08,1.87,.28,.1)
 detail(car,0xffcd41,0,.68,2.14,.54,.2,.04)
 detail(car,coat,0,1.2,1.48,1.86,.11,.27)
 detail(car,gold,0,1.762,.18,.24,.02,2.16)
 detail(car,gold,0,1.15,-1.46,.24,.027,.92)
 for(let s of [-1,1]){
  detail(car,0xff352e,s*.69,.88,2.05,.45,.23,.13)
  detail(car,0xfffacc,s*.68,.85,-2.06,.45,.26,.12)
  detail(car,coat,s*.91,1.31,.02,.075,.68,.13)
  detail(car,coat,s*1.02,1.23,-.81,.23,.14,.2)
  for(let j of [-1,1])wheel(car,s*.93,.37,j*1.31,.39,.26)
 }
 detail(scoot,coat,0,.22,0,.47,.17,1.38)
 detail(scoot,trim,0,.8,-.55,.092,1.22,.1)
 detail(scoot,coat,0,1.39,-.55,1.02,.09,.11)
 detail(scoot,gold,0,.33,.63,.38,.17,.22)
 for(let s of [-1,1])wheel(scoot,0,.18,s*.68,.2,.136)
 let sh=shadow(0,0,1.48,1),cycle=0
 return {base,color,remove(){scene.remove(base,sh)},update(p,dt,t){
 let k=Math.min(1,p.speed*.19),jump=p.y>.01&&Math.abs(p.vy)>.01
 cycle+=dt*(6+p.speed*1.02)
 car.visible=p.ride===1;scoot.visible=p.ride===2;body.visible=!car.visible
 let slope=p.ride?Math.atan((ground(p.x+Math.sin(p.angle),p.z+Math.cos(p.angle))-ground(p.x-Math.sin(p.angle),p.z-Math.cos(p.angle)))/2):0
 car.rotation.x=scoot.rotation.x=-slope
 for(let [w,r] of wheels)w.rotation.x-=dt*(p.drive||0)/r
 sh.scale.set(car.visible?3:1.48,car.visible?5:1,1);sh.rotation.order='YXZ';sh.rotation.y=p.angle;sh.rotation.x=-Math.PI/2-slope
 let floor=ground(p.x,p.z);base.position.set(p.x,floor+.056+p.y,p.z)
 sh.position.set(p.x,floor+(inside(p.x,p.z,pool)?.38:.082),p.z)
 base.rotation.y+=Math.atan2(Math.sin(p.angle-base.rotation.y),Math.cos(p.angle-base.rotation.y))*Math.min(1,dt*17)
 body.position.y=jump?0:k*.104*Math.abs(Math.sin(cycle))+.01*Math.sin(t*3);body.rotation.x=-k*.12
 legs.forEach((l,i)=>{let a=i?1:-1;l.rotation.x=jump?a*.55:a*k*.79*Math.sin(cycle);arms[i].rotation.x=jump?-a*1.2:-l.rotation.x+.11;arms[i].rotation.z=a*(.13+(jump?.97:0))})
 if(scoot.visible){body.position.y=.28;body.rotation.x=-slope;legs.forEach(l=>l.rotation.x=0);arms.forEach(a=>a.rotation.x=1.52)}
 head.rotation.z=Math.sin(t*2)*.027
 }}
}
