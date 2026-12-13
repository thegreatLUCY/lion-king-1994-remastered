import {face} from './face.js'
import * as T from 'three'
import {platforms} from './route.js'
import {contact,shade,sunlight} from './sunlight.js'
const {sin,cos,PI,max,min,exp}=Math,clamp=x=>min(1,max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const v=(...a)=>new T.Vector3(...a),mix=(a,b,k)=>a+(b-a)*k
// Catmull-Rom sections describe the skeleton, width, depth and coat UVs.
export function sweep(parent,mat,points,count=28,sides=16,[origin,W,H]=[360,1448,1086]){
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array((count+1)*(sides+1)*3),3)
 let index=[],uv=[]
 for(let i=0;i<=count;i++)for(let j=0;j<=sides;j++){
  let k=i*(sides+1)+j
  uv.push(0,0)
  if(i*j)index.push(k-sides-2,k-1,k,k-sides-2,k,k-sides-1)
 }
 geo.setIndex(index);geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 let obj=new T.Mesh(geo,mat);obj.frustumCulled=false;parent.add(obj)
 function update(path,vertical=false,axial=false){
  const rows=[]
  for(let i=0;i<=count;i++){
   let t=i/count*(path.length-1),k=Math.floor(t),u=t-k,a=path[max(0,k-1)],b=path[k],c=path[min(k+1,path.length-1)],d=path[min(k+2,path.length-1)]
   rows.push(b.map((x,j)=>x+.5*u*(c[j]-a[j]+u*(2*a[j]-5*x+4*c[j]-d[j]+u*(3*(x-c[j])+d[j]-a[j])))))
  }
  for(let i=0;i<=count;i++){
   let [x,y,z,w,h,U,V,R]=rows[i],a=rows[max(0,i-1)],b=rows[min(count,i+1)],angle=axial?0:Math.atan2(b[1]-a[1],b[0]-a[0])
   for(let j=0;j<=sides;j++){
    let k=i*(sides+1)+j,q=j*2*PI/sides,s=cos(q)
    pos.setXYZ(k,x-w*s*sin(angle),y+w*s*cos(angle),z+h*sin(q))
    geo.attributes.uv.setXY(k,(origin+U+(vertical?R*s:0))/W,1-(V-(vertical?0:R*s))/H)
   }
  }
  pos.needsUpdate=geo.attributes.uv.needsUpdate=true;geo.computeVertexNormals()
 }
 update(points);return update
}
export function living(actor,world,tex){
 const root=new T.Group(),head=new T.Group()
 actor.add(root);root.add(head)
 function skin(color,map=null){
  let m=new T.MeshStandardMaterial({map,color,roughness:.91,transparent:true,side:T.DoubleSide,forceSinglePass:true})
  m.onBeforeCompile=s=>{
   s.uniforms.shade={value:shade}
   s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader=sunlight+'\nvarying vec3 wp;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=pow(1.-abs(normal.z),3.);
    outgoingLight=(outgoingLight*1.34+diffuseColor.rgb*.28+rim*vec3(.33,.19,.062)*max(0.,normal.y-normal.x*.65))*shelfLight(wp.xy);
    #include <opaque_fragment>`)
  }
  return m
 }
 let coat=skin(0xf8f4f1,tex),far=skin(0xb9b6bf,tex),nose=skin(0x281511),gold=skin(0xc28446),brown=skin(0x522a17)
 const restingSpine=[[-.77,1,0,.008,.01,93,130,1],[-.66,1,0,.24,.22,112,132,29],[-.46,1.03,0,.327,.28,133,130,35],[-.18,1.05,0,.29,.239,166,130,36],[.1,1.02,0,.336,.26,191,133,39],[.38,1.04,0,.36,.29,222,130,40],[.53,1.1,0,.315,.254,244,118,34],[.6,1.18,0,.19,.19,254,109,22],[.64,1.22,0,.01,.01,261,101,1]]
 const torso=sweep(root,coat,restingSpine,40,24)
 const trunk=root.children.at(-1)
 const neck=sweep(root,coat,[[0,0,0,.12,.12,230,125,10],[1,0,0,.1,.1,263,86,11]])
 const neckMesh=root.children.at(-1)
 let stretching=false
 const tailMat=skin(0x996235)
 const tail=sweep(root,tailMat,[[0,0,0,.1,.1,90,150,3],[1,0,0,.04,.04,80,166,4]],48,12)
 const gaze=face(head,tex)
 function oval(parent,m,x,y,z,w,h,d){
  let o=new T.Mesh(new T.SphereGeometry(1,20,14),m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 const tuft=oval(root,brown,0,0,0,.092,.053,.051)
 const limbs=[]
 for(let f of [-1,1])for(let side of [-1,1]){
  let mat=side<0?far:coat,paw=new T.Group();root.add(paw)
  let update=sweep(root,mat,[[0,0,0,.1,.1,104,129,10],[0,1,0,.12,.12,105,152,9]],26)
  sweep(paw,mat,[[-.087,0,0,.006,.005,235,232,1],[-.038,0,0,.081,.073,242,231,9],[.051,-.013,0,.081,.097,252,240,9],[.15,-.03,0,.062,.085,262,242,6],[.19,-.041,0,.005,.008,267,243,1]],15)
  limbs.push({f,side,paw,update,footShade:contact(world)})
 }
 const shadeMat=new T.MeshBasicMaterial({color:0x1f1012,transparent:true,opacity:.34,depthTest:false,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 // The animated body casts a single blended silhouette via a separate shadow pass.
 const shadow=new T.Group();world.add(shadow)
 const shadowParts=[]
 root.traverse(o=>{if(o.isMesh){
  o.renderOrder=16
  if(o.parent===root||o.parent===head&&o.geometry.type==='BufferGeometry'){
   let s=new T.Mesh(o.geometry,shadeMat);s.matrixAutoUpdate=false;s.frustumCulled=false;s.renderOrder=9;shadow.add(s);shadowParts.push([o,s])
  }
 }})
 const project=new T.Matrix4(),clip={value:new T.Vector2()}
 shadeMat.onBeforeCompile=s=>{
  s.uniforms.clip=clip
  s.vertexShader='varying float sx;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nsx=(modelMatrix*vec4(transformed,1.)).x;')
  s.fragmentShader='uniform vec2 clip;varying float sx;\n'+s.fragmentShader.replace('#include <opaque_fragment>','if(sx<clip.x||sx>clip.y)discard;\n#include <opaque_fragment>')
 }
 let fly=new T.Group();world.add(fly)
 for(let [r,a] of [[.185,.15],[.115,.26],[.053,1]]){
  let c=document.createElement('canvas');c.width=c.height=64
  let ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fff');g.addColorStop(.5,r<.06?'#fffffa':'#ffffff66');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
  let m=new T.SpriteMaterial({map:new T.CanvasTexture(c),color:r<.06?0xfffdd6:0xffdc46,opacity:a,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending})
  let o=new T.Sprite(m);o.scale.setScalar(r*2);o.renderOrder=18;fly.add(o)
 }
 let yaw=0,idle=0,look=0,run=0,lean=0,angle=0,air=0,prev=-1
 return function pose(p,t,dt,floor){
  if(t<prev){idle=0;look=run=lean=air=angle=0}prev=t
  let k=1-exp(-dt*17),hang=p.hold,u=hang?hang.progress:0
  idle=p.land>=0&&Math.abs(p.v)<.15&&!p.duck&&!p.shout?idle+dt:0
  let phase=idle%8.8,near=ease((phase-.48)/1.65)*(1-ease((phase-4.1)/1.5))
  fly.visible=phase>.5&&phase<5.55
  let fx=1.32+3.4*(1-near)+.31*sin(t*3.65),fy=1.69+.48*sin(phase*3.85)+.14*sin(t*8)+.8*(1-near)
  fly.position.set(p.x+p.face*fx*actor.scale.x,p.y+fy*actor.scale.y,.6)
  fly.scale.setScalar((.86+.14*sin(t*21))*ease((phase-.5)*2)*ease((5.55-phase)*2))
  look=mix(look,near,k*.73);run=mix(run,clamp(Math.abs(p.v)/8),k)
  air=mix(air,p.land<0&&!hang?1:0,k)
  const elapsed=.84-p.shout
  const roar=ease((elapsed-.035)/.125)*ease(p.shout/.25)
  const gape=roar*(.93+.07*sin(elapsed*36))
  const brace=ease(elapsed/.06)*ease(p.shout/.4)
  let grip=hang?1-ease((u-.06)/.61):0
  // Damped swing around the forepaws. The first two arcs follow the recorded
  // catch, then settle into a near-vertical hang with small hind-leg movements.
  let age=hang?.age||0
  const sway=-.88*sin(age*8.9+.16)*exp(-2.65*age)+.052*sin(age*3.6)
  const suspension=(1-ease((u-.09)/.64))*ease(age/.09)
  let pitch=hang?(1.24+sway)*grip:air*.48*Math.tanh(p.w/7)
  angle=mix(angle,pitch,hang?1-exp(-dt*47):k)
  let stride=p.step*1.31,beat=run*(1-air)*(1-grip),breath=.022*sin(t*3.9)
  let squat=p.duck?.38:p.roll?.33:0
  lean=mix(lean,squat,k)
  const height=1.01+breath+beat*.093*sin(stride*2)-lean+.14*grip-.12*brace+.075*roar
  let offsetX=0,offsetY=height
  if(hang){
   const anchorX=(hang.x-p.x)*p.face/actor.scale.x+.115
   const anchorY=(hang.y-p.y)/actor.scale.y+.081
   offsetX=mix(0,anchorX-1.27*cos(angle)-.29*sin(angle),suspension)
   offsetY=mix(height,anchorY-1.27*sin(angle)+.29*cos(angle),suspension)
  }
  root.position.set(offsetX,offsetY,0);root.rotation.z=angle
  root.translateY(-1)
  if(p.roll){root.rotation.z=angle+2*PI*p.roll/.41;root.position.set(sin(root.rotation.z),.73-cos(root.rotation.z),0)}
  const hx=.73+.07*beat-.095*look+.17*roar+.16*grip,hy=1.48+breath+.04*sin(stride*2+.4)*beat-.16*run+.04*look-.062*grip+.075*roar-.09*brace
  root.scale.z=p.face
  yaw=mix(yaw,Math.max(run,air,grip,look*.91,roar),1-exp(-dt*8))
  const tilt=look*Math.atan2(fy-hy,Math.max(.42,fx-hx))*.72+.41*roar-.16*brace
  head.scale.setScalar(1.02)
  head.position.set(hx-.08*(1-yaw),hy+.058,.095+.106*grip)
  gaze(t,yaw*(1.06+.26*grip+.17*roar)+.055*sin(t*2.14),tilt*.34,-angle*.83+.033*sin(t*2.4)+tilt*.73+.14*grip,gape)
  // Extend the same mesh through the throat under tension. This avoids
  // the exposed intersection between the neck and the shoulder in profile.
  neckMesh.visible=!(grip>.01||roar>.01)
  if(!neckMesh.visible){
   stretching=true
   torso([...restingSpine.slice(0,5),[.38,1.04,0,.36,.29,222,130,32],
    [.53,1.109,0,.302,.259,241,121,31],
    [mix(.53,hx,.51),mix(1.109,hy,.47),.056,.244,.214,253,104,23],
    [hx-.056,hy-.039,.092+.066*grip,.17,.164,266,91,15],
    [hx,hy,.11+.07*grip,.02,.025,272,84,3]],false,true)
  }else{
   if(stretching){torso(restingSpine);stretching=false}
  neck([[.32,.99,0,.19,.19,226,132,24],[.486,1.149,0,.305,.26,245,112,33],[hx-.129,hy-.104,0,.219,.2,264,92,22],[hx,hy,0,.155,.151,286,75,14]])
  }
  function torsoMotion(){
   // Arc of the spine between the pelvis and scapulae during extension.
   const bend=.059*beat*sin(stride+.8)+.034*air+.05*roar
   trunk.scale.y=1+breath*.56+bend
   trunk.position.y=-bend*.86
  }
  let line=[],x=-.64,y=1.084
  for(let j=0;j<=18;j++){
   let a=j/18,b=(1-run)*(-1.23+.93*a+.58*sin(3*t-4*a)+1.65*a**4)+run*(.06+.3*sin(6*t-4*a))
   b+=roar*.58+grip*.88+suspension*(sway*.39+.22*sin(age*8-j*.18))
   if(j){x-=.066*cos(b);y+=.066*sin(b)}
   let r=j===18?.003:.038+.024*(1-a)+.035*exp(-((j-16)**2)/2)
   line.push([x,y,.02+.08*sin(t*3-j*.19),r,r,j>=15?107:129, j>=15?155:127, j>=15?4:7])
  }
  tail(line);tuft.position.set(...line[17].slice(0,3));tuft.rotation.z=Math.atan2(y-line[16][1],x-line[16][0]);torsoMotion()
  for(let {f,side,paw,update} of limbs){
   let front=f>0,off=side<0?1.35:0,cycle=stride+off+(front?0:PI+.48)
   let ax=f*.46,az=side*.154
   let px=ax+.08+side*.112+beat*.61*cos(cycle)+air*f*.51
   let py=1.1-height+beat*.46*max(0,-sin(cycle))+.37*air
   px+=brace*f*.11
   if(hang&&front){
    let dx=(hang.x-p.x)*p.face/actor.scale.x-offsetX+.115+side*.12+.56*ease((u-.37-side*.045)/.35),dy=(hang.y-p.y)/actor.scale.y-offsetY+.081
    px=mix(dx*cos(angle)+dy*sin(angle),.63,ease((u-.65)/.35))
    py=mix(1+dy*cos(angle)-dx*sin(angle),.1,ease((u-.65)/.35))
   }else if(hang){py=.11+.35*grip+suspension*(.06+.11*sin(age*7+side));px=mix(px,-.87+side*.13+.13*cos(age*7+side),grip)}
   if(p.roll){py=.68;px=ax*.6}
   let kneeX=mix(ax,px,.45)-f*(.125+.24*max(0,py-.1)),kneeY=mix(1,py,.46)
   if(front&&hang){kneeX=mix(ax,px,.49)-.11*grip;kneeY=mix(1,py,.48)-(.125+.045*side)*grip-.12*sin(u*PI)}
   if(hang&&!front){kneeX=mix(kneeX,-.27+.06*side,grip);kneeY=mix(kneeY,.69,grip)}
   let U=front?248:120
   update([[ax-.135*grip,1.16,az*.38,.025,.02,U,112,1],[ax,1.045,az*(1-.47*grip),front?.167:.22,.133,U,133,15],[mix(ax,kneeX,.62),mix(1,kneeY,.65),az,.141,.113,U,153,12],[kneeX,kneeY,az,.106,.094,U,171,10],[mix(kneeX,px,.64)+f*.046,mix(kneeY,py,.64),az,.074,.07,front?244:94,206,7],[px,py,az,.072,.071,front?244:91,229,6],[px,py-.026,az,.018,.025,front?244:92,231,2]],true)
   paw.position.set(px,py,az);paw.rotation.z=hang&&front?-angle-.2*grip:-.38*air-.75*grip
  }
  actor.updateMatrixWorld(true)
  for(const {paw,footShade} of limbs){
   const m=paw.matrixWorld.elements
   footShade(m[12]+p.face*.045,m[13]-.086,floor,.196,actor.visible&&!hang&&p.land>=0&&!p.roll)
  }
  shadow.visible=floor>=0&&!hang
  if(shadow.visible){
   const [l,r,h]=platforms[floor];clip.value.set(l,r);shadeMat.opacity=.085*exp(-1.5*max(0,p.y-h))
   project.set(1,.61,0,-.61*h,0,-.108,.11,h*1.108,0,0,0,.18,0,0,0,1)
   for(let [obj,s] of shadowParts){s.visible=obj.visible;s.matrix.multiplyMatrices(project,obj.matrixWorld);s.matrixWorldNeedsUpdate=true}
  }
 }
}
