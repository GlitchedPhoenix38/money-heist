import {Group,Mesh,MeshBasicMaterial,OctahedronGeometry,TorusGeometry,Vector3} from 'three'
// Carriage-relative memory light, displayed on either side of the path.
export function rideMemory(scene){
 const root=new Group(),ring=new Mesh(new TorusGeometry(.46,.035,8,28),new MeshBasicMaterial({color:0x7be1ed}))
 const shard=new Mesh(new OctahedronGeometry(.31),new MeshBasicMaterial({color:0x7be1ed}))
 root.add(ring,shard);scene.add(root);root.visible=false
 const axis=new Vector3(),right=new Vector3()
 return {root,update(tram,plan,s,still=false){
   if(s.done||!s.ready){this.hide();return}
   axis.fromArray(plan.end).sub(new Vector3(...plan.start)).normalize();right.set(axis.z,0,-axis.x)
   root.position.copy(tram.root.position).addScaledVector(right,s.side==='right'?2.25:-2.25);root.position.y+=1.65
   root.visible=true;ring.material.color.setHex(s.color);shard.material.color.setHex(s.color);shard.scale.setScalar(.75+s.charge*.5)
   if(!still){ring.rotation.x=s.charge*Math.PI;shard.rotation.y=s.charge*2*Math.PI}else ring.rotation.x=shard.rotation.y=0
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const m of [ring,shard]){m.geometry.dispose();m.material.dispose()}root.clear()}}
}
