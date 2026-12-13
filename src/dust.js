import * as T from 'three'
export function impactLayer(world){
 const group=new T.Group();world.add(group)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96
 const ctx=canvas.getContext('2d')
 for(let i=0;i<21;i++){
  let a=i*2.4,x=48+17*Math.cos(a),y=48+17*Math.sin(a),g=ctx.createRadialGradient(x,y,0,x,y,25)
  g.addColorStop(0,'#fffce6cd');g.addColorStop(.55,'#ffdc8788');g.addColorStop(1,'#fa982100')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
 }
 let map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 let bursts=[]
 function hit(x,y){
  let parts=[]
  for(let i=0;i<36;i++){
   let a=i*2.39996,mote=i>=14
   let o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,color:i%3?0xffd24e:0xffffe2}))
   o.renderOrder=15;o.material.depthTest=false;o.position.set(x,y,.92);group.add(o)
   parts.push({o,a,mote,r:(mote?1.22:.83)*(.82+Math.random()*.38),size:(mote?.125:.61)*(.74+Math.random()*.54)})
  }
  bursts.push({x,y,parts,t:0})
 }
 function tick(dt){
  bursts=bursts.filter(b=>{
   b.t+=dt
   let t=Math.min(1,b.t/.44)
   for(let {o,a,mote,r,size} of b.parts){
    let d=r*(1-(1-t)**4)
    o.position.set(b.x+Math.cos(a)*d,b.y+Math.sin(a)*d+.12*t,.92)
    o.scale.setScalar(size*(1-t**.68)*(mote?1:1.3))
    o.material.opacity=Math.min(1,(1-t)*2.15);o.material.rotation=a+t
    if(t===1){group.remove(o);o.material.dispose()}
   }
   return t<1
  })
 }
 return {tick,hit}
}
