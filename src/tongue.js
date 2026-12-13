import {bodySpan} from './collision.js'
// Tongue coordinates are shared by the contact segment and its rendered tip.
export const mouth=.752,lipHeight=.516
export function resetTongue(e){
 e.strike=0;e.recovery=0;e.length=0;e.aim=1
}
export function strike(e,p,dt){
 if(e.dead||e.stun){resetTongue(e);return false}
 const x=e.o.position.x,delta=p.x-x
 e.recovery=Math.max(0,e.recovery-dt)
 if(!e.strike&&!e.recovery&&!p.hold&&Math.abs(delta)<3.05&&Math.abs(p.y-e.y)<.92){
  e.aim=Math.sign(delta)||1;e.strike=.001
 }
 if(!e.strike)return false
 e.strike+=dt
 e.o.rotation.y=e.aim>0?0:Math.PI
 // Telegraph, fast extension, brief contact, then recoil.
 const t=e.strike
 e.length=1.57*Math.max(0,Math.min(1,(t-.125)/.075,(.39-t)/.13))
 if(t>=.39){e.strike=0;e.recovery=.88}
 if(!e.length||p.inv||p.hold||p.roll)return false
 const [l,r]=bodySpan(p),tipY=e.o.position.y+lipHeight
 const start=x+mouth*e.aim,end=start+e.length*e.aim
 return r>=Math.min(start,end)-.05&&l<=Math.max(start,end)+.05&&p.y+.05<tipY+.045&&p.y+(p.duck?.7:1.38)>tipY-.045
}
