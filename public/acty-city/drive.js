import {objects,heightAt} from './city.js'
import * as T from './three.js'
const {sin,cos,abs,atan2,hypot,PI}=Math
const {clamp,damp}=T.MathUtils
const V=T.Vector3,up=new V(0,1,0),gravity=9.81
const gears=[0,8,13,18,22,26]
export const corners=[[-.61,-1.08],[-.61,1.08],[.61,-1.08],[.61,1.08]]
// A single padded capsule covers the posed chassis including its corners.
// Maximum movement at 120 Hz is 30 cm, smaller than the contact radius.
const radius=.865,halfSegment=1.22
export function contacts(x,z,yaw){
 const a=sin(yaw),b=cos(yaw),cs=[]
 for(const o of objects){
  if(abs(x-o.x)>o.w/2+2.1||abs(z-o.z)>o.d/2+2.1)continue
  const left=o.x-o.w/2,right=o.x+o.w/2,near=o.z-o.d/2,far=o.z+o.d/2
  let best=radius,hit
  function test(t){
   t=clamp(t,-halfSegment,halfSegment)
   const px=x+t*a,pz=z+t*b,dx=px-clamp(px,left,right),dz=pz-clamp(pz,near,far)
   const d=hypot(dx,dz)
   if(d<best&&d>1e-8){best=d;hit={dx:dx/d,dz:dz/d,depth:radius-d,px,pz,kind:o.kind}}
  }
  test(-halfSegment);test(halfSegment)
  for(const X of [left,right])for(const Z of [near,far]){
   test((X-x)*a+(Z-z)*b)
   if(abs(a)>.00001)test((X-x)/a)
   if(abs(b)>.00001)test((Z-z)/b)
  }
  if(hit)cs.push(hit)
 }
 return cs
}
export class Hull {
 constructor(ground=null){
  this.city=!ground;ground??=new T.Plane(up,0)
  this.ground=ground;this.crates=0;this.coins=0;this.manual=false
  this.reset()
 }
 reset(){
  Object.assign(this,{coins:0,x:-4.95,z:0,y:.22,yaw:PI/2,vx:0,vz:0,vy:0,roll:0,pitch:0,wx:0,wz:0,
   heading:new V(-1,0,0),normal:up.clone(),attitude:new T.Quaternion(),rays:corners.map(()=>.22),
   heights:[0,0,0,0],curbTimer:0,hits:4,gear:1,drift:0,held:false,charge:0,boost:0,chain:0,slip:0,bank:0,dive:0,
   steer:0,spin:0,gearDelay:0,travel:4.95,auto:false,impact:'',flash:0,sparks:[],fwd:0,rate:0,braking:false})
 }
 get payload(){return this.crates+20*this.coins}
 set payload(kg){this.crates=clamp(kg,0,350-this.coins*20)}
 get mass(){return 670+this.payload}
 get tier(){return this.charge>=3.5?3:this.charge>=2.2?2:this.charge>=1?1:0}
 shift(g){if(this.gear!==g){this.gear=g;this.gearDelay=.095}}
 cancel(){this.charge=this.drift=this.chain=this.boost=0}
 stop(){this.vx=this.vz=this.fwd=this.rate=0;this.cancel();this.auto=false;this.held=false}
 suspension(dt){
  const q=this.attitude.setFromEuler(new T.Euler(this.pitch,this.yaw,this.roll,'YXZ'))
  const axis=up.clone().applyQuaternion(q),ray=new T.Ray(new V(),axis.clone().negate())
  const normal=new V(),torque=new V(),mass=this.mass
  const inv=q.clone().invert()
  let lift=0
  this.hits=0
  corners.forEach(([x,z],i)=>{
   const offset=new V(x,0,z).applyQuaternion(q)
   ray.origin.set(this.x,this.y,this.z).add(offset)
   const point=ray.intersectPlane(this.ground,new V())
   const roadHeight=this.city?heightAt(point?.x??ray.origin.x,point?.z??ray.origin.z):0
   const rise=roadHeight-this.heights[i]
   this.heights[i]=roadHeight
   if(rise>.012&&this.curbTimer<=0&&abs(this.fwd)>2&&this.y<.34){
    this.vy=Math.max(this.vy,Math.min(1.85,.66+abs(this.fwd)*.069))
    this.curbTimer=.28
   }
   const distance=point?Math.max(0,ray.origin.distanceTo(point)-roadHeight/Math.max(.5,axis.y)):Infinity
   this.rays[i]=Math.min(.4,distance)
   if(distance>.4)return
   this.hits++;normal.add(this.ground.normal)
   const rate=this.vy+this.wz*x-this.wx*z
   const k=17400*(z>0?1.15:1),c=z>0&&rate>0?2860:2010
   const force=clamp(670*gravity/4+k*clamp(.22-distance,-.18,.18)-c*rate,0,mass*gravity*1.35)
   lift+=force*axis.y
   torque.add(offset.cross(axis.clone().multiplyScalar(force)))
  })
  if(this.hits)this.normal.copy(normal.normalize())
  else this.normal.applyQuaternion(new T.Quaternion().setFromUnitVectors(this.normal,up).slerp(new T.Quaternion(),Math.exp(-5*dt)))
  torque.add(axis.clone().cross(this.normal).multiplyScalar(9900)).applyQuaternion(inv)
  // A payload centred behind the cab compresses the rear springs.
  torque.x+=this.payload*gravity*.53
  this.wx+=(torque.x/(mass*1.02)-this.wx*3.2)*dt
  this.wz+=(torque.z/(mass*.43)-this.wz*4)*dt
  this.pitch+=this.wx*dt;this.roll+=this.wz*dt
  this.vy+=(lift/mass-gravity*(this.hits?1:1.6))*dt
  this.y+=this.vy*dt
  const floor=this.ground.coplanarPoint(new V()),n=this.ground.normal
  this.curbTimer=Math.max(0,this.curbTimer-dt)
  const minY=(this.city?heightAt(this.x,this.z):0)+floor.y-((this.x-floor.x)*n.x+(this.z-floor.z)*n.z)/n.y+.04
  if(this.y<minY){this.y=minY;this.vy=Math.max(0,this.vy)}
 }
 collide(){
  for(let pass=0;pass<6;pass++){
   const hit=contacts(this.x,this.z,this.yaw+this.slip).sort((a,b)=>b.depth-a.depth)[0]
   if(!hit)break
   const {dx,dz,depth,px,pz}=hit
   this.x+=dx*(depth+.00001);this.z+=dz*(depth+.00001)
   const v=hypot(this.vx,this.vz),closing=-(this.vx*dx+this.vz*dz)
   if(closing<=0)continue
   const angle=Math.asin(clamp(closing/v,0,1)),impulse=closing*this.mass
   const scrape=angle<35*PI/180,crash=!scrape&&v>=6&&impulse>2200
   if(crash){this.game?.hurt(this,(closing-3)*1.6);this.cancel();this.flash=.7;this.impact='Impact'}
   if(scrape&&v>4&&this.flash<.32){
    this.flash=.38;this.impact='Scrape'
    for(let i=0;i<7;i++)this.sparks.push({x:px-dx*radius,z:pz-dz*radius,y:.12,vx:-this.vx*.25+Math.random()*2-1,vz:-this.vz*.25+Math.random()*2-1,vy:Math.random()*2,life:.2+Math.random()*.13})
   }
   const restitution=crash?.19:0
   const scrub=crash?.65:scrape?1-Math.min(.042,closing*.009):.94
   this.vx=(this.vx+dx*closing*(1+restitution))*scrub
   this.vz=(this.vz+dz*closing*(1+restitution))*scrub
  }
 }
 step(dt,{gas=0,brake=0,turn=0,hand=false}={}){
  this.suspension(dt)
  this.flash=Math.max(0,this.flash-dt);this.gearDelay=Math.max(0,this.gearDelay-dt)
  this.boost=Math.max(0,this.boost-dt);if(!this.boost)this.chain=0
  this.sparks=this.sparks.filter(p=>{p.x+=dt*p.vx;p.z+=dt*p.vz;p.y+=dt*p.vy;p.vy-=dt*10;p.life-=dt;return p.life>0&&p.y>0})
  const v=hypot(this.vx,this.vz),load=670/this.mass
  const old=this.vx*this.heading.x+this.vz*this.heading.z
  if(this.auto){
   const radius=this.traffic?5.6:10,half=14+radius*PI
   this.travel=(this.travel+5*dt)%(2*half)
   const sign=this.travel<half?1:-1,q=this.travel%half,a=clamp((q-7)/radius,0,PI)
   this.x=sign*(q<7?-q:q>half-7?q-half:-7-radius*sin(a));this.z=10-sign*radius*cos(a)
   this.yaw=PI/2+a+(sign<0?PI:0);this.rate=a>0&&a<PI?5/radius:0
   this.heading.set(-sin(this.yaw),0,-cos(this.yaw));this.vx=this.heading.x*5;this.vz=this.heading.z*5
   turn=this.rate*.86
  }else{
   const grounded=this.hits>0
   if(this.oil>0){turn=0;hand=false;gas=brake=0}
   if(hand&&!this.held&&grounded&&old>7&&abs(turn)>.25){
    this.vy+=2;this.drift=Math.sign(turn);this.charge=0
   }
   this.held=hand
   if(this.drift&&(!hand||v<3)){
    const tier=this.tier
    if(!hand&&tier){
     this.chain++;this.boost=3.6+tier*.66
     const kick=(2.3+tier*1.9)*load
     this.vx+=this.heading.x*kick;this.vz+=this.heading.z*kick
    }
    this.drift=this.charge=0
   }
   const dir=old<-.1?-1:1
   const targetRate=this.drift?this.drift*(1.13+.55*turn*this.drift+.32*brake):turn*dir*(1-this.coins*.008)*Math.min(2.28,v*.41)/(1+.00085*v*v)
   this.rate=damp(this.rate,this.oil>0?3.85:targetRate,grounded?(this.drift||abs(this.slip)>.002?10:16):4,dt);this.yaw+=this.rate*dt
   const f=this.heading.set(-sin(this.yaw),0,-cos(this.yaw))
   let along=this.vx*f.x+this.vz*f.z,side=-this.vx*f.z+this.vz*f.x
   if(!this.manual){
    if(this.gear<5&&along>gears[this.gear]*.94)this.shift(this.gear+1)
    if(this.gear>1&&along<gears[this.gear-1]*.76)this.shift(this.gear-1)
   }
   const slip=abs(atan2(side,Math.max(.01,along)))
   if(this.drift&&grounded)this.charge+=dt*clamp(v/10,.72,1.25)*clamp(slip/.34,.65,1.3)
   const cap=this.dash>0?36:this.boost?Math.min(36,29+this.chain*2):26
   const ratio=clamp(along/gears[this.gear],0,1)
   const grade=-(this.normal.x*f.x+this.normal.z*f.z)
   const torque=(8.1-.51*(this.gear-1))*(1-.18*ratio**3)*(1-.82*clamp((along-16)/10,0,1))
   const thrust=this.gearDelay||this.manual&&along>=gears[this.gear]&&!this.boost?0:(torque+(this.boost?2.8:0))*gas*load
   this.braking=brake>0&&along>.5||gas>0&&along<-.5||hand&&!this.drift
   if(grounded){
    if(this.dash>0)along+=dt*14
    else if(this.braking){
     const decel=(1-this.coins*.012)*(hand&&!this.drift?18:12*Math.max(brake,gas))*dt
     along-=clamp(along,-decel,decel)
    }else if(brake&&along<=.5)along-=brake*5.2*load*dt
    else if(gas)along+=thrust*dt
    else along-=clamp(along,-dt*1.45,dt*1.45)
    along-=gravity*grade*dt
    const grip=this.oil>0?.025:this.drift?.35:abs(this.slip)>.002?.90:.984
    side*=Math.pow(1-grip,dt*6)
    if(this.drift&&gas){
     const pull=gas*4.9*load*dt
     along+=pull*cos(this.slip);side-=pull*sin(this.slip)
    }
   }
   along=Math.max(-6,along)
   const speed=hypot(along,side),limit=speed>cap?Math.max(cap,v-7*dt):cap
   const scale=Math.min(1,limit/Math.max(speed,.001))
   this.vx=(along*f.x-side*f.z)*scale;this.vz=(along*f.z+side*f.x)*scale
   this.x+=this.vx*dt;this.z+=this.vz*dt
  }
  this.fwd=this.vx*this.heading.x+this.vz*this.heading.z
  const accel=(this.fwd-old)/dt
  this.slip=damp(this.slip,this.drift*(30+8*turn*this.drift)*PI/180,9,dt)
  if(!this.auto)this.collide()
  this.fwd=this.vx*this.heading.x+this.vz*this.heading.z
  this.bank=damp(this.bank,clamp(-this.rate*this.fwd*(.012+this.coins*.00025),-.154,.154),7,dt)
  this.dive=damp(this.dive,this.boost>.1&&accel>0?.073:clamp(accel*.008,-.101,.071),7,dt)
  this.steer=damp(this.steer,clamp(this.drift?turn*.25-this.drift*.38:turn*.489,-.489,.489),13,dt)
  this.spin-=this.fwd*dt/.286
 }
}
