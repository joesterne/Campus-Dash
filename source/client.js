import {T,scene,render,camera,size,animate,clearView,runner,burst} from './world.js'
import {game,buildings,paths,pool,pads,ground,blocks,street,bounds,blocked,heading,travel,destinations,colors,stars,limit,move} from './game.js'
import {paint} from './surface.js'
const $=s=>document.getElementById(s),keys=new Set(),avatars=new Map()
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<721
if(mobile)$('help').textContent='Drag the stick all the way to sprint. Swipe the scene to turn. Tap Jump to hop.'
if(innerWidth<721||innerHeight<520)$('rank').classList.add('fold')
let profile={},audio,muted=false
try{profile=JSON.parse(localStorage.campusProfile||'{}');muted=!!profile.muted}catch{}
function unlock(){if(!audio&&window.AudioContext)audio=new AudioContext();if(audio?.state==='suspended')audio.resume()}
function tone(hz,d=.11,delay=0,type='sine'){
 if(!audio||muted)return
 let o=audio.createOscillator(),g=audio.createGain(),a=audio.currentTime+delay
 o.type=type;o.frequency.value=hz;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(.085,a+.013);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.start(a);o.stop(a+d+.02)
}
let solo=location.protocol==='file:'||location.search.includes('solo'),sim,self,id,state,me,ws,url='',gone=new Set(),yaw=0,pitch=0,joy=[0,0],jump=false,drag,stick,choice=0,lastRows='',noticeUntil=0,online=false
function notice(s,ms=1700){$('notice').textContent=s;$('notice').hidden=false;noticeUntil=performance.now()+ms}
const dot=p=>'<i class="dot" style="--c:'+colors[p.color]+'"></i>'
function safe(s){let el=document.createElement('div');el.textContent=s;return el.innerHTML}
function standings(){
 let ps=state.players.filter(p=>!p.roam).sort((a,b)=>b.score-a.score||Number(!!a.bot)-Number(!!b.bot)||a.id.localeCompare(b.id))
 let rows=ps.map((p,i)=>'<div class="row '+(p.id===id?'me':'')+'"><b>'+(i+1)+'</b>'+dot(p)+'<span>'+safe(p.id===id?'You':p.name)+'</span><strong>'+p.score+'</strong><svg class="star"><use href="#star"/></svg></div>').join('')
 if(rows!==lastRows){$('rows').innerHTML=rows;lastRows=rows}
 let t=state.phase==='results'?0:Math.ceil(state.timer)
 $('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
 $('time').style.color=t<=10?'#ff947d':'white'
 $('points').textContent=me.score;$('hint').hidden=state.phase!=='ready'||me.roam||me.ride
 $('stats').hidden=$('rank').hidden=me.roam
 $('ride').textContent=['V · Car','V · Scooter','V · Walk'][me.ride]
 $('mode').textContent=me.roam?'Join race':'Free roam'
 $('jump').textContent=me.ride?'BRAKE':'JUMP'
 $('controls').hidden=!!me.ride
 $('drive').hidden=!me.ride
 $('road').hidden=!me.ride&&!me.roam
 $('road').textContent=(me.ride?Math.round(Math.abs(me.drive)*2.237)+' mph   ·   ':'')+(street(me.x,me.z)||(me.z<-1680?'Downtown Ithaca':'South Hill'))
 $('finish').hidden=me.roam||state.phase!=='results'
 if(!me.roam&&state.phase==='results'){$('atlas').hidden=true;
 $('finalRows').innerHTML=rows
 $('winner').textContent=ps[0].score===ps[1]?.score?'Tie game!':ps[0].id===id?'You win!':ps[0].name+' wins!'
 $('again').textContent='Next round in '+Math.ceil(state.timer)+'s'
 }
}
function receive(data){
 const reset=state?.round!==data.round||!me,old=me
 if(reset&&!old?.roam){yaw=heading;pitch=0;keys.clear();jump=false}
 if(data.phase==='results'&&state?.phase!=='results')[523,659,784,1046].forEach((n,i)=>tone(n,.38,i*.12))
 state=data;me=state.players.find(p=>p.id===id)
 if(!me)return
 if(!reset&&old&&me.trip!==old.trip&&me.trip){yaw=destinations[me.to][3];pitch=destinations[me.to][0]==="The Towers"?-.16:0;notice(destinations[me.to][0])}
 if(old&&me.ride!==old.ride){yaw=me.angle;pitch=0;notice(['On foot','Car','Scooter'][me.ride])}
 if(old&&!old.boost&&me.boost){notice('⚡ SPEED BOOST',1450);tone(330);tone(660,.25,.072)}
 gone=new Set(data.gone)
 for(let [pid,i] of data.events){
 let [x,z]=stars[i];burst(x,ground(x,z)+1,z)
 if(pid===id){tone(880,.18);tone(1318,.22,.07);$('points').animate([{transform:'scale(1.55)'},{transform:'scale(1)'}],{duration:260})}
 }
 for(let [pid,a] of avatars)if(!data.players.find(p=>p.id===pid&&p.color===a.obj.color)){
 a.obj.remove();a.el.remove();avatars.delete(pid)
 }
 for(let p of state.players){
 let a=avatars.get(p.id)
 if(!a){
 let el=document.createElement('div');el.className='tag';$('tags').append(el)
 a={el,obj:runner(p.color),pos:{...p}};avatars.set(p.id,a)
 }
 if(a.name!==p.name){a.name=p.name;a.el.innerHTML=dot(p)+safe(p.name);a.el.title=p.bot?'Computer runner':'Player'}
 if(reset||Math.hypot(p.x-a.pos.x,p.z-a.pos.z)>4)a.pos={...p}
 }
 standings()
}
function offline(){
 solo=true;online=false;sim=game();id='me';self=sim.join(id,profile.name||'Runner',profile.color);receive(sim.state())
}
function connect(){
 ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/play')
 ws.onmessage=e=>{let d=JSON.parse(e.data)
 if(d.id){id=d.id;online=true;url=location.hostname==='localhost'||location.hostname==='127.0.0.1'?d.invite:location.origin+'/';if(profile.name)ws.send(JSON.stringify({...profile,profile:true}));$('notice').hidden=true;return}
 receive(d)}
 ws.onclose=e=>{online=false;if(!state&&e.code!==4001){offline();notice('Solo practice • Server unavailable',3500);return}if(e.code===4001){notice('Game full • Solo practice',4500);offline();return}
 notice('Reconnecting…',5000);setTimeout(connect,1800)}
}
if(solo)offline();else connect()
function option(action){
 if(!me)return
 stop()
 if(solo)sim.option(self,{action})
 else if(online)ws.send(JSON.stringify({action}))
}
$('ride').onclick=()=>{option('ride');$('ride').blur()}
$('mode').onclick=()=>{option('roam');$('mode').blur()}
function stop(){keys.clear();drag=null;stick=null;joy=[0,0];jump=false;$('stick').firstChild.style.transform=''}
function dismiss(){$('modal').hidden=true;document.activeElement.blur()}
function soundLabel(){$('sound').textContent='Sound effects  ·  '+(muted?'Off':'On')}
function show(share){
 if(!me)return;stop();$('modal').hidden=false;$('settings').hidden=share;$('share').hidden=!share;$('title').textContent=share?'Invite friends':'Settings'
 if(share){
 $('link').hidden=!url||solo;$('copy').textContent='Copy invite link';$('url').value=url
 $('lobby').textContent=solo?'This is solo practice. Open Start Multiplayer.command in the game folder to host a game on your Wi-Fi.':url?'Share this link with up to seven friends. They can join the current round.':'Connect the host to Wi-Fi and restart the server to get a shareable address.'
 let players=state.players.filter(p=>!p.bot)
 $('friends').textContent=solo?'The host opens the game in a browser. Choose Invite there to copy the link.':players.length+'/8 connected • '+players.map(p=>p.id===id?'You':p.name).join(', ')+'. Computer runners fill empty spots up to four.'
 }else{
 $('name').value=me.name;choice=me.color;soundLabel()
 $('swatches').innerHTML=colors.map((c,i)=>'<button type="button" aria-label="'+['Blue','Red','Green','Purple','Orange','Pink','Cyan','Gray'][i]+'" style="--c:'+c+'" class="'+(choice===i?'selected':'')+'"></button>').join('')
 Array.from($('swatches').children).forEach((b,i)=>b.onclick=()=>{$('swatches').children[choice].className='';choice=i;b.className='selected'})
 }}
$('invite').onclick=()=>show(true);$('gear').onclick=()=>show(false);$('toggle').onclick=()=>$('rank').classList.toggle('fold')
$('close').onclick=dismiss;$('modal').onclick=e=>{if(e.target===$('modal'))dismiss()}
$('sound').onclick=()=>{muted=!muted;soundLabel();tone(660)}
$('settings').onsubmit=e=>{e.preventDefault();profile={color:choice,name:$('name').value.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'Runner',muted}
 try{localStorage.campusProfile=JSON.stringify(profile)}catch{}
 if(solo)Object.assign(self,profile);else if(online)ws.send(JSON.stringify({...profile,profile:true}));dismiss()}
$('copy').onclick=async()=>{let copied=false;try{await navigator.clipboard.writeText(url);copied=true}catch{$('url').select();copied=document.execCommand('copy')}$('copy').textContent=copied?'Link copied!':'Select and copy the link above'}
window.addEventListener('resize',size)
window.addEventListener('blur',stop)
window.addEventListener('keydown',e=>{
 if(e.repeat&&e.code==='Escape')return;if(e.code==='KeyM'&&$('modal').hidden&&!e.repeat){toggleMap();return}
 if(!$('atlas').hidden){if(e.code==='Escape')toggleMap();return}
 if(e.code==='Escape'){if($('modal').hidden)show(false);else dismiss();return}
 if(!$('modal').hidden||e.metaKey||e.ctrlKey||e.altKey)return
 unlock()
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()
 if(e.code==='KeyV'&&!e.repeat)option('ride');if(e.code==='Space'&&!e.repeat)jump=true
 keys.add(e.code)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('pointerdown',unlock)
$('world').onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};$('world').setPointerCapture(e.pointerId)}
$('world').onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 yaw-=(e.clientX-drag.x)*.006;pitch=limit(pitch+(e.clientY-drag.y)*.003,-.16,.83);drag.x=e.clientX;drag.y=e.clientY}
$('world').onlostpointercapture=()=>drag=null
function joystick(e){
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,m=Math.max(32,Math.hypot(x,z))
 joy=[x/m,z/m];$('stick').firstChild.style.transform='translate('+32*joy[0]+'px,'+32*joy[1]+'px)'
}
$('stick').onpointerdown=e=>{stick=e.pointerId;$('stick').setPointerCapture(stick);joystick(e)}
$('stick').onpointermove=e=>{if(e.pointerId===stick)joystick(e)}
$('stick').onlostpointercapture=()=>{stick=null;joy=[0,0];$('stick').firstChild.style.transform=''}
$('jump').onpointerdown=()=>jump=true
const map=$('map').getContext('2d')
const chart=document.createElement('canvas')
chart.width=3000;chart.height=4200
const pen=chart.getContext('2d');pen.scale(.6,.6);pen.translate(2000,3000);paint(pen,true)
function mini(){
 let p=avatars.get(id).pos
 map.setTransform(1,0,0,1,0,0);map.fillStyle='#588754';map.fillRect(0,0,450,450)
 map.translate(225,225);map.rotate(yaw);map.scale(3.4,3.4);map.translate(-p.x,-p.z)
 function rect([x,z,w,d],c){map.fillStyle=c;map.fillRect(x-w/2,z-d/2,w,d)}
 function circle(x,z,r,c){map.beginPath();map.arc(x,z,r,0,6.284);map.fillStyle=c;map.fill()}
 map.drawImage(chart,-2000,-3000,5000,7000)
 stars.forEach(([x,z],i)=>{if(!gone.has(i)&&Math.abs(x-p.x)<75&&Math.abs(z-p.z)<75){circle(x,z,1.56,'#bf7e1c');circle(x,z,1.14,'#ffdc19')}})
 for(let [pid,a] of avatars)if(pid!==id){circle(a.pos.x,a.pos.z,1.97,'white');circle(a.pos.x,a.pos.z,1.58,colors[a.obj.color])}
 map.setTransform(1,0,0,1,225,225)
 map.beginPath();map.moveTo(0,-30);map.lineTo(23,23);map.lineTo(0,14);map.lineTo(-23,23);map.closePath();map.lineJoin='round';map.lineWidth=9;map.strokeStyle='white';map.stroke();map.fillStyle='#1040ac';map.fill()
 map.rotate(yaw);map.translate(0,-194);map.rotate(-yaw);circle(0,0,24,'#102849');map.font='28px Heavy';map.fillStyle='white';map.textAlign='center';map.fillText('N',0,10)
}
let last=performance.now(),lastSent=0,lastInput='',acc=0
const pressed=k=>Number(keys.has(k))
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.12,(now-last)/1000),t=now*.001;last=now
 if(!me)return
 if(now>noticeUntil)$('notice').hidden=true
 yaw+=dt*2.55*(pressed('ArrowLeft')-pressed('ArrowRight')+pressed('KeyQ')-pressed('KeyE'))
 let dx=pressed('KeyD')-pressed('KeyA')+joy[0],dz=pressed('KeyS')+pressed('ArrowDown')-pressed('KeyW')-pressed('ArrowUp')+joy[1]
 let sin=Math.sin(yaw),cos=Math.cos(yaw),c={x:dx*cos+dz*sin,z:dz*cos-dx*sin,run:!!(pressed('ShiftLeft')||pressed('ShiftRight')||Math.hypot(...joy)>.92),jump}
 if(me.ride){
 c.x=dx+pressed('ArrowRight')-pressed('ArrowLeft');c.z=dz;c.jump=jump||keys.has('Space')
 if(!drag)yaw+=Math.atan2(Math.sin(me.angle-yaw),Math.cos(me.angle-yaw))*Math.min(1,dt*9)
 sin=Math.sin(yaw);cos=Math.cos(yaw)
 }
 if(jump&&!me.ride&&!me.y)tone(375,.17,0,'triangle')
 if(solo){
 acc+=dt;self.ctl={...c,jump:c.jump||self.ctl.jump}
 while(acc>=1/60){sim.tick(1/60);acc-=1/60}
 receive(sim.state())
 }else if(online){
 let msg=JSON.stringify(c)
 if(now-lastSent>200||msg!==lastInput&&(jump||now-lastSent>30||!dx&&!dz)){
 ws.send(msg);lastSent=now;lastInput=msg
 }}
 jump=false
 for(let p of state.players){
 let a=avatars.get(p.id),q=a.pos,k=1-Math.exp(-dt*(p.id===id?18:12))
 if(!solo&&p.id===id&&(state.phase==='play'||p.roam)&&online)move(q,c,dt)
 for(let key of ['x','z','y'])q[key]+=(p[key]-q[key])*k
 q.ride=p.ride;q.drive=p.drive;q.vy=p.vy;q.angle=p.angle;q.boost=p.boost;q.speed=p.speed
 a.obj.update(q,dt,t)
 }
 let p=avatars.get(id).pos
 let reach=(me.ride?9:6.48)*Math.cos(pitch),height=(me.ride?4.9:3.54)+6.48*Math.sin(pitch)
 let factor=1
 for(let j=1;j<=26;j++){
 let x=p.x+sin*reach*j/26,z=p.z+cos*reach*j/26
 if(blocked(x,z,.49)){factor=Math.max(.05,(j-1)/26);break}
 }
 camera.position.set(p.x+sin*reach*factor,ground(p.x,p.z)+height+p.y*.67,p.z+cos*reach*factor)
 camera.fov=(camera.aspect<.85?72:58)+Math.max(0,-pitch)*82;camera.updateProjectionMatrix();camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=-Math.atan2(height-2.42,reach)-(1-factor)*.99
 camera.updateMatrixWorld();clearView(p)
 let v=new T.Vector3()
 for(let [pid,a] of avatars){
 let q=a.pos,d=Math.hypot(q.x-p.x,q.z-p.z)
 v.set(q.x,ground(q.x,q.z)+q.y+2.53,q.z).project(camera)
 let hide=pid===id||v.z>=1||v.z<=0||d>31||Math.abs(v.x)>1.1
 if(!hide)for(let j=1;j<20;j++){
 let x=p.x+(q.x-p.x)*j/20,z=p.z+(q.z-p.z)*j/20
 if(blocked(x,z,.49)){hide=true;break}
 }
 a.el.hidden=hide
 if(!hide){a.el.style.left=(v.x+1)*50+'%';a.el.style.top=(1-v.y)*50+'%'}
 }
 if(!$('atlas').hidden)drawMap();mini();animate(t,dt,gone);render.render(scene,camera)
}
requestAnimationFrame(frame)
const sheet=$('bigmap'),brush=sheet.getContext('2d')
let pan=null,panMoved=false
const names=buildings.concat(blocks).filter(b=>b[1]).map(([p,n])=>{
 let [x,z,u,v]=bounds(p)
 return [(x+u)/2,(z+v)/2,n.replace('Center for Public Safety and General Services','Public Safety').replace('Circle Apartments Community Building 30','Community Building')]
})
let selected=0,view=[100,160],zoom=1
function project(x,z){return [(x-view[0])*zoom+sheet.width/2,(z-view[1])*zoom+sheet.height/2]}
function drawMap(){
 const ratio=sheet.clientWidth/Math.max(1,sheet.clientHeight)
 if(sheet.width!==Math.round(sheet.height*ratio))sheet.width=Math.round(sheet.height*ratio)
 const w=sheet.width,h=sheet.height
 brush.fillStyle='#588354';brush.fillRect(0,0,w,h)
 brush.drawImage(chart,...project(-2000,-3000),5000*zoom,7000*zoom)
 brush.textAlign='center';brush.textBaseline='middle'
 if(zoom>=1.3){
 let taken=destinations.map(([,x,z])=>[...project(x,z),26])
 brush.font='21px Outfit';brush.lineJoin='round'
 for(let [x,z,name] of names){
 let [a,b]=project(x,z),w=brush.measureText(name).width/2
 if(a<0||a>sheet.width||b<0||b>h)continue; if(taken.some(([u,v,r])=>Math.abs(v-b)<34&&Math.abs(a-u)<r+w+5))continue
 taken.push([a,b,w]);brush.lineWidth=6;brush.strokeStyle='#273952e6';brush.fillStyle='white';brush.strokeText(name,a,b);brush.fillText(name,a,b)
 }}
 destinations.forEach(([name,x,z],i)=>{
 let [a,b]=project(x,z)
 brush.beginPath();brush.arc(a,b,i===selected?23:17,0,Math.PI*2);brush.fillStyle=i===selected?'#ffd039':'#102544';brush.fill();brush.strokeStyle='white';brush.lineWidth=3;brush.stroke()
 brush.fillStyle=i===selected?'#102544':'white';brush.font='20px Heavy';brush.fillText(i+1,a,b)
 })
 for(let [pid,a] of avatars){
 let [u,v]=project(a.pos.x,a.pos.z)
 brush.beginPath();brush.arc(u,v,pid===id?10:7,0,6.29);brush.fillStyle=pid===id?'#1267ff':colors[a.obj.color];brush.fill();brush.strokeStyle='white';brush.lineWidth=3;brush.stroke()
 }
 let len=zoom>2?25:100
 brush.fillStyle='#122844';brush.fillRect(22,h-28,len*zoom,6)
 brush.font='bold 21px Outfit';brush.strokeStyle='#fff';brush.lineWidth=4
 brush.strokeText(len+' m',22+len*zoom/2,h-44);brush.fillText(len+' m',22+len*zoom/2,h-44)
 let c=!me.roam&&me.cool>0&&state.phase==='play'
 $('go').disabled=!!c
 $('go').textContent=c?'Travel in '+Math.ceil(me.cool)+'s':'Go to '+destinations[selected][0]
}
function focusPlace(i){
 selected=i
 let [name,x,z]=destinations[i]
 view=[x,z];zoom=1.62
 Array.from($('places').children).forEach((b,j)=>b.classList.toggle('sel',i===j))
 drawMap()
}
destinations.forEach(([n],i)=>{
 let b=document.createElement('button');b.textContent=(i+1)+'   '+n
 b.onclick=()=>focusPlace(i);$('places').append(b)
})
$('go').onclick=()=>{if(solo)travel(self,selected);else if(online)ws.send(JSON.stringify({travel:selected}));toggleMap()}
$('overview').onclick=()=>{view=[500,500];zoom=Math.min(.135,sheet.width/5100);drawMap()}
function changeZoom(k){zoom=limit(zoom*k,.065,7);drawMap()}
$('in').onclick=()=>changeZoom(1.5);$('out').onclick=()=>changeZoom(1/1.5)
sheet.onwheel=e=>{e.preventDefault();changeZoom(e.deltaY<0?1.15:1/1.15)}
sheet.onpointerdown=e=>{panMoved=false;pan=[e.clientX,e.clientY,...view];sheet.setPointerCapture(e.pointerId)}
sheet.onpointermove=e=>{
 if(!pan)return
 let dx=e.clientX-pan[0],dy=e.clientY-pan[1],k=sheet.height/sheet.clientHeight/zoom
 if(Math.hypot(dx,dy)>4)panMoved=true
 if(panMoved)view=[limit(pan[2]-dx*k,-1990,2990),limit(pan[3]-dy*k,-2990,3990)]
}
sheet.onlostpointercapture=()=>pan=null
sheet.onclick=e=>{
 if(panMoved)return
 let r=sheet.getBoundingClientRect(),a=(e.clientX-r.left)*sheet.width/r.width,b=(e.clientY-r.top)*sheet.height/r.height
 let nearest=10000,index=0
 destinations.forEach(([,x,z],i)=>{let [X,Z]=project(x,z),d=Math.hypot(X-a,Z-b);if(d<nearest){nearest=d;index=i}})
 if(nearest>52)return;focusPlace(index);$('places').children[index].scrollIntoView({block:'nearest'})
}
function toggleMap(){
 if(!me||!me.roam&&state.phase==='results')return
 stop();$('atlas').hidden=!$('atlas').hidden
 if(!$('atlas').hidden){
 let rank=destinations.map(([,x,z],i)=>[Math.hypot(x-me.x,z-me.z),i]).sort((a,b)=>a[0]-b[0])
 focusPlace(rank[0][1]);view=[me.x,me.z];zoom=1.46;drawMap()
 $('places').children[selected].scrollIntoView({block:'nearest'})
 }else document.activeElement?.blur()
}
$('map').onclick=$('openmap').onclick=$('exitMap').onclick=toggleMap
