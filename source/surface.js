import {paths,areas,blocks,bounds,buildings,trees,pads,boundary} from './geo.js'
const packed=paths.map(a=>[...a,...bounds(a[0])])
export function paint(c,map=false,detail=false,X=0,Z=0){
 const lines=detail?packed.filter(([p,w,k,n,l,t,r,b])=>l<X+60&&r>X-60&&t<Z+60&&b>Z-60):packed
 function shape(p,fill,stroke,w=1,closed=true){
  c.beginPath();for(let q of p)c.lineTo(...q)
  if(closed)c.closePath()
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
 }
 c.fillStyle=map?'#739f6d':'#6eaa3e';c.fillRect(-2100,-3100,5200,7200)
 shape(boundary,map?'#a6cd79':'#99c951',map?'#658f61':'#8db551',1.6)
 for(let [x,z,s] of trees){
 c.fillStyle=map?'#658e403a':'#55753160';c.beginPath();c.arc(x,z,s*(map?3.8:2.3),0,6.29);c.fill()
 }
 for(let [p,t] of areas){
 let col=({commons:'#cb956c',woods:'#669848',park:'#71ba60',parking:'#878a94',water:'#38b3d5',pool:'#4ed2ec',tennis:'#4589ab',baseball:'#ba985f',running:'#cf7859'})[t]||'#6ab450'
 shape(p,col,t==='pool'?'#efdcb4':t==='parking'?'#d8d7be':'#fffbd6',t==='pool'?1:.45)
 if(['soccer','american_football','tennis'].includes(t)){
 let a=p[0],b=p[1],r=Math.atan2(b[1]-a[1],b[0]-a[0])
 c.save();c.clip();c.translate(...a);c.rotate(r)
 c.fillStyle='#ffffff91'
 for(let i=-24;i<24;i++)c.fillRect(i*9.14,-220,.24,440)
 c.restore()
 }
 }
 c.lineJoin='round';c.lineCap='round'
 for(let [p,w,k] of lines)if(k==='creek')shape(p,null,'#46bad9',w,false)
 for(let mode=0;mode<4;mode++)for(let [p,w,k] of lines){
 if(k==="creek")continue
 let walk=w<5.9
 if(walk!==(mode>1))continue
 let wide=map?w+1.5:w
 shape(p,null,mode%2?(walk?k==='steps'?'#d3b597':'#efdebf':'#707581'):(walk?'#c3916c':'#c1b79e'),wide+(mode%2?0:.86),false)
 if(mode===1&&w>=8){c.setLineDash([3,4]);shape(p,null,'#ffe287',.26,false);c.setLineDash([])}
 }
 if(detail){
  for(let [p,w,k] of lines){
   if(k==='creek')continue
   if(w>=5.9){
    if(w>=8)for(let j=1;j<p.length;j++){
     let [x,z]=p[j-1],[a,b]=p[j],d=Math.hypot(a-x,b-z)
     if(d<16)continue
     c.save();c.translate(x,z);c.rotate(Math.atan2(b-z,a-x));c.fillStyle='#fff6dd'
     for(let s of [-1,1])c.fillRect(2,w*.45*s,d-4,.11)
     c.restore()
    }
    continue
   }
   c.strokeStyle='#694d3337';c.lineWidth=.07;c.beginPath()
   for(let i=1;i<p.length;i++){
    let [x,z]=p[i-1],[X,Z]=p[i],d=Math.hypot(X-x,Z-z),dx=(X-x)/d,dz=(Z-z)/d
    for(let u=1.4;u<d;u+=2.25){c.moveTo(x+u*dx-w*.5*dz,z+u*dz+w*.5*dx);c.lineTo(x+u*dx+w*.5*dz,z+u*dz-w*.5*dx)}
    if(w>4){c.moveTo(x,z);c.lineTo(X,Z)}
   }
   c.stroke()
  }
 }
 if(map){
 for(let [p,n,h] of buildings.concat(blocks))shape(p,h>25?'#985338':'#c3845e','#874f40',.85)
 for(let [x,z] of pads){c.fillStyle='#16bec6';c.fillRect(x-2,z-2,4,4)}
 }
}
