import * as T from './three.js'
import {RoundedBoxGeometry} from './rounded.js'
import {signals} from './city.js'
import {aspect} from './traffic.js'
const pi=Math.PI
const colors=[0x314968,0xc4c9cd,0xbdbab0,0x8e3233,0x273039,0x4c665f,0xe7e6df,0x707681,0xa38364,0x355f78,0x47353f]
export function trafficView(scene,traffic,env){
 const group=new T.Group();scene.add(group)
 const box=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.145)
 const metal=new T.MeshStandardMaterial({roughness:.48,metalness:.19,envMap:env,envMapIntensity:.35})
 const lenses=new T.MeshBasicMaterial()
 const circle=new T.CylinderGeometry(1,1,1,16)
 const local=new T.Object3D(),base=new T.Object3D()
 function batch(geo,material,count){
  const m=new T.InstancedMesh(geo,material,count)
  m.frustumCulled=false;m.receiveShadow=true;group.add(m)
  m.count=0
  function part(color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   local.position.set(x,y,z);local.scale.set(w,h,d);local.rotation.set(rx,ry,rz)
   local.updateMatrix();local.matrix.premultiply(base.matrix)
   m.setMatrixAt(m.count,local.matrix);m.setColorAt(m.count++,new T.Color(color))
  }
  part.m=m
  return part
 }
 const pole=batch(box,metal,signals.length*7),lights=batch(circle,lenses,signals.length*3)
 const lampColors=[0xff3021,0xffbe31,0x22ff9c]
 function place(x,z,dx,dz){
  base.position.set(x,0,z);base.rotation.y=Math.atan2(-dx,-dz);base.updateMatrix()
 }
 for(const s of signals){
  place(s.px,s.pz,s.dx,s.dz)
  const span=s.dx?9.35:7.25
  pole(0x495055,0,2.95,0,.151,5.86,.151)
  pole(0x353d41,0,.44,0,.33,.66,.33)
  pole(0x414448,-span/2,5.79,0,span+.38,.132,.149)
  pole(0x28282a,-span,5.15,0,.573,1.49,.318)
  pole(0xe6e4dc,-span,.012,2.75,s.dx?14:9,.008,.32)
  for(let j=0;j<3;j++)lights(0x221e20,-span,5.61-.46*j,.173,.176,.053,.176,pi/2)
 }
 // Taper the passenger cell to form a raked windscreen and rear glass.
 const count=traffic.cars.length
 const greenhouse=round.clone(),vertices=greenhouse.attributes.position
 for(let i=0;i<vertices.count;i++){
  const f=vertices.getY(i)+.5
  vertices.setX(i,vertices.getX(i)*(1-.108*f))
  vertices.setZ(i,vertices.getZ(i)*(1-.26*f)+.06*f)
 }
 greenhouse.computeVertexNormals()
 const windows=batch(greenhouse,new T.MeshStandardMaterial({metalness:.28,roughness:.19,envMap:env,envMapIntensity:.51}),count)
 const shells=batch(round,metal,4*count),detail=batch(box,metal,29*count)
 const tire=batch(circle,metal,8*count),lamp=batch(box,lenses,8*count)
 shells.m.castShadow=true
 const dark=0x171b20
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64
 const ctx=shadowCanvas.getContext('2d'),shade=ctx.createRadialGradient(32,32,9,32,32,32)
 shade.addColorStop(0,'#000000cf');shade.addColorStop(1,'#00000000');ctx.fillStyle=shade;ctx.fillRect(0,0,64,64)
 const shadows=batch(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}),count)
 return (view,day,parked=false)=>{
  group.visible=view!==2
  if(!group.visible)return
  signals.forEach((s,i)=>{
   const active=aspect(s,traffic.time)
   lampColors.forEach((col,j)=>lights.m.setColorAt(3*i+j,new T.Color(j===active?col:0x302e2b)))
  })
  lights.m.instanceColor.needsUpdate=true
  const parts=[windows,shells,detail,tire,lamp,shadows]
  parts.forEach(p=>p.m.count=0)
  for(const c of traffic.cars){
   if(c.dead||parked&&view===3&&c.z>0&&c.z<24&&Math.abs(c.x-(c.z*.42-5.8))<5.8)continue
   const id=c.id,L=c.half,body=c.freeze>0?0x84ddff:c.hp<30?0x483937:c.hp<60?0x766761:colors[id%colors.length]
   const suv=id%4===1,hatch=id%4===2,estate=id%4===3
   const roof=suv?1.72:hatch?1.53:estate?1.5:1.42
   const belt=suv?1.12:.978,back=suv||estate||hatch?L-.215:L-.786
   const center=(back-1.19)/2
   place(c.x,c.z,c.dx,c.dz)
   shadows(0xffffff,0,.022,0,3.42,L*2.98,1,-pi/2)
   shells(body,0,(belt+.28)/2,0,1.835,belt-.28,L*2)
   windows(0x273546,0,(roof+belt)/2-.061,center,1.675,roof-belt+.096,back+1.19)
   shells(body,0,roof-.036,center+.06*(back+1.19),1.514,.094,(back+1.19)*.766)
   shells(body,0,belt-.038,-1.55,1.76,.075,1.02)
   detail(dark,0,.408,-L,.98,.18,.041)
   detail(0xf0ead5,0,.598,L,.43,.147,.028)
   detail(dark,0,.32,L,1.553,.091,.029)

   for(const s of [-1,1]){
    const rake=.19*(back+1.19)
    detail(body,.776*s,(roof+belt)/2,-1.19+rake/2,.084,Math.hypot(roof-belt,rake),.077,Math.atan2(rake,roof-belt))
    detail(0x879499,.852*s,belt-.022,center,.025,.028,back+1.25)
    detail(0x292d35,.77*s,.26,0,.094,.068,2.53)
    detail(0x969caa,.919*s,.69,.697,.023,.028,.166)
    if(suv||estate)detail(0x343638,.572*s,roof+.062,center+.14,.053,.06,back+.386)
    detail(dark,.792*s,(roof+belt)/2,.202,.039,roof-belt,.099,0,0,.136*s)
    detail(body,.786*s,(roof+belt)/2,back-.113,.078,roof-belt+.039,.116,-.29)
    detail(dark,.911*s,.333,0,.032,.08,2.11)
    detail(0x262835,.917*s,belt+.041,-.876,.174,.108,.154)
    for(const u of [-.06,.902])detail(0x9b9e9f,.92*s,belt-.152,u,.022,.038,.185)
    for(const u of [-1,1]){
     const z=u*L*.627,steer=u<0&&c.curve?-.34:0
     tire(dark,s*.802,.322,z,.323,.212,.323,0,steer,pi/2)
     tire(0x9da3a7,s*.909,.322,z,.202,.02,.202,0,steer,pi/2)
    }
    lamp(day<.47?0xfff4cc:0xcbd4dc,s*.614,belt-.246,-L,.395,.136,.053)
    lamp(c.braking?0xff1709:0x901921,s*.601,belt-.223,L,.431,.144,.058)
   }
   if(c.blink&&traffic.time% .77<.396){
    for(const u of [-1,1])lamp(0xff9f13,.788,belt-.21,u*(L+.035),.117,.117,.028)
   }
  }
  for(const p of parts){p.m.instanceMatrix.needsUpdate=true;p.m.instanceColor.needsUpdate=true}
 }
}
