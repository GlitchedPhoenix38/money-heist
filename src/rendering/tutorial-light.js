import {Group,Mesh,MeshStandardMaterial,TorusGeometry,OctahedronGeometry,CylinderGeometry} from 'three'
import {tutorialPoint} from '../interactions/first-tutorial.js'
export function tutorialLight(scene){
 const root=new Group(),standGeo=new CylinderGeometry(.32,.42,.25,16),ringGeo=new TorusGeometry(.72,.032,8,40),prismGeo=new OctahedronGeometry(.28)
 const stand=new Mesh(standGeo,new MeshStandardMaterial({color:0x667080,roughness:.62,metalness:.4})),ring=new Mesh(ringGeo,new MeshStandardMaterial({color:0xffce82,emissive:0xffce82,emissiveIntensity:.65})),crystal=new Mesh(prismGeo,new MeshStandardMaterial({color:0xffd39a,emissive:0xb06f24,emissiveIntensity:.5,metalness:.25,roughness:.25}))
 root.position.fromArray(tutorialPoint);stand.position.y=.125;ring.rotation.x=-Math.PI/2;ring.position.y=.045;crystal.position.y=.92;root.add(stand,ring,crystal);scene.add(root);root.visible=false
 return {root,update(step){
   root.visible=true;const active=step>=3
   ring.material.color.setHex(active?0x83e8bf:0xffce82);ring.material.emissive.setHex(active?0x83e8bf:0xffce82)
   crystal.material.emissive.setHex(active?0x369c79:0xb06f24)
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const m of [stand,ring,crystal]){m.material.dispose();m.geometry.dispose()}root.clear()}}
}
