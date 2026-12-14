import {resolveTruck,freeStep} from './impacts.js'
import {streets,signals} from './city.js'
const {sin,cos,abs,hypot,PI,min,max}=Math
// Opposing approaches share a phase. Each change has amber and an all-red clearance.
export function aspect(s,time){
 const phase=(time+((s.x+104)/52*5+(s.z+94)/52*3)%23+(s.dz?14:0))%28
 return phase<9?2:phase<11.5?1:0
}
function circuit(i,j,w,d){
 const l=streets[i]+5,r=streets[i+w]-5,t=streets[j]+18,b=streets[j+d]+2
 const pieces=[],stops=[]
 let length=0
 const R=6
 function side(x,z,dx,dz,len){
  pieces.push({x,z,dx,dz,len,start:length})
  for(const s of signals){
   if(s.dx!==dx||s.dz!==dz)continue
   const cross=(s.z-z)*dx-(s.x-x)*dz
   if(abs(cross+(dx?8:5))>.1)continue
   const dist=(s.x-x)*dx+(s.z-z)*dz-(dx?15:20)
   if(dist>=0&&dist<len)stops.push({at:length+dist,s})
  }
  length+=len
  pieces.push({x:x+dx*len-dz*R,z:z+dz*len+dx*R,dx,dz,len:PI*R/2,start:length,arc:true})
  length+=PI*R/2
 }
 side(l+R,t,1,0,r-l-2*R);side(r,t+R,0,1,b-t-2*R)
 side(r-R,b,-1,0,r-l-2*R);side(l,b-R,0,-1,b-t-2*R)
 function pose(at){
  const s=at%length
  const p=pieces.find(p=>s<p.start+p.len)||pieces[7]
  const u=s-p.start,{dx,dz}=p
  if(!p.arc)return {x:p.x+u*dx,z:p.z+u*dz,dx,dz,curve:false}
  const a=u/R,fx=dx*cos(a)-dz*sin(a),fz=dz*cos(a)+dx*sin(a)
  return {x:p.x+R*fz,z:p.z-R*fx,dx:fx,dz:fz,curve:true}
 }
 return {pose,stops,length,pieces}
}
// Oriented rectangles, including the Acty's visual drift angle.
export function overlap(a,b,margin=0){
 const x=b.x-a.x,z=b.z-a.z
 if(abs(x)>6+margin||abs(z)>6+margin)return false
 const f=abs(a.dx*b.dx+a.dz*b.dz),s=abs(a.dx*b.dz-a.dz*b.dx)
 return abs(x*a.dx+z*a.dz)<a.half+b.half*f+b.side*s+margin&&
 abs(z*a.dx-x*a.dz)<a.side+b.half*s+b.side*f+margin&&
 abs(x*b.dx+z*b.dz)<b.half+a.half*f+a.side*s+margin&&
 abs(z*b.dx-x*b.dz)<b.side+a.half*s+a.side*f+margin
}
export function player(h){
 const a=h.yaw+h.slip
 return {x:h.x,z:h.z,dx:-sin(a),dz:-cos(a),half:1.69,side:.88,vx:h.vx,vz:h.vz}
}
function update(c){
 Object.assign(c,c.path.pose(c.at))
 c.vx=c.speed*c.dx;c.vz=c.speed*c.dz
}
export class Traffic{
 constructor(){
  this.time=0;this.cars=[]
  const routes=[]
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   // Keep the north/south approaches through the bus island closed to through traffic.
   if((i===1||i===2)&&(j===1||j===2))continue
   routes.push([i,j,1,1])
  }
  for(let i=0;i<4;i++)routes.push([0,i,4,1],[1,i,2,1])
  for(const i of [0,1,3])routes.push([i,0,i===1?2:1,4],[i,1,i===1?2:1,2])
  routes.push([0,0,4,4],[0,1,4,2],[1,0,2,4],[0,2,4,1],[0,1,4,1],[0,0,4,4])
  routes.forEach((args,id)=>{
   const path=circuit(...args)
   const c={path,id,half:[2.16,2.3,2.02,2.21][id%4],side:.94,cruise:8.6+id*7%5,speed:0,wait:0,braking:false}
   for(let k=0;k<120;k++){
    c.at=path.length*((.071+id*.618034+k*.137)%1);update(c)
    if(abs(c.x)<14&&abs(c.z)<8||this.cars.some(o=>hypot(o.x-c.x,o.z-c.z)<10))continue
    if(path.stops.some(({at})=>(c.at-at+path.length)%path.length<26))continue
    this.cars.push(c);break
   }
  })
 }
 plan(c,acty){
  const {path,at,speed}=c
  let target=c.cruise,reason='',gap=Infinity
  c.blink=false
  for(const p of path.pieces)if(p.arc){
   const d=(p.start-at+path.length)%path.length
   if(d<18||d>path.length-p.len)c.blink=true
   target=min(target,Math.sqrt(5.1**2+5.6*(d>path.length-p.len?0:d)))
  }
  for(const stop of path.stops){
   const d=(stop.at-at+path.length)%path.length-c.half-.65
   if(d>32||d<-.05)continue
   const light=aspect(stop.s,this.time)
   if(light===2||light===1&&d<speed*speed/8+.6)continue
   if(d<gap){gap=max(0,d);reason='signal'}
  }
  // Query the curved lane ahead. Use relative closing speed for a moving leader.
  for(const o of [...this.cars,acty]){
   if(o===c||o.dead)continue
   const dx=o.x-c.x,dz=o.z-c.z,dist=hypot(dx,dz)
   if(dist>31||dx*c.dx+dz*c.dz<.1)continue
   const along=dx*c.dx+dz*c.dz,cross=dz*c.dx-dx*c.dz
   const same=c.dx*o.dx+c.dz*o.dz>.86
   if(same&&abs(cross)<1.97&&along>0){
    const room=along-o.half-c.half-1.45
    const leader=max(0,o.vx*c.dx+o.vz*c.dz)
    const allowed=leader<.15?Math.sqrt(max(0,6.3*room)):leader+.64*(room-speed*.78)
    if(allowed<target){target=max(0,allowed);reason=o===acty?'acty':'queue'}
    if(room<.12)gap=0
    continue
   }
   if(o!==acty&&dist>15)continue
   if(o!==acty&&!same&&c.speed<.25&&o.speed<.25&&c.id<o.id)continue
   for(let ahead=max(.5,dist-6);ahead<min(27,dist+5);ahead+=.85){
    const probe=path.pose(at+ahead)
    probe.half=c.half;probe.side=c.side
    if(overlap(probe,o,o===acty&&hypot(o.vx,o.vz)<.1?.13:.56)){
     const clearance=max(0,ahead-1.1)
     if(clearance<gap){gap=clearance;reason=o===acty?'acty':'yield'}
     break
    }
   }
   if(o===acty&&abs(cross)>2&&dist<21){
    const dt=Math.min(1.45,along/max(3,speed))
    if(abs(cross+(o.vz*c.dx-o.vx*c.dz)*dt)<2.4&&along>2){
     target=min(target,max(0,along-6)*.52);reason='acty'
    }
   }
  }
  c.reason=reason;c.target=min(target,Math.sqrt(6.4*gap));c.gap=gap
 }
 step(h,dt,input={}){
  const before=player(h),prev=[h.yaw,h.slip,h.travel]
  this.time+=dt
  const game=this.game
  if(!h.dead&&!h.parked&&!(h.freeze>0)){
   h.step(dt,input)
   resolveTruck(h,before,prev,this.cars,game)
  }
  game?.step(dt)
  const acty=h.dead?{...player(h),dead:true,x:1000,z:1000}:player(h)
  for(const c of this.cars){
   if(c.dead)continue
   if(game?.pursuit&&!h.parked&&!h.auto){
    if(!c.freeze&&!(c.rest>0))c.state='hunt'
    freeStep(c,this.cars,h,dt,game);continue
   }
   if(c.state==='hunt'){c.state='displaced';c.aim=c.prey=c.loot=null}
   if(c.state&&c.state!=='lane'){freeStep(c,this.cars,h,dt,game);continue}
   c.wait=max(0,c.wait-dt)
   if((c.next??0)<=this.time){this.plan(c,acty);c.next=this.time+.08}
   if(c.dash>0&&!c.curve&&c.reason!=='signal'){
    const speed=min(22,c.speed+12*dt)
    const q=c.path.pose(c.at+speed*dt)
    if(overlap({...c,...q},acty,.12)||this.cars.some(o=>o!==c&&!o.dead&&overlap({...c,...q},o,.2))){
     c.state='displaced';c.rest=.4;c.vx=c.dx*speed;c.vz=c.dz*speed
     freeStep(c,this.cars,h,dt,game);continue
    }
    c.speed=speed;c.target=speed;c.gap=Infinity
   }
   const old=c.speed
   c.speed=c.wait?0:max(0,old+max(-8.5*dt,min(2.25*dt,c.target-old)))
   const move=min(c.gap,c.speed*dt)
   c.braking=c.wait>0||c.speed<old-.001||c.speed<.25
   if(move>0){
    const next={...c,...c.path.pose(c.at+move)}
    if(overlap(next,acty,.12)||this.cars.some(o=>o!==c&&!o.dead&&overlap(next,o,.2))){
     c.speed=0;c.braking=true
    }else{
     c.at=(c.at+move)%c.path.length;c.gap-=move
    }
   }
   update(c)
  }
 }
}
