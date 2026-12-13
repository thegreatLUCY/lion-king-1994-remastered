import {stairFaces} from './steps.js'
import {shade,sunlight} from './sunlight.js'
import * as T from 'three'
import base from './survey.json'
import upper from './upper.json'
import {crowns} from './route.js'
const survey={rocks:[...base.rocks,...upper.rocks],plants:[...base.plants,...upper.plants]}
import {platforms,X} from './route.js'
export function environment({maps,world,stone,group,sprite,N,rnd}){
 // Keep all rock detail clipped to the surveyed silhouette, including the sky windows.
 const c=document.createElement('canvas');c.width=4096;c.height=3456
 const ctx=c.getContext('2d')
 ctx.drawImage(maps.kopje.image,765,815,400,372,0,0,c.width,c.height)
 ctx.scale(64/80,48/64)
 function face(x,y,w,h,i){
  ctx.drawImage(maps.kopje.image,i%2*630,i>1?632:0,622,614,(x+4-w/2)*64,(68-y-h)*64,w*64,h*64)
 }
 for(let y=68;y>=0;y-=4){
  for(let x=-5;x<84;x+=4.6)face(x+rnd(),y-1,7+rnd()*4,6+rnd()*3,Math.floor(rnd()*4))
 }
 for(const [x,h,w,i] of [[-2,7.6,7,0],[3.65,5.7,6,2],[8.4,5.6,6,3],[12,5.45,5,1]])face(x,-1,w,h,i)
 // Soft occlusion beneath shrub roots and the projecting ledges.
 function occlude(x,y,w,h,strength){
  ctx.save()
  ctx.translate((x+4)*64,(68-y)*64);ctx.scale(w*64,h*64)
  let g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(14,8,18,'+strength+')');g.addColorStop(1,'rgba(21,12,18,0)')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 for(let [px,py,w,h] of survey.plants)occlude(X(px)+.29,py/36,w/42,h/42,.78)
 for(let [l,r,y] of platforms.slice(1))occlude((l+r)*.5+.38,y-.75,(r-l)*.83,1.9,.85)
 const relief=new T.CanvasTexture(c);relief.wrapS=relief.wrapT=T.MirroredRepeatWrapping;relief.colorSpace=T.SRGBColorSpace
 const path=ring=>ring.map(([u,v])=>new T.Vector2(X(u),v/36))
 // The camera leaves the east wall at the bottom of the side shaft.
 const shaft=[[[[2862,80],[2910,80],[2910,1858],[2850,1858],[2863,1245],[2827,1138],[2854,842],[2838,650],[2858,497],[2841,384],[2862,326]]]]
 const den=[
  [[[2264,1630],[2264,1775],[2310,1782],[2690,1772],[2773,1788],[2776,1680],[2700,1620],[2530,1610],[2433,1665]]],
  [[[2200,1764],[2226,1872],[2185,1946],[2261,2030],[2316,2016],[2285,1974],[2260,1944],[2284,1884],[2274,1844],[2286,1781]]],
  [[[2812,1730],[2832,2060],[2955,2115],[2955,1680]]]
 ]
 for(let [outer,...holes] of [...survey.rocks,...shaft,...den]){
  // Trace the arch before the first chameleon from the 1152 x 636 still.
  const start=outer.findIndex(([x,y])=>x===613&&y===165),end=outer.findIndex(([x,y])=>x===188&&y===146)
  if(start>=0&&end>start){
   const convert=([x,y])=>[146+x*.5,220-.4*y]
   outer=outer.slice()
   outer.splice(start,end-start,...[[905,180],[800,151],[747,225],[717,290],[700,383],[689,309],[656,225],[596,166],[528,149],[480,149],[441,249],[366,298],[326,355],[242,318],[153,281],[94,255]].map(convert))
   holes=holes.filter(h=>h[0][0]!==432)
   holes.push([[416,398],[455,344],[482,287],[494,349],[510,390],[495,416]].map(convert))
  }
  // The light top of the first shelf was classified as a sky opening.
  holes=holes.filter(r=>!(r[0][0]===830&&r[0][1]===165))
  let shape=new T.Shape(path(outer))
  shape.holes=holes.map(r=>new T.Path(path(r)))
  let geo=new T.ExtrudeGeometry(shape,{depth:.34,bevelEnabled:true,bevelSize:.05,bevelThickness:.13,bevelSegments:2})
  let uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/6,uv.getY(i)/5)
  let material=new T.MeshStandardMaterial({map:stone,bumpMap:stone,bumpScale:4,color:0x948694,roughness:1,side:T.DoubleSide})
  material.onBeforeCompile=s=>{
   s.uniforms.relief={value:relief};s.uniforms.shade={value:shade}
   s.vertexShader='varying vec2 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position.xy;')
   s.fragmentShader=sunlight+'\nvarying vec2 wp; uniform sampler2D relief;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 rock=texture2D(relief,(wp+4.)/vec2(80.,72.)).rgb;
   outgoingLight=(rock*.49+outgoingLight*.36)*shelfLight(wp)+vec3(.009,.007,.012);
   #include <opaque_fragment>`)
  }
  let o=new T.Mesh(geo,material);o.position.z=-2;world.add(o)
 }
 function layer(x,y,frame,w,h,depth,color,reverse=false){
  let node=group(world,x,y,0)
  let o=sprite(node,'outcrop',0,depth).frame(frame,w,h)
  if(reverse)node.scale.x=-1
  o.color.set(color)
  return node
 }
 const crownsOnMap=[...crowns].map(i=>{let [a,b,h]=platforms[i];return [159+18*(a+b),36*h-24]})
 for(let [px,py,w,h] of survey.plants){
  if(py>1080||px>2370){
   if(crownsOnMap.some(([u,v])=>Math.abs(u-px)<55&&Math.abs(v-py)<50))continue
   let parent=group(world,X(px),py/36-.08,0)
   const f=h>100?8:w<74?6:7
   sprite(parent,'summit',0,3).frame(f,w/35,h/34).color.setHex(0xc2d3a4)
   if(px%2)parent.scale.x=-1
   continue
  }
  let n=Math.max(1,Math.round(h/82))
  for(let j=0;j<n;j++)layer(X(px),py/36+h*j/n/36-.08,4,w/31,h/n/39,2,0xadd09b,j%2)
 }
 for(let [x,y,w,h] of [[223,-5,104,85],[380,-3,183,46],[508,-7,226,67],[145,15,99,113],[217,23,102,146],[65,6,120,44],[417,12,118,62],[530,24,78,62],[612,19,102,102],[1230,5,85,94],[1520,0,188,96]]){
  layer(X(x),y/36,4,w/31,h/41,3,0xc4dfab)
 }
 for(let [i,[l,r,y]] of platforms.entries()){
  if(!i||i===3||i===4)continue
  let w=r-l,h=Math.min(2.46,w*.39),x=(l+r)/2
  if(i===41){
   layer(X(2602),y-.09,4,2.61,1.18,4,0x9fbb78)
   layer(X(2760),y-.39,4,2.18,1.62,4,0x9bba75,true)
   layer(X(2688),y-1.31,3,5.86,2.13,5,0xd9c5bf,true)
   layer(X(2434),y-1.39,1,8.93,2.12,6,0xfff0dd)
   continue
  }
  if(crowns.has(i)){
   const start={37:[1474,1816],38:[1488,1900],39:[1488,1873],57:[758,1122],58:[1023,1642],59:[1640,1720],60:[1964,1690]}[i]
   const sx=X(start[0]),sy=start[1]/36,mid=(x+sx)/2
   const points=[[sx,sy],[sx-.22,sy+.74],[mid-.38,(sy+y)/2],[x-.48,y-1.13],[x,y-.66]]
   let curve=new T.CatmullRomCurve3(points.map(([a,b])=>new T.Vector3(a,b,-.57)))
   let branch=new T.Mesh(new T.TubeGeometry(curve,30,.147,9),new T.MeshStandardMaterial({map:stone,color:0x875538,roughness:1}))
   world.add(branch)
   sprite(group(world,x,y-1.08),'summit',0,5).frame(i%3,w,1.38)
   continue
  }
  let f=[0,1,2,3,1,0,2,3,0,1,3,0,2,1,3,1,0,3,1,0,2,1,0,2][i]??i%4
  let q=i===1||i===5||i===12||i===17
  layer(x,y-h*.68,f,w*1.032,h,5,0xfff4ea,q)
  if(w>5&&i<=22)layer(x+(q?1:-1)*w*.31,y-.15,4,w*.32,.9,4,0x92ae82,q)
 }
 stairFaces(world,stone,relief,layer)
 let bank=new T.Mesh(new T.PlaneGeometry(65,3.6),new T.MeshBasicMaterial({color:0x514624}))
 bank.position.set(28,-1.8,-.9);world.add(bank)
 for(let j=0;j<72;j++){
  let x=j-6
  layer(x,-1.02,5,2.8+rnd()*2,1.36+rnd()*.68,4,0xc6d68f,rnd()>.5)
  layer(x,-1.94,5,3+rnd()*2,1.84+rnd()*.28,19,0x94ad65,rnd()>.5)
  layer(x,-2.85,5,3.4,1.48+.19*Math.cos(j*7),19,0x516139,j%2)
  if(rnd()>.5)layer(x,-2.21,4,3+rnd()*1.4,1.2+rnd()*.73,20,0x4c6b45,rnd()>.5)
 }
}
