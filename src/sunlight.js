import * as T from 'three'
import {platforms} from './route.js'
// Project shelf shadows down and to the right. Coordinates stay fixed to the terrain.
function lightMap(){
 const c=document.createElement('canvas')
 c.width=2816;c.height=2304
 const ctx=c.getContext('2d')
 ctx.scale(32,-32);ctx.translate(4,-68)
 for(const [l,r,h] of platforms.slice(1)){
  ctx.save()
  ctx.filter='blur(10px)'
  let g=ctx.createLinearGradient(0,h,0,h-5)
  g.addColorStop(0,'rgba(0,0,0,.96)');g.addColorStop(.44,'rgba(0,0,0,.76)');g.addColorStop(1,'rgba(0,0,0,0)')
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(l,h-.08);ctx.lineTo(r,h-.08);ctx.lineTo(r+3.5,h-5);ctx.lineTo(l+3.5,h-5);ctx.closePath();ctx.fill()
  ctx.restore()
 }
 return new T.CanvasTexture(c)
}
export const shade=lightMap()
export const sunlight=`
uniform sampler2D shade;
vec3 shelfLight(vec2 p){
 float shelter=texture2D(shade,(p+4.)/vec2(88.,72.)).a;
 float d=p.x+.68*p.y;
 float canopy=smoothstep(.18,.86,sin(1.45*d+.5*sin(p.y*2.))+sin(4.9*d)*.19);
 return mix(vec3(1.16,1.04,.924),vec3(.36,.425,.56),min(1.,shelter+.18*canopy));
}`
export function contact(world){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
 uniforms:{lift:{value:0},clipX:{value:new T.Vector2()}},
 vertexShader:`varying vec2 st; varying float x; void main(){st=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);x=w.x;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec2 st; varying float x; uniform vec2 clipX;uniform float lift;
 void main(){
 float edge=smoothstep(0.,.14,min(x-clipX.x,clipX.y-x));
 vec2 q=st-vec2(.18,.08);
 float penumbra=exp(-4.7*dot(q,q));
 vec2 u=st*vec2(1.,1.9);
 float contact=exp(-8.*dot(u,u));
 float a=edge*(.36*penumbra/(1.+.66*lift)+.41*contact*exp(-6.*lift));
 gl_FragColor=vec4(.075,.043,.063,a);
 }`})
 const o=new T.Mesh(new T.PlaneGeometry(),m);world.add(o);o.renderOrder=8
 return (x,y,id,size,visible=true)=>{
  o.visible=visible&&id>=0
  if(!o.visible)return
  let [l,r,h]=platforms[id],d=Math.max(0,y-h)
  m.uniforms.lift.value=d;m.uniforms.clipX.value.set(l,r)
  o.position.set(x+.22*d,h+.01,.12);o.scale.set(4*size+.25*d,.61*size+.09*d,1)
 }
}
