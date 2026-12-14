// Shared world coordinates, in metres. The shelter's legacy mesh is rotated
// 180 degrees around (0,10); only the renderer converts to its local frame.
export const streets=[-104,-52,0,52,104],district=[],objects=[],pavement=[]
const block=(kind,x,z,w,d)=>({kind,x,z,w,d})
const solid=(...a)=>objects.push(block(...a))
const pave=(x,z,w,d,h=.15)=>pavement.push({...block('walk',x,z,w,d),h})
pave(0,10,20,9,.183)
solid('shelter',0,13.91,5.26,1.2)
solid('tree',8,9,.46,.46)
solid('tree',-7.8,10,.46,.46)
for(const x of [-78,-26,26,78])for(const z of [-68,-16,36,88]){
 district.push({x,z})
 pave(x,z,30,20)
 solid('building',x,z,23.36,12.86)
 for(const s of [-1,1]){
  solid('tree',x+s*7,z+s*8.48,.46,.46)
  solid('lamp',x-s*10.8,z+s*8.7,.26,.26)
  solid('hydrant',x+s*13.55,z-s*5,.42,.42)
 }
}
for(const s of [-1,1]){
 pave(117*s,10,4,248)
 pave(0,10+122*s,230,4)
 solid('edge',s*123,10,8,264)
 solid('edge',0,10+s*128,240,8)
}
// Smooth the tyre contact over the last 24 cm of a raised kerb.
export function heightAt(x,z){
 for(const p of pavement){
  const gap=Math.min(p.w*.5-Math.abs(x-p.x),p.d*.5-Math.abs(z-p.z))
  if(gap>=-.12)return p.h*Math.min(1,(gap+.12)/.24)
 }
 return 0
}
export function inside(x,z,margin=0){
 return objects.some(o=>Math.abs(x-o.x)<o.w*.5+margin&&Math.abs(z-o.z)<o.d*.5+margin)
}

// North-up locator. Gold marks the stop, white the truck and mint an active boost.
export function locator(canvas){
 const ctx=canvas.getContext('2d')
 const base=document.createElement('canvas');base.width=base.height=520
 const g=base.getContext('2d')
 g.scale(2,2);g.translate(130,120)
 g.fillStyle='#101b28df';g.fillRect(-130,-120,260,260)
 function rect(o){g.fillRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d)}
 g.fillStyle='#657688';pavement.forEach(rect)
 for(const o of objects){
  if(o.kind==='edge'||o.kind==='building'){g.fillStyle='#354354';rect(o)}
 }
 g.fillStyle='#ffb245';g.fillRect(-10,5.5,20,9)
 return (h,view)=>{
  canvas.hidden=view>1
  if(canvas.hidden)return
  ctx.clearRect(0,0,520,520);ctx.drawImage(base,0,0)
  ctx.fillStyle="#ffbc36";if(h.coins<15)for(const b of h.game.coins)if(!b.cool)ctx.fillRect(257+b.x*2,237+b.z*2,6,6)
  ctx.fillStyle='#58fbd5';for(const b of h.game.boxes)if(!b.cool)ctx.fillRect(256+b.x*2,236+b.z*2,8,8)
  for(const c of h.traffic.cars)if(!c.dead){ctx.fillStyle=c.hunting?"#ff695a":"#8fd1ee";ctx.fillRect(256+c.x*2,236+c.z*2,8,8)}
  ctx.save();ctx.translate(260+h.x*2,240+h.z*2);ctx.rotate(-h.yaw)
  ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(14,15);ctx.lineTo(0,9);ctx.lineTo(-14,15);ctx.closePath()
  ctx.strokeStyle='#07101f';ctx.lineWidth=6;ctx.stroke()
  ctx.fillStyle=h.boost?'#6effdc':'#fff';ctx.fill()
  ctx.restore()
 }
}

// Approach direction is the direction a driver travels toward the signal.
export const signals=[]
for(const x of streets)for(const z0 of streets){
 const z=z0+10
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  if(Math.abs(x-52*dx)>104||Math.abs(z0-52*dz)>104)continue
  // The shelter occupies the central north/south median.
  if(!dx&&x===0&&z0===0)continue
  const px=x-dx*12.25-dz*12.25,pz=z-dz*17.35+dx*17.35
  signals.push({x,z,dx,dz,px,pz})
  solid('signal',px,pz,.34,.34)
 }
}
