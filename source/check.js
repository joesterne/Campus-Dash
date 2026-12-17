import assert from 'node:assert/strict'
import {game,stars,blocked,boundary,inside,travel,destinations,start,ground} from './game.js'
for (const [x,z] of [...stars,...start,...destinations.map(d=>d.slice(1))]) {
 assert(inside(x,z,boundary),[x,z]+' outside')
 assert(!blocked(x,z),[x,z]+' blocked')
 assert(Number.isFinite(ground(x,z)))
}
for(let [i,d] of destinations.entries()){
 let sim=game(),p=sim.join('r','Runner')
 travel(p,i);assert.equal(p.x,d[1])
 sim.tick(1/30)
 p.ctl.x=-Math.sin(p.angle);p.ctl.z=-Math.cos(p.angle)
 for(let j=0;j<35;j++)sim.tick(1/30)
 assert(Math.hypot(p.x-d[1],p.z-d[2])>3,d[0]+' stuck')
}
for(let j=1;j<=8;j++){
 const g=game(),players=Array.from({length:j},(_,i)=>g.join('r'+i,'runner'))
 if(j===8)assert(!g.join('extra','runner'))
 players[0].ctl.x=-.94;players[0].ctl.z=.34
 for(let i=0;i<2702;i++)g.tick(1/30)
 let s=g.state()
 assert.equal(s.phase,'results')
 assert(s.players[0].score>0)
 for(let i=0;i<274;i++)g.tick(1/30)
 s=g.state()
 assert.equal(s.phase,'ready')
 assert.equal(s.round,2)
 assert(s.players.every(p=>p.score===0))
 assert.equal(s.gone.length,0)
 players.forEach(p=>g.leave(p.id))
 assert.equal(g.state().players.length,0)
}
console.log('Star placement, travel and rounds with 1–8 players passed.')
