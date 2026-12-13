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
 // A single continuous coat runs from the haunch over the withers
 // to the muzzle. Transform sections by the neck and skull joints.
 const spine=shape(body,[[-136,0,0,1,1,90,445,1],[210,0,0,1,1,435,352,1]],coat,72)
 function skin(breathe,stretch){
  neck.updateMatrix();head.updateMatrix()
  const skull=new T.Matrix4().multiplyMatrices(neck.matrix,head.matrix)
  const section=(matrix,x,y,...rest)=>{
   const pt=new T.Vector3(x,y,0).applyMatrix4(matrix)
   return [pt.x,pt.y,pt.z,...rest]
  }
  spine([[-136,-11,0,3,5,89,444,3],[-125,-9,0,35,30,102,441,30],
   [-98,-3,0,53,41,124,435,42],[-62,2,0,52,37,159,433,46],
   [-22,7+stretch,0,58+breathe,42,198,429,54],[16,14,0,70+breathe,47,234,418,65],
   [50,24,0,76+breathe,48,264,403,70],
   section(neck.matrix,23,18,72,46,293,385,60),
   section(neck.matrix,49,31,60,40,316,364,45),
   section(skull,-20,1,45,36,345,343,35),
   section(skull,1,2,41,35,366,338,33),
   section(skull,22,3,36,31,386,335,29),
   section(skull,40,1,26,26,403,336,21),
   section(skull,56,-7,17,20,419,347,13),
   section(skull,73,-10,13,16,432,352,9),
   section(skull,81,-10,2,4,436,352,2)],false,true)
 }
 oval(head,black,75,-8,0,10,8,16,-.25)
 oval(jaw,dark,30,-8,0,34,7,15)
 oval(jaw,pink,46,-4,0,21,3,10)
 const tongue=oval(jaw,pink,63,-10,0,7,13,9,.24)
 const ears=[]
 for(const s of [-1,1]){
  const ear=joint(head,-15,24,23*s);ears.push(ear)
  shape(ear,[[0,-9,0,9,5,350,321,3],[0,9,0,17,8,350,308,10],[0,29,0,15,7,351,294,9],[3,44,0,3,2,354,284,2]])
  oval(ear,dark,3,20,7*s,7.5,14,2,.12)
  oval(head,black,32,9,24*s,7,4.6,2,-.15)
  oval(head,gold,34,9,26*s,3.1,3.1,1.6)
  oval(head,black,35,9,27*s,1.9,2.7,1)
  oval(head,ivory,36,10,28*s,1,1,1)
  oval(head,ivory,61,-21,13*s,2.1,6,2,-.25)
 }
 // Render the ridge in tapered locks, following the shoulder slope.
 const ridge=joint(body)
 for(let i=0;i<28;i++){
  const f=i/27
  const lock=new T.Mesh(new T.ConeGeometry(4,15+6*sin(i*11),5),material(i%3?0x704829:0x91613a))
  lock.rotation.z=1.02+.16*sin(i*17)
  lock.position.set(-59+116*f,54+48*f+3*sin(i*13),(i%3-1)*7)
  ridge.add(lock)
 }
 const legs=[]
 for(const s of [-1,1])for(const front of [true,false]){
  const leg=joint(body,front?56:-94,front?16:0,s*21)
  const deform=shape(leg,[[0,0,0,1,1,250,436,1],[0,-1,0,1,1,250,437,1]])
  const paw=joint(leg)
  shape(paw,[[-12,0,0,2,3,248,596,2],[0,2,0,10,14,254,599,7],[13,0,0,9,14,267,603,6],[24,-3,0,3,6,273,606,3]],coat,14)
  for(let k=-1;k<=1;k++)oval(paw,dark,20,-5,k*7,6,4,4)
  legs.push({leg,deform,paw,front,s})
 }
 const tail=shape(body,[[0,0,0,1,1,63,480,1],[0,-1,0,1,1,63,480,1]])
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.renderOrder=13}})
 let yaw=PI,winded=0,dip=0
 return (b,t,dt)=>{
  const leap=b.state==='leap',tired=b.state==='pant',down=b.state==='defeat',hit=b.state==='hit',age=b.t
  const flight=leap?sin(PI*b.u):0,pant=winded+=((tired?1:0)-winded)*(1-exp(-dt*12))
  const recoil=down?ease(age*3)*(1-ease((age-.76)*3)):0
  const fall=down?ease((age-.91)*3.7):0
  const crouch=hit?sin(PI*min(1,age/.47)):0
  const breath=sin(t*(tired?16:5)),load=dip+=((b.state==='turn'?ease((age-.83)*3.2):0)-dip)*(1-exp(-dt*16))
  yaw+=((b.dir===1?0:PI)-yaw)*(1-exp(-dt*19))
  root.position.set(b.x,b.y,.06);root.rotation.y=yaw
  const landing=!leap&&b.state!=='watch'?sin(min(1,age/.22)*PI):0
  body.position.y=154-17*landing+breath*(2+4*pant)-36*pant-39*load-61*crouch+37*recoil-104*fall+fall*10*sin(age*29)*exp(-5*(age-1.18))
  body.rotation.set(fall*1.39,0,.41*flight*cos(PI*b.u)-.18*pant+.82*recoil-.13*fall)
  neck.rotation.z=-.47*pant-.14*flight-.22*load+.21*recoil+.032*breath-.18*fall-.095*landing
  head.rotation.z=.13*pant+.06*breath-.24*flight-.38*recoil
  skin(breath*(1.3+2.3*pant),flight*6)
  ridge.position.y=breath*(1+2*pant)
  jaw.rotation.z=-.07-.42*pant-.21*flight-.65*recoil+.045*breath
  tongue.visible=tired;tongue.rotation.z=.22+.15*breath
  ears.forEach((e,i)=>e.rotation.z=.17+.51*flight+.18*sin(t*4+i)+.67*fall)
  for(const {leg,deform,paw,front,s} of legs){
   const phase=sin(PI*b.u*2)*flight
   const reach=flight*(front?109:-96)+phase*(front?-39:31)+flight*s*21
   const x=(front?-8:-35)+s*17+reach+(front?57:-42)*fall+load*(front?12:-12)
   const y=-body.position.y-leg.position.y+10-leg.position.x*body.rotation.z+flight*(65+s*14)+phase*(front?37:-20)+fall*(-75+s*15)+recoil*(front?124:0)
   const knee=x*.42+(front?-16:31)*(1-.68*flight),ankle=x*.77+(front?2:-20)
   const u=front?258:115
   deform([[0,24,0,8,10,u,403,8],[0,-2,0,front?29:35,22,u,438,25],[knee,y*.42,0,front?19:23,16,u,484,16],[ankle,y*.72,0,13,11,front?254:88,540,9],[x,y,0,11,10,front?254:75,591,7]],true)
   paw.position.set(x,y,0);paw.rotation.z=-body.rotation.z*.8-flight*.68
  }
  const flick=sin(t*5)*13-12*load+8*breath
  tail([[-106,18,0,7,8,85,429,4],[-138,-2,0,16,14,76,447,10],[-159-18*flight,-43+36*flight,0,19,19,69,476,13],[-166-47*flight+flick,-86+80*flight,8,17,16,64,505,11],[-162-76*flight+flick,-117+124*flight,10,2,3,62,530,4]],true)
 }
}
