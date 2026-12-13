import {mouth,lipHeight} from './tongue.js'
import * as T from 'three'
export function details(parent,type){
 const parts=[]
 function piece(geo,color,opacity=1){
  let m=new T.MeshStandardMaterial({color,transparent:true,depthWrite:false,depthTest:false,opacity,side:T.DoubleSide,roughness:.36,metalness:type===2?.34:0})
  let obj=new T.Mesh(geo,m);obj.renderOrder=12;parent.add(obj);return obj
 }
 if(type===0){
  const tongue=piece(new T.CylinderGeometry(.017,.029,1,12),0xe88777)
  tongue.rotation.z=-Math.PI/2
  const tip=piece(new T.SphereGeometry(.056,14,10),0xff9c84)
  return (time,size)=>{
   tip.visible=tongue.visible=size>.04
   tongue.position.set(mouth+size/2,lipHeight,.04);tongue.scale.y=size
   tip.position.set(mouth+size,lipHeight,.04)
  }
 }
 if(type===2){
  for(let j=0;j<2;j++){
   let wing=piece(new T.SphereGeometry(1,24,10),0xffdf99,.55)
   wing.scale.set(.46,.092,.022);parts.push(wing)
  }
  return (time,flight)=>{
   for(let [i,w] of parts.entries()){
    w.visible=!!flight
    let angle=1.2+Math.sin(time*88+i*.65)*.89
    w.rotation.z=angle;w.position.set(.095+.45*Math.cos(angle),.31+.45*Math.sin(angle),.08)
   }
  }
 }
 return ()=>{}
}
