// Shared road graph. Edges use vehicle clearance, including the bus island.
import {objects,inside} from './city.js'
const {sin,cos,abs,atan2,hypot,min,max}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const limit=(x,v)=>max(-v,min(x,v))
const walls=objects.map(o=>[o.x-o.w/2-2.25,o.x+o.w/2+2.25,o.z-o.d/2-2.25,o.z+o.d/2+2.25])
function direct(a,b){
 const x=b.x-a.x,z=b.z-a.z
 for(const w of walls){
  if(a.x<w[0]&&b.x<w[0]||a.x>w[1]&&b.x>w[1]||a.z<w[2]&&b.z<w[2]||a.z>w[3]&&b.z>w[3])continue
  const x0=(w[0]-a.x)/(x||1e-8),x1=(w[1]-a.x)/(x||1e-8)
  const z0=(w[2]-a.z)/(z||1e-8),z1=(w[3]-a.z)/(z||1e-8)
  if(max(0,min(x0,x1),min(z0,z1))<=min(1,max(x0,x1),max(z0,z1)))return false
 }
 return true
}
const nodes=new Map()
const key=(x,z)=>x*1000+z
function build(){
 for(let x=-116;x<=116;x+=4)for(let z=-110;z<=130;z+=4){
  if(!inside(x,z,2.45))nodes.set(key(x,z),{x,z,links:[]})
 }
 for(const n of nodes.values())for(const [x,z] of [[4,0],[0,4],[4,4],[-4,4]]){
  const m=nodes.get(key(n.x+x,n.z+z))
  if(m&&direct(n,m)){n.links.push(m);m.links.push(n)}
 }
}
function nearest(p){
 const x=Math.round(p.x/4)*4,z=Math.round((p.z-2)/4)*4+2
 let best,d=Infinity
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  const n=nodes.get(key(x+i*4,z+j*4))
  if(n&&distance(p,n)<d){best=n;d=distance(p,n)}
 }
 return best
}
let search=0
function waypoint(c,goal){
 if(direct(c,goal))return goal
 if(!nodes.size)build()
 const start=nearest(c),end=nearest(goal)
 if(!start||!end||start===end)return goal
 const queue=[start];start.search=++search
 for(let i=0;i<queue.length&&end.search!==search;i++){
  const n=queue[i]
  for(const v of n.links)if(v.search!==search){
   v.search=search;v.from=n;queue.push(v)
  }
 }
 if(end.search!==search)return start
 let n=end
 while(n.from!==start&&!direct(c,n))n=n.from
 return n
}
function choose(c,game){
 const h=game.h
 let goal=null,cost=Infinity
 const dPlayer=distance(c,h)
 const priority=c.hunting
 for(const v of game.cars){
  if(v===c||v.dead||v.parked||v.safe>0)continue
  const count=game.cars.reduce((n,a)=>n+Number(a!==c&&!a.dead&&a.prey===v),0)
  const d=distance(c,v)
  if(count>=(v===h?4:2)&&d>8)continue
  const toward=((v.x-c.x)*c.dx+(v.z-c.z)*c.dz)/max(1,d)
  const score=d*(v===h?.55:1)*(v.hp<45?.62:1)*(game.protected(v)?1.6:1)+count*6-toward*8-(c.prey===v?9:0)
  if(score<cost){cost=score;goal=v}
 }
 if(priority)goal=h
 const previous=c.loot
 c.prey=goal;c.loot=null
 if(!c.items.held&&!c.items.active&&(!priority||h.coins<15)){
  let best=priority?min(9,dPlayer*.3):goal?min(54,distance(c,goal)*1.36+4):100
  for(const b of game.boxes){
   if(b.cool)continue
   const score=distance(c,b)+(game.cars.some(o=>o!==c&&o.loot===b)?16:0)-(previous===b?4:0)
   if(score<best){best=score;c.loot=b}
  }
 }
}
export function pursue(c,game,dt,angle){
 const time=game.time
 if(!c.aim||time>=c.rethink||c.loot?.cool||c.prey?.dead){
  choose(c,game)
  c.rethink=time+.47+(c.id%6)*.038;c.repath=0
 }
 const target=c.loot||c.prey
 if(!target){c.vx*=.96;c.vz*=.96;return angle}
 if(!c.aim||time>=c.repath){
  const lead=c.loot?0:min(.85,distance(c,target)/30)
  const predicted={x:target.x+(target.vx||0)*lead,z:target.z+(target.vz||0)*lead}
  c.aim=waypoint(c,inside(predicted.x,predicted.z,2)?target:predicted)
  c.repath=time+.19+.013*(c.id%5)
 }
 const goal=c.aim
 let steer=atan2(goal.z-c.z,goal.x-c.x)-angle
 steer=atan2(sin(steer),cos(steer))
 c.stuck=(c.stuck||0)+dt
 if(!c.anchor||distance(c,c.anchor)>1.4){c.anchor={x:c.x,z:c.z};c.stuck=0}
 if(c.stuck>1.2){
  c.reverse=time+.62;c.stuck=0;c.rethink=0;c.anchor=null
 }
 const reversing=c.reverse>time
 // An unmarked truck has right of way, including across a rival's line of travel.
 const h=game.h
 const rx=h.x-c.x,rz=h.z-c.z,along=rx*c.dx+rz*c.dz,cross=rz*c.dx-rx*c.dz
 const avoid=!c.hunting&&!h.dead&&along>0&&along<14&&abs(cross)<4.2
 if(avoid)steer=-(cross<0?-1:1)*1.16
 const speed=hypot(c.vx,c.vz)
 const aggression=c.hunting?game.h.coins/15:0
 const desired=reversing?-5:avoid?min(6,along*.65):c.dash>0?25:(19+c.id%5+aggression*5)*max(.12,cos(steer))
 const previous=c.dx*c.vx+c.dz*c.vz
 const next=previous+limit(desired-previous,dt*(desired>previous?10:21))
 const yaw=limit(steer,(speed<8?3.7:2.65)*dt)
 angle+=reversing?(c.id%2?1:-1)*dt*1.7:yaw
 c.braking=desired<speed-1;c.blink=false;c.curve=abs(steer)>.22
 c.vx=cos(angle)*next;c.vz=sin(angle)*next
 return angle
}
