import {district,pavement,objects,streets} from './city.js'
import {RoundedBoxGeometry} from './rounded.js'
import {streetscape} from './shelter.js'
import * as T from './three.js'
const cube=new T.BoxGeometry(), pi=Math.PI
function mesh(parent,geo,mat,x,y,z){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
}
const solid=color=>new T.MeshStandardMaterial({color,roughness:.64})
function box(p,col,x,y,z,w,h,d){
 const m=mesh(p,cube,col.isMaterial?col:solid(col),x,y,z);m.scale.set(w,h,d);return m
}
function label(p,str,x,y,z,w,h,color,bg,angle=0){
 const c=document.createElement('canvas');c.width=512;c.height=128
 const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,128)
 g.fillStyle=color;g.textAlign='center';g.font='900 98px Arial';g.fillText(str,256,99,490)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z).rotation.y=angle
}
function shadow(p,w,d,x,z){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),a=g.createRadialGradient(64,64,15,64,64,64)
 a.addColorStop(0,'#030818ed');a.addColorStop(1,'#03081800');g.fillStyle=a;g.fillRect(0,0,128,128)
 mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),x,.012,z).rotation.x=-pi/2
}
export function acty(){
 const root=new T.Group(),visual=new T.Group(),car=new T.Group(),wheels=[],cargo=new T.Group()
 root.name='PhysicsHull';visual.name='VisualRoot';car.name='Acty body'
 root.add(visual);visual.add(car);car.add(cargo)
 // Model coordinates are normalized to 3.30 × 1.42 × 1.75 m, excluding mirrors.
 visual.scale.set(1.42/1.51,1.75/1.781,3.3/3.415)
 const brake=solid(0xa11820),rubber=solid(0x222229),trim=solid(0x45454a)
 brake.emissive.setHex(0xff1607);brake.emissiveIntensity=0
 const lens=new T.MeshPhysicalMaterial({color:0xcbd4d5,roughness:.16,metalness:.42,clearcoat:1})
 const paint=solid(0xf6f6ee),black=solid(0x171c25),steel=solid(0x999fa6),glass=solid(0x263945)
 glass.roughness=.095;glass.transparent=true;glass.opacity=.36;glass.depthWrite=false
 glass.metalness=.32;steel.metalness=.58;steel.roughness=.38
 paint.roughness=.28;paint.metalness=.09;paint.color.setHex(0xe4e6df)
 const b=(col,x,y,z,w,h,d,r=.024)=>{
  const mat=col.isMaterial?col:solid(col)
  return mesh(car,new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.43,h*.43,d*.43)),mat,x,y,z)
 }
 const rod=(a,b,r,m)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p)
  const o=mesh(car,new T.CylinderGeometry(r,r,dir.length(),10),m,...p.lerp(q,.5).toArray())
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 }
 // Cab interior, dash, steering column and windscreen wipers.
 b(rubber,0,1.013,-.88,1.326,.034,.88)
 b(trim,0,1.021,-1.425,1.34,.109,.37)
 rod([.34,1,-1.36],[.34,1.179,-1.206],.023,rubber)
 mesh(car,new T.TorusGeometry(.153,.014,8,36),black,.34,1.182,-1.21).rotation.x=-.74
 b(black,.34,1.182,-1.21,.303,.035,.036)
 b(black,0,1.607,-1.315,.236,.072,.041)
 for(const side of [-1,1]){
  b(trim,.34*side,1.057,-.875,.498,.109,.501,.045)
  b(trim,.34*side,1.131,-.63,.49,.425,.133,.06).rotation.x=-.18
  b(rubber,.34*side,1.416,-.582,.264,.169,.108,.045)
  rod([side*.34-.16,1.037,-1.721],[side*.34+.17,1.123,-1.688],.009,black)
  rod([side*.34-.238,1.071,-1.711],[side*.34+.238,1.139,-1.685],.012,black)
 }
 b(paint,0,1.674,-.409,1.42,.098,.113)
 b(paint,0,1.079,-.41,1.43,.154,.094)
 for(const s of [-1,1])b(paint,.642*s,1.381,-.414,.155,.522,.105)
 b(glass,0,1.387,-.381,1.156,.484,.024)
 b(black,0,1.151,-.371,1.15,.024,.032)
 // Stamped tailgate, brackets and reflectors.
 for(const y of [.778,1.047])b(paint,0,y,1.698,1.446,.039,.022)
 for(const x of [-.585,0,.585]){
  b(steel,x,.732,1.704,.124,.046,.028)
  rod([x-.07,.73,1.72],[x+.07,.73,1.72],.012,trim)
 }
 b(steel,0,.661,1.644,1.399,.034,.082)
 b(black,0,.45,1.638,.526,.132,.057)
 b(brake,0,1.648,-.241,.284,.042,.039)
 for(const x of [-.34,.34])for(const z of [.35,1.033]){
  const wood=solid(0x96613b)
  box(cargo,wood,x,.982,z,.62,.404,.596)
  for(const u of [-.245,.245])box(cargo,trim,x+u,.986,z,.032,.421,.609)
  for(const y of [.85,.988,1.117])box(cargo,0xbc8957,x,y,z+.301,.614,.105,.012)
 }
 cargo.visible=false
 shadow(visual,2.8,5.6,0,0)
 b(black,0,.37,0,1.15,.25,3.19)
 // Exterior panels are extruded in their own planes. The same outlines cut the
 // apertures, rubber gaskets and glazing, so the glass stays flush at the corners.
 const enamel=solid(0xf2f1e9),rim=solid(0x36383a),chrome=solid(0xbabec2)
 chrome.metalness=.62;chrome.roughness=.24
 const gasket=solid(0x202023),amber=solid(0xc55a12)
 const head=new T.MeshPhysicalMaterial({color:0xf7f3df,roughness:.19,metalness:.18,clearcoat:1})
 glass.color.setHex(0x304440);glass.opacity=.49;glass.side=T.DoubleSide
 paint.color.setHex(0xf1f1ee)
 function contour(points,r){
  const path=new T.Shape()
  const edge=(a,b)=>{
   const k=Math.min(.44,r/Math.hypot(a[0]-b[0],a[1]-b[1]))
   return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
  }
  points.forEach((p,i)=>{
   const start=edge(p,points[(i+points.length-1)%points.length]),end=edge(p,points[(i+1)%points.length])
   if(i)path.lineTo(...start);else path.moveTo(...start)
   path.quadraticCurveTo(...p,...end)
  })
  path.closePath();return path
 }
 function slab(parent,outline,mat,depth,x,y,z,angles=[0,0,0],hole=null){
  if(hole)outline.holes.push(hole)
  const geo=new T.ExtrudeGeometry(outline,{depth,steps:1,curveSegments:7,bevelEnabled:false})
  geo.translate(0,0,-depth/2)
  const o=mesh(parent,geo,mat,x,y,z);o.rotation.set(...angles);return o
 }
 const surround=(w,h,r)=>contour([[-w,-h],[w,-h],[w,h],[-w,h]],r)
 // Cab-over front pressing with rounded corners and a shallow belt crease.
 b(paint,0,.834,-1.016,1.47,.435,1.337,.062)
 b(paint,0,1.727,-.881,1.446,.108,1.064,.052)
 b(paint,0,1.683,-.885,1.463,.029,1.07,.014)
 const glassTilt=[.382,0,0]
 slab(car,surround(.712,.386,.105),paint,.059,0,1.368,-1.54,glassTilt,surround(.671,.347,.083))
 slab(car,surround(.676,.354,.083),gasket,.029,0,1.368,-1.568,glassTilt,surround(.655,.334,.067))
 slab(car,surround(.658,.336,.066),glass,.008,0,1.368,-1.57,glassTilt)
 // Slotted front bumper and centred raised emblem.
 b(black,0,.455,-1.542,1.485,.353,.364,.074)
 b(black,0,.296,-1.548,1.43,.072,.327,.032)
 b(black,0,.467,-1.726,1.055,.19,.021)
 for(const y of [.405,.482,.555])b(rubber,0,y,-1.743,1.015,.026,.023)
 label(car,'ACTY',.267,.479,-1.761,.326,.165,'#f4f4f4','#292a2d',pi)
 slab(car,surround(.055,.067,.021),chrome,.012,0,.746,-1.695,[0,0,0],surround(.044,.055,.012))
 b(black,0,.746,-1.689,.095,.116,.009)
 for(const s of [-1,1])b(chrome,.029*s,.746,-1.704,.012,.1,.008).rotation.z=-s*.105
 b(chrome,0,.741,-1.704,.062,.014,.009)
 b(0xbec1bd,0,.929,-1.686,1.356,.006,.006)
 b(paint,0,.934,-1.689,1.35,.006,.005)
 b(black,0,1.717,-.278,1.434,.027,.04)
 const sideWindow=(pad)=>contour([[-1.584+pad,1.078+pad],[-.505-pad,1.078+pad],[-.535-pad,1.651-pad],[-1.352+pad,1.651-pad]],.061)
 for(const s of [-1,1]){
  const side=[0,-pi/2,0]
  const profile=contour([[-1.676,1.013],[-.362,1.013],[-.404,1.694],[-1.406,1.694]],.064)
  slab(car,profile,paint,.059,.696*s,0,0,side,sideWindow(0))
  slab(car,sideWindow(-.006),gasket,.022,.71*s,0,0,side,sideWindow(.023))
  slab(car,sideWindow(.018),glass,.005,.708*s,0,0,side)
  // Front wheel opening, continuous lower sill and rear seam of door.
  const arch=new T.Shape()
  arch.moveTo(-1.648,.664);arch.lineTo(-.37,.664);arch.lineTo(-.37,.296);arch.lineTo(-.804,.296)
  arch.bezierCurveTo(-.869,.612,-.949,.63,-1.178,.63)
  arch.bezierCurveTo(-1.453,.63,-1.51,.586,-1.55,.3)
  arch.lineTo(-1.648,.3);arch.closePath()
  slab(car,arch,paint,.107,.674*s,0,0,side)
  b(trim,.735*s,.835,-.422,.009,.423,.009)
  b(0xb5b6b3,.735*s,.929,-1.02,.007,.007,1.175)
  b(0xb1b4b1,.735*s,.665,-1.021,.009,.008,1.152)
  b(black,.743*s,.815,-.54,.023,.167,.102,.012)
  b(trim,.756*s,.844,-.54,.017,.043,.079,.006)
  b(black,.756*s,.811,-.54,.018,.014,.089)
  // Upright mirrors on short swept stems.
  rod([s*.721,1.099,-1.515],[s*.857,1.144,-1.492],.017,black)
  b(black,.862*s,1.215,-1.493,.141,.225,.083,.039).rotation.y=s*.19
  b(steel,.87*s,1.217,-1.45,.116,.194,.013).rotation.y=s*.19
  function lampPanel(parent,mat,edge,low,high,z){
   const pts=[[edge,low],[.692,low],[.692,high],[edge+.069,high],[edge,high-.064]]
   slab(parent,contour(pts.map(([x,y])=>[x*s,y]),.023),mat,.016,0,0,z)
  }
  lampPanel(car,steel,.341,.641,.867,-1.685)
  lampPanel(car,head,.356,.716,.85,-1.698)
  b(amber,.526*s,.681,-1.701,.326,.052,.024)
  b(lens,.674*s,.783,-1.71,.048,.126,.018)
  for(let j=0;j<8;j++)b(enamel,s*(.398+j*.029),.777,-1.709,.004,.103,.005)
  b(black,.707*s,1.083,.648,.067,.024,1.985)
  for(const pos of [-.188,.235,.815,1.377]){
   rod([s*.748,1.054,pos],[s*.774,1.01,pos],.009,steel)
   rod([s*.774,1.01,pos],[s*.764,1.01,pos+.036],.009,steel)
  }
  b(trim,.556*s,.465,.178,.311,.289,.684)
  b(steel,.713*s,.532,.178,.018,.054,.194)
  b(black,.715*s,.53,.178,.029,.028,.123)
  b(paint,.691*s,.565,1.052,.081,.108,.782)
 }
 b(paint,0,.687,.672,1.47,.095,2.026)
 b(steel,0,.746,.672,1.37,.035,1.9)
 for(let i=-5;i<=5;i++)b(paint,i*.117,.767,.66,.04,.012,1.77)
 b(paint,0,.905,1.658,1.47,.352,.07)
 b(black,0,.524,1.604,1.425,.2,.114)
 label(car,'H O N D A',0,.922,1.695,.64,.116,'#263440','#eef0ed')
 label(car,'04-12',0,.511,1.666,.32,.155,'#161a23','#ffcf46')
 b(paint,0,1.688,-.274,1.48,.046,.055)
 for(const s of [-1,1]){
  b(paint,.702*s,.906,.636,.067,.354,1.97)
  b(paint,.741*s,1.066,.636,.028,.04,1.991)
  b(steel,.738*s,.82,.636,.01,.017,1.793)
  b(paint,.699*s,1.218,-.28,.055,.94,.055)
  b(paint,.52*s,1.342,-.28,.024,.692,.034)
  b(brake,.541*s,.531,1.668,.21,.108,.028)
  b(0xff9133,.66*s,.531,1.668,.068,.108,.028)
  b(black,.592*s,.285,1.399,.209,.317,.027)
  b(steel,.664*s,.953,1.703,.056,.174,.027)
  b(black,.664*s,.987,1.722,.079,.032,.039)
  b(0x861920,.437*s,.517,1.676,.053,.09,.019)
  b(0xd6d5ce,.371*s,.517,1.676,.072,.09,.019)
  for(const y of [.87,1.007])b(paint,.739*s,y,.638,.019,.039,1.8)
  for(const z of [-.249,.638,1.537])b(steel,.748*s,.757,z,.032,.047,.116)
  for(const z of [-1.178,1.049]){
   const pivot=new T.Group(),wheel=new T.Group()
   pivot.position.set(s*.633,.291,z);visual.add(pivot);pivot.add(wheel)
   wheels.push({pivot,wheel,front:z<0,s})
   const ring=(r,l,x,m)=>{mesh(wheel,new T.CylinderGeometry(r,r,l,32),m,x*s,0,0).rotation.z=pi/2}
   ring(.266,.172,0,rubber);ring(.184,.184,0,rim);ring(.147,.19,0,rim);ring(.065,.217,0,rim)
   for(const [r,t,x,m] of [[.235,.055,-.038,rubber],[.235,.055,.038,rubber],[.203,.006,.086,black],[.166,.012,.094,steel],[.12,.007,.097,steel]]){
    mesh(wheel,new T.TorusGeometry(r,t,10,40),m,s*x,0,0).rotation.y=pi/2
   }
   for(let i=0;i<4;i++)mesh(wheel,new T.CylinderGeometry(.011,.011,.018,6),trim,s*.114,.044*Math.cos(i*pi/2),.044*Math.sin(i*pi/2)).rotation.z=pi/2
   for(let i=0;i<8;i++)mesh(wheel,new T.CylinderGeometry(.022,.022,.01,8),black,s*.099,.108*Math.cos(i*pi/4),.108*Math.sin(i*pi/4)).rotation.z=pi/2
   shadow(visual,.64,1.02,.633*s,z)
  }
 }
 return {car:root,visual,body:car,wheels,cargo,brake,paint,glass,steel,lens}
}
export function streetScene(photo){
 const world=new T.Group(),blocks=[],lit=[]
 const add=(col,x,y,z,w,h,d,rot=0)=>blocks.push([col,x,y,z,w,h,d,rot])
 let seed=45
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const {road,poster,face,stop,glow}=streetscape(world,photo,random)
 const plane=mesh(world,new T.PlaneGeometry(280,280),road,0,0,10)
 road.map.repeat.set(67.2,67.2)
 plane.rotation.x=-pi/2;plane.receiveShadow=true
 const curb=0xb4aca1,ink=0x232939
 // Convert shared collision geometry to the shelter's local axes.
 for(const p of pavement.slice(1)){
  add(curb,-p.x,p.h/2,20-p.z,p.w,p.h,p.d)
  if(p.w===30){
   for(let i=-14;i<=14;i+=2)add(0x847f79,-p.x+i,.151,20-p.z,.014,.003,20)
   for(let i=-9;i<=9;i+=2)add(0x847f79,-p.x,.151,20-p.z+i,30,.003,.014)
  }
 }
 for(const o of objects){
  const x=-o.x,z=20-o.z
  if(o.kind==='lamp'){
   const dir=Math.sign(z-10-52*Math.floor((z-10)/52)-26)
   add(ink,x,2.68,z,.105,5.26,.105)
   add(ink,x,5.3,z+dir*.75,.115,.11,1.66)
   lit.push([x,5.22,z+dir*1.5,.415,.082,.7])
   add(ink,x,.355,z,.24,.49,.24)
  }
  if(o.kind==='hydrant'){
   add(0x913529,x,.52,z,.246,.74,.246)
   add(0xc4462b,x,.803,z,.345,.084,.345)
   add(0xb37c41,x,.58,z,.41,.127,.156)
  }
  if(o.kind==='edge'){
   add(0x635452,x,7,z,o.w,14,o.d)
   const vertical=o.w===8
   for(let j=-116;j<=116;j+=4){
    const a=vertical?x-Math.sign(x)*4.05:j,b=vertical?10+j:z-Math.sign(z-10)*4.05
    add(0x9c9082,a,7,b,vertical?.25:.39,14,vertical?.39:.25)
    for(let k=0;k<4;k++)add(0x37424a,a+(vertical?0:2),2.1+k*3.19,b+(vertical?2:0),vertical?.15:2.61,2,vertical?2.61:.15)
    if(j%16===-4||j%16===12)add(0x736462,a+(vertical?3*Math.sign(x):0),16,b+(vertical?0:3*Math.sign(z-10)),vertical?4:11,32,vertical?11:4)
   }
  }
 }
 // Broken centre lines, lane dividers and crosswalks leave the intersections clear.
 for(const axis of streets)for(const section of [-78,-26,26,78]){
  for(let k=-12;k<=12;k+=4){
   if(axis!==0||Math.abs(section+k)>11)add(0xe4bc65,section+k,.006,10+axis,2.5,.008,.12)
   if(Math.abs(k)<10)add(0xe4bc65,axis,.006,10+section+k,.12,.008,2.5)
   for(const s of [-1,1]){
    add(0xece6d8,section+k,.005,10+axis+s*9,1.83,.006,.117)
    if(Math.abs(k)<10)add(0xece6d8,axis+s*5.8,.005,10+section+k,.117,.006,1.83)
   }
  }
  for(let k=-10;k<=10;k++){
   add(0xdad7ce,section+16.7,.006,10+axis+1.47*k,2.34,.007,.53)
   if(Math.abs(k)<8)add(0xdad7ce,axis+1.41*k,.006,10+section+11.7,.53,.007,2.31)
  }
 }
 // Central pedestrian island with the glass bus shelter.
 add(curb,0,.08,10,20,.16,9)
 for(const side of [-1,1]){
  for(let i=-9;i<10;i++)add(0x7c7573,i,.162,10+4.41*side,.009,.004,.18)
  if(side>0)for(let j=-12;j<=12;j++)add(0xdedbd5,j*.8,.007,10+5.1*side,.56,.008,.175)
 }
 for(const lot of district){
 const levels=3+Math.floor(random()*5),h=levels*3.25
 const hue=[0x70696d,0x85838b,0x895d54,0xb6aa9c,0x9b8875,0x745956][Math.floor(random()*6)]
 add(hue,-lot.x,h/2,20-lot.z,22.5,h,12)
 add(ink,-lot.x,h+.06,20-lot.z,22.72,.19,12.23)
 add(0x6d7373,-lot.x+4,h+.82,20-lot.z,4,1.51,3.2)
 for(let side=0;side<4;side++){
  const s=side%2?1:-1,flip=side>1
  for(let i=0;i<(flip?2:3);i++){
   const scale=flip?.8:1
   const local=(col,a,y,b,w,ht,d,light=false)=>{
    let u=((i-(flip?.5:1))*7.5+a)*scale,v=s*((flip?11.25:6)-b)
    ;(light?lit:blocks).push([col,-lot.x+(flip?v:u),y,20-lot.z+(flip?u:v),flip?d:w*scale,ht,flip?w*scale:d].slice(light?1:0))
   }
   for(let k=1;k<levels;k++)local(0x655b59,0,k*3.25,-.025,7.46,.102,.14)

   local(ink,0,1.46,0,6.88,2.86,.19)
   const trim=[0x423437,0x475353,0x61443b,0x393a42,0x34413c][(i+4+side)%5]
   const canopy=(i+side)%3!==0
   local(trim,0,3.04,-.33,7.2,.27,canopy?1.27:.51)
   if(canopy)local(trim,0,2.868,-.89,7.22,.204,.114)
   for(const u of [-3.54,3.54]){
    local(curb,u,1.48,-.16,.32,2.92,.427)
    local(0x645857,u,.363,-.16,.404,.522,.525)
   }
   local(0x433b39,3.39,h/2,-.154,.091,h,.138)
   for(const a of [-2.37,0,2.37]){
    const door=(i+side)%2?a===0:a===-2.37
    local(0x313038,a,1.483,-.19,2.269,2.774,.107)
    local([0x4e5357,0x525054,0x645658,0x40474b][Math.floor(random()*4)],a,1.46,-.252,door?1.58:2.18,2.57,.033)
    local(0xaaa29b,a,2.255,-.28,2.19,.043,.046)
    if(door){
     local(0x332d2c,a,1.12,-.281,.084,2.19,.051)
     local(0xaba8a5,a+.121,1.22,-.34,.029,.44,.064)
    }else{
     for(let m=0;m<6;m++)local(0x636363,a,.61+m*.136,-.279,2.132,.025,.034)
     local(0xa29c90,a,.308,-.28,2.229,.23,.188)
    }
   }
   for(let j=1;j<levels;j++)for(const a of [-2.37,0,2.37]){
    local(0xac9f91,a,2.772+j*3.25,-.066,1.935,.153,.203)
    local(0x253447,a,1.6+j*3.25,-.111,1.77,2.18,.08)
    local([0x888789,0x616573,0x8c8989,0x474955][Math.floor(random()*4)],a,1.6+j*3.25,-.171,1.56,1.96,.05,random()<.12)
    local(curb,a,1.97+j*3.25,-.215,1.67,.06,.05)
    local(0xbdb6af,a,1.6+j*3.25,-.211,.046,2,.046)
    local(curb,a,.491+j*3.25,-.216,1.92,.095,.255)
   }
  }
 }
 }
 // Vary the masonry and window reflections in world space across the instanced facades.
 const architecture=solid(0xffffff)
 architecture.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 facade;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfacade=(instanceMatrix*vec4(position,1.)).xyz;')
  shader.fragmentShader='varying vec3 facade;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 wall=abs(mod(facade.xz-vec2(0.,10.),52.)-26.);
    if(wall.x<11.69&&wall.y<6.44&&facade.y>.2){
     float dist=wall.x>11.2?11.25-wall.x:6.-wall.y;
     float u=wall.x>11.2?facade.z:facade.x;
     vec2 tile=vec2(u*3.95,facade.y*11.);
     tile.x+=.5*mod(floor(tile.y),2.);
     float variation=fract(sin(dot(floor(tile),vec2(47.27,19.87)))*2145.);
     float edge=step(.909,fract(tile.y))+step(.966,fract(tile.x));
     if(dist>=-.01){
       diffuseColor.rgb*=.81+.31*variation+.16*edge;
     }else if(dist<-.13&&dist>-.27){
       diffuseColor.rgb*=.76+.24*smoothstep(-.05,.12,sin(u*2.8+facade.y*.1));
       diffuseColor.rgb+=vec3(.043,.049,.058)*smoothstep(.1,.6,fract(facade.y/3.25));
     }
    }
  `)
 }
 const bulbs=new T.MeshBasicMaterial({color:0xffdfaf})
 for(const [list,material] of [[blocks,architecture],[lit,bulbs]]){
  const m=new T.InstancedMesh(cube,material,list.length),tmp=new T.Object3D()
  list.forEach((row,i)=>{
   const [x,y,z,w,h,d]=list===lit?row:row.slice(1)
   tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix)
   if(list===blocks)m.setColorAt(i,new T.Color(row[0]))
  })
  m.receiveShadow=true;world.add(m)
 }
 world.rotation.y=Math.PI;world.position.z=20;return {world,poster,bulbs,face,stop,glow,road}
}
