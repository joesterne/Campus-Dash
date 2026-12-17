import * as T from 'three'
import {blocks,bounds,ground,groves,parked} from './geo.js'

// One textured mesh per city block keeps the full street grid inexpensive to draw.
export function town(scene,inst,box,ball,pole,cube,rand){
 const tile=document.createElement('canvas');tile.width=tile.height=256
 const c=tile.getContext('2d')
 function rect(col,...args){c.fillStyle=col;c.fillRect(...args)}
 rect('#fff',0,0,256,256)
 for(let y=0;y<256;y+=9)for(let x=y%2?0:-10;x<256;x+=24)rect('#efe7dd',x,y,23,8)
 rect('#fff',0,0,256,13);rect('#bda892',0,13,256,4)
 rect('#b39e88',38,39,180,168);rect('#ffffff',41,44,174,158);rect('#49749d',50,53,156,140)
 rect('#345171',50,97,156,96);rect('#e9dfd0',124,50,7,150);rect('#fff',28,200,200,12)
 const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 const mat=new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide})
 const chunks=new Map()
 for(const [p,n,h] of blocks){
  let [l,t,r,b]=bounds(p),id=Math.floor(l/135)+1000*Math.floor(t/135)
  if(!chunks.has(id))chunks.set(id,{pos:[],rgb:[],uv:[]})
  const {pos,rgb,uv}=chunks.get(id)
  const col=new T.Color([0xefad85,0xe58e72,0xffeed0,0xcddcec,0xc4bca6,0xcc7961,0xe4c5a3][Math.floor(rand()*7)])
  const heights=p.map(pt=>ground(...pt)),top=Math.max(...heights)+h,base=Math.min(...heights)-.5
  const floors=Math.max(1,Math.round((top-base)/3.75))
  for(let j=0;j<p.length;j++){
   const [x,z]=p[j],[a,d]=p[(j+1)%p.length],w=Math.max(1,Math.round(Math.hypot(x-a,z-d)/3.3))
   pos.push(x,base,z,x,top,z,a,top,d,x,base,z,a,top,d,a,base,d)
   uv.push(0,0,0,floors,w,floors,0,0,w,floors,w,0)
   for(let k=0;k<6;k++)rgb.push(col.r,col.g,col.b)
  }
  for(let tri of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))for(let k of tri){
   pos.push(p[k][0],top,p[k][1]);uv.push(.04,.98);rgb.push(.18,.21,.24)
  }
  let x=(l+r)/2,z=(t+b)/2
  if(h<9&&r-l<23&&b-t<25){
   let [a,d]=p[0],[u,v]=p[1],ang=Math.atan2(d-v,u-a)
   let w=0,len=0
   for(let [X,Z] of p){w=Math.max(w,Math.abs((X-x)*Math.cos(ang)-(Z-z)*Math.sin(ang)));len=Math.max(len,Math.abs((X-x)*Math.sin(ang)+(Z-z)*Math.cos(ang)))}
   for(let sign of [-1,1])box(0x494658,x+sign*w*.5*Math.cos(ang),top+w*.17,z-sign*w*.5*Math.sin(ang),w*1.13,.36,len*2+.5,ang,-sign*.34)
  }
 }
 for(let {pos,uv,rgb} of chunks.values()){
  let g=new T.BufferGeometry()
  for(let [name,data,size] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.computeVertexNormals()
  let m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;scene.add(m)
 }
 for(let [x,z] of groves){
  let y=ground(x,z),k=rand()*.72+.8
  inst(pole,0x68452d,x,y+2*k,z,.23,4.65*k,.23)
  inst(ball,[0xff9a17,0xe05330,0x719847,0x76a243,0xfac527][Math.floor(rand()*5)],x,y+5.7*k,z,2.7*k,3.4*k,2.7*k,rand(),rand()*.35)
 }
 for(let [x,z,a] of parked){
  let y=ground(x,z),color=[0xe74536,0x25669a,0x26405a,0xe7e6dd,0xf59d24][Math.floor(rand()*5)]
  let tilt=Math.atan2(ground(x+Math.cos(a),z-Math.sin(a))-ground(x-Math.cos(a),z+Math.sin(a)),2)
  box(color,x,y+.65,z,4.05,.79,1.76,a,tilt)
  box(0x25405a,x,y+1.26,z,2.36,.65,1.55,a,tilt)
  box(color,x,y+1.6,z,2.4,.1,1.63,a,tilt)
  for(let j of [-1,1])for(let k of [-1,1]){
   let u=j*1.26,v=k*.82
   box(0x222839,x+u*Math.cos(a)+v*Math.sin(a),y+.34+tilt*u,z-u*Math.sin(a)+v*Math.cos(a),.69,.68,.25,a,tilt)
  }
 }
}

// Storefronts follow each mapped facade. Street furniture frames the Commons.
export function centerDetails(box,inst,ball,pole,label){
 const palette=[0xb43929,0x186763,0x293653,0x854c31,0x365751]
 const names=['Books','Market','Coffee','Bakery','Records','Gallery','Pizza','Deli']
 let count=0
 for(let [p] of blocks){
  for(let j=0;j<p.length;j++){
   let [x,z]=p[j],[a,b]=p[(j+1)%p.length]
   if(Math.abs(z+2010)>155||Math.abs(x)>450)continue
   let len=Math.hypot(a-x,b-z)
   if(len<6||len>76)continue
   let r=Math.atan2(z-b,a-x)+Math.PI,c=Math.cos(r),s=Math.sin(r)
   let m=Math.ceil(len/12)
   for(let i=0;i<m;i++){
    let X=x+(a-x)*(i+.5)/m,Z=z+(b-z)*(i+.5)/m,Y=ground(X,Z),w=len/m-.36
    let color=palette[(count++)%palette.length]
    const face=(col,u,y,d,W,H,D)=>box(col,X+c*u+s*d,Y+y,Z-s*u+c*d,W,H,D,r)
    face(0x3b4450,0,1.45,.075,w,3.3,.19)
    face(0x49748c,0,1.42,.2,w-.5,2.36,.08)
    for(let u=-w*.42;u<w*.48;u+=1.75)face(0x222635,u,1.46,.26,.083,2.62,.13)
    face(color,0,3,.55,w,.48,1.26)
    face(0xffe5bf,0,2.8,1.17,w,.075,.06)
    if(Math.abs(Z+2010)<33&&X>-130&&X<165){
     face(color,0,3.5,.16,w,.91,.26)
     label(names[count%names.length],X+.33*s,Y+3.52,Z+.33*c,Math.min(6,w-.4),.86,r)
    }
   }
  }
 }
 for(let x=-102;x<150;x+=17)for(let side of [-1,1]){
  let z=-2009-x*.049+side*6.6,y=ground(x,z)
  box(0x985d43,x,y+.31,z,3,.74,1.95)
  box(0xffdfb1,x,y+.72,z,3.14,.16,2.06)
  inst(pole,0x633520,x,y+2.4,z,.18,3.6,.18)
  for(let d of [-1,0,1])inst(ball,[0xf5a92c,0xd96321,0x90ac34][Math.abs(x+(side>0?1:0))%3],x+d,y+5-.7*Math.abs(d),z,1.76,2,1.75,d)
  let u=x+5
  inst(pole,0x1b2a39,u,y+2.5,z,.091,5,.091)
  inst(ball,0xfff3cd,u,y+5,z,.36,.48,.36)
  box(0x22405c,u+.78,y+3.48,z,1.28,1.96,.09,1.56)
  box(0xfbc832,u+.78,y+2.63,z,1.31,.13,.1,1.56)
 }
}
