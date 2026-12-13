export function driver(platforms,state){
 let path=[1,2,0,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,19,18,18,20,21,22],i=0,launched=false
 return ()=>{
  let {p,keys,jump,call,boss}=state()
  while(p.land===path[i]){i++;launched=false}
  if(p.hold){
   keys.ArrowDown=keys.ArrowLeft=keys.ArrowRight=false
   if(p.hold.age>(p.hold.id===1?1.36:.28)&&!p.hold.climb)jump()
   return
  }
  if(i>=24){
   const more=[
    [24,-1,1118],[26,1,1076],[27,1,1190],[28,1,1398],[29,1,1602],
    [30,1,1805],[31,-1,1960],[32,-1,1780],[33,-1,1580],[34,-1,1297],
    [35,1,1268],[36,-1,1420],[37,1,1200],[39,1,1463],[40,1,1766],[41,1,2205]
   ]
   let row=more[i-24]
   if(row&&p.land===row[0]){i++;launched=false;row=more[i-24]}
   let dir=0
   keys.ArrowDown=false
   if(row){
    let [to,d,x]=row
    dir=d
    if(to===37&&!launched&&p.x>30.6)dir=-1
    if(!launched&&dir===d&&p.land>=0&&d*(159+36*p.x-x)>=-1){jump();launched=true}
    if(launched){
     let [l,r]=platforms[to],goal=(l+r)/2
     if(d*(p.x-goal)>-.37)dir=0
    }
    if(to===29&&p.x>43.3||to===34&&p.y>43.8)call()
   }else if(boss){
    let goal=boss.state==='pant'?boss.x:((boss.leaps<2&&!(boss.state==='leap'&&boss.leaps===1)?2359:2528)-159)/36
    if(Math.abs(goal-p.x)>.24)dir=Math.sign(goal-p.x)
    if(boss.state==='pant'&&p.land===41&&Math.abs(goal-p.x)<4.95)jump()
   }
   keys.ArrowLeft=dir<0;keys.ArrowRight=dir>0
   return
  }
  let dest=path[i]
  let dir=i>=6&&i<=11||i>=18?-1:1
  const targets=[578,816,0,1700,1880,2030,2093,1867,1600,1244,817,653,558,913,1125,1424,1701,2005,2117,0,0,1794,1571,1320]
  let aim=(targets[i]-159)/36
  if(!launched&&p.land>=0&&dir*(p.x-aim)>=-.01&&i!==2&&i!==19){
   jump();launched=true
  }
  if(launched && !p.hold){
    let [l,r]=platforms[dest],goal=dest===22?30.2:(l+r)/2
    if(dir*(p.x-goal)>-.4)dir=0
  }
  if(i===19&&p.x<47)dir=0
  if(i===3&&p.x>38&&p.x<40)call()
  if(i===3&&p.x>37&&p.x<43)keys.ArrowDown=true
  else keys.ArrowDown=false
  if(i===9&&p.x<28)call()
  if(i===13&&p.x>22.4)call()
  if(i===6&&p.x<52&&p.y>7.25)call()
  if(i===23&&p.x<31.3)call()
  if(i===17&&p.y>22.45)call()
  if(i>=13&&!launched)keys.ArrowDown=true
  if(i===3&&p.x<33)keys.ArrowDown=true
  keys.ArrowLeft=dir<0;keys.ArrowRight=dir>0
 }
}
