import {pursue} from './pursuit.js'
import {objects} from './city.js'
const {abs,min,max,sin,cos,hypot,atan2}=Math
const clamp=(a,b,c)=>min(c,max(a,b))
export const chassis=h=>({x:h.x,z:h.z,dx:-sin(h.yaw+h.slip),dz:-cos(h.yaw+h.slip),half:1.69,side:.88,vx:h.vx,vz:h.vz})
// Sweep the separating axes over the step, retaining the last entry normal.
export function sweep(a,b,mx=0,mz=0,pad=0){
 const x=a.x-b.x,z=a.z-b.z
 const reach=a.half+a.side+b.half+b.side+pad
 if(abs(x)>reach+abs(mx)||abs(z)>reach+abs(mz))return null
 let enter=-Infinity,exit=Infinity,depth=Infinity,normal,initial
 for(const [u,v] of [[a.dx,a.dz],[-a.dz,a.dx],[b.dx,b.dz],[-b.dz,b.dx]]){
  const radius=o=>o.half*abs(o.dx*u+o.dz*v)+o.side*abs(o.dx*v-o.dz*u)
  const r=radius(a)+radius(b)+pad,p=x*u+z*v,q=mx*u+mz*v
  if(r-abs(p)<depth){depth=r-abs(p);initial=p<0?[-u,-v]:[u,v]}
  if(abs(q)<1e-8){if(abs(p)>=r)return null;continue}
  const lo=(-r-p)/q,hi=(r-p)/q
  if(min(lo,hi)>enter){enter=min(lo,hi);normal=q>0?[-u,-v]:[u,v]}
  exit=min(exit,max(lo,hi))
  if(exit<enter||exit<0||enter>1)return null
 }
 if(depth<=0&&enter<0)return null
 const [nx,nz]=depth>0?initial:normal
 return {nx,nz,time:max(0,enter),depth:max(0,depth)}
}
const buildings=objects.map(o=>({...o,dx:1,dz:0,half:o.w/2,side:o.d/2}))
export function obstructed(a){
 return buildings.some(o=>abs(o.x-a.x)<o.half+3&&abs(o.z-a.z)<o.side+3&&sweep(a,o))
}
export function displace(c,x,z,spin=0,seconds=.55){
 if(c.dead)return
 c.state='displaced';c.rest=max(c.rest||0,seconds)
 c.vx=clamp(c.vx+x,-30,30);c.vz=clamp(c.vz+z,-30,30)
 c.omega=clamp((c.omega||0)+spin,-7,7)
 c.braking=true
}
function impulse(a,b,hit,game,h){
 const {nx,nz}=hit
 const driverApproach=-(h.vx*nx+h.vz*nz)
 const player=a===h,relX=a.vx-b.vx,relZ=a.vz-b.vz
 const closing=-(relX*nx+relZ*nz)
 if(closing<=.02)return
 if(player&&h.parked)return
 const power=player?game?.active==='Boost':a.items?.active==='Boost'
 const otherBoost=b.items?.active==='Boost'
 const ma=power?4000:player?h.mass:1120,mb=otherBoost?4000:1120
 const j=closing*(power?1.9:1.36)/(1/ma+1/mb)
 const offset=clamp(((b.x-a.x)*nz-(b.z-a.z)*nx)/2,-1,1)
 const spin=offset*min(6,j/2300)
 if(player){
  h.auto=false
  h.vx+=nx*j/ma;h.vz+=nz*j/ma
  h.rate-=spin*.48
  h.fwd=h.heading.x*h.vx+h.heading.z*h.vz
  const hard=closing>5&&closing>hypot(relX,relZ)*.55
  if(hard&&!power){h.cancel();h.impact='Impact';h.flash=.5}
  else if(!power){h.impact='Scrape';h.flash=.22}
  if(h.coins||driverApproach>2||!game?.pursuit)game?.hurt(h,otherBoost?55:max(0,closing-4)*1.75,b)
 }else displace(a,nx*j/ma,nz*j/ma,-spin)
 displace(b,-nx*j/mb,-nz*j/mb,spin+(closing>10?(offset<0?-2:2):0))
 if(closing>2){
  game?.burst((a.x+b.x)/2,(a.z+b.z)/2,'impact',closing)
  if(!player)game?.hurt(a,otherBoost?95:max(0,closing-4)*2,b)
  game?.hurt(b,power?95:max(0,closing-3)*(player?2.55:2),a)
 }
}
export function resolveTruck(h,before,prev,cars,game){
 const now=chassis(h),mx=h.x-before.x,mz=h.z-before.z
 let first,other
 for(const c of cars){
  if(c.dead||abs(c.x-h.x)>6||abs(c.z-h.z)>6)continue
  const hit=sweep(before,c,mx,mz)||sweep(now,c)
  if(hit&&(!first||hit.time<first.time)){first=hit;other=c}
 }
 if(!first)return
 h.x=before.x;h.z=before.z;[h.yaw,h.slip,h.travel]=prev
 h.heading.set(-sin(h.yaw),0,-cos(h.yaw))
 impulse(h,other,first,game,h)
}
// Displaced vehicles leave their route, slide and turn, then steer back toward
// a clear point on the same route. Never snap across a blocked lane.
export function freeStep(c,cars,h,dt,game){
 const acty=chassis(h)
 if(c.freeze>0){c.vx=c.vz=c.speed=0;c.state='stunned';return}
 let angle=atan2(c.dz,c.dx)
 c.rest=max(0,(c.rest||0)-dt)
 if(c.rest>0){
  angle+=(c.omega||0)*dt
  c.omega*=Math.exp(-2*dt)
  c.vx*=Math.exp(-1.65*dt);c.vz*=Math.exp(-1.65*dt)
 }else if(c.state==='hunt'){
  angle=pursue(c,game,dt,angle)
 }else{
  if(c.state!=='recovering'){
   c.state='recovering';c.recoverTime=0
   let best=Infinity
   for(let at=0;at<c.path.length;at+=.5){
    const p=c.path.pose(at),dist=hypot(p.x-c.x,p.z-c.z)
    if(dist<best){best=dist;c.returnAt=at}
   }
  }
  c.recoverTime+=dt
  const target=c.path.pose(c.returnAt),x=target.x-c.x,z=target.z-c.z,d=hypot(x,z)
  const facing=d<.36?atan2(target.dz,target.dx):atan2(z,x)
  const turn=atan2(sin(facing-angle),cos(facing-angle))
  angle+=clamp(turn,-2.9*dt,2.9*dt)
  const v=d<.36?0:min(5,d*3)*max(0,cos(turn))
  c.vx=cos(angle)*v;c.vz=sin(angle)*v
  if(d<.36&&abs(turn)<.12){
   const p={...c,...target}
   if(!obstructed(p)&&!sweep(p,acty)&&!cars.some(o=>o!==c&&!o.dead&&sweep(p,o))){
    Object.assign(c,target,{at:c.returnAt,state:'lane',next:0,speed:0,vx:0,vz:0,omega:0,wait:.3})
    return
   }
  }
  if(c.recoverTime>12&&game&&!game.visible(c)){game.relocate(c);return}
 }
 const mx=c.vx*dt,mz=c.vz*dt
 const next={...c,x:c.x+mx,z:c.z+mz,dx:cos(angle),dz:sin(angle)}
 const wall=buildings.find(o=>abs(o.x-next.x)<o.half+3&&abs(o.z-next.z)<o.side+3&&sweep(next,o))
 if(wall){
  const {nx,nz}=sweep(next,wall),v=min(0,nx*c.vx+nz*c.vz)
  c.vx-=1.35*nx*v;c.vz-=1.35*nz*v;c.omega*=-.45
  if(v< -4){game?.hurt(c,(-v-4)*2,null);game?.burst(c.x,c.z,'impact',-v)}
  return
 }
 if(!h.dead){
  const hit=sweep(acty,c,-mx,-mz)||sweep(acty,next)
  if(hit){impulse(h,c,hit,game,h);return}
 }
 for(const b of cars){
  if(b===c||b.dead||abs(b.x-c.x)>6||abs(b.z-c.z)>6)continue
  const hit=sweep(c,b,mx,mz)||sweep(next,b)
  if(hit){impulse(c,b,hit,game,h);return}
 }
 Object.assign(c,{x:next.x,z:next.z,dx:next.dx,dz:next.dz,speed:hypot(c.vx,c.vz)})
}
