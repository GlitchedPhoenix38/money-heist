import {Group,Mesh,MeshBasicMaterial,BoxGeometry,OctahedronGeometry,Vector3,BufferGeometry,Line,LineBasicMaterial} from 'three'
import {tideMemories,tideStation} from '../interactions/tide-balance.js'
export function tideBalanceView(scene){
 const root=new Group(),barGeo=new BoxGeometry(.22,1,.22),crystalGeo=new OctahedronGeometry(.32)
 const station=new Vector3(...tideStation).add(new Vector3(0,1.6,0))
 const parts=tideMemories.map(s=>{
   const g=new Group();g.position.fromArray(s.at)
   const base=new Mesh(barGeo,new MeshBasicMaterial({color:0x263f48,transparent:true,opacity:.55}));base.scale.y=1.5;base.position.y=.75
   const fill=new Mesh(barGeo,new MeshBasicMaterial({color:s.color})),crystal=new Mesh(crystalGeo,new MeshBasicMaterial({color:s.color}));crystal.position.y=1.9
   const beam=new Line(new BufferGeometry().setFromPoints([station,new Vector3(...s.at).add(new Vector3(0,1.9,0))]),new LineBasicMaterial({color:s.color,transparent:true,opacity:.7}))
   g.add(base,fill,crystal);root.add(g,beam);return {base,fill,crystal,beam}
 })
 scene.add(root);root.visible=false
 return {root,update(s){
   root.visible=!!s&&!s.done
   if(!root.visible)return
   parts.forEach((p,i)=>{const height=Math.max(.015,s.charge[i]*1.5);p.fill.scale.y=height;p.fill.position.y=height/2;p.crystal.scale.setScalar(s.surge===i?1.33:1);p.beam.visible=s.mode===3||s.mode===i+1})
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const p of parts){for(const m of [p.base,p.fill,p.crystal,p.beam])m.material.dispose();p.beam.geometry.dispose()}barGeo.dispose();crystalGeo.dispose();root.clear()}}
}
