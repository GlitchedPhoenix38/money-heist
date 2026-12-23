import {Mesh,RingGeometry,MeshBasicMaterial,DoubleSide} from 'three'
import {studyPoint} from '../interactions/sunriseStudy.js'

// A quiet fictional study cue at the existing gallery floor, never a
// collision object, mission pickup or gameplay obstacle.
export function studyMarker(scene){
 const geometry=new RingGeometry(.69,.75,48),material=new MeshBasicMaterial({
   color:0xd7af70,transparent:true,opacity:.75,side:DoubleSide,depthWrite:false
 })
 const mesh=new Mesh(geometry,material)
 mesh.rotation.x=-Math.PI/2
 mesh.position.set(studyPoint[0],studyPoint[1]+.025,studyPoint[2])
 mesh.visible=false;scene.add(mesh)
 return {update(visible,completed){
   mesh.visible=visible
   if(visible)material.color.setHex(completed?0x8fccbe:0xd7af70)
 },dispose(){scene.remove(mesh);geometry.dispose();material.dispose()}}
}
