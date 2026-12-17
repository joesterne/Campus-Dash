import streets from './streets.json' with {type:'json'}
import blocks0 from './blocks0.json' with {type:'json'}
import blocks1 from './blocks1.json' with {type:'json'}
import blocks2 from './blocks2.json' with {type:'json'}
import grades0 from './grades0.json' with {type:'json'}
import grades1 from './grades1.json' with {type:'json'}
import grades2 from './grades2.json' with {type:'json'}
import raw from './grounds.json' with {type:'json'}
export const {buildings,lamps,trees,pads}=raw
export const blocks=blocks0.concat(blocks1,blocks2),grid=grades0.concat(grades1,grades2)
export const {parked,trees:groves}=streets
export const boundary=[[-1980,-2980],[2980,-2980],[2980,3980],[-1980,3980]]
export const paths=raw.paths.concat(streets.paths),areas=raw.areas.concat(streets.areas)
export const stars=raw.stars.concat(streets.stars).filter(([x,z])=>inside(x,z,boundary))
const tile=(x,z)=>Math.floor(x/60)+Math.floor(z/60)*1000
function index(list,rect){
 const buckets=new Map()
 for(const item of list){
  let [l,t,r,b]=rect(item)
  for(let j=Math.floor(t/60);j<=Math.floor(b/60);j++)for(let i=Math.floor(l/60);i<=Math.floor(r/60);i++){
   const k=i+j*1000
   if(!buckets.has(k))buckets.set(k,[])
   buckets.get(k).push(item)
  }
 }
 return (x,z)=>buckets.get(tile(x,z))||[]
}
const lanes=[]
for(let [p,w,k,n] of paths)if(w>=5.9&&k!=='creek')for(let j=1;j<p.length;j++)lanes.push([...p[j-1],...p[j],w,n])
const roads=index(lanes,([x,z,X,Z])=>[Math.min(x,X)-12,Math.min(z,Z)-12,Math.max(x,X)+12,Math.max(z,Z)+12])
export function street(x,z){
 if(x>-118&&x<155&&Math.abs(z+2009+x*.049)<10)return 'Ithaca Commons'
 let name='',best=Infinity
 for(const [a,b,A,B,w,n] of roads(x,z)){
 let dx=A-a,dz=B-b,t=limit(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
 let d=(x-a-t*dx)**2+(z-b-t*dz)**2
 if(d<best&&d<(w*.5+1)**2){best=d;name=n||'Access road'}
 }
 return name
}
export const limit=(x,m,M)=>Math.max(m,Math.min(M,x))
export function ground(x,z){
 let a=limit((x+2000)/10,0,499.9999),b=limit((z+3000)/10,0,699.9999),i=Math.floor(a),j=Math.floor(b),k=i+501*j
 let u=a-i,v=b-j
 return (u+v<=1?grid[k]*(1-u-v)+grid[k+1]*u+grid[k+501]*v:grid[k+502]*(u+v-1)+grid[k+1]*(1-v)+grid[k+501]*(1-u))/20
}
export function inside(x,z,p){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let a=p[i],b=p[j]
 if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])hit=!hit
 }
 return hit
}
export const pool=areas.find(a=>a[1]==='pool')[0],pond=areas.find(a=>a[1]==='water')[0]
export function bounds(p){
 let x=p.map(q=>q[0]),z=p.map(q=>q[1])
 return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
}
const walls=[...buildings.concat(blocks).map(b=>b[0]),pond].map(p=>[...bounds(p),p])
const nearby=index(walls,([a,b,c,d])=>[a-4,b-4,c+4,d+4])
export function blocked(x,z,r=.37){
 for(let w of nearby(x,z)){
 if(x<w[0]-r||x>w[2]+r||z<w[1]-r||z>w[3]+r)continue
 let p=w[4]
 if(inside(x,z,p))return true
 for(let i=0,j=p.length-1;i<p.length;j=i++){
 let a=p[j],dx=p[i][0]-a[0],dz=p[i][1]-a[1],u=x-a[0],v=z-a[1],t=limit((u*dx+v*dz)/(dx*dx+dz*dz||1),0,1)
 if((u-t*dx)**2+(v-t*dz)**2<r*r)return true
 }
 }
 return false
}
export const heading=1.9158
export const start=[[34.07,15.38],[32.9,18.8],[31.5,15.7],[36.4,17.5],[36,14],[39,16],[38.9,13],[41,14.7]]
export const destinations=[['Dillingham Fountains',34,16,-21,32],['Muller Chapel',76,-115,62,-131],['Park Hall',210,-244,209,-284],['Campus Center',268,-35,267,-81],['The Towers',245,60,245,100],['Terraces',73,252,98,229],['Upper Quads',380,4,372,25],['Lower Quads',388,-196,384,-232],['Athletics & Events',510,-112,590,-155],['Butterfield Stadium',-143,286,-211,337],['Circle Apartments',-220,1000,-232,1080],['Gannett Center',207,-4,206,32],['Whalen Center',97,34,145,49],['Ford Observatory',296,453,282,438],['Garden Apartments',552,-461,549,-426]]
.map(([name,x,z,u,v],i)=>{
 if(i===4)return [name,251.8,-2.42,3.085]
 if(!i)return [name,...start[0],heading]
 let pts=raw.stars.slice().sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))
 for(let [a,b] of pts.slice(0,15)){
 let yaw=Math.atan2(a-u,b-v),X=a+4.5*Math.sin(yaw),Z=b+4.5*Math.cos(yaw)
 if(inside(X,Z,boundary)&&!blocked(X,Z,1)&&!blocked((X+a)/2,(Z+b)/2)&&stars.every(([j,k])=>(X-j)**2+(Z-k)**2>6))return [name,X,Z,yaw]
 }
 throw Error(name)
})

destinations.splice(1,0,['Ithaca Commons',-96,-2006,-1.52],['South Aurora St',86,-1041.6,-.46],['Danby Road',-292.6,-22.7,-.24],['Hudson Street',519.1,-848.8,.58],['South Hill Rec Way',529.3,-848.6,-2.33],['East King Road',880.5,1868.7,-1.62],['Coddington Road',1014.4,-176.2,-2.48],['DeWitt Park',154.1,-2220.5,.05],['State Street',-177,-1994,1.63],['Cayuga Street',-129.8,-1893.7,3.1])
