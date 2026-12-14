import * as T from './three.js'
export function coinLocations(){
 const result=[]
 const add=(x,z)=>result.push({x,z,cool:0})
 for(const road of [-104,-52,0,52,104])for(const section of [-78,-26,26,78]){
  for(const offset of [-8,8]){
   add(section+offset,road+10+(section<0?-10:10))
   add(road-5,section+10+offset)
  }
 }
 return result
}
export function coinView(root,body,game){
 const gold=new T.MeshStandardMaterial({color:0xffb321,metalness:.42,roughness:.31,emissive:0x6a3100})
 const rim=new T.MeshBasicMaterial({color:0xffe47c}),mark=new T.MeshBasicMaterial({color:0x9d4903})
 const disk=new T.CylinderGeometry(1,1,.39,32)
 const edge=new T.TorusGeometry(.85,.06,6,32)
 const badge=new T.CylinderGeometry(.54,.54,.44,3)
 const pieces=[disk,edge,badge],mats=[gold,rim,mark]
 const temp=new T.Object3D(),local=new T.Object3D()
 function set(parent,n){
  return pieces.map((g,i)=>{
   const m=new T.InstancedMesh(g,mats[i],n)
   m.frustumCulled=false;parent.add(m);return m
  })
 }
 const street=set(root,game.coins.length),bed=set(body,15)
 function place(list,x,y,z,size,spin=0,upright=false){
  temp.position.set(x,y,z);temp.scale.setScalar(size)
  temp.rotation.set(upright?Math.PI/2:0,spin,0,'YXZ');temp.updateMatrix()
  list.forEach((m,i)=>{
   local.position.set(0,i===1?.205:0,0);local.rotation.set(i===1?Math.PI/2:0,0,0)
   local.updateMatrix();local.matrix.premultiply(temp.matrix)
   m.setMatrixAt(m.count++,local.matrix)
  })
 }
 return ()=>{
  for(const m of [...street,...bed])m.count=0
  const h=game.h
  for(const [i,b] of game.coins.entries())if(!b.cool&&h.coins<15){
   place(street,b.x,1+.15*Math.sin(3*game.time+i),b.z,.69,game.time*2+i,true)
  }
  const lift=h.crates?.43*(.7+.3*h.crates/350):0
  for(let i=0;i<h.coins;i++){
   const j=i%3
   place(bed,(j===0?0:j===1?-.417:.417),.831+lift+Math.floor(i/3)*.084,1.01,.207)
  }
  for(const m of [...street,...bed]){m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}
 }
}
