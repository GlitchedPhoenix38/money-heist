import {Group,Mesh,MeshBasicMaterial,TorusGeometry,CylinderGeometry,BufferGeometry,Line,LineBasicMaterial,Vector3} from 'three'
import {observatoryStations} from '../interactions/observatory-link.js'
// Bounded world-space optical pillars and a visible link; no collision edits.
export function observatoryView(scene){
 const root=new Group(),ringGeo=new TorusGeometry(.36,.032,8,30),pillarGeo=new CylinderGeometry(.045,.045,1.35,10)
 const parts=observatoryStations.map(s=>{
   const group=new Group(),ring=new Mesh(ringGeo,new MeshBasicMaterial({color:0x99dcf4})),pillar=new Mesh(pillarGeo,new MeshBasicMaterial({color:0x99dcf4,transparent:true,opacity:.45,depthWrite:false}))
   group.position.fromArray(s.at);ring.position.y=1.32;ring.rotation.y=Math.PI/2;pillar.position.y=.675;group.add(ring,pillar);root.add(group);return {group,ring,pillar}
 })
 const endpoints=observatoryStations.map(s=>new Vector3(...s.at).add(new Vector3(0,1.3,0)))
 const line=new Line(new BufferGeometry().setFromPoints(endpoints),new LineBasicMaterial({color:0xffce82,transparent:true,opacity:.85}))
 root.add(line);scene.add(root);root.visible=false
 return {root,update(s){
   if(!s||s.done){this.hide();return}
   root.visible=true;const color=s.choice==='sky'?0xb9c9ff:0x7cf0ce
   parts.forEach((p,i)=>{p.group.visible=true;p.ring.material.color.setHex(i===s.index?0xffce82:color);p.pillar.material.color.setHex(color);p.pillar.material.opacity=i===s.index?.75:i<s.index?.45:.16;p.ring.scale.setScalar(i===s.index?1.2:.85)})
   line.visible=s.index>0;line.material.color.setHex(color)
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const p of parts){p.ring.material.dispose();p.pillar.material.dispose()}line.geometry.dispose();line.material.dispose();ringGeo.dispose();pillarGeo.dispose();root.clear()}}
}
