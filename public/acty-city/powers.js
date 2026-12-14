import {coinLocations} from './coins.js'
import {chassis,displace,sweep,obstructed} from './impacts.js'
import {inside,heightAt,streets} from './city.js'
export const roster=['Health','Landmines','Shield','Flamethrower','Oil','Railgun','Spike','Cannon','Trebuchet','Homing Missile','Boost','Spread Cannon','Teleport','Freeze Cannon','Blackhole']
const {sin,cos,hypot,min,max,abs,atan2}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const durations={Shield:10,Flamethrower:4,Spike:7,Boost:2.4}
const ammo={Cannon:5,Landmines:2,Oil:2}
const point=(p,d)=>({x:p.x+p.dx*d,z:p.z+p.dz*d})
function clear(a,b){
 const n=Math.ceil(dist(a,b)/.5)
 for(let i=1;i<n;i++)if(inside(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
function pickups(){
 const list=[]
 for(const axis of streets)for(const section of [-78,-26,26,78]){
  list.push({x:section,z:axis+10+(section<0?-9:9),cool:0},{x:axis+5.8,z:section+10,cool:0})
 }
 for(const [x,z] of [[-14,0],[14,20],[-52,10],[52,10],[-52,-42],[52,-42],[-52,62],[52,62]])list.push({x,z,cool:0})
 return list
}
export class Powers{
 constructor(h,t,random=Math.random){
  this.h=h;this.cars=t.cars;this.vehicles=[h,...this.cars];this.time=0;this.random=random;this.boxes=pickups();this.coins=coinLocations();this.hunters=0
  this.shots=[];this.fields=[];this.effects=[];this.ko=0;this.shake=0;this.hit=0
  this.visible=()=>false
  this.reset()
  for(const c of this.cars)Object.assign(c,{items:{held:'',active:'',ammo:0,remaining:0,cooldown:0,think:0},hp:100,dead:0,state:'lane',freeze:0,bar:0})
 }
 reset(){
  Object.assign(this.h,{coins:0,hp:100,dead:0,safe:0,dash:0,freeze:0,oil:0})
  this.active='';this.remaining=0;this.held='';this.ammo=0;this.cooldown=0;this.pending=false
 }
 rivals(){
  const h=this.h
  const live=this.cars.filter(c=>!c.dead)
  const count=h.parked||h.dead||!this.pursuit?0:Math.round(live.length*Math.min(15,h.coins)/15)
  if(this.hunters===count&&this.nextHunt>this.time&&this.lastCoins===h.coins)return
  this.nextHunt=this.time+.65;this.hunters=count;this.lastCoins=h.coins
  const rank=c=>dist(c,h)-(c.hunting?12:0)
  const attackers=new Set(live.sort((a,b)=>rank(a)-rank(b)).slice(0,count))
  for(const c of this.cars){
   const selected=attackers.has(c)
   if(c.hunting!==selected){c.aim=c.loot=c.prey=null;c.rethink=0}
   c.hunting=selected
   if(selected){c.prey=h;if(h.coins>=15)c.loot=null}
  }
 }
 collectCoins(dt){
  const h=this.h
  for(const b of this.coins){
   b.cool=max(0,b.cool-dt)
   if(b.cool||h.parked||h.dead||h.coins>=15||dist(h,b)>1.95)continue
   b.cool=24;h.coins++;h.payload=h.crates
   this.burst(b.x,b.z,'coin',0)
  }
  this.rivals()
 }
 eligible(owner,v){
  if(owner===v||v.dead||v.parked)return false
  if(owner===this.h)return true
  if(v===this.h)return this.h.coins>0&&!!owner.hunting&&!v.safe
  return !owner.hunting
 }
 slot(v){return v===this.h?this:v.items}
 pose(v){return v===this.h?chassis(v):v}
 protected(v){return v.safe>0||v.parked||['Shield','Boost'].includes(this.slot(v)?.active)}
 equip(name,v=this.h){const slot=this.slot(v);slot.held=name;slot.ammo=ammo[name]||1}
 push(v,x,z,spin=0,seconds=.55){
  if(this.protected(v)||v.dead)return
  if(v!==this.h){displace(v,x,z,spin,seconds);return}
  v.auto=false;v.vx+=x;v.vz+=z;v.rate+=spin*.36
 }
 collect(v){
  const slot=this.slot(v)
  if(v.dead||v.parked||slot.held||slot.active||v.freeze>0)return
  for(const b of this.boxes){
   if(b.cool||Math.abs(v.x-b.x)>2.05||dist(v,b)>=2.05)continue
   this.equip(roster[Math.floor(this.random()*roster.length)],v)
   if(v!==this.h)slot.think=this.time+.5+this.random()*.55
   b.cool=12;this.burst(b.x,b.z,'pickup',0);break
  }
 }
 burst(x,z,type='blast',force=10,extra={}){
  if(this.effects.length>=90)this.effects.shift()
  this.effects.push({x,z,type,force,age:0,life:type==='blast'?.63:.35,...extra})
  this.shake=max(this.shake,min(.12,force*.005)*max(0,1-hypot(x-this.h.x,z-this.h.z)/22))
 }
 hurt(v,n,owner=this.h){
  if(!n||v.dead)return
  const truck=v===this.h
  if(this.protected(v))return
  v.hp=max(0,v.hp-n);v.bar=2
  if(!truck&&owner===this.h)this.hit=.22
  if(v.hp>0)return
  this.burst(v.x,v.z,'blast',25)
  v.dead=truck?3:8
  if(truck){v.stop();this.active=this.held='';this.remaining=this.ammo=v.dash=0}
  else{v.state='destroyed';v.speed=v.vx=v.vz=0;v.items={held:'',active:'',remaining:0,ammo:0,cooldown:0,think:0};if(owner===this.h)this.ko++}
 }
 relocate(c){
  for(let i=0;i<64;i++){
   const at=(c.at+c.path.length*(i+1)/65)%c.path.length
   const p={...c,...c.path.pose(at)}
   if(this.fields.some(f=>dist(f,p)<5)||this.visible(p)||dist(p,this.h)<24||p.curve||obstructed(p)||this.cars.some(o=>o!==c&&!o.dead&&dist(o,p)<9))continue
   if(c.path.stops.some(s=>(at-s.at+c.path.length)%c.path.length<25))continue
   Object.assign(c,{...c.path.pose(at),at,aim:null,loot:null,prey:null,hp:c.dead?100:c.hp,bar:0,state:'lane',speed:0,vx:0,vz:0,omega:0,dead:0,freeze:0,wait:.4,next:0,rest:0})
   return true
  }
  return false
 }
 vacant(p,owner=this.h){return !obstructed(p)&&!this.vehicles.some(c=>c!==owner&&!c.dead&&sweep(p,this.pose(c),0,0,.3))}
 respawn(){
  for(const z of [0,-.65,-1.3])for(const x of [-5.8,-5.3,-6.35]){
   const p={x,z,half:1.69,side:.88,dx:-1,dz:0}
   if(!this.vacant(p))continue
   this.h.reset();this.reset();Object.assign(this.h,{x,z,safe:3});this.rivals()
   this.onSpawn?.();return true
  }
  this.h.dead=.1
 }
 radial(p,r,damage,kick,owner=this.h){
  for(const c of this.vehicles){
   if(c===owner||c===this.h&&!c.coins)continue
   const d=dist(c,p)
   if(c.dead||d>r||!clear(p,c))continue
   const k=kick*(1-.55*d/r)/max(.1,d)
   this.push(c,(c.x-p.x)*k,(c.z-p.z)*k,3)
   this.hurt(c,damage,owner)
  }
 }
 target(owner=this.h){
  const p=this.pose(owner)
  let best=null,range=55
  for(const c of this.vehicles){
   if(!this.eligible(owner,c)||c.safe>0)continue
   const d=dist(p,c)
   if(!c.dead&&d<range&&(c.x-p.x)*p.dx+(c.z-p.z)*p.dz>d*.45&&clear(p,c)){best=c;range=d}
  }
  return best
 }
 release(owner=this.h){
  const slot=this.slot(owner)
  if(slot.active==='Shield'){this.radial(owner,9,0,12,owner);this.burst(owner.x,owner.z,'warp')}
  slot.active='';slot.remaining=0;owner.dash=0
 }
 fire(h=this.h){
  const slot=this.slot(h),p=this.pose(h),kind=slot.held
  if(h.dead||h.freeze>0||h.parked||slot.cooldown>0)return
  if(slot.active){if(slot.active==='Shield')this.release(h);return}
  if(!kind)return
  const lock=kind==='Homing Missile'?this.target(h):null
  if(kind==='Homing Missile'&&!lock)return
  if(durations[kind]){
   slot.active=kind;slot.remaining=durations[kind]
   if(kind==='Boost'&&h===this.h){
    h.auto=false;h.dash=this.remaining
    const v=min(36,max(23,h.fwd+12));h.vx=h.heading.x*v;h.vz=h.heading.z*v
   }
  }else if(kind==='Teleport'){
   let dest
   for(let d=1;d<=19;d+=.5){
    const q={...p,...point(p,d)}
    if(obstructed(q))break
    if(d>=3&&this.vacant(q,h))dest=q
   }
   if(!dest)return
   this.burst(h.x,h.z,'warp')
   Object.assign(h,{x:dest.x,z:dest.z,y:.22+heightAt(dest.x,dest.z),auto:false,safe:.8})
   if(h!==this.h)displace(h,0,0,0,.2)
   this.radial(h,7,25,13,h);this.burst(h.x,h.z,'warp')
  }else if(kind==='Health'||kind==='Landmines'||kind==='Oil'){
   for(const d of kind==='Health'?[3.5,6]:[-2.8]){
    const q=point(p,d)
    if(inside(q.x,q.z,.3))continue
    this.fields.push({...q,owner:h,kind,life:kind==='Health'?14:18})
   }
  }else if(kind==='Railgun'){
   let d=1.7
   for(;d<350;d+=.3){const q=point(p,d);if(inside(q.x,q.z))break}
   const start=point(p,1.65)
   for(const c of this.vehicles)if(c!==h&&!c.dead&&(c!==this.h||c.coins)&&sweep({...p,...start,half:.1,side:.18},this.pose(c),p.dx*(d-1.65),p.dz*(d-1.65)))this.hurt(c,100,h)
   this.burst(start.x,start.z,'beam',4,{dx:p.dx,dz:p.dz,length:d-1.65})
  }else{
   for(const a of kind==='Spread Cannon'?[-.22,0,.22]:[0]){
    const dx=p.dx*cos(a)-p.dz*sin(a),dz=p.dz*cos(a)+p.dx*sin(a)
    const speed=kind==='Trebuchet'?21:kind==='Blackhole'?16:kind==='Homing Missile'?25:46
    this.shots.push({owner:h,...point(p,p.half),kind,dx,dz,speed,age:0,lock,y:1})
   }
  }
  slot.cooldown=h===this.h?.24:.92
  if(--slot.ammo<=0)slot.held=''
 }
 projectile(s,dt){
  s.age+=dt
  if(s.lock&&!s.lock.dead){
   const a=atan2(s.dz,s.dx),target=atan2(s.lock.z-s.z,s.lock.x-s.x)
   const next=a+max(-dt*5,min(dt*5,atan2(sin(target-a),cos(target-a))))
   s.dx=cos(next);s.dz=sin(next);s.speed=min(44,s.speed+dt*10)
  }
  const lob=s.kind==='Trebuchet',hole=s.kind==='Blackhole'
  if(lob)s.y=1+4*sin(s.age*Math.PI/1.15)
  const step=dt*s.speed
  let hit,first=1
  if(s.y<2)for(const c of this.vehicles){
   if(c.dead||c===s.owner||c.parked||c===this.h&&!c.coins)continue
   const t=sweep({...s,half:.2,side:.2},this.pose(c),s.dx*step,s.dz*step)
   if(t&&t.time<=first){hit=c;first=t.time}
  }
  const next=point(s,step*first),wall=inside(next.x,next.z,.23)||inside(s.x,s.z,.23)
  if(!wall)Object.assign(s,next)
  if(!wall&&!hit&&s.age<(lob?1.15:hole?1.1:3))return true
  if(hole)this.fields.push({x:s.x,z:s.z,life:4,kind:s.kind,owner:s.owner})
  else if(lob||s.lock){this.radial(s,lob?8:5,lob?70:58,15,s.owner);this.burst(s.x,s.z)}
  else if(hit&&!wall&&!this.protected(hit)){
   if(s.kind==='Freeze Cannon'){
    if(hit===this.h)hit.stop();else hit.state='stunned'
    hit.freeze=3;hit.vx=hit.vz=hit.speed=0;hit.rest=0;if(s.owner===this.h)this.hit=.22
   }else{this.push(hit,s.dx*9,s.dz*9,2.8);this.hurt(hit,s.kind==='Cannon'?32:24,s.owner)}
   this.burst(s.x,s.z,'impact',8)
  }
  return false
 }
 field(f,dt){
  f.life-=dt
  if(f.life<=0)return false
  if(f.kind==='Health'){
   for(const v of [this.h,...this.cars])if(!v.dead&&v.hp<100&&dist(v,f)<2){
    v.hp=min(100,v.hp+30);this.burst(f.x,f.z,'heal',0);return false
   }
   return true
  }
  for(const c of this.vehicles){
   if(c.dead||c===f.owner||c.parked||c===this.h&&!c.coins)continue
   const d=dist(f,c)
   if(f.kind==='Blackhole'){
    if(d<14&&clear(f,c)){
     const force=dt*25/max(d,.65)
     this.push(c,(f.x-c.x)*force,(f.z-c.z)*force,dt*3)
     if(d<4)this.hurt(c,dt*22,f.owner)
    }
   }else if(d<2.25){
    if(f.kind==='Oil'){const p=this.pose(c);this.push(c,-p.dz*4,p.dx*4,7,1.65);if(c===this.h&&!this.protected(c)){c.oil=1.35;c.cancel()}this.burst(c.x,c.z,'smoke',1)}
    else{this.radial(f,6,63,15,f.owner);this.burst(f.x,f.z)}
    return false
   }
  }
  return true
 }
 think(c){
  const slot=c.items,k=slot.held
  if(!k||slot.think>this.time||slot.cooldown>0||c.freeze||!['lane','hunt'].includes(c.state))return
  slot.think=this.time+.24+this.random()*.16
  let use=k==='Health'&&c.hp<95
  for(const o of this.vehicles){
   if(!this.eligible(c,o)||o.safe>0)continue
   const x=o.x-c.x,z=o.z-c.z,d=hypot(x,z)
   if(d>44)continue
   const f=x*c.dx+z*c.dz,l=abs(z*c.dx-x*c.dz)
   if(k==='Landmines'||k==='Oil')use=f<0&&d<23&&l<4
   else if(k==='Shield')use=d<17
   else if(k==='Health')use=use||d<9
   else if(f>0){
    switch(k){
     case 'Homing Missile':use=f>.56*d;break
     case 'Spread Cannon':use=l<1.5+f*.2&&f<25;break
     case 'Blackhole':use=f<29&&l<6;break
     case 'Trebuchet':use=abs(f-24)<7&&l<6;break
     case 'Teleport':use=f<25&&f>10&&l<6;break
     case 'Flamethrower':case 'Spike':use=f<13&&l<2.8;break
     case 'Boost':use=f<23&&l<2.1&&!c.curve&&c.speed>1;break
     default:use=l<1.6
    }
   }
   if(use&&clear(c,o)){this.fire(c);return}
   use=false
  }
  if(k==='Health'&&c.hp<95)this.fire(c)
 }
 tickActive(h,dt){
  const slot=this.slot(h)
  if(!slot.active||h.dead)return
  slot.remaining-=dt
  h.dash=slot.active==='Boost'?slot.remaining:0
  if(slot.active==='Flamethrower'||slot.active==='Spike'){
   const p=this.pose(h)
   for(const c of this.vehicles){
    if(c===h||c.dead||c.parked||c===this.h&&!c.coins)continue
    const f=(c.x-h.x)*p.dx+(c.z-h.z)*p.dz,l=abs((c.z-h.z)*p.dx-(c.x-h.x)*p.dz)
    if(slot.active==='Flamethrower'&&f>0&&f<10&&l<1+.25*f&&clear(h,c))this.hurt(c,dt*39,h)
    if(slot.active==='Spike'&&f>0&&f<5.4&&l<1.75&&!(c.nextSpike>this.time)){
     c.nextSpike=this.time+.45;this.push(c,p.dx*14,p.dz*14,3);this.hurt(c,48,h)
    }
   }
  }
  if(slot.remaining<=0)this.release(h)
 }
 step(dt){
  this.time+=dt;this.shake*=Math.exp(-9*dt);this.hit-=dt;this.cooldown-=dt
  const h=this.h
  this.effects=this.effects.filter(e=>(e.age+=dt)<e.life)
  for(const c of this.vehicles){
   c.bar=max(0,(c.bar||0)-dt);c.freeze=max(0,c.freeze-dt)
   c.safe=max(0,(c.safe||0)-dt)
   if(c!==h){
    c.items.cooldown-=dt
    if(c.dead&&c.dead<=dt){if(!this.relocate(c))c.dead=.25}
    else if(c.dead)c.dead-=dt
   }
  }
  h.oil=max(0,h.oil-dt)
  for(const b of this.boxes)b.cool=max(0,b.cool-dt)
  this.shots=this.shots.filter(s=>this.projectile(s,dt))
  this.fields=this.fields.filter(f=>this.field(f,dt))
  if(h.dead){this.pending=false;if(h.dead<=dt)this.respawn();else h.dead-=dt}
  this.collectCoins(dt)
  this.collect(h)
  if(this.pending){this.pending=false;this.fire()}
  this.tickActive(h,dt)
  for(const c of this.cars)if(!c.dead){
   this.collect(c);this.think(c);this.tickActive(c,dt)
  }
 }
}
