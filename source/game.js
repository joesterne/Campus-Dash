import {boundary,inside,blocked,limit,pads,stars,start,destinations,heading,street} from './geo.js'
export * from './geo.js'
export const colors=['#1856b7','#ef5048','#0cad89','#974ee8','#f68228','#e64090','#119dbd','#526176']
const edges=new Map()
const buckets=new Map()
const key=(x,z)=>Math.floor(x/30)+Math.floor(z/30)*1000
stars.forEach(([x,z],i)=>{
 let k=key(x,z)
 for(let b of [-1000,0,1000])for(let a of [-1,0,1]){
  let h=k+b+a
  if(!buckets.has(h))buckets.set(h,[])
  buckets.get(h).push(i)
 }
})
function neighbors(i){
 if(!edges.has(i)){
 let [x,z]=stars[i],opts=[]
 stars.forEach(([a,b],j)=>{
 if(i===j||(a-x)**2+(b-z)**2>18**2)return
 for(let l=1;l<=22;l++)if(blocked(x+(a-x)*l/22,z+(b-z)*l/22,.55)||!inside(x+(a-x)*l/22,z+(b-z)*l/22,boundary))return
 opts.push(j)
 })
 edges.set(i,opts)
 }
 return edges.get(i)
}
export function travel(p,i){
 if(!Number.isInteger(i)||!destinations[i]||p.cool>0)return
 let [name,x,z,angle]=destinations[i]
 Object.assign(p,{drive:0,x,z,angle,vy:0,y:0,speed:0,boost:0,cool:10,trip:(p.trip||0)+1,to:i,ctl:{x:0,z:0}})
}
export function move(p,c,dt){
 if(p.ride){
 const car=p.ride===1
 let road=street(p.x,p.z),throttle=-c.z,top=road==="Ithaca Commons"?6:road?(car?32:20):(car?11:13)
 if(c.run&&road&&road!=="Ithaca Commons")top*=1.22
 const target=c.jump?0:throttle*top*(throttle<0?.42:1)
 const change=dt*(c.jump?38:!throttle?9:target*p.drive<0?24:car?13:10)
 p.drive=limit(p.drive+limit(target-p.drive,-change,change),-top,top)
 p.angle-=c.x*dt*(car?1.85:2.5)*limit(Math.abs(p.drive)/3,.42,1)*(p.drive<0?-1:1)
 let u=-Math.sin(p.angle),v=-Math.cos(p.angle)
 let x=p.x+u*p.drive*dt,z=p.z+v*p.drive*dt
 const r=car?1:.51
 if(inside(x,z,boundary)&&!blocked(x,z,r)&&!blocked(x+u*r,z+v*r,r)&&!blocked(x-u*r,z-v*r,r)){p.x=x;p.z=z}
 else p.drive=0
 p.speed=Math.abs(p.drive);p.cool=Math.max(0,p.cool-dt);p.boost=0
 return
 }
 let m=Math.hypot(c.x,c.z),v=(c.run?9.8:6.3)*(p.boost>0?1.55:1)/(Math.max(1,m))
 if(c.jump&&p.y<=0){p.vy=8.6;p.y=.001}
 p.vy-=22*dt;p.y=Math.max(0,p.y+p.vy*dt);if(!p.y)p.vy=0
 if(m>.03)p.angle=Math.atan2(-c.x,-c.z)
 let ox=p.x,oz=p.z
 let X=p.x+c.x*v*dt,Z=p.z+c.z*v*dt
 if(!blocked(X,p.z)&&inside(X,p.z,boundary))p.x=X
 if(!blocked(p.x,Z)&&inside(p.x,Z,boundary))p.z=Z
 p.cool=Math.max(0,p.cool-dt)
 p.speed=Math.hypot(p.x-ox,p.z-oz)/dt
 p.boost=Math.max(0,p.boost-dt)
 if(pads.some(([a,b])=>Math.abs(p.x-a)<1.55&&Math.abs(p.z-b)<1.55))p.boost=2
}
export function game(){
 let ps=[],timer=90,phase='ready',cd=stars.map(()=>0),events=[],round=1
 function reset(p){let [x,z]=p.bot?[[0,0],[19,19.6],[17,25],[5,11.6]][p.bot]:start[p.slot]
 Object.assign(p,{ride:0,drive:0,roam:false,x,z,y:0,vy:0,speed:0,angle:heading,trip:0,cool:0,score:0,boost:0,target:-1,last:-1,ctl:{x:0,z:0},ack:0})}
 function bots(){
 let humans=ps.filter(p=>!p.bot).length,n=humans?Math.max(0,4-humans):0
 ps=ps.filter(p=>!p.bot||p.bot<=n)
 for(let i=1;i<=n;i++)if(!ps.find(p=>p.bot===i)){
 let p={id:'b'+i,bot:i,name:['','Piper','Finn','Blair'][i],color:i};reset(p);ps.push(p)}
 }
 function join(id,name,color){
 let slot=start.findIndex((_,i)=>!ps.find(p=>p.slot===i));if(slot<0)return
 let p={id,name,slot,color:color??[0,4,5,6,7,1,2,3][slot]};reset(p);ps.push(p);bots();return p}
 function leave(id){ps=ps.filter(p=>p.id!==id);bots()}
 function option(p,m){
 if(m.action==='ride'){
 let k=(p.ride+1)%3,u=Math.sin(p.angle),v=Math.cos(p.angle)
 if(k===1&&(blocked(p.x,p.z,1)||blocked(p.x+u,p.z+v,1)||blocked(p.x-u,p.z-v,1)))k=2
 Object.assign(p,{ride:k,drive:0,vy:0,y:0,speed:0,boost:0})
 }
 if(m.action==='roam'){p.roam=!p.roam;p.score=0;p.drive=0;p.speed=0;p.ctl={x:0,z:0}}
 }
 function tick(dt){
 for(let p of ps)if(p.roam){move(p,p.ctl,dt);p.ctl.jump=false;p.cool=0}
 if(phase==='results'){timer-=dt;if(timer<=0){timer=90;phase='ready';ps.filter(p=>!p.roam).forEach(reset);cd.fill(0);round++}return}
 if(phase==='ready'){
 ps.forEach(p=>p.cool=0);if(!ps.some(p=>!p.roam&&!p.bot&&(p.ctl.x||p.ctl.z||p.ctl.jump)))return
 phase='play'
 }
 timer-=dt
 if(timer<=0){phase='results';timer=9;return}
 cd.forEach((v,i)=>{if(v>0)cd[i]=Math.max(0,v-dt)})
 for(let p of ps){
 if(p.roam)continue
 if(p.bot){
 let dist=i=>Math.hypot(stars[i][0]-p.x,stars[i][1]-p.z)
 if(p.target<0)p.target=(buckets.get(key(p.x,p.z))||[]).slice().sort((a,b)=>dist(a)-dist(b))[0]
 if(dist(p.target)<.32){
 let t=p.target,opts=neighbors(t),cost=i=>cd[i]*3+(p.last===i?30:0)+Math.random()*8
 let next=opts.map(i=>[i,cost(i)]).sort((a,b)=>a[1]-b[1])[0];if(next)p.target=next[0];p.last=t
 }
 let [x,z]=stars[p.target],v=(.68+p.bot*.05)/Math.max(.1,dist(p.target));p.ctl={x:(x-p.x)*v,z:(z-p.z)*v}
 }
 move(p,p.ctl,dt);p.ctl.jump=false;p.ack=p.ctl.seq||0
 for(let i of buckets.get(key(p.x,p.z))||[]){let [x,z]=stars[i];if(!cd[i]&&Math.hypot(p.x-x,p.z-z)<1.45){
 cd[i]=16;p.score++;events.push([p.id,i])}}
 }}
 function state(){let data={timer,phase,round,players:ps.map(({ctl,last,target,...p})=>p),gone:cd.flatMap((v,i)=>v>0?[i]:[]),events};events=[];return data}
 return {join,leave,tick,state,option}
}
