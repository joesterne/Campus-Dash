import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import {WebSocketServer} from 'ws'
import {game,limit,travel} from './game.js'
const port=Number(process.env.PORT||4173)
const html=fs.readFileSync(__dirname+'/Campus Dash.html')
const addr=Object.values(os.networkInterfaces()).flat().filter(a=>a.family==='IPv4'&&!a.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address)).map(a=>a.address)
let invite=addr.length?'http://'+addr[0]+':'+port+'/':''
const server=http.createServer((req,res)=>{
 if(req.url.split('?')[0]!=='/'){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(html)
})
const wss=new WebSocketServer({server,maxPayload:1024,path:'/play',verifyClient:({origin,req})=>origin==='http://'+req.headers.host||origin==='https://'+req.headers.host})
let sim=game(),players=new Map(),num=0,n=0
wss.on('connection',ws=>{
 const id='r'+ ++num,p=sim.join(id,'Runner '+num)
 if(!p)return ws.close(4001,'Full')
 players.set(ws,p);ws.send(JSON.stringify({id,invite}))
 let live=true,seen=Date.now()
 ws.on('pong',()=>live=true);ws.on('error',()=>ws.terminate())
 ws.on('message',data=>{
 let m;try{m=JSON.parse(data)}catch{return}
 if(!m)return
 if(m.action)sim.option(p,m);else if(Number.isInteger(m.travel)){travel(p,m.travel)}else if(m.profile){
 if(typeof m.name==='string')p.name=m.name.replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,14)||'Runner '+num
 if(Number.isInteger(m.color)&&m.color>=0&&m.color<8)p.color=m.color
 }else if(Number.isFinite(m.x)&&Number.isFinite(m.z)){
 seen=Date.now();p.ctl={x:limit(m.x,-1,1),z:limit(m.z,-1,1),jump:!!(m.jump||p.ctl.jump),run:!!m.run}
 }
 })
 ws.check=()=>{if(!live)return ws.terminate();live=false;ws.ping()}
 ws.checkIdle=()=>{if(Date.now()-seen>600)p.ctl={x:0,z:0}}
 ws.on('close',()=>{players.delete(ws);sim.leave(id);if(!players.size)sim=game()})
})
setInterval(()=>{if(!players.size)return
 for(let ws of players.keys())ws.checkIdle()
 sim.tick(1/30);n++
 if(n%2===0){let s=JSON.stringify(sim.state());for(let ws of players.keys())if(ws.readyState===1&&ws.bufferedAmount<32000)ws.send(s)}
},1000/30)
setInterval(()=>{for(let ws of players.keys())ws.check()},15000)
wss.on('error',()=>{});server.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port in use. Check the existing game at http://localhost:'+port:e.message);process.exit(1)})
server.listen(port,'0.0.0.0',()=>console.log('Campus Dash   •   http://localhost:'+port+'/\nFriends on this network can join at '+(invite||'your local network address')+'\nPress Control-C to stop.'))
