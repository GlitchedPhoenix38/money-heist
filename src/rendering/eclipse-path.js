import {Group,Mesh,MeshBasicMaterial,BoxGeometry,OctahedronGeometry,Vector3} from 'three'
export function eclipsePathView(scene){
 const root=new Group(),bar=new BoxGeometry(1,.035,1),gem=new OctahedronGeometry(.22),parts=[]
 for(let i=0;i<2;i++){
   const strip=new Mesh(bar,new MeshBasicMaterial({color:0xffd187,transparent:true,opacity:.7,depthWrite:false}))
   const guide=new Mesh(gem,new MeshBasicMaterial({color:0xffd187}));root.add(strip,guide);parts.push({strip,guide})
 }
 scene.add(root);root.visible=false
 return {root,update(s){
   root.visible=!!s&&!s.done;if(!root.visible)return
   const color=s.lane===0?0xffd187:0xb1a2ff
   parts.forEach(({strip,guide},i)=>{
     const a=new Vector3(...s.route[i]),b=new Vector3(...s.route[i+1]),d=b.clone().sub(a)
     strip.position.copy(a).addScaledVector(d,.5);strip.position.y+=.065;strip.scale.set(1.05,1,d.length());strip.rotation.y=Math.atan2(d.x,d.z)
     strip.material.color.setHex(color);strip.material.opacity=s.armed&&i+1<s.next ? .25 : .72
     guide.position.copy(b);guide.position.y+=.65;guide.material.color.setHex(color);guide.visible=s.armed&&i+1===s.next
   })
 },hide(){root.visible=false},dispose(){this.hide();root.removeFromParent();for(const p of parts){p.strip.material.dispose();p.guide.material.dispose()}bar.dispose();gem.dispose();root.clear()}}
}
