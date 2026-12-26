import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {planarReflections} from '../src/rendering/planar-reflections.js'
import {cinematicProfile} from '../src/rendering/cinematic-profile.js'
import {cinematicTarget,DepthVolumePass,cinemaGrade} from '../src/rendering/cinematic-passes.js'

export async function pixelEvidence(){
   const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:false})
   renderer.setSize(192,128);document.body.append(renderer.domElement)
   const gl=renderer.getContext(),read=()=>{const bytes=new Uint8Array(192*128*4);gl.readPixels(0,0,192,128,gl.RGBA,gl.UNSIGNED_BYTE,bytes);return bytes}
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1.5,.038,100)
   scene.background=new T.Color(0x171717);camera.position.set(0,1.75,1);camera.lookAt(0,.5,-8)
   const material=new T.MeshBasicMaterial({color:0x8b8b8b}),floor=new T.Mesh(new T.PlaneGeometry(32,16),material)
   floor.position.set(0,0,-8);floor.rotation.x=-Math.PI/2;scene.add(floor)
   const cube=new T.Mesh(new T.BoxGeometry(2,2,2),new T.MeshBasicMaterial({color:0xff1800}));cube.position.set(0,1.1,-7);scene.add(cube)
   const reflector=planarReflections(scene),profile=cinematicProfile(3)
   renderer.render(scene,camera);const before=read()
   reflector.configure(profile);reflector.resize(192,128);reflector.update(camera,false,false)
   renderer.render(scene,camera);const after=read()
   let mirrorPixels=0
   // In the bottom half, additional red dominance can only be the projected
   // reflection (the cube itself is above the floor).
   for(let y=0;y<64;y++)for(let x=0;x<192;x++){
     const i=(y*192+x)*4
     if((after[i]-after[i+1])-(before[i]-before[i+1])>15)mirrorPixels++
   }
   const mirrorReport=reflector.report();reflector.dispose()
   scene.remove(cube)
   const wall=new T.Mesh(new T.PlaneGeometry(.45,.6),new T.MeshBasicMaterial({color:0x525252}))
   camera.position.set(0,1.75,1);camera.lookAt(0,1.75,-8)
   wall.position.set(0,1.75,.4);scene.add(wall)
   const composer=new EffectComposer(renderer,cinematicTarget())
   const volume=new DepthVolumePass(camera),grade=cinemaGrade(),output=new OutputPass()
   composer.addPass(new RenderPass(scene,camera));composer.addPass(volume);composer.addPass(grade);composer.addPass(output);composer.setSize(192,128)
   volume.configure(profile);volume.select(false,false);volume.enabled=false;grade.enabled=false
   composer.render(1/60);const clear=read()
   volume.enabled=true;composer.render(1/60);const scattered=read()
   const delta=(x,y)=>{const i=(y*192+x)*4;return [0,1,2].reduce((sum,c)=>sum+Math.abs(clear[i+c]-scattered[i+c]),0)}
   let changed=0
   for(let y=20;y<110;y++)for(let x=0;x<192;x++)if(delta(x,y)>=5)changed++
   const blocked=delta(96,64)
   grade.enabled=true;composer.render(1/60);const graded=read()
   let gradeChanged=0;for(let i=0;i<graded.length;i+=4)if(Math.abs(graded[i]-scattered[i])+Math.abs(graded[i+1]-scattered[i+1])+Math.abs(graded[i+2]-scattered[i+2])>2)gradeChanged++
   const result={mirrorPixels,mirrorReport,blocked,changed,gradeChanged,glError:gl.getError(),contextLost:gl.isContextLost()}
   volume.dispose();grade.dispose();output.dispose();composer.dispose();renderer.dispose()
   return result
}

export function gameEvidence(){
   const {Vector3}=T
   const {v,cfg}=qa,render=v.render
   v.render=()=>{} // Explicit inspection frames only, after ordinary public entry.
   const draw=(quality,position,target,subject,hall=false)=>{
     cfg.quality=quality;cfg.shadow=0;v.configure(cfg)
     v.camera.position.set(...position);v.camera.lookAt(new Vector3(...target))
     render(false,0,{p:new Vector3(...subject),rig:{visible:true}},1/60,hall)
     const gl=v.renderer.getContext();gl.finish()
     return {...v.cinematicReport(),glError:gl.getError(),contextLost:gl.isContextLost(),size:v.viewportReport().buffer}
   }
   return {low:draw(0,[0,1.75,3],[0,.7,-11],[0,0,-8]),
     high:draw(2,[0,1.75,3],[0,.7,-11],[0,0,-8]),
     ultra:draw(3,[0,-2.9,-27],[0,-4,-42],[0,-4.5,-34]),
     disposed:draw(0,[0,1.75,3],[0,.7,-11],[0,0,-8]),
     reenabled:draw(2,[0,1.75,3],[0,.7,-11],[0,0,-8])}
}
