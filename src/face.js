import * as T from 'three'
import {shade,sunlight} from './sunlight.js'
// Horizontal skull sections, measured on the front view in texture pixels.
// Each row holds height, half width, temple depth, bridge depth and muzzle width.
const skull=[
 [38,2,0,1,1],[40,10,-7,9,5],[45,16,-12,17,7],[52,21,-14,22,9],
 [60,29,-13,24,9],[66,33,-11,24,9],[72,34,-10,24,9],[77,33,-9,26,10],
 [83,31,-7,32,11],[89,28,-5,37,12],[94,24,-3,39,12],[98,21,0,38,13],
 [103,17,4,35,11],[108,13,8,30,9],[111,8,12,25,7],[113,1,19,21,1]
]
export function face(head,tex){
 const faceMat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,forceSinglePass:true,
 uniforms:{tex:{value:tex},shade:{value:shade},blink:{value:0}},
 vertexShader:`varying vec2 flank; varying vec2 px;varying vec3 n;varying vec2 wp;
 void main(){n=normalMatrix*normal;flank=vec2(position.z,position.x);px=uv;wp=(modelMatrix*vec4(position,1.)).xy;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`${sunlight}
 uniform sampler2D tex;uniform float blink;varying vec2 flank; varying vec2 px;varying vec3 n;varying vec2 wp;
 void main(){
 vec2 p=px;if(p.y<0.)p.y+=300.;
 float eyes=1.-smoothstep(.58,1.,length(vec2((abs(p.x-286.)-13.7)/6.85,(p.y-72.)/5.)));
 p.y-=eyes*blink*7.;
 vec3 rgb=texture2D(tex,vec2(p.x/1448.,1.-p.y/1086.)).rgb;
 if(abs(px.x-286.)<35. && px.y>38.){
  float mask=(1.-smoothstep(-.105,.042,flank.x))*smoothstep(11.,24.,abs(px.x-286.));
  mask=max(mask,1.-smoothstep(-.204,-.074,flank.x));
  vec3 temple=texture2D(tex,vec2((539.+flank.x*138.)/1448.,1.-(126.+(px.y-74.)*.72)/1086.)).rgb;
  rgb=mix(rgb,temple*vec3(1.32,1.18,1.06),mask);
 }
 vec3 normal=normalize(n);
 float key=max(0.,dot(normal,normalize(vec3(-.6,.75,.44))));
 rgb=rgb*(.78+.42*key)*shelfLight(wp);
 gl_FragColor=vec4(rgb,1.);
 #include <colorspace_fragment>
 }`})
 const ears=[]
 function mesh(rows,ear=0){
  const pos=[],uv=[],index=[],N=64
  for(let i=0;i<rows.length;i++){
   let [y,w,side,front,m]=rows[i]
   for(let j=0;j<=N;j++){
    let a=2*Math.PI*j/N,c=Math.cos(a),x=w*Math.sin(a)
    let z=side+(c<0?c*w*.84:(front-side)*Math.pow(c,.81))
    if(!ear){
     const b=Math.exp(-(((y-95)/14)**2))
     z-=b*13*(1-Math.exp(-((x/m)**2)))*Math.max(0,c)
     z-=2.3*Math.exp(-(((y-72)/4)**2+((Math.abs(x)-13.7)/6)**2))*Math.max(0,c)
    }
    pos.push(x/130,(75-y)/130,z/130)
    let u=286+x*.985,v=y
    if(ear){u=ear<0?254+x*.91:316+x*.91}
    if(ear)v-=300
    uv.push(u,v)
    if(i*j){let k=i*(N+1)+j;index.push(k-N-2,k-1,k,k-N-2,k,k-N-1)}
   }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  let o=new T.Mesh(g,faceMat);head.add(o);return o
 }
 // Split the muzzle at the lip. Rotate the lower jaw around a hinge
 // behind the cheek, with the palate fixed to the upper muzzle.
 mesh(skull.slice(0,10))
 const jaw=new T.Group(),mouth=new T.Group()
 head.add(jaw,mouth)
 jaw.position.set(0,-23/130,.026)
 const chin=mesh(skull.slice(9))
 jaw.add(chin);chin.position.copy(jaw.position).multiplyScalar(-1)
 const tongue=new T.Group();jaw.add(tongue)
 function part(parent,color,x,y,z,w,h,d){
  const o=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshStandardMaterial({color,transparent:true,roughness:.69}))
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 part(mouth,0x361219,0,-.18,.145,.154,.021,.147)
 part(mouth,0x301118,0,-.22,.073,.13,.09,.068)
 part(tongue,0x471922,0,.002,.12,.14,.018,.131)
 part(tongue,0xca6769,0,.024,.146,.089,.023,.106)
 for(const side of [-1,1]){
  part(mouth,0xffedc9,.103*side,-.199,.215,.014,.037,.015)
  part(tongue,0xffedc9,.093*side,.029,.192,.012,.024,.012)
 }
 for(let s of [-1,1]){
  const ear=mesh([[32,1,0,1],[34,7,0,2],[39,11,0,4],[45,12.7,0,5],[53,11,0,5],[60,9,0,4],[67,3,0,2]],s)
  ear.geometry.translate(0,-.14,0)
  ear.position.set(s*.225,.14,-.047);ears.push(ear)
 }
 return (t,yaw,pitch,roll,open=0)=>{
  jaw.rotation.x=.83*open
  mouth.visible=tongue.visible=open>.035
  head.rotation.order='ZXY';head.rotation.set(-pitch,yaw,roll)
  faceMat.uniforms.blink.value=Math.max(.65*open,Math.pow(Math.max(0,Math.cos(t*1.98)),200))
  ears.forEach((e,i)=>e.rotation.set(0,-yaw*.53,(i?1:-1)*(-.21-.39*open+.21*Math.sin(12*t+i)*Math.max(0,Math.sin(2.7*t))**14)))
 }
}
