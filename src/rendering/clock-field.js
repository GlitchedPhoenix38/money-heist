import {Group,Mesh,MeshBasicMaterial,RingGeometry,SphereGeometry,PointLight} from 'three'
// Actual world-space visual guide with independent geometry lifetime. No
// collision, physics or save state is modified by these fictional lights.
export function clockField(scene){
 const root=new Group()
 const material=new MeshBasicMaterial({color:0xffc578,transparent:true,opacity:.82,depthWrite:false})
 const ring=new Mesh(new RingGeometry(.91,1,64),material)
 ring.rotation.x=-Math.PI/2;ring.position.y=.04
 const fillMaterial=new MeshBasicMaterial({color:0xffc578,transparent:true,opacity:.12,depthWrite:false})
 const fill=new Mesh(new RingGeometry(0,.91,64),fillMaterial);fill.rotation.x=-Math.PI/2
 const orbMaterial=new MeshBasicMaterial({color:0xffc578})
 const orb=new Mesh(new SphereGeometry(.12,12,8),orbMaterial);orb.position.y=.55
 const lamp=new PointLight(0xffc578,0,5)
 lamp.position.y=.55;root.add(fill,ring,orb,lamp);scene.add(root);root.visible=false
 return {
   root,update(s,fx=1){
     if(!s||s.done){this.hide();return}
     root.visible=true;root.position.fromArray(s.at);ring.scale.setScalar(s.radius);fill.scale.setScalar(s.radius)
     material.color.setHex(s.color);fillMaterial.color.setHex(s.color);orbMaterial.color.setHex(s.color);lamp.color.setHex(s.color)
     fillMaterial.opacity=.1+s.charge*.22;orb.scale.setScalar(.7+s.charge*.8);lamp.intensity=fx===0?0:5+8*s.charge
   },
   hide(){root.visible=false;lamp.intensity=0},
   dispose(){this.hide();root.removeFromParent();for(const m of [ring,fill,orb]){m.geometry.dispose();m.material.dispose()}root.clear()}
 }
}
