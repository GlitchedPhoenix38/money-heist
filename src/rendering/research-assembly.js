import {Group,Mesh,MeshBasicMaterial,TorusGeometry,OctahedronGeometry,BoxGeometry,Vector3} from 'three'
import {assemblyParts,assemblyCenter} from '../interactions/research-assembly.js'
export function researchAssemblyView(scene){
 const root=new Group(),prism=new OctahedronGeometry(.31),frame=new TorusGeometry(.36,.065,8,4),baseGeo=new BoxGeometry(.85,.08,.85)
 const parts=assemblyParts.map((s,i)=>new Mesh(i?frame:prism,new MeshBasicMaterial({color:s.color})))
 const base=new Mesh(baseGeo,new MeshBasicMaterial({color:0x79928f}))
 base.position.fromArray(assemblyCenter);base.position.y+=.14;root.add(base,...parts);scene.add(root);root.visible=false
 return {root,update(s,p){
   root.visible=!!s
   if(!s)return
   parts.forEach((m,i)=>{
     const built=i<s.index||s.done
     if(built){m.position.fromArray(assemblyCenter);m.position.y+=i===0?1.05:1.5;m.rotation.set(i?0:Math.PI/5,Math.PI/4,0)}
     else if(i===s.index&&s.carrying){m.position.copy(p).add(new Vector3(0,1.8,0));m.rotation.set(0,0,0)}
     else{m.position.fromArray(assemblyParts[i].at);m.position.y+=.9;m.rotation.set(0,0,0)}
   })
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const m of [base,...parts])m.material.dispose();prism.dispose();frame.dispose();baseGeo.dispose();root.clear()}}
}
