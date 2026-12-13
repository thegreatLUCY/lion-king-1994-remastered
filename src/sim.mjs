import {den,fight} from './arena.js'
import {resetTongue,strike} from './tongue.js'
import {size,gripDepth,gripOffset,solid,move,landing,approach,grab,impact} from './collision.js'
import fs from 'node:fs'
import {platforms,X,animals,bugs,flags} from './route.js'
import {driver} from './autopilot.js'
const main=fs.readFileSync('main.js','utf8')
const {sin,cos,abs,max,min,PI}=Math,clamp=(x,a=0,b=1)=>max(a,min(x,b)),smooth=t=>clamp(t)**2*(3-2*clamp(t))
let boss,checkpoint=0,p,keys={},jump=0,call=false,clock=0,cx,cy,lives=3,hp=5,difficulty=1,mode='play',dust={tick(){},hit(){}},tone=()=>{},vocalize=()=>{},panel=m=>mode=m
let creatures=animals.map(([type,id,px])=>{let x=X(px),[l,r,y]=platforms[id];return {id,x,y,type,range:min(1.66,x-l-.6,r-x-.6),legs:[],o:{position:{x},rotation:{}}}})
let items=bugs.map(([x,y])=>({o:{position:{x:X(x)},rotation:{}},y:y/36}))
let {reset,step}=eval('(()=>{'+main.slice(main.indexOf('function reset(full)'),main.indexOf('function animate(dt)'))+'return {reset,step}})()')
reset(true)
let bot=driver(platforms,()=>({p,keys,boss,jump(){jump=.15},call(){call=true}})),last=-1,old=hp
for(let i=0;i<14400&&mode==='play';i++){
 if(p.land>=0&&p.land!==last){last=p.land;console.log(last,+p.x.toFixed(2),hp)}
 bot();if(jump===.15)console.log('jump',+p.x.toFixed(2));step(1/120)
 if(old!==hp){console.log('hp',hp,+p.x.toFixed(2));old=hp}
}
console.log(mode,p.x,p.y)
import assert from 'node:assert/strict'
assert.equal(mode,'complete')
assert.equal(boss.hits,2)
assert.equal(lives,3)
for(const [i,id] of [26,40].entries()){
 reset(true);mode="play";clock=3;keys={};jump=0
 Object.assign(p,{land:id,x:X(flags[i][0]),y:platforms[id][2]})
 if(!i){step(1/120);assert.equal(checkpoint,0);jump=.15;for(let j=0;j<44;j++)step(1/120)}else step(1/120)
 assert.equal(checkpoint,i+1)
 p.y=-5;p.land=-1;step(1/120)
 assert.equal(p.land,id);assert.equal(p.x,X(flags[i][0]))
}
console.log('Both checkpoint respawns passed')
