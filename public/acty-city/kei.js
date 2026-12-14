import {coinView} from './coins.js'
import {Powers} from './powers.js'
import {effectsView} from './effects.js'
import {Traffic} from './traffic.js'
import {trafficView} from './traffic-view.js'
import {inside,heightAt} from './city.js'
import {Hull} from './drive.js'
import * as T from './three.js'; import {acty,streetScene} from './acty.js?v=9'
// Coordinates in the original 1834 × 1296 photograph.
export function makeTruck(photo) {
  const layer=(w,h)=>{
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    return c.getContext('2d')
  }
  // Reuse the out-of-focus storefront across the street behind the cab.
  const street=layer(300,280)
  street.filter='blur(6px) brightness(.81)'
  street.drawImage(photo,1587,411,246,318,-12,-12,333,292)
  street.filter='none'
  const feather=street.createLinearGradient(0,0,40,0)
  feather.addColorStop(0,'transparent');feather.addColorStop(1,'black')
  street.globalCompositeOperation='destination-in'
  street.fillStyle=feather;street.fillRect(0,0,300,280)
  const openings=new Path2D('M0 432H160L163 755H0Z M540 432H552L554 755H540Z M556 484L753 481V755H557Z M757 481L936 478L937 755H758Z M1524 475H1559V755H1526Z M1583 429H1834V755H1583Z')
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const embedded=new URLSearchParams(location.search).has('site')
 const width=embedded?Math.min(1280,Math.max(640,Math.round(innerWidth*Math.min(devicePixelRatio,2)))):1650
 renderer.setSize(width,Math.round(width*1296/1834),false)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1834/1296,.06,130)
 const {car,visual,body,wheels,cargo,brake,paint,glass,steel,lens}=acty(),{world,poster,bulbs,face,stop,glow,road}=streetScene(photo)
 const sky=new T.Color(),sun=new T.DirectionalLight(0xffefd6,2),ambient=new T.HemisphereLight(0xfffaff,0xcbbcb2,1)
 sun.position.set(-12,21,19)
 sun.castShadow=true;sun.target.position.set(0,0,10);scene.add(sun.target)
 Object.assign(sun.shadow.camera,{left:-27,right:27,top:23,bottom:-23,near:.5,far:75})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(embedded?1024:2048,embedded?1024:2048);sun.shadow.normalBias=.023;sun.shadow.bias=-.00025
 car.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.castShadow=true;m.receiveShadow=true}})
 scene.add(car,world,sun,ambient)
 const fog=new T.FogExp2(sky,.02)
 const keys=new Set(),pi=Math.PI,h=new Hull()
 let last,view=3,orbit=.77,height=2.53,lag=h.yaw,zoom=0,accumulator=0
 const sparks=new T.Group()
 for(let i=0;i<28;i++){
  const spark=new T.Mesh(new T.SphereGeometry(.021,4,3),new T.MeshBasicMaterial({color:i%2?0xffab29:0xfff3b5}))
  sparks.add(spark)
 }
 scene.add(sparks)
 // Capture the local street for glass and paint reflections, excluding the Acty.
 const env=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.1,95,env)
 probe.position.set(-4.95,1.45,0);scene.background=new T.Color(0xdfebff);car.visible=false
 probe.update(renderer,scene);car.visible=true
 for(const m of [paint,glass,steel,lens]){m.envMap=env.texture;m.envMapIntensity=m===glass?1.2:.48}
 const traffic=new Traffic(),drawTraffic=trafficView(scene,traffic,env.texture)
 h.traffic=traffic
 const game=new Powers(h,traffic),fx=effectsView(scene,game,camera)
 const drawCoins=coinView(fx.root,body,game)
 game.pursuit=true
 h.game=traffic.game=game
 game.visible=p=>fx.visible(p)
 let padNeutral=true
 const park=()=>{
  keys.clear();h.parked=true;view=3;padNeutral=false
  lag=h.yaw;orbit=0;zoom=0;manualOrbit=lookTime=0;distance=5.15;height=2.53
 }
 h.x=-5.9
 game.onSpawn=park
 const reset=()=>{keys.clear();game.respawn()}
 const held=(a,b)=>keys.has(a)||keys.has(b)
 let manualOrbit=0,lookTime=0,distance=5.15
 let oldPad=[]
 park()
 function controls(){
  const pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.mapping==='standard')
  const axis=pad?.axes[0]||0,analog= Math.abs(axis)<.13?0:-Math.sign(axis)*(Math.abs(axis)-.13)/.87
  const button=i=>pad?.buttons[i]?.value||0
  const gas=Math.max(+held('KeyW','ArrowUp'),button(7)),brake=Math.max(+held('KeyS','ArrowDown'),button(6))
  const turn=(+held('KeyA','ArrowLeft')-held('KeyD','ArrowRight'))||analog
  const hand=keys.has('Space')||button(5)>.4
  for(const [i,k] of [[0,'KeyR'],[2,'KeyC'],[4,'KeyF']]){
   if(button(i)>.5&&!oldPad[i])action(k)
   oldPad[i]=button(i)>.5
  }
  const padDrive=Math.abs(analog)>0||button(7)>.08||button(6)>.08||button(5)>.4
  if(!padDrive)padNeutral=true
  if(h.parked&&padDrive&&!padNeutral)return {}
  if(!h.dead&&(gas>.08||brake>.08||turn||hand)){
   if(h.parked){h.parked=false;h.safe=3;view=0}
   else if(view===3||view===2)view=0
   h.auto=false
  }
  return {gas,brake,turn,hand}
 }
 function action(code){
  switch(code){
   case 'KeyF':game.pending=true;break
   case 'KeyC':view=(view+1)%4;break
   case 'KeyR':reset();break
   case 'KeyL':h.payload=h.crates?0:350;break
   case 'KeyM':h.manual=!h.manual;break
   case 'KeyQ':case 'KeyE':h.manual=true;h.shift(T.MathUtils.clamp(h.gear+(code==='KeyE'?1:-1),1,5));break
  }
 }
 return {
  reset,stop(){keys.clear();h.stop()},
  toggle(){if(h.auto)h.stop();else{reset();if(!h.dead){h.parked=false;view=0;h.auto=true;h.x=-4.95;h.z=4.4}}return h.auto},
  key(code,down){if(down){if(h.dead&&code!=='KeyR')return;if(h.parked&&/^(Arrow|Key[WASD]|Space)/.test(code)){h.parked=false;h.safe=3;view=0}keys.add(code);action(code)}else keys.delete(code)},
  orbit(dx){manualOrbit-=dx*.009;lookTime=3},
  zoom(delta){distance=T.MathUtils.clamp(distance+delta*.004,3.58,7.25)},
  camera(){action('KeyC');return view},
  load(kg){h.payload=T.MathUtils.clamp(kg,0,350)},
  hit(u,v){if(view===3&&h.parked)return u>550&&u<1030&&v>488&&v<873;return view===2&&Math.abs(u-835-(h.parked?0:h.x+4.95)*145)<230&&v>470&&v<730},
  render(g,t,d,l,cloud,mist,rain){
   const dt=Math.min(.15,t-(last??t));last=t
   const input=controls()
   accumulator+=dt
   while(accumulator>=1/120){traffic.step(h,1/120,input);accumulator-=1/120}
   const {x,z,yaw,auto,steer,fwd:speed}=h
   const floor=heightAt(x,z)
   const shadowX=view===3?0:x,shadowZ=view===3?10:z
   sun.position.set(shadowX-12,21,shadowZ+9);sun.target.position.set(shadowX,0,shadowZ)
   car.visible=!h.dead
   paint.color.setHex(h.hp<30?0x88786c:h.hp<60?0xbdb6aa:0xf1f1ee)
   car.position.set(view===2?(h.parked?0:x+4.95):x,0,view===2&&h.parked?0:z);car.rotation.y=yaw
   visual.rotation.y=h.slip
   body.position.y=(h.y-.22)/visual.scale.y
   body.rotation.set(h.pitch+h.dive,0,h.roll+h.bank,'YXZ')
   cargo.visible=h.crates>0;cargo.scale.y=.7+.3*h.crates/350;cargo.position.y=.77*(1-cargo.scale.y)
   brake.emissiveIntensity=h.braking?2.6:.09
   wheels.forEach(({wheel,pivot,front},i)=>{
    pivot.position.y=.291+Math.max(h.heights[i],h.y-.4)/visual.scale.y
    pivot.rotation.y=front?h.steer:0
    wheel.rotation.x=h.spin
   })
   for(const obj of visual.children)if(obj.material?.transparent&&obj.geometry.type==='PlaneGeometry'){
    const worldPoint=obj.getWorldPosition(new T.Vector3())
    obj.position.y=.012+heightAt(worldPoint.x,worldPoint.z)/visual.scale.y
   }
   sparks.visible=view!==2
   sparks.children.forEach((m,i)=>{const p=h.sparks[i];m.visible=!!p;if(p)m.position.set(p.x,p.y,p.z)})
   zoom=T.MathUtils.damp(zoom,h.boost?Math.min(7,3+h.chain*1.35):0,5,dt)
   lag+=Math.atan2(Math.sin(yaw-lag),Math.cos(yaw-lag))*(1-Math.exp(-5.3*dt))
   drawTraffic(view,d,h.parked)
   const photoMode=view===2
   world.visible=!photoMode
   sky.set(0x142639).lerp(new T.Color(0xd8dce1),d).lerp(new T.Color(0x9096a1),cloud*.64+mist*.34)
   scene.background=photoMode?null:sky;scene.fog=photoMode?null:fog
   fog.color.copy(sky);fog.density=.009+mist*.084
   ambient.intensity=photoMode?2:.64+1.47*d
   sun.intensity=photoMode?1.6:.38+2.04*d*(1-cloud*.83)
   poster.color.setScalar(.045+l*1.08);face.color.setScalar(.11+.88*d)
   glow.intensity=l*(1-d)*3.8;road.roughness=.92-rain*.61
   const framing=Math.max(1,g.canvas.clientWidth/g.canvas.clientHeight/1.52)
   camera.fov=view===3?23*framing:photoMode?49:(view===0?46+zoom:49)*Math.min(framing,1.35);camera.updateProjectionMatrix()
   bulbs.color.set(0xffda9a).multiplyScalar(1.45-d*.75)
   camera.up.set(0,1,0)
   if(view===3){
    camera.position.set(3.86,1.505,22.83);camera.lookAt(.245,1.505,13.51)
   }else if(photoMode){
    camera.position.set(.56,.53,10.65);camera.lookAt(.56,.53,0)
   }else if(view===1){
    camera.position.set(x,64,z);camera.up.set(0,0,-1);camera.lookAt(x,0,z)
   }else{
    orbit=T.MathUtils.damp(orbit,Math.abs(speed)>.25?0:.72,2.3,dt)
    lookTime=Math.max(0,lookTime-dt)
    if(!lookTime&&Math.abs(speed)>.15)manualOrbit=T.MathUtils.damp(manualOrbit,0,4,dt)
    const angle=lag+orbit+manualOrbit,dir=T.MathUtils.clamp(speed/3,-.7,1)
    let reach=distance
    for(let r=.6;r<=distance;r+=.22){
     if(inside(x+r*Math.sin(angle),z+r*Math.cos(angle),.24)){reach=Math.max(.1,r-.35);break}
    }
    // Lift to a near overhead angle when a wall is directly behind the truck.
    const cx=x+reach*Math.sin(angle),cz=z+reach*Math.cos(angle)
    const lift=1-reach/distance
    height=T.MathUtils.damp(height,2.53+floor+lift*4.35,9,dt)
    camera.position.set(cx,Math.max(height,2.53+lift*3),cz)
    camera.up.set(-lift*Math.sin(angle),1,-lift*Math.cos(angle));camera.lookAt(x-1.36*Math.sin(lag)*dir,.83+h.y*.25,z-1.36*Math.cos(lag)*dir)
   }
   if(view===0)camera.position.y+=Math.sin(t*98)*game.shake
   drawCoins();fx.draw(view)
   if(view===3){
    // Off-axis focus split: retain street and truck behind the transparent glazing.
    stop.visible=false
    renderer.render(scene,camera)
    g.save();g.filter=h.parked?'blur(3px)':'blur(7px)';g.drawImage(renderer.domElement,-8,-8,1850,1312);g.restore()
    stop.visible=true;fx.hide()
    scene.background=null;car.visible=false;drawTraffic(2,d)
    const hidden=world.children.filter(m=>m!==stop&&!m.userData.paving)
    hidden.forEach(m=>m.visible=false)
    renderer.render(scene,camera)
    hidden.forEach(m=>m.visible=true);car.visible=true
   }else renderer.render(scene,camera)
   g.save()
   if(photoMode){g.drawImage(photo,0,0);g.clip(openings);g.drawImage(street.canvas,644,454);g.filter="blur(2px)"}
   g.drawImage(renderer.domElement,0,0,1834,1296);g.restore()
   fx.overlay(g,view)
   return {x,z,yaw,auto,view,speed,steer,h}
  }
 }
}
