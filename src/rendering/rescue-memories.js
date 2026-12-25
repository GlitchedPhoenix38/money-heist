import {Group,Mesh,MeshBasicMaterial,SphereGeometry,OctahedronGeometry,TorusGeometry} from 'three'
// Two non-colliding, independently visible memory entities, recognizable by
// both shape and color. No new physical bodies or weapons.
export function rescueMemories(scene){
 const root=new Group(),halo=new TorusGeometry(.37,.025,8,30)
 const memories=[new SphereGeometry(.19,14,10),new OctahedronGeometry(.23)]
 const parts=memories.map((geometry,i)=>{
   const g=new Group(),m=new Mesh(geometry,new MeshBasicMaterial({color:i?0x75dded:0xffbc76})),h=new Mesh(halo,new MeshBasicMaterial({color:i?0x75dded:0xffbc76,transparent:true,opacity:.7,depthWrite:false}))
   h.rotation.x=Math.PI/2;g.add(m,h);root.add(g);g.visible=false;return {g,m,h}
 })
 scene.add(root);root.visible=false
 return {root,update(s,still=false){
   root.visible=!!s&&!s.done
   parts.forEach((part,i)=>{
     const m=s?.memories[i];part.g.visible=!!m&&!s.done;if(!m)return
     part.g.position.fromArray(m.at);part.m.rotation.y=still?0:m.distance*.6
     part.g.scale.setScalar(s.reunion?1+.25*s.charge:1)
   })
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const p of parts){p.m.geometry.dispose();p.m.material.dispose();p.h.material.dispose()}halo.dispose();root.clear()}}
}
