import {objects} from './city.js'
import * as T from './three.js'
const cube=new T.BoxGeometry()
export function streetscape(world,photo,random){
 const stop=new T.Group();world.add(stop)
 // Local X points to the right in the photographed view.
 stop.position.set(0,0,6.49);stop.rotation.y=Math.PI
 const steel=new T.MeshStandardMaterial({color:0x2d2b32,metalness:.32,roughness:.37})
 const rim=new T.MeshStandardMaterial({color:0x7e7c80,metalness:.24})
 const pane=new T.MeshPhysicalMaterial({color:0xb7c3c1,transparent:true,opacity:.13,roughness:.16,depthWrite:false,side:T.DoubleSide})
 function bar(x,y,z,w,h,d,m=steel){
  const o=new T.Mesh(cube,m);o.scale.set(w,h,d);o.position.set(x,y,z)
  o.castShadow=m!==pane;o.receiveShadow=true;stop.add(o);return o
 }
 const map=new T.Texture(photo);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;map.anisotropy=8
 const face=new T.MeshBasicMaterial({map}),poster=face.clone()
 // Bilinear source coordinates rectify each photographed quadrilateral on its own mesh.
 function skin(x,y,z,w,h,corners,material=face,back=false){
  const geom=new T.PlaneGeometry(w,h,24,24),uv=geom.attributes.uv
  for(let i=0;i<uv.count;i++){
   const u=uv.getX(i),v=1-uv.getY(i)
   const at=j=>(1-v)*((1-u)*corners[j]+u*corners[j+2])+v*((1-u)*corners[j+4]+u*corners[j+6])
   uv.setXY(i,at(0)/1834,1-at(1)/1296)
  }
  const o=new T.Mesh(geom,material);o.position.set(x,y,z);if(back)o.rotation.y=Math.PI;stop.add(o)
 }
 // Reflected street behind the viewer, visible as a faint layer on the glazing.
 const reflection=face.clone()
 reflection.transparent=true;reflection.opacity=.083;reflection.depthWrite=false
 skin(-.872,1.576,.012,3.196,2.57,[894,25,380,22,894,701,380,701],reflection)
 const marks=new T.MeshBasicMaterial({color:0x1f2023,side:T.DoubleSide})
 for(const xx of [-.777,-.091,.622]){
  for(let j=0;j<3;j++){
   const tri=new T.Mesh(new T.RingGeometry(.009,.021,3,1,Math.PI/2),marks)
   tri.position.set(xx,1.991+j*.048,.019);stop.add(tri)
  }
 }
 bar(0,2.986,-.39,5.26,.129,1.146)
 bar(0,3.055,-.39,5.27,.009,1.15,rim)
 skin(0,2.986,.185,5.26,.13,[164,198,1483,101,168,235,1481,154])
 bar(-2.38,3.541,.026,.51,.977,.275)
 skin(-2.38,3.54,.165,.508,.976,[153,5,368,5,155,188,369,179])
 for(const s of [-1,1]){
  bar(2.539*s,1.555,0,.104,2.74,.148)
  bar(2.54*s,.204,0,.196,.041,.23)
  bar(2.54*s,1.55,-.518,.013,2.647,.91,pane)
  bar(2.54*s,1.566,-.97,.057,2.726,.069)
  bar(2.54*s,.245,-.5,.065,.067,.98)
  bar(2.54*s,1.566,.076,.006,2.69,.006,rim)
  for(const a of [-1,1])bar(s*2.54+.077*a,.234,.084,.021,.021,.023,rim)
 }
 bar(0,.248,.008,5.09,.064,.055)
 bar(0,.738,.044,5.09,.176,.076)
 skin(0,.738,.084,5.05,.174,[197,836,935,878,199,890,935,934])
 for(let i=0;i<7;i++){
  const x=-2.489+(i+.5)*.711
  bar(x,1.599,-.019,.707,2.646,.009,pane)
  if(i)bar(x-.355,1.598,-.017,.009,2.64,.014)
  for(let n=0;n<3;n++)bar(x,1.992+n*.048,.001,.675,.022,.006)
 }
 bar(-1.685,1.858,.064,1.221,1.423,.067)
 skin(-1.685,1.858,.099,1.215,1.415,[218,313,535,296,218,732,539,741])
 const cx=1.525
 bar(cx,1.485,.047,1.678,2.60,.239)
 bar(cx,.285,.086,1.657,.158,.26)
 bar(cx,1.558,.174,1.606,2.38,.079)
 skin(cx,.29,.219,1.606,.147,[954,1021,1455,1054,954,1072,1455,1111])
 for(const s of [-1,1]){
  const z=s>0?.217:-.08
  skin(cx,1.553,z,1.41,2.155,[968,268,1414,245,972,976,1417,1007],poster,s<0)
  for(const a of [-1,1]){
   bar(cx+a*.761,1.557,z-.004*s,.102,2.387,.022)
   bar(cx,1.553+a*1.135,z-.004*s,1.509,.115,.023)
   for(const k of [-1,1])bar(cx+.622*k,1.553+a*1.175,z+.012*s,.032,.011,.012,rim)
  }
 }
 const glow=new T.PointLight(0xffdfcf,1,3.6,2);glow.position.set(cx,1.5,.63);stop.add(glow)
 function tiled(size,repeat,draw){
  const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g)
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  return t
 }
 const asphalt=tiled(1024,[24,24],g=>{
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   g.save();g.translate(i*256,j*256)
   if(i%2){g.translate(256,0);g.scale(-1,1)}
   if(j%2){g.translate(0,256);g.scale(1,-1)}
   g.drawImage(photo,320,1186,273,106,0,0,256,256);g.restore()
  }
  // Equalize illumination across the sampled grain so distant mip levels stay uniform.
  const pix=g.getImageData(0,0,1024,1024)
  for(let row=0;row<1024;row++){
   let sum=0
   const first=row*4096
   for(let i=first;i<first+4096;i+=4)sum+=pix.data[i+1]
   for(let i=first;i<first+4096;i+=4)for(let channel=0;channel<3;channel++)
    pix.data[i+channel]=148+(pix.data[i+channel]-sum/1024)*.83
  }
  g.putImageData(pix,0,0)
  g.fillStyle='#34333b69';g.fillRect(0,0,1024,1024)
  for(let i=0;i<36000;i++){
   g.fillStyle=random()>.5?'#fff3':'#0005';g.fillRect(random()*1024,random()*1024,random()*3,random()*3)
  }
 })
 const pavers=tiled(1024,[6,2.65],g=>{
  g.fillStyle='#4b4140';g.fillRect(0,0,1024,1024)
  for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
   const x=i*64+32*(j%2),y=j*32
   g.fillStyle='hsl('+(random()*13+5)+' '+(random()*10+7)+'% '+(random()*17+38)+'%)'
   g.fillRect(x+1,y+1,62,30);g.fillStyle='#fff3';g.fillRect(x+2,y+1,60,1.5)
  }
  g.globalAlpha=.28;g.globalCompositeOperation='overlay';g.drawImage(asphalt.image,0,0)
 })
 const sidewalk=new T.Mesh(new T.PlaneGeometry(19.65,8.65),new T.MeshStandardMaterial({map:pavers,bumpMap:pavers,bumpScale:.017}))
 sidewalk.position.set(0,.182,10);sidewalk.rotation.x=-Math.PI/2;sidewalk.userData.paving=true;sidewalk.receiveShadow=true;world.add(sidewalk)
 // Stone edging and the near stretch of road in the focus plane.
 const concrete=tiled(512,[16,1],g=>{
  g.fillStyle='#c6beb1';g.fillRect(0,0,512,512)
  g.globalAlpha=.3;g.drawImage(asphalt.image,0,0,512,512)
  g.fillStyle='#372f23';g.fillRect(0,0,2,512)
 })
 const lip=new T.Mesh(cube,new T.MeshStandardMaterial({map:concrete,bumpMap:concrete,bumpScale:.01}))
 lip.position.set(0,.077,5.59);lip.scale.set(20,.164,.18);lip.userData.paving=true;lip.receiveShadow=true;world.add(lip)
 const road=new T.MeshStandardMaterial({map:asphalt,bumpMap:asphalt,bumpScale:.005,roughness:.83})
 const near=new T.Mesh(new T.PlaneGeometry(22,5),road)
 const uv=near.geometry.attributes.uv
 for(let i=0;i<4;i++)uv.setXY(i,.5+(uv.getX(i)*22-11)/280,.5+(9.499+uv.getY(i)*5)/280)
 near.position.set(0,.001,3.001);near.rotation.x=-Math.PI/2;near.userData.paving=true;near.receiveShadow=true;world.add(near)
 // Contact darkening along the sill and at the foot of the lightbox.
 const contact=tiled(256,[1,1],g=>{
  const a=g.createRadialGradient(128,128,4,128,128,126)
  a.addColorStop(0,'#170f13dd');a.addColorStop(.68,'#1a121659');a.addColorStop(1,'#130d1100')
  g.fillStyle=a;g.fillRect(0,0,256,256)
 })
 for(const [x,w,h] of [[0,6.2,.73],[cx,2.56,.91],[-2.54,.74,.45]]){
  const occlusion=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}))
  occlusion.rotation.x=-Math.PI/2;occlusion.position.set(x,.187,0);stop.add(occlusion)
 }
 // Winter plane trees with tapering, irregular forked branches.
 const limbs=[],up=new T.Vector3(0,1,0)
 function branch(p,v,r,n){
  const q=p.clone().add(v),mid=p.clone().lerp(q,.5)
  limbs.push(new T.Matrix4().compose(mid,new T.Quaternion().setFromUnitVectors(up,v.clone().normalize()),new T.Vector3(r,v.length()+r*.36,r)))
  if(!n)return
  for(let i=0;i<(n>3?3:2);i++){
   const a=random()*6.28,b=.22+random()*.75
   const dir=new T.Vector3(Math.sin(a)*b,.34+random()*.67,Math.cos(a)*b).addScaledVector(v,.55).normalize()
   branch(q,dir.multiplyScalar(v.length()*(.58+random()*.27)),r*.624,n-1)
  }
 }
 for(const tree of objects.filter(o=>o.kind==='tree')){
  const x=-tree.x,z=20-tree.z
  branch(new T.Vector3(x,0,z),new T.Vector3(.09,2.32+random()*.5,.07),.177,Math.abs(x)<12?6:4)
 }
 const branches=new T.InstancedMesh(new T.CylinderGeometry(.63,1,1,6),new T.MeshStandardMaterial({color:0x473d37}),limbs.length)
 limbs.forEach((m,i)=>branches.setMatrixAt(i,m));branches.castShadow=true;world.add(branches)
 return {road,poster,face,stop,glow}
}
