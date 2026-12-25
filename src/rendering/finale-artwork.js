import {Group,Mesh,MeshBasicMaterial,OctahedronGeometry,TorusGeometry,BoxGeometry} from 'three'
export function finaleArtworkView(scene){
 const root=new Group(),diamond=new OctahedronGeometry(.34),frame=new TorusGeometry(.34,.045,8,4),baseGeometry=new BoxGeometry(3.35,.12,.65)
 const base=new Mesh(baseGeometry,new MeshBasicMaterial({color:0x465765}));base.position.y=.15
 const parts=Array.from({length:6},()=>new Mesh(diamond,new MeshBasicMaterial({color:0xced2d6})))
 root.position.set(-35.0,-4.5,-37.5);root.rotation.y=Math.PI/2;root.add(base,...parts);scene.add(root);root.visible=false
 return {root,update(s){root.visible=!!s;if(!s)return
   parts.forEach((m,i)=>{const t=s.tiles[i];m.geometry=t.shape==='diamond'?diamond:frame;m.position.fromArray(t.offset);m.material.color.setHex(t.color);m.rotation.y=t.shape==='diamond'?Math.PI/4:0})
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const m of [base,...parts])m.material.dispose();diamond.dispose();frame.dispose();baseGeometry.dispose();root.clear()}}
}
