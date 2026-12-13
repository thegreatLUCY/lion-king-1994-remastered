// Timon's gesture poses sampled every fifth of a second in the supplied introduction.
export function meerkat(scene,group,oval,limb,curve,V){
 const honey=0xd98922,light=0xffdc91,dark=0x46201a,black=0x1b0e0f
 let root=group(scene,0,-2.45),torso=group(root,0,1.08),head=group(torso,0,1.86),arms=[]
 root.rotation.y=-.54
 for(let s of [-1,1]){
  oval(root,honey,s*.29,.79,0,.237,.524,.235,s*-.12)
  limb(root,honey,V(s*.36,.66,0),V(s*.408,.13,-.033),.162,.094)
  oval(root,dark,s*.413,.096,.135,.14,.093,.263)
  for(let j of [-1,0,1])oval(root,dark,s*.413+.08*j,.09,.335,.051,.066,.135)
  let arm=group(torso,.31*s,1.36),elbow=group(arm,0,-.633),hand=group(elbow,0,-.6)
  oval(arm,honey,0,-.28,0,.11,.39,.113)
  limb(elbow,honey,V(0,.09,0),V(0,-.56,.03),.094,.082)
  oval(hand,dark,0,-.084,0,.14,.196,.071)
  for(let j=-1;j<=2;j++)oval(hand,dark,(j-.5)*.083,-.313+.036*Math.abs(j-.5),0,.035,.17,.039,(j-.5)*.172)
  arms.push({s,arm,elbow,hand})
 }
 oval(torso,honey,0,.505,0,.396,.92,.306)
 oval(torso,honey,0,1.19,0,.386,.577,.307)
 oval(torso,light,0,.801,.158,.31,.935,.193)
 curve(root,honey,[[0,1,0],[.1,.94,-.62],[.64,1.37,-1.08],[1.25,1.82,-1.2]],.092)
 limb(root,dark,V(1.25,1.82,-1.2),V(1.72,2.05,-1.24),.092,.008)
 oval(head,honey,0,.2,0,.55,.532,.47)
 let jaw=group(head,0,-.11,.18)
 oval(jaw,honey,0,-.04,.268,.33,.118,.32);oval(jaw,0x481220,0,.038,.304,.3,.105,.285)
 oval(jaw,0xe07172,0,.045,.414,.23,.101,.17)
 oval(head,light,0,.042,.432,.455,.153,.294)
 oval(head,dark,0,.144,.705,.181,.135,.122)
 oval(head,0xf6d1b0,-.044,.208,.796,.067,.02,.024)
 for(let i=0;i<6;i++)oval(head,0xb13619,(i-2.8)*.084,.672,.048,.12,.213,.167,-.49+.06*i)
 for(let s of [-1,1]){
  oval(head,honey,s*.547,.067,0,.168,.193,.117);oval(head,dark,s*.575,.064,.062,.121,.141,.08)
  oval(head,dark,s*.213,.304,.323,.236,.303,.167)
  oval(head,0xfff2cb,s*.201,.342,.403,.186,.237,.121)
  oval(head,black,s*.186-.043,.343,.502,.09,.119,.054)
  oval(head,0xffffff,s*.184-.069,.389,.552,.025,.031,.018)
  oval(head,dark,s*.224,.599,.336,.224,.053,.07,-.23*s)
  oval(head,0xfffce5,s*.11,-.083,.605,.099,.074,.039)
 }
 function pose(t){
  let a=clamp((t-1.03)/.34),b=clamp((t-2.02)/.54)
  torso.rotation.z=.049+.134*a-.23*b
  head.rotation.y=-.14-.3*a+.44*b;head.rotation.x=.045-.28*a+.085*Math.sin(8*t)
  jaw.rotation.x=.17+.64*Math.abs(Math.sin(t*11))*(t>.57&&t<2.95)
  for(let {s,arm,elbow,hand} of arms){
   arm.rotation.z=s*(.18+2.48*a-(s===1?1.6:1.23)*b)
   arm.rotation.x=-.18-.28*Math.sin(a*Math.PI)
   elbow.rotation.z=s*(.071+.13*a+1.27*b)
   elbow.rotation.x=-.19-.26*b;hand.rotation.z=s*.13*Math.sin(12*t)
  }
  return clamp((t-.14)*2.1)*(1-clamp((t-2.96)*1.75))
 }
 function clamp(x){return Math.min(1,Math.max(0,x))}
 return {root,pose}
}
