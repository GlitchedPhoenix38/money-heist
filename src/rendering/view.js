import * as T from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {sky} from './materials.js'
export function view(){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 document.body.prepend(renderer.domElement)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''
 const quality=/RTX|Radeon RX/i.test(gpu)?2:/SwiftShader/i.test(gpu)?0:1
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.038,172)
 scene.background=scene.environment=sky()
 scene.fog=new T.FogExp2(0xb6bec6,.015)
 const hemi=new T.HemisphereLight(0xfff7eb,0x8b91ad,.78);scene.add(hemi)
 const sun=new T.DirectionalLight(0xffd4a1,3.17)
 sun.position.set(28,35,19);sun.target.position.set(0,0,-6);scene.add(sun,sun.target)
 Object.assign(sun.shadow.camera,{left:-32,right:32,top:31,bottom:-31,near:.5,far:94})
 sun.shadow.normalBias=.035;sun.shadow.bias=-.00018
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 const lights=[]
 for(let [x,y,z,c,i,r] of [[0,5,-8,0xffc583,62,13],[0,3,-18,0xffce8e,31,12],[0,-1,-35,0xffb756,102,15],[-1,2.4,11,0xffdec1,3.3,3],[.83,2,9.52,0xff2438,6,2.5]]){
  const l=new T.PointLight(c,i,r);l.position.set(x,y,z);scene.add(l);lights.push(l)
 }
 const composer=new EffectComposer(renderer)
 composer.addPass(new RenderPass(scene,camera))
 const bloom=new UnrealBloomPass(new T.Vector2(512,256),.185,.48,1.12)
 composer.addPass(bloom);composer.addPass(new OutputPass());composer.addPass(new FXAAPass())
 let cfg,groups
 function resize(){
  const w=innerWidth||1,h=innerHeight||1
  camera.aspect=w/h;camera.updateProjectionMatrix()
  renderer.setSize(w*cfg.scale,h*cfg.scale,false)
  composer.setSize(Math.floor(w*cfg.scale),Math.floor(h*cfg.scale))
 }
 function configure(settings){
   cfg=settings
   renderer.shadowMap.enabled=sun.castShadow=cfg.shadow>0
   sun.shadow.mapSize.setScalar(512*2**cfg.shadow)
   sun.shadow.map?.dispose();sun.shadow.map=null
   renderer.shadowMap.autoUpdate=cfg.quality>=2;renderer.shadowMap.needsUpdate=true
   bloom.strength=cfg.quality===3?.235:.155
   resize()
 }
 function render(menu,t,player){
   const p=player.p
   let under=p.y<-.45,inside=p.z<0&&Math.abs(p.x)<16
   if(menu){
     camera.fov=36
     camera.position.set(-.34+.102*Math.sin(t*.26),1.567+.035*Math.cos(t*.28),11.61)
     camera.lookAt(-Math.min(.496,.295*camera.aspect),1.552,10)
   }else camera.fov=57
   camera.updateProjectionMatrix()
   groups.city.visible=groups.tower.visible=!under
   groups.lobby.visible=p.y>-4.3||p.z>-30
   groups.gallery.visible=p.z<-6
   lights.forEach((l,i)=>{l.visible=i>=3?menu:i===2?under:!menu&&p.z<6&&p.z>-27})
   hemi.intensity=menu?.44:under?.52:.66
   scene.environmentIntensity=menu?.69:under?.45:inside?.48:.58
   sun.intensity=under?.13:inside?.88:3.17
   scene.fog.density=menu?.021:under?.006:.009
   renderer.toneMappingExposure=menu?.92:.87
   if(cfg.quality>=2)composer.render()
   else renderer.render(scene,camera)
 }
 return {scene,camera,renderer,quality,gpu,configure,resize,render,setGroups(g){groups=g},
 dispose(){bloom.dispose();composer.dispose();renderer.dispose()}}
}