import * as T from './three.js'
import {RoundedBoxGeometry} from './rounded.js'
import {heightAt} from './city.js'
const {sin,cos,PI}=Math
export function effectsView(scene,game,camera){
 const root=new T.Group(),tmp=new T.Object3D(),color=new T.Color(),v=new T.Vector3()
 scene.add(root)
 const groups=[]
 function batch(geo,opacity=1,count=256,map=null){
  const mat=new T.MeshBasicMaterial({transparent:opacity<1,opacity,depthWrite:opacity===1,map})
  const m=new T.InstancedMesh(geo,mat,count)
  m.frustumCulled=false;root.add(m);groups.push(m)
  return (col,x,y,z,w,h=w,d=w,yaw=0,pitch=0,roll=0)=>{
   if(m.count>=count)return
   tmp.position.set(x,y,z);tmp.rotation.set(pitch,yaw,roll,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix()
   m.setMatrixAt(m.count,tmp.matrix);m.setColorAt(m.count++,color.set(col))
  }
 }
 const icon=document.createElement('canvas');icon.width=icon.height=128
 const ctx=icon.getContext('2d')
 ctx.fillStyle='#083e50';ctx.fillRect(0,0,128,128)
 ctx.strokeStyle='#61ffe1';ctx.lineWidth=7;ctx.strokeRect(5,5,118,118)
 ctx.fillStyle='#affff0';ctx.beginPath();ctx.moveTo(72,15);ctx.lineTo(27,73);ctx.lineTo(59,73);ctx.lineTo(52,114);ctx.lineTo(102,54);ctx.lineTo(70,54);ctx.closePath();ctx.fill()
 const tex=new T.CanvasTexture(icon);tex.colorSpace=T.SRGBColorSpace
 const gift=batch(new RoundedBoxGeometry(1,1,1,2,.095),1,48,tex)
 const cube=batch(new T.BoxGeometry(),1,600),ball=batch(new T.IcosahedronGeometry(1,1))
 const vapor=batch(new T.IcosahedronGeometry(1,1),.31,360),ring=batch(new T.TorusGeometry(1,.049,5,32),.87)
 const dome=batch(new T.SphereGeometry(1,32,20),.19,33)
 const cyan=0x4bffdc,gold=0xffbd44
 function draw(view){
  root.visible=view!==2&&!game.h.parked
  if(!root.visible)return
  for(const m of groups)m.count=0
  const t=game.time,h=game.h
  for(const [i,b] of game.boxes.entries()){
   if(b.cool)continue
   const y=heightAt(b.x,b.z)
   gift(0xffffff,b.x,y+1.04+.13*sin(t*3+i),b.z,1.08,1.08,1.08,t*1.45+i,.13,.13)
   ring(cyan,b.x,y+.06,b.z,.89,.89,.89,0,PI/2)
  }
  for(const f of game.fields){
   const x=f.x,z=f.z,y=heightAt(x,z)+.07
   if(f.kind==='Health'){
    for(const r of [0,PI/2])cube(0x6aff9a,x,y+.73,z,.34,1.05,.32,t,0,r)
    ring(0x6aff9a,x,y,z,.7,.7,.7,0,PI/2)
   }else if(f.kind==='Oil'){
    ball(0x19152e,x,y,z,1.65,.04,1.42)
    ring(0xb27ede,x,y+.04,z,1.3,1.05,.45,0,PI/2)
   }else if(f.kind==='Landmines'){
    ball(0x411627,x,y,z,.72,.21,.72)
    ring(0xff5952,x,y+.16,z,.58,.58,.58,0,PI/2)
    ball(sin(t*9)>0?0xff5030:gold,x,y+.24,z,.14)
   }else{
    ball(0x100d23,x,y+1.5,z,1.2)
    for(let i=0;i<6;i++){
     const r=1.4+((i+6-t*1.9%6)%6)*.6
     ring(i%2?0xb67aff:0x6764ff,x,y+1.5,z,r,r,r,t+i,.95+.31*sin(i))
    }
   }
  }
  for(const p of game.shots){
   const col=p.kind==='Freeze Cannon'?0x82e9ff:p.kind==='Blackhole'?0xae73ff:p.lock?0xff5f55:gold
   ball(col,p.x,p.y,p.z,.32)
   for(let i=1;i<7;i++)vapor(col,p.x-p.dx*i*.32,p.y,p.z-p.dz*i*.32,.3-i*.036)
  }
  for(const h of game.vehicles){
   if(h.dead||h.parked)continue
   const {dx,dz}=game.pose(h),a=Math.atan2(-dx,-dz)
   const {active,held}=game.slot(h)
   if(h!==game.h&&held)ring(gold,h.x,2.34,h.z,.32,.32,.32,t*2,.5)
   if(h.safe>0||active==='Shield'){
    dome(cyan,h.x,.83,h.z,2.11,1.39,2.11)
    ring(cyan,h.x,.23,h.z,2,2,2,0,PI/2)
   }
   if(active==='Spike'){
    for(let i=0;i<6;i++)cube(0xffb45d,h.x+2.1*dx,.81,h.z+2.1*dz,2.5,.15,.28,t*17+i*.52)
   }
   if(active==='Flamethrower'){
    for(let i=0;i<42;i++){
     const u=(t*1.8+i*.174)%1,r=1.7+8.1*u,s=sin(i*1.6)*u*2
     vapor(i%3?0xff651c:0xffd246,h.x+r*dx+dz*s,.85+u*sin(i+t*10),h.z+r*dz-dx*s,.35+u*.71)
    }
   }
   if(h.drift||h.oil||active==='Boost')for(const s of [-1,1])for(let i=0;i<9;i++){
    const u=(t*2+i/9)%1
    vapor(h.drift||h.oil?0xafbac4:cyan,h.x-(1.37+u*3)*dx+dz*.65*s,.29+u*.42,h.z-(1.37+u*3)*dz-dx*.65*s,.14+u*.31)
   }
  }
  for(const c of [h,...game.cars]){
   if(c.dead)continue
   if(c.freeze>0)vapor(0x68dbff,c.x,.8,c.z,2.12,1.7,2.12)
   if(c.hp<50||c.state==='displaced')for(let i=0;i<5;i++){
    const u=(t*1.22+i*.2)%1
    vapor(c.hp<30?0x393538:0x8994a2,c.x+sin(i*7)*u*.51,1+u*2.1,c.z+.4*u,.12+u*.32)
   }
  }
  for(const e of game.effects){
   const u=e.age/e.life
   if(e.type==='beam'){
    cube(0x76ffff,e.x+e.dx*e.length/2,1,e.z+e.dz*e.length/2,.21*(1-u),.21*(1-u),e.length,Math.atan2(e.dx,e.dz))
    continue
   }
   const big=e.type==='blast',col=big?0xff6a24:e.type==='impact'||e.type==='coin'?gold:e.type==='heal'?0x5dff81:cyan
   const r=.3+u*(big?6:2.4)
   ring(col,e.x,.2,e.z,r,r,r,0,PI/2)
   vapor(col,e.x,1,e.z,(1-u)*(big?3:.92))
   for(let j=0;j<13;j++){
    const b=j*2.39
    cube(j%3?col:0x53454e,e.x+sin(b)*r,.33+sin(u*PI)*(1+j%4),e.z+cos(b)*r,.09,.09,.47,b,u*6)
   }
  }
  for(const m of groups){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 const project=(p,y)=>v.set(p.x,y,p.z).project(camera)
 const visible=p=>{const q=project(p,1);return Math.abs(q.x)<1.15&&Math.abs(q.y)<1.2&&Math.abs(q.z)<1}
 function overlay(g,view){
  if(view===2||game.h.parked)return
  const lock=game.held==='Homing Missile'?game.target():null
  g.save();g.lineWidth=4
  for(const c of game.cars){
   if(c.dead||(!c.bar&&lock!==c)||!visible(c))continue
   const q=project(c,2.42),x=917*(1+q.x),y=648*(1-q.y)
   if(c.bar){g.fillStyle='#10161d';g.fillRect(x-46,y-6,92,13);g.fillStyle=c.hp>45?'#80fdca':'#ff8359';g.fillRect(x-43,y-3,.86*c.hp,7)}
   if(lock===c){
    const p=project(c,1)
    g.strokeStyle='#ffdf72';g.beginPath();g.arc(917*(1+p.x),648*(1-p.y),40,0,Math.PI*2);g.stroke()
   }
  }
  g.restore()
 }
 return {root,draw,overlay,visible,hide(){root.visible=false}}
}
