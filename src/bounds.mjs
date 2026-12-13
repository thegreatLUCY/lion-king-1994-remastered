import assert from 'node:assert/strict'
import {platforms,X} from './route.js'
import {west,east,move,landing,grab,impact,size,gripDepth} from './collision.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b)
for(let [id,y,x] of [[0,0,1801],[3,73,1926],[4,146,2093],[5,240,2260]]){
 let player={x:Math.max(west,platforms[id][0]),y:y/36,v:9.7}
 for(let n=0;n<1200;n++)move(player,1/120)
 near(player.x,east(y/36));near(player.v,0)
 assert(player.x+.98*size<=X(x)+.01)
 if(id){
  Object.assign(player,{land:-1,y:y/36-.05,w:-9,fall:.2})
  landing(player,y/36+.05)
  assert.equal(player.land,id)
 }
}
let runner={x:0,y:0,v:-9.7}
for(let n=0;n<100;n++)move(runner,1/120)
near(runner.x,west);near(runner.v,0)
for(let id of [1,2,6,11,15,21]){
 let [l,r,y]=platforms[id]
 for(let face of [1,-1]){
  const edge=face===1?l:r
  for(let [gap,reach,w,valid] of [[.42,1.6,0,true],[1.25,1.4,0,false],[.4,2.1,-1,false],[.4,1.5,-14,false]]){
   let p={x:edge-face*gap,y:y-reach,face,land:-1,w}
   grab(p,face)
   assert.equal(p.hold?.id===id,valid,'edge '+id+' gap '+gap)
   if(valid)near(p.y,y-gripDepth)
  }
 }
 let p={x:(l+r)/2,y:y-.02,w:-3,land:-1}
 landing(p,y+.01);assert.equal(p.land,id)
 p.land=-1;p.fall=.2;landing(p,y+.01);assert.equal(p.land,-1)
 p.fall=0;p.w=5;landing(p,y+.01);assert.equal(p.land,-1)
}
for(let [type,h] of [[0,.65],[1,.76],[2,.44]]){
 let e={type,y:0,o:{position:{x:0}}},p={x:0,y:h-.01,w:-4,face:1}
 assert.equal(impact(p,e,h+.02),2)
 p.x=1.75;assert.equal(impact(p,e,h+.02),0)
 p.x=.2;p.y=0;p.w=0;assert.equal(impact(p,e,0),1)
}
console.log('Passed west limit, stair and wall stops, solid floors, two-sided grips, misses, pass-through and enemy bounds')
import {den,fight} from './arena.js'
const floor=platforms[41][2]
for(const [dx,height,w,expected] of [[0,1.4,-5,1],[1.41,1.39,-7,1],[0,.5,-2,0],[0,1.4,4,0],[1.7,1.37,-9,0]]){
 const b={...den(),state:'pant',x:0,y:floor}
 const p={x:dx,y:floor+height,w}
 fight(b,p,1/120,()=>assert.fail(),()=>{})
 assert.equal(b.hits,expected)
}
console.log('Passed back, edge, low side contact, rising and missed hyena pounces')
