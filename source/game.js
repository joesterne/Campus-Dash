import {boundary,inside,blocked,limit,pads,stars,start,destinations,heading} from './geo.js'
export * from './geo.js'
export const colors=['#1856b7','#ef5048','#0cad89','#974ee8','#f68228','#e64090','#119dbd','#526176']
const edges=new Map()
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
 Object.assign(p,{x,z,angle,vy:0,y:0,speed:0,boost:0,cool:10,trip:(p.trip||0)+1,to:i,ctl:{x:0,z:0}})
}
export function move(p,c,dt){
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
 Object.assign(p,{x,z,y:0,vy:0,speed:0,angle:heading,trip:0,cool:0,score:0,boost:0,target:-1,last:-1,ctl:{x:0,z:0},ack:0})}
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
 function tick(dt){
 if(phase==='results'){timer-=dt;if(timer<=0){timer=90;phase='ready';ps.forEach(reset);cd.fill(0);round++}return}
 if(phase==='ready'){
 ps.forEach(p=>p.cool=0);if(!ps.some(p=>!p.bot&&(p.ctl.x||p.ctl.z||p.ctl.jump)))return
 phase='play'
 }
 timer-=dt
 if(timer<=0){phase='results';timer=9;return}
 cd.forEach((v,i)=>{if(v>0)cd[i]=Math.max(0,v-dt)})
 for(let p of ps){
 if(p.bot){
 let dist=i=>Math.hypot(stars[i][0]-p.x,stars[i][1]-p.z)
 if(p.target<0)p.target=stars.map((_,i)=>i).sort((a,b)=>dist(a)-dist(b))[0]
 if(dist(p.target)<.32){
 let t=p.target,opts=neighbors(t),cost=i=>cd[i]*3+(p.last===i?30:0)+Math.random()*8
 let next=opts.map(i=>[i,cost(i)]).sort((a,b)=>a[1]-b[1])[0];if(next)p.target=next[0];p.last=t
 }
 let [x,z]=stars[p.target],v=(.68+p.bot*.05)/Math.max(.1,dist(p.target));p.ctl={x:(x-p.x)*v,z:(z-p.z)*v}
 }
 move(p,p.ctl,dt);p.ctl.jump=false;p.ack=p.ctl.seq||0
 stars.forEach(([x,z],i)=>{if(!cd[i]&&Math.hypot(p.x-x,p.z-z)<1.45){
 cd[i]=16;p.score++;events.push([p.id,i])}})
 }}
 function state(){let data={timer,phase,round,players:ps.map(({ctl,last,target,...p})=>p),gone:cd.flatMap((v,i)=>v>0?[i]:[]),events};events=[];return data}
 return {join,leave,tick,state}
}
