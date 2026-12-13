import * as T from 'three'
import {shade,sunlight} from './sunlight.js'
export const wind={value:0}
const frames={saved:[],checkpoint:[],
 summit:[[2,31,501,242],[505,56,1034,242],[1036,29,1536,246],[36,268,453,620],[480,312,1006,600],[1020,403,1524,605],[1,641,507,1005],[511,640,998,997],[1004,648,1535,1003]],
 kopje:[[0,0,626,617],[632,0,1254,624],[0,626,625,1254],[630,634,1254,1254]],
 wildcub:[[15,23,342,255],[372,20,713,255],[737,96,1069,254],[1096,32,1441,256],
 [9,320,344,500],[362,317,719,462],[738,335,1083,504],[1090,328,1438,506],
 [12,565,357,731],[381,571,700,750],[734,557,1057,725],[1108,581,1438,748],
 [30,810,309,1078],[371,808,721,1050],[759,840,1071,1051],[1204,794,1377,1079]],
 wildlife:[[9,8,470,279],[516,16,980,279],[1023,12,1526,279],[31,380,478,596],[544,324,962,598],[1037,289,1526,601],[12,678,511,997],[515,608,1010,997],[1089,622,1453,998]],
 wildintro:[[188,10,488,611],[755,0,1113,611],[137,637,509,1244],[658,628,1207,1253]],
 outcrop:[[4,52,762,311],[773,60,1532,314],[8,342,752,621],[772,349,1531,630],[0,646,745,1015],[748,646,1535,1008]]
}
export function atlas(files){
 let maps={},ready=[]
 for(let id in frames){
  ready.push(new Promise((resolve,reject)=>{
   let t=new T.TextureLoader().load(files[id],resolve,undefined,reject)
   t.colorSpace=T.SRGBColorSpace;maps[id]=t
  }))
 }
 function sprite(parent,id,z,order){
  let tex=maps[id]
  let m=new T.ShaderMaterial({
   uniforms:{wind,flex:{value:0},shade:{value:shade},tex:{value:tex},bounds:{value:new T.Vector4()},tint:{value:new T.Color(0xffffff)},kind:{value:['wildcub','wildlife','outcrop','wildintro'].indexOf(id)}},
   vertexShader:'varying vec2 wp; varying vec2 st; uniform vec4 bounds;uniform float wind,flex; void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xy;st=mix(bounds.xy,bounds.zw,uv);float phase=wind*1.9-w.x*.72+w.y*.3;float f=flex*uv.y*uv.y;w.x+=f*(.41+.56*sin(phase)+.23*sin(4.3*wind-w.x*3.1));w.y+=f*.28*sin(phase*2.+uv.x*14.);gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:`${sunlight}
varying vec2 wp; uniform sampler2D tex;uniform vec3 tint;uniform int kind;uniform vec4 bounds;varying vec2 st;
   void main(){
    vec4 c=texture2D(tex,st);
    float a=smoothstep(.33,.82,c.a);
    if(kind==0) a=(1.-smoothstep(.35,.65,min(c.b,c.g)))*smoothstep(.12,.42,c.a);
    if(kind==1)a=smoothstep(.59,.94,c.a);
    if(kind==3)a=smoothstep(.68,.97,c.a);
    if(a<.04) discard;
    vec3 rgb=c.rgb*tint;
    if(kind!=3)rgb*=shelfLight(wp);
    if(kind==0||kind==1){
     float v=(st.y-bounds.y)/(bounds.w-bounds.y);
     rgb*=mix(vec3(.53,.57,.65),vec3(1.),smoothstep(0.,.54,v));
     rgb+=vec3(.084,.049,.012)*smoothstep(.68,1.,v);
    }
    gl_FragColor=vec4(rgb,a);
    #include <colorspace_fragment>
   }`,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,forceSinglePass:true
  })
  let o=new T.Mesh(new T.PlaneGeometry(1,1,...(['summit','outcrop'].includes(id)?[10,5]:[1,1])),m);parent.add(o);o.renderOrder=order;o.position.z=z
  let last=-1
  o.frame=(i,width,height,anchor=.5,baseline=0)=>{
   let [l,t,r,b]=frames[id][i],{width:W,height:H}=tex.image
   if(i!==last){m.uniforms.flex.value=id==="summit"?(i<3?.135:i>5?.095:0):id==="outcrop"&&i>=4?.083:0;m.uniforms.bounds.value.set(l/W,1-b/H,r/W,1-t/H);last=i}
   let w=width||height*(r-l)/(b-t),h=height||w*(b-t)/(r-l)
   o.scale.set(w,h,1);o.position.x=(.5-anchor)*w;o.position.y=baseline+h*.5
   return o
  }
  o.color=m.uniforms.tint.value
  return o
 }
 return {maps,ready:Promise.all(ready),sprite}
}
