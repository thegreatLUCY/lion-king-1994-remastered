import {spotted} from './hyena.js'
import {den,fight} from './arena.js'
import {resetTongue,strike} from './tongue.js'
import {size,gripDepth,solid,move,landing,approach,grab,impact} from './collision.js'
import {details} from './behavior.js'
import {living} from './living.js'
import {contact} from './sunlight.js'
import {atlas,wind} from './atlas.js'
import {environment} from './scenery.js'
import {driver} from './autopilot.js'
import {meerkat} from './meerkat.js'
import * as T from 'three'
import {ImprovedNoise} from 'three/addons/math/ImprovedNoise.js'
const files=FILES,$=s=>document.querySelector(s),show=(s,val)=>$(s).hidden=!val
const {sin,cos,PI,max,min,abs,pow}=Math,clamp=(x,a=0,b=1)=>max(a,min(x,b)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
let seed=128,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const noise=new ImprovedNoise(),N=(x,y,z)=>noise.noise(x,y,z),V=(...a)=>new T.Vector3(...a)
const screen=$('#screen'),voice=new Audio(files.voice),renderer=new T.WebGLRenderer({canvas:$('#scene'),antialias:true,alpha:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.OrthographicCamera(-8,8,5,-5,.1,120)
let aspect
function resize(){let w=screen.clientWidth,h=screen.clientHeight;aspect=w/h;renderer.setPixelRatio(min(1.75,devicePixelRatio));renderer.setSize(w,h,false);cam.left=-5*aspect;cam.right=5*aspect;cam.updateProjectionMatrix()}
onresize=resize;resize()
function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const title=group(scene),world=group(scene),sun=new T.DirectionalLight(0xffe7b6,3.5),sky=new T.HemisphereLight(0xe1e9ff,0xd7a57c,1.68)
scene.add(sky,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:54});sun.shadow.normalBias=.018;sun.shadow.bias=-.0003
let fill=new T.DirectionalLight(0xffebdb,1.3);fill.position.set(0,4,6);scene.add(fill)
const stone=new T.TextureLoader().load(files.stone);stone.wrapS=stone.wrapT=T.RepeatWrapping;stone.colorSpace=T.SRGBColorSpace;stone.anisotropy=4
function mesh(parent,g,m,x=0,y=0,z=0){
 let o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o
}
const mats={},ball=new T.SphereGeometry(1,18,14)
function oval(parent,c,x,y,z,w,h,d,angle=0){
 let o=mesh(parent,ball,mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.78}),x,y,z);o.scale.set(w,h,d);o.rotation.z=angle;return o
}
function limb(parent,c,a,b,r,tip=r*.74){
 let vec=b.clone().sub(a),o=mesh(parent,new T.CylinderGeometry(tip,r,vec.length(),12),mats[c]??=new T.MeshStandardMaterial({color:c}))
 o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),vec.normalize());return o
}
function curve(parent,c,pts,r){
 let geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),18,r,8,false);return mesh(parent,geo,mats[c]??=new T.MeshStandardMaterial({color:c}))
}
let mode='boot',time=0,timon
const actor=group(world)
function lighting(x,y){
 sun.position.set(x-7,y+9,-4);sun.target.position.set(x,y,0)
 sun.intensity=3.55;sky.intensity=1.28;fill.intensity=1.06
}
// Walkable one-way surfaces indexed from the lower trail upward.
import {platforms,X,animals,bugs,flags} from './route.js'
import {impactLayer} from './dust.js'
const dust=impactLayer(world)
const {maps,sprite,ready}=atlas(files)
const poseLion=living(actor,world,maps.wildcub),portrait=sprite(group(scene),'wildintro',0,1)

portrait.visible=false
let introPhoto

const creatures=[],items=[],markers=[]
const hyena=group(world),beast=spotted(hyena,maps.summit),beastShade=contact(world)
function enemy(type,id,x){
 const [l,r,y]=platforms[id],o=group(world,x,y,.1)
 const art=sprite(o,'wildlife',0,11)
 creatures.push({detail:details(o,type),shadow:contact(world),o,art,type,id,x,y,stun:0,dead:false,range:min(1.66,x-l-.6,r-x-.6)})
}
function buildWorld(){
 environment({maps,world,stone,group,sprite,N,rnd})
 for(let [type,id,px] of animals)enemy(type,id,X(px))
 for(let [px,h] of bugs){
  let x=X(px),y=h/36,o=group(world,x,y,.11)
  sprite(o,'wildlife',0,10).frame(8,.57,.79,.5,-.39)
  items.push({o,y})
 }
 const gold=maps.checkpoint
 gold.colorSpace=T.SRGBColorSpace
 for(let [px,h] of flags){
  const badge=new T.Mesh(new T.PlaneGeometry(1.07,.877),new T.MeshBasicMaterial({map:gold,transparent:true,depthTest:false,depthWrite:false}))
  badge.position.set(X(px),h/36,.2);badge.renderOrder=10;world.add(badge)
  markers.push(badge)
 }
 const mini=new T.Scene(),lens=new T.OrthographicCamera(-.56,.56,.56,-.56,.01,10)
 mini.add(portrait);portrait.visible=true;portrait.frame(3,1,1.07,.5,-.53)
 renderer.setSize(200,200,false);lens.position.z=4;renderer.render(mini,lens)
 $('#face').src=renderer.domElement.toDataURL();resize()
 introPhoto=sprite(timon.root,'wildintro',0,1)
 timon.root.children.forEach(c=>c.visible=c===introPhoto)
 timon.root.rotation.y=0
}
let boss,checkpoint=0,p,keys={},jump=0,call=false,clock=0,cx,cy,lives=3,hp=5,difficulty=1,sound=true,selection=0,context,loading=true
const shadow=contact(world)
let pulse=mesh(world,new T.RingGeometry(.986,1,60),new T.MeshBasicMaterial({color:0xffeaaa,transparent:true,depthWrite:false}));pulse.castShadow=false
function meter(id,color){
 let svg=$(id);svg.setAttribute('viewBox','0 0 162 56')
 let waves=Array.from({length:6},(_,i)=>'<path d="M'+(11+i*23)+' 28l12 -8 12 15" stroke="'+color+'" stroke-width="8" fill="none"/>').join('')
 svg.innerHTML='<rect x="2" y="3" width="157" height="50" rx="2" stroke="#27112a" stroke-width="4" fill="#1a0919"/><rect x="7" y="8" width="147" height="40" stroke="#ffda89" stroke-width="3" fill="none"/><g>'+waves+'</g>'
 return [...svg.querySelectorAll('path')]
}
let health=meter('#health','#ff4720'),energy=meter('#roar','#ffdf36')
function reset(full){
 boss=den()
 if(full){checkpoint=0;lives=4-difficulty;for(let i of items)i.o.visible=true}
 for(let e of creatures){resetTongue(e);e.o.visible=true;e.stun=0;e.dead=false;e.alert=0;e.flight=0;e.escape=0;e.o.position.x=e.x;e.o.position.y=e.y}
 hp=6-difficulty;clock=0;cx=161/36;cy=130/36;keys={};call=false;jump=0
 dust.tick(1);p={x:0,y:0,v:0,w:0,face:1,land:0,hold:null,coyote:.1,inv:0,roll:0,charge:1,shout:0,step:0,fall:0,duck:false}
 if(checkpoint){
  const id=checkpoint===2?40:26
  p.land=id;p.x=X(flags[checkpoint-1][0]);p.y=platforms[id][2]
  cx=p.x;cy=p.y+1.81
 }
}
function hurt(direction=-p.face){
 if(p.inv>0)return
 tone(172,44,.39);p.inv=1.6;p.w=5;p.v=direction*3.3;p.land=-1;p.hold=null;p.coyote=0
 if(--hp<=0){
  if(--lives<=0)panel('over')
  else reset(false)
 }
}
function step(dt){
 clock+=dt;dust.tick(dt)
 let d=+(!!(keys.ArrowRight||keys.KeyD))-+(!!(keys.ArrowLeft||keys.KeyA)),down=keys.ArrowDown
 for(let v of ['inv','roll','shout','fall','coyote'])p[v]=max(0,p[v]-dt)
 p.charge=min(1,p.charge+dt*.41);jump-=dt
 if(p.hold){
  let a=p.hold
  a.age+=dt
  if(!a.progress){
   const swingIn=1-smooth(a.age/.11)
   p.x=a.x-a.dir*.61*size+a.dx*swingIn
   p.y=a.y-gripDepth+a.dy*swingIn
  }
  if(jump>0)a.climb=true
  if(!a.progress&&(down||d===-a.dir)){
   p.hold=null;p.fall=.32;p.w=-1.8;p.v=-a.dir*(down?.5:3.8);jump=0
  }else if(a.progress||((a.climb||jump>0)&&a.age>=.14)){
   a.progress+=dt*3.08
   p.x=a.x+a.dir*((smooth(a.progress)*1.45-.61)*size);p.y=a.y-gripDepth+gripDepth*smooth(a.progress*1.12)+sin(clamp(a.progress)*PI)*.16
   if(a.progress>=1){p.hold=null;p.land=a.id;p.y=a.y;jump=0}
  }
  return encounters(dt,p.y)
 }
 if(d&&!p.roll)p.face=d
 p.duck=down&&p.land>=0&&!d
 if(p.land>=0)p.coyote=.083
 if(call&&p.charge>.3&&!p.roll){
  let r=p.charge*5.65
  pulse.position.set(p.x+p.face*.88,p.y+1,.38);p.shout=.5;p.charge=0
  tone(126,26,.68,'sawtooth',.055);tone(83,22,.74,'triangle',.18)
  for(let e of creatures)if(abs(e.o.position.x-p.x)<r&&abs(e.y-p.y)<1.87&&(e.o.position.x-p.x)*p.face>-.5)e.stun=3.2
 }
 call=false
 if(jump>0&&p.coyote>0){
  if(down&&p.land>0&&!solid(p.land)&&p.land!==41&&p.land!==50){p.fall=.22;p.w=-1}
  else if(down&&p.land>0){jump=0;return}
  else {p.w=14.2;tone(240,385,.18)}
  jump=p.coyote=p.roll=0;p.land=-1
 }
 if(down&&d&&p.land>=0&&!p.roll){p.roll=.41;tone(106,45,.18)}
 p.v=p.roll?p.face*10:p.v+clamp(d*(p.land>=0?9.7:7.8)-p.v,-dt*64,dt*64)
 let old=p.y,previousX=p.x
 move(p,dt)
 approach(p,previousX,d)
 p.w-=35.5*dt;p.y+=dt*p.w;p.land=-1
 landing(p,old)
 if(!down&&!p.arena&&p.inv<1.48)grab(p,d)
 if(p.hold)jump=0
 p.step+=abs(p.v)*dt*1.38
 encounters(dt,old)
}
function encounters(dt,old){
 for(let e of creatures){
  if(e.dead)continue
  e.stun=max(0,e.stun-dt)
  let t=clock*(1.6+e.type*.3)+e.x
  if(e.flight>0){
   e.flight+=dt
   let f=min(1,e.flight/.46)
   e.o.position.x=e.launchX+e.escape*1.04*f
   e.o.position.y=e.y+2.22*f-.39*f*f
   if(f===1){
    dust.hit(e.o.position.x,e.o.position.y+.26);e.o.visible=false;e.dead=true
    tone(488,95,.17)
   }
   continue
  }
  if(!e.stun&&!e.strike){
   e.o.position.x+=clamp(e.x+e.range*sin(t)-e.o.position.x,-dt*3,dt*3)
   e.o.rotation.y=cos(t)>0?0:PI
  }
  e.o.rotation.z=e.stun?PI:0;e.o.position.y=e.y+(e.stun?.51:.021*sin(t*8))
  if(e.type===2&&!e.stun){
   let dist=abs(p.x-e.o.position.x)
   if(dist<1.75&&p.y>=e.y-.12&&p.y<e.y+1.45&&!p.roll){
    e.alert=(e.alert||0)+dt
    if(e.alert>.23&&dist>.78){e.flight=.001;e.escape=Math.sign(e.o.position.x-p.x);e.launchX=e.o.position.x;continue}
   }else e.alert=0
  }
  if(e.type===0&&strike(e,p,dt))hurt(e.aim)
  const touch=p.hold?0:impact(p,e,old)
  if(touch){
   let above=touch===2
   if((e.type!==1||e.stun)&&(above||p.roll||e.stun)){
    if(e.type===2){
     e.flight=.001;e.escape=p.face;e.launchX=e.o.position.x;e.o.rotation.z=0;tone(288,614,.18)
    }else{dust.hit(e.o.position.x,e.y+.22);e.dead=true;e.o.visible=false;tone(335,60,.19)}
    if(above){p.w=11.2;p.land=-1}
   }else hurt()
  }
 }
 for(let {o,y} of items){
  o.rotation.y=.44*sin(clock*4);o.position.y=y+.107*sin(clock*4)
  if(o.visible&&abs(o.position.x-p.x-.14*p.face)<.82&&abs(p.y+.82*size-y)<1.1*size){o.visible=false;hp=min(6,hp+1);tone(865,1780,.33)}
 }
 if(p.y< -3){if(--lives<=0)panel('over');else reset(false);return}
 for(let i=checkpoint;i<flags.length;i++){
  const [x,y]=flags[i]
  if(abs(p.x-X(x))<1.08&&abs(p.y+.85-y/36)<1.93){
   checkpoint=i+1;tone(480,920,.29);dust.hit(X(x),y/36)
  }
 }
 if(p.land===41)p.arena=true
 fight(boss,p,dt,hurt,(x,y)=>dust.hit(x,y))
 if(boss.state==='done')panel('complete')
}
function animate(dt){
 wind.value=clock
 let air=p.land<0
 let east=smooth((p.x-42)/5)*(1-smooth((p.y-2)/3))
 let meadow=smooth((p.x-3)/4)*(1-smooth((p.x-10)/4))
 let lead=2.95*east+2.54*meadow
 let target=clamp(cx,p.x-.85+lead,p.x+1.73+lead*.42)
 // In the recorded first hang the lip settles 39% across the active frame.
 let firstGrip=p.hold?.id===1&&p.face===1
 if(firstGrip)target=platforms[1][0]+1.72
 cx+=(clamp(p.arena?X(2528):target,161/36,p.x>X(2228)||p.y>30?68:54.8)-cx)*(1-Math.exp(-dt*(firstGrip?5.8:34)))
 cy+=(max(130/36-.93*meadow,p.arena?platforms[41][2]+2.14:p.y+(p.hold?1.93:air?.58:1.81)+1.34*east)-cy)*(1-Math.exp(-dt*13))
 cam.position.set(cx,cy,30);cam.lookAt(cx,cy,0);lighting(cx,cy)
 screen.style.backgroundPosition=clamp(75-(cx-4)*.62,0,100)+'% '+clamp(75-cy*2,0,100)+'%'
 actor.position.set(p.x,p.y,.08);actor.rotation.y=p.face>0?0:PI;actor.visible=p.inv===0||cos((1.6-p.inv)*29)>-.36
 actor.scale.setScalar(size)
 for(let e of creatures){
  let t=clock*9+e.x
  if(e.type===0){

   e.art.frame(0,1.68,.945+.022*sin(t),.5)
   e.detail(clock,e.length)
  }else if(e.type===1)e.art.frame(abs(p.x-e.o.position.x)<3.25&&!e.stun?7:6,1.77)
  else {e.art.frame(e.flight||e.alert?4:3,1.12);e.detail(clock,e.flight)}
  if(e.stun&&!e.flight)e.o.position.y=e.y+e.art.scale.y
  e.shadow(e.o.position.x,e.o.position.y,e.id,e.type===2?.42:.66,!e.dead)
 }
 hyena.visible=boss.state!=='done'
 if(hyena.visible&&Math.abs(cy-boss.y)<10)beast(boss,clock,dt)
 beastShade(boss.x,boss.y,41,1.15,boss.state!=='watch'&&boss.state!=='done')
 markers.forEach((o,i)=>{o.visible=checkpoint<=i;o.position.y=flags[i][1]/36+.046*sin(clock*3)})
 let floor=p.land
 for(let [id,[l,r,h]] of platforms.entries())if(p.x>=l&&p.x<=r&&h<=p.y+.01&&(floor<0||h>platforms[floor][2]))floor=id
 poseLion(p,clock,dt,floor)
 shadow(p.x,p.y,floor,size,!p.hold)
 pulse.visible=p.shout>0;pulse.scale.setScalar(.1+(.5-p.shout)*9);pulse.material.opacity=p.shout*.68
 $('#lives span').textContent=lives;health.forEach((e,i)=>e.style.opacity=i<hp?1:.13);energy.forEach((e,i)=>e.style.opacity=i<p.charge*6?1:.13)
 $('#banner').style.opacity=clamp((2.2-clock)*2)
}
const theme=new Audio(files.theme),trail=new Audio(files.trail)
theme.loop=trail.loop=true;theme.volume=.59;trail.volume=.28
let unlocked=false
function unlock(){
 if(!unlocked){context=new AudioContext();unlocked=true;sync()}
}
function sync(){
 voice.muted=!sound||!unlocked
 for(let a of [theme,trail]){
  if(sound&&unlocked&&(a===theme?['title','menu','options','cards'].includes(mode):mode==='play'))a.play().catch(()=>{})
  else a.pause()
 }
}
function tone(f,end,len,type='triangle',volume=.075){
 if(!context||!sound)return
 let o=context.createOscillator(),a=context.createGain(),t=context.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 a.gain.setValueAtTime(volume,t);a.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(a);a.connect(context.destination);o.start();o.stop(t+len)
}
const buttons=[...document.querySelectorAll('#actions button')],cursor=document.createElementNS('http://www.w3.org/2000/svg','svg')
cursor.setAttribute('viewBox','-40 -40 80 80')
cursor.innerHTML=Array.from({length:8},(_,i)=>'<path d="M-8 -21L-1 -39 7 -22Z" fill="#ffda48" stroke="#9e5310" stroke-width="2" transform="rotate('+i*45+')"/>').join('')+'<circle r="23" fill="#581b1144" stroke="#ffdc3c" stroke-width="5"/><path d="M-3 4L4 -4 3 5Z" fill="none" stroke="#ffdf47" stroke-width="5"/>'
function select(i){
 let list=mode==='menu'?buttons:[...document.querySelectorAll('#panel button')]
 selection=(i+list.length)%list.length
 list.forEach((b,j)=>b.className=j===selection?(mode==='menu'?'chosen':'active'):'')
 if(mode==='menu')list[selection].prepend(cursor)
}
function switchTo(m){
 mode=m;time=0;keys={};jump=0;call=false
 let intro=m==='timon'||m==='cards'
 show('#boot',m==='boot');show('#cards',m==='cards');show('#skip',intro||m==='boot'||m==='title');show('#menu',m==='menu'||m==='title');show('#hud',m==='play')
 show('#panel',false);title.visible=['menu','title','options'].includes(m);timon.root.visible=m==='timon';world.visible=!title.visible&&!timon.root.visible;$('#scene').style.opacity=title.visible?0:1
 show('#actions',m==='menu');show('#credits',m==='menu')
 screen.style.backgroundImage='url('+files[title.visible?'sunrise':'vista']+')'
 if(m==='timon')screen.style.backgroundImage='none';if(title.visible)screen.style.backgroundPosition='center'
 voice.pause();sync()
 if(m==='timon'){voice.currentTime=0;if(unlocked)voice.play().catch(()=>{})}
 if(m==='cards')cards(0)
 if(m==='menu')select(0)
 if(m==='timon'){reset(true);trail.currentTime=0}
}
function skip(){
 if(mode==='timon')switchTo('play')
 else if(['boot','cards','title'].includes(mode))switchTo('menu')
}
function panel(kind,idx=0){
 switchTo(kind)
 let opts=kind==='options',pause=kind==='paused',end=kind==='complete'
 let lines=opts?['DIFFICULTY  ·  '+['EASY','NORMAL','HARD'][difficulty],'SOUND  ·  '+(sound?'ON':'OFF'),'REPLAY INTRO','BACK']:pause?['RESUME','RESTART','MAIN MENU']:['PLAY AGAIN','MAIN MENU']
 $('#panel').innerHTML='<h1>'+(opts?'Options':pause?'Paused':end?'The Pridelands · Level complete':'Game over')+'</h1>'+lines.map(s=>'<button>'+s+'</button>').join('')+'<p>← → or A / D to move　 ·　 Space to jump　 ·　 E to roar<br>Run + ↓ to roll　 ·　 ↓ + Space to drop　 ·　 Esc to pause<br>Press Up to pull up. Roar at porcupines before pouncing.</p>'
 show('#panel',true);select(idx)
 document.querySelectorAll('#panel button').forEach((b,i)=>{b.onmouseenter=()=>select(i);b.onclick=()=>{select(i);activate()}})
}
function activate(){
 tone(684,1030,.14)
 if(mode==='menu')return selection?panel('options'):switchTo('timon')
 if(mode==='options'){
  if(selection===0){difficulty=(difficulty+1)%3;panel('options',0)}
  else if(selection===1){sound=!sound;panel('options',1)}
  else if(selection===2){theme.currentTime=0;switchTo('boot')}
  else switchTo('menu')
 }else if(mode==='paused'&&selection===0)switchTo('play')
 else if(selection===(mode==='paused'?2:1))switchTo('menu')
 else {reset(true);trail.currentTime=0;switchTo('play')}
}
buttons.forEach((b,i)=>{b.onmouseenter=()=>select(i);b.onclick=()=>{select(i);activate()}})
$('#skip').onclick=skip;$('#pause').onclick=()=>panel('paused')
onpointerdown=unlock
onkeydown=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||loading)return
 unlock();if(e.repeat)return
 e.preventDefault();let c=e.code
 if(['boot','cards','title','timon'].includes(mode)){skip();return}
 if(mode==='play'){
  if(c==='Escape')return panel('paused')
  keys[c]=true
  if(['Space','KeyW','ArrowUp','KeyZ'].includes(c)){jump=.15;if(p.hold)p.hold.climb=true}
  if(['KeyE','KeyX','KeyS'].includes(c))call=true
 }else if(c==='ArrowUp'||c==='ArrowDown'){select(selection+(c==='ArrowUp'?-1:1));tone(540,690,.086)}
 else if(c==='Enter'||c==='Space')activate()
 else if(c==='Escape')switchTo(mode==='paused'?'play':'menu')
}
onkeyup=e=>keys[e.code]=false
onblur=()=>{if(mode==='play')panel('paused')}
function cards(t){
 $('#publish').style.opacity=clamp(min(t,2.94-t)*4)
 $('#east').style.opacity=clamp(min(t-3.06,5.62-t)*4)
}
function draw(dt){
 if(mode==='cards'){cards(time);return}
 if(mode==='timon'){
  let t=time;introPhoto.frame(t<1.14?0:t<2.28?1:2,0,5.08);cam.position.set(0,0,30);cam.lookAt(0,0,0);lighting(0,0)
  $('#scene').style.opacity=timon.pose(t)
  if(t>3.54){switchTo("play");animate(0)}
 }else if(title.visible)return
 else if(mode==='play')animate(dt)
 else if(!['paused','over','complete'].includes(mode))return
 renderer.render(scene,cam)
}
function tick(dt){
 time+=dt
 if(mode==='boot'){
  $('#typed').textContent='DOSGAMERT'.slice(0,max(0,Math.floor((time-.35)*6)))+'?'
  if(time>2.35)switchTo('cards')
 }else if(mode==='cards'&&time>5.62)switchTo('title');else if(mode==='title'&&time>6.25)switchTo('menu')
 else if(mode==='play')step(dt)
}
ready.then(()=>{
 timon=meerkat(scene,group,oval,limb,curve,V);buildWorld();reset(true);switchTo('boot');loading=false
 let last=performance.now(),acc=0
 if(TEST)window.qa={creatures,get visible(){return actor.visible},advance(n){for(let i=0;i<n;i++)tick(1/120);draw(n/120)},setTime(t){time=t;draw(1/24)},run(steps,record=false){
 let bot=driver(platforms,()=>({p,keys,boss,jump(){jump=.15},call(){call=true}})),log=[],last=-1
 window.batch=(size,render=true)=>{
 for(let i=0;i<size&&mode==='play';i++){
 if(p.land>=0&&p.land!==last){last=p.land;log.push([last,+p.x.toFixed(2),hp])}
 bot();tick(1/120)
 }
 if(render)draw(size/120)
 return [mode,p.x,p.y,log]
 }
 return window.batch(steps,false)
 },get mode(){return mode},get boss(){return boss},get p(){return p},switchTo,reset,go(n,d,key){keys={ArrowRight:d===1,ArrowLeft:d===-1,ArrowDown:key==='roll'||key==='drop'};if(key==='jump'||key==='drop')jump=.15;if(key==='roar')call=true;for(let i=0;i<n;i++)tick(1/120);draw(n/120);return [mode,p.x,p.y,p.land,hp,lives]},render:draw}
 function frame(t){
  let dt=clamp((t-last)/1000,0,.1);last=t
  if(!TEST||!window.freeze){
   acc+=dt;while(acc>=1/120){tick(1/120);acc-=1/120}
   draw(dt)
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
})
