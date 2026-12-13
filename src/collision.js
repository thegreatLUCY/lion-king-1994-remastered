import {X,platforms} from './route.js'
// Feet are the origin. These are proportions of the existing 3D cub.
export const size=.89
export const gripDepth=1.99*size,gripOffset=.61*size
export const solid=id=>id>=3&&id<=5
export const west=platforms[0][0]+1.14*size
export function east(y){
 for(let id=3;id<=5;id++){
  const [left,,top]=platforms[id]
  if(y<top-.0001)return left-1.02*size
 }
 if(y>30)return X(2840)
 return y<13?X(2228):y<29.5?X(2235):X(2283)
}
export function move(p,dt){
 const side=p.x>X(2395)&&p.y<30,arena=p.arena
 const chute=p.y>445/36&&p.y<705/36&&p.x>X(2210)&&p.v<0
 const high=arena?X(2741):side?X(2840):east(p.y),x=p.x+dt*p.v
 p.x=Math.max(arena?X(2315):side&&!chute?X(2460):west,Math.min(x,high))
 if(p.x!==x)p.v=0
}
export function landing(p,old){
 if(p.w>0)return
 let best=-1
 // A foot can reach past the centre. Descending a solid stair cannot bypass its top.
 for(let i=0;i<platforms.length;i++){
  let [l,r,y]=platforms[i]
  if(p.fall&&i&&!solid(i)&&i!==50&&i!==41)continue
  const inset=(p.w< -1?.33:.21)*size
  if(p.x>=l-inset&&p.x<=r+inset&&old>=y-.0001&&p.y<=y&&(best<0||y>platforms[best][2]))best=i
 }
 if(best>=0){p.land=best;p.y=platforms[best][2];p.w=0}
}
// Keep the leading paws at a reachable lip during ascent. Otherwise a running
// start can carry the cub completely past the edge before its paws reach the top.
export function approach(p,previousX,d){
 if(p.fall||p.land>=0||p.w<=0||d!==p.face)return
 const peak=p.y+p.w*p.w/71
 for(let id=1;id<platforms.length;id++){
  const [l,r,y]=platforms[id],edge=p.face>0?l:r
  if(y<=peak+.05||y-peak>2.26*size||solid(id))continue
  const gap=(edge-previousX)*p.face
  if(gap<-.05||gap>gripOffset+.11)continue
  const anchor=edge-p.face*Math.min(gripOffset,Math.max(0,gap))
  if((p.x-anchor)*p.face>0){p.x=anchor;p.v=0}
 }
}
export function grab(p,d){
 if(p.fall||p.land>=0||p.w>=6.4||p.w<=-11.3||d===-p.face)return
 let best=Infinity,hold
 for(let id=1;id<platforms.length;id++){
  let [l,r,y]=platforms[id],x=p.face>0?l:r,gap=(x-p.x)*p.face,reach=y-p.y
  if(solid(id)&&p.face<0)continue
  if(gap<-.21||gap>(d?1.36:1.14)*size||reach<.5||reach>2.26*size)continue
  if(p.w>0&&reach<=p.w*p.w/71+.025)continue
  const target=x-p.face*gripOffset
  if(target<west||(id<50&&(target>east(y)+.001||target+1.45*size*p.face>east(y))))continue
  let score=Math.abs(gripOffset-gap)+Math.abs(reach-gripDepth)
  if(score<best){best=score;hold={id,x,y,dir:p.face,age:0,progress:0,climb:false}}
 }
 if(!hold)return
 hold.dx=p.x-(hold.x-p.face*gripOffset);hold.dy=p.y-(hold.y-gripDepth)
 // Ease substantial corrections into the swing rather than teleporting.
 if(Math.abs(hold.dy)<.25)hold.dy=0
 p.hold=hold;p.y=hold.y-gripDepth+hold.dy
 p.v=p.w=p.coyote=0
}
// World-space contact spans. Ignore decorative tails and the leading
// edge of the sprite, but include the extended forepaws on descent.
export function bodySpan(p){
 const face=p.face||1,center=p.x+.065*face*size
 return [center-.58*size,center+.58*size]
}
export function impact(p,e,old){
 const x=e.o.position.x
 const [width,height,offset]=[[.56,.65,.105],[.69,.76,0],[.39,.44,0]][e.type]
 const center=x+offset*(e.o.rotation?.y? -1:1)
 const top=e.y+height
 if(p.w<0&&old>=top-.06&&p.y<=top&&Math.abs(center-p.x-.085*p.face)<width+.64*size)return 2
 if(p.y>=top||p.y+((p.duck||p.roll)?.78:1.44)*size<=e.y+.08)return 0
 const [left,right]=bodySpan(p)
 return left<center+width&&right>center-width?1:0
}
