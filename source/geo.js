import raw from './grounds.json' with {type:'json'}
export const {buildings,areas,paths,stars,lamps,trees,pads,grid,boundary}=raw
export const limit=(x,m,M)=>Math.max(m,Math.min(M,x))
export function ground(x,z){
 let a=limit((x+600)/5,0,291.9999),b=limit((z+860)/5,0,421.9999),i=Math.floor(a),j=Math.floor(b),k=i+293*j
 let u=a-i,v=b-j
 return (u+v<=1?grid[k]*(1-u-v)+grid[k+1]*u+grid[k+293]*v:grid[k+294]*(u+v-1)+grid[k+1]*(1-v)+grid[k+293]*(1-u))/20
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
const walls=[...buildings.map(b=>b[0]),pond].map(p=>[...bounds(p),p])
export function blocked(x,z,r=.37){
 for(let w of walls){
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
 let pts=stars.slice().sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))
 for(let [a,b] of pts.slice(0,15)){
 let yaw=Math.atan2(a-u,b-v),X=a+4.5*Math.sin(yaw),Z=b+4.5*Math.cos(yaw)
 if(inside(X,Z,boundary)&&!blocked(X,Z,1)&&!blocked((X+a)/2,(Z+b)/2)&&stars.every(([j,k])=>(X-j)**2+(Z-k)**2>6))return [name,X,Z,yaw]
 }
 throw Error(name)
})
