import * as T from 'three'
import {sweep} from './living.js'
const {sin,cos,PI,exp,min,max}=Math
const ease=x=>T.MathUtils.smoothstep(x,0,1)
export function spotted(root,texture){
 const joint=(parent,x=0,y=0,z=0)=>{
  const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
 }
 const material=(color,map=null)=>new T.MeshStandardMaterial({color,map,roughness:.87,transparent:true,side:T.DoubleSide,forceSinglePass:true})
 const coat=material(0xfff9f0,texture),dark=material(0x2a1712),black=material(0x120c0b),pink=material(0xcb665a),gold=material(0xefad47),ivory=material(0xffefbe)
 const shape=(parent,rows,m=coat,n=22)=>sweep(parent,m,rows,n,14,[0,1536,1024])
 function oval(parent,m,x,y,z,w,h,d,tilt=0){
  const o=new T.Mesh(new T.SphereGeometry(1,16,10),m)
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=tilt;parent.add(o);return o
 }
 // Dimensions in millimetre-like model units. The UV columns sample only
 // the standing animal's coat. All four limbs deform through their own joints.
 root.scale.setScalar(.0082)
 const body=joint(root),neck=joint(body,54,16),head=joint(neck,89,43),jaw=joint(head,9,-15)
 shape(body,[[-137,-7,0,4,5,89,441,6],[-115,-3,0,44,32,109,440,37],[-72,1,0,54,38,145,432,43],[-23,6,0,60,44,199,429,52],[28,15,0,74,48,250,415,62],[68,19,0,80,49,279,400,59],[97,23,0,55,36,298,393,38],[108,20,0,5,5,301,387,5]])
 shape(neck,[[-38,5,0,53,38,254,413,46],[0,14,0,73,49,279,393,49],[43,30,0,66,43,305,361,43],[80,44,0,46,38,339,337,33],[106,47,0,16,18,354,335,12]])
 shape(head,[[-32,3,0,12,16,333,338,14],[-10,4,0,38,34,354,336,29],[19,5,0,35,31,382,334,31],[38,1,0,26,25,401,335,22],[53,-7,0,17,20,415,346,12],[75,-10,0,12,17,432,352,8],[81,-10,0,3,6,436,352,3]])
 oval(head,black,75,-8,0,10,8,16,-.25)
 oval(jaw,dark,30,-8,0,34,7,15)
 oval(jaw,pink,46,-4,0,21,3,10)
 const tongue=oval(jaw,pink,63,-10,0,7,13,9,.24)
 const ears=[]
 for(const s of [-1,1]){
  const ear=joint(head,-15,24,23*s);ears.push(ear)
  shape(ear,[[0,-9,0,9,5,350,321,3],[0,9,0,17,8,350,308,10],[0,29,0,15,7,351,294,9],[3,44,0,3,2,354,284,2]])
  oval(ear,dark,3,20,7*s,10,18,3,.12)
  oval(head,black,32,9,24*s,7,4.6,2,-.15)
  oval(head,gold,34,9,26*s,3.1,3.1,1.6)
  oval(head,black,35,9,27*s,1.9,2.7,1)
  oval(head,ivory,36,10,28*s,1,1,1)
  oval(head,ivory,61,-21,13*s,2.1,6,2,-.25)
 }
 // Raised hackles along the ridge
 for(let i=0;i<26;i++){
  const f=i/26
  oval(neck,dark,-68+125*f,54+41*f,(i%3-1)*6,2.7,12+5*sin(i*8),3,1.06)
 }
 const legs=[]
 for(const s of [-1,1])for(const front of [true,false]){
  const leg=joint(body,front?56:-94,front?16:0,s*27)
  const deform=shape(leg,[[0,0,0,1,1,250,436,1],[0,-1,0,1,1,250,437,1]])
  const paw=joint(leg)
  oval(paw,dark,6,0,0,19,10,14)
  for(let k=-1;k<=1;k++)oval(paw,dark,19,-3,k*8,9,6,5)
  legs.push({leg,deform,paw,front,s})
 }
 const tail=shape(body,[[0,0,0,1,1,63,480,1],[0,-1,0,1,1,63,480,1]])
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.renderOrder=13}})
 let yaw=PI
 return (b,t,dt)=>{
  const leap=b.state==='leap',tired=b.state==='pant',down=b.state==='defeat',hit=b.state==='hit',age=b.t
  const flight=leap?sin(PI*b.u):0,pant=tired?ease(age*6):0
  const recoil=down?ease(age*3)*(1-ease((age-.76)*3)):0
  const fall=down?ease((age-.91)*3.7):0
  const crouch=hit?sin(PI*min(1,age/.47)):0
  const breath=sin(t*(tired?16:5)),load=b.state==='turn'?ease((age-.88)*4):0
  yaw+=((b.dir===1?0:PI)-yaw)*(1-exp(-dt*19))
  root.position.set(b.x,b.y,.06);root.rotation.y=yaw
  body.position.y=154+breath*(2+4*pant)-36*pant-39*load-61*crouch+37*recoil-104*fall+fall*10*sin(age*29)*exp(-5*(age-1.18))
  body.rotation.set(fall*1.39,0,.41*flight*cos(PI*b.u)-.18*pant+.82*recoil-.13*fall)
  neck.rotation.z=-.54*pant-.17*flight-.31*load+.24*recoil+.024*breath-.26*fall
  head.rotation.z=.13*pant+.06*breath-.24*flight-.38*recoil
  jaw.rotation.z=-.07-.42*pant-.21*flight-.65*recoil+.045*breath
  tongue.visible=tired;tongue.rotation.z=.22+.15*breath
  ears.forEach((e,i)=>e.rotation.z=.17+.51*flight+.18*sin(t*4+i)+.67*fall)
  for(const {leg,deform,paw,front,s} of legs){
   const reach=flight*(front?119:-100)
   const x=(front?-8:-35)+s*17+reach+(front?57:-42)*fall
   const y=-body.position.y-leg.position.y+10-leg.position.x*body.rotation.z+flight*(80+s*14)+fall*(-75+s*15)+recoil*(front?124:0)
   const knee=x*.42+(front?-19:34),ankle=x*.77+(front?1:-19)
   const u=front?258:115
   deform([[0,24,0,8,10,u,403,8],[0,-2,0,front?32:38,24,u,438,25],[knee,y*.42,0,front?19:23,16,u,484,16],[ankle,y*.72,0,13,11,front?254:88,540,9],[x,y,0,11,10,front?254:75,591,7]],true)
   paw.position.set(x,y,0);paw.rotation.z=-body.rotation.z*.8-flight*.68
  }
  const flick=sin(t*5)*13
  tail([[-106,18,0,7,8,85,429,4],[-138,-2,0,16,14,76,447,10],[-159-18*flight,-43+36*flight,0,19,19,69,476,13],[-166-47*flight+flick,-86+80*flight,8,17,16,64,505,11],[-162-76*flight+flick,-117+124*flight,10,2,3,62,530,4]],true)
 }
}
