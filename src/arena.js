import {X,platforms} from './route.js'
const [l,r,y]=platforms[41]
export function den(){return {x:X(2800),y:1945/36,dir:-1,state:'watch',t:0,hits:0,leaps:0,u:0}}
function enter(b,state){b.state=state;b.t=0}
function launch(b,target,duration,height){
 enter(b,'leap')
 Object.assign(b,{target,duration,height,origin:b.x,high:b.y,dir:Math.sign(target-b.x),u:0})
}
// Recording 03:59–04:13. Drop onto the shelf, short pounce, then
// crossing jumps. Each winded pause permits one hit.
export function fight(b,p,dt,hurt,burst){
 if(b.state==='watch'){
  if(p.land!==41)return
  launch(b,X(2570),.78,1.42)
 }
 b.t+=dt
 if(b.state==='done')return
 if(b.state==='defeat'){
  if(b.t>2.08)enter(b,'done')
  return
 }
 if(b.state==='hit'){
  if(b.t>.47){b.dir=b.x<(l+r)/2?1:-1;enter(b,'turn')}
  return
 }
 if(b.state==='leap'){
  const u=b.u=Math.min(1,b.t/b.duration)
  b.x=b.origin+(b.target-b.origin)*u
  b.y=b.high+(y-b.high)*u+b.height*4*u*(1-u)
  if(u===1){
   b.leaps++
   enter(b,b.leaps%2?'turn':'pant')
  }
 }else if(b.state==='turn'&&b.t>1.15||b.state==='pant'&&b.t>2.85){
  const short=b.leaps===1
  launch(b,short||b.x>(l+r)/2?l+2.24:r-2.24,short?.86:1.02,short?2.98:3.84)
 }
 const dx=p.x-b.x,h=p.y-b.y
 if(b.state==='pant'){
  // Sweep the descending paws through the whole shoulder/back region.
  if(p.w<0&&h<=1.44&&h-p.w*dt>=1.31&&Math.abs(dx-.05*b.dir)<1.52){
   enter(b,++b.hits===2?'defeat':'hit')
   p.w=12.6;p.land=-1;p.coyote=0;burst(b.x,b.y+.86)
  }
  return
 }
 const along=dx*b.dir
 const bound=b.state==='leap'?Math.sin(Math.PI*b.u):0
 const torso=along> -1.41&&along<1.29&&h>-.98+.55*bound&&h<1.76
 const muzzle=along>=1.29&&along<2.15&&h>.04-.49*bound&&h<1.83
 if(torso||muzzle)hurt(dx<0?-1:1)
}
