import * as T from 'three'
import {X} from './route.js'
// Polygons traced in the 1096 by 885 eastern stair reference. Keep the near rim
// independent of the level of the path crossing the top of the slab.
export function stairFaces(world,stone,relief,layer){
 const at=(x,y)=>new T.Vector2(X(1684+x*.455),(322-y*.42)/36)
 function facet(points,tint,order,vertical=false){
  const shape=new T.Shape(points.map(p=>at(...p)))
  const geo=new T.ExtrudeGeometry(shape,{depth:.035,bevelSize:.028,bevelThickness:.02,bevelSegments:2})
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++){
   const x=uv.getX(i),y=uv.getY(i)
   uv.setXY(i,vertical?(x+4)/80:x*.23+y*.09,vertical?(y+4)/72:y*.48)
  }
  let m=new T.MeshStandardMaterial({map:vertical?relief:stone,color:tint,bumpMap:vertical?relief:stone,bumpScale:vertical?.5:1.8,roughness:.97,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,forceSinglePass:true})
  m.color.multiplyScalar(vertical?2.05:2.65)
  m.customProgramCacheKey=()=>vertical?"stairSide":"stairTop"
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 loc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloc=position.xy;')
   s.fragmentShader='varying vec2 loc;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*${vertical?'.21':'.41'}*(.82+.18*sin(loc.x*4.+loc.y*2.));
   #include <opaque_fragment>`)
  }
  let o=new T.Mesh(geo,m);o.position.z=-.85;o.renderOrder=order;world.add(o)
 }
 facet([[532,370],[963,314],[1030,271],[1164,330],[1120,850],[890,891],[789,816],[734,620],[730,545],[535,446]],0x594551,4.1,true)
 facet([[530,370],[718,314],[934,305],[962,324],[939,353],[886,401],[836,447],[760,482],[733,479],[655,436]],0xab9298,4.2)
 facet([[531,370],[675,419],[740,471],[782,475],[748,484],[667,444]],0xffd49d,4.3)
 facet([[257,620],[426,551],[619,508],[722,541],[759,712],[728,920],[433,930],[406,810],[403,850],[317,841],[282,784],[273,739]],0x83625b,4.4,true)
 facet([[257,620],[319,542],[397,503],[499,473],[556,455],[650,501],[720,541],[683,574],[582,542],[641,585],[588,612],[492,639],[382,654],[291,655],[355,607],[257,642]],0xffd29c,4.5)
 facet([[257,620],[329,555],[413,594],[351,605],[257,638]],0xffe6ac,4.6)
 facet([[286,655],[359,607],[452,617],[491,639],[382,654]],0xffe7b6,4.6)
 facet([[572,467],[719,541],[676,531],[621,502]],0xffdc9b,4.6)
 for(let [u,v,w,h] of [[267,577,207,135],[486,504,170,129],[754,309,134,107],[1012,140,181,81],[666,892,232,153]]){
  let {x,y}=at(u,v);layer(x,y,4,w*.013,h*.012,4.8,0xacc381,u%2)
 }
}
