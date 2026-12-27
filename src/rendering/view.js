import * as T from 'three'
import {gameRoot} from '../platform/viewport.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {FXAAPass} from 'three/addons/postprocessing/FXAAPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'
import {cinematicProfile} from './cinematic-profile.js'
import {cinematicTarget,DepthVolumePass,cinemaGrade} from './cinematic-passes.js'
import {planarReflections} from './planar-reflections.js'
import {setEnvironmentLOD} from './environment-lod.js'
import {initialQuality,pixelScale,frameBudget} from './frame-budget.js'
import {sky} from './materials.js'
export function view(viewport){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 gameRoot().prepend(renderer.domElement)
 renderer.setPixelRatio(1)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''
 const quality=initialQuality(gpu)
 const hdr=renderer.extensions.has('EXT_color_buffer_float')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.038,172)
 scene.background=scene.environment=sky()
 scene.fog=new T.FogExp2(0xb6bec6,.015)
 const hemi=new T.HemisphereLight(0xfff7eb,0x8b91ad,.78);scene.add(hemi)
 const sun=new T.DirectionalLight(0xffd4a1,3.17)
 sun.position.set(28,35,19);sun.target.position.set(0,0,-6);scene.add(sun,sun.target)
 Object.assign(sun.shadow.camera,{left:-32,right:32,top:31,bottom:-31,near:.5,far:94})
 sun.shadow.normalBias=.016;sun.shadow.bias=-.00014
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping
 const lights=[]
 for(let [x,y,z,c,i,r] of [[0,5,-8,0xffc583,62,13],[0,3,-18,0xffce8e,31,12],[0,-1,-35,0xffb756,102,15],[-.8,2.3,11,0xffdbad,4.8,3],[.46,1.91,9.74,0xff1330,7,2.5]]){
  const l=new T.PointLight(c,i,r);l.position.set(x,y,z);scene.add(l);lights.push(l)
 }
 const district=new T.Group()
 scene.add(district)
 const skyMap=scene.background,night=new T.Color(0x152032)
 const reflections=planarReflections(scene)
 let composer,bloom,output,fxaa,volume,grade
 renderer.info.autoReset=false
 function ensureComposer(){
   if(composer)return
   composer=new EffectComposer(renderer,cinematicTarget())
   composer.addPass(new RenderPass(scene,camera))
   volume=new DepthVolumePass(camera);composer.addPass(volume)
   bloom=new UnrealBloomPass(new T.Vector2(512,256),.24,.36,1.3)
   grade=cinemaGrade();output=new OutputPass();fxaa=new FXAAPass()
   composer.addPass(bloom);composer.addPass(grade);composer.addPass(output);composer.addPass(fxaa)
 }
 function releaseComposer(){
   if(!composer)return
   volume.dispose();bloom.dispose();grade.dispose();output.dispose();fxaa.dispose();composer.dispose()
   composer=volume=bloom=grade=output=fxaa=null
 }
 const budget=frameBudget()
 let cfg,groups,blend=0,depth=0,ceiling=1,renderScale=1,w=0,h=0,shadowPreset=-1,qualityPreset=-1,lastHall=null,shadowElapsed=0
 // Only decorative batches opt in. Quality changes leave interactive meshes alone.
 const accents=[],lodMeshes=[]
 function setGroups(value){
   groups=value
   for(const group of Object.values(groups)){
     for(const mesh of group.children){
       if(mesh.material?.userData?.minQuality)accents.push(mesh)
       if(mesh.userData.environmentLOD)lodMeshes.push(mesh)
     }
   }
   applyQuality()
 }
 function applyQuality(){
   for(const mesh of accents)mesh.visible=cfg.quality>=mesh.material.userData.minQuality
   for(const mesh of lodMeshes)setEnvironmentLOD(mesh,cfg.quality)
 }
 function sizeTargets(){
   const width=Math.max(1,Math.floor(w*renderScale)),height=Math.max(1,Math.floor(h*renderScale))
   if(renderer.domElement.width!==width||renderer.domElement.height!==height)renderer.setSize(width,height,false)
   if(composer&&(composer.readBuffer.width!==width||composer.readBuffer.height!==height))composer.setSize(width,height)
   reflections.resize(width,height)
 }
 function resize(){
   if(!cfg)return
   const {width,height}=viewport.bounds
   if(width<=0||height<=0)return
   if(width===w&&height===h)return
   w=width;h=height
   camera.aspect=w/h;camera.updateProjectionMatrix()
   ceiling=pixelScale(cfg.scale,w,h,cfg.adaptive!==0)
   budget.reset(ceiling);renderScale=ceiling;sizeTargets()
 }
 const unsubscribe=viewport.subscribe(resize)
 function configure(settings){
   cfg=settings
   renderer.shadowMap.enabled=sun.castShadow=cfg.shadow>0
   if(shadowPreset!==cfg.shadow){
     shadowPreset=cfg.shadow
     sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,512*2**cfg.shadow))
     sun.shadow.map?.dispose();sun.shadow.map=null
     renderer.shadowMap.needsUpdate=true
   }
   if(qualityPreset!==cfg.quality){qualityPreset=cfg.quality;renderer.shadowMap.needsUpdate=true}
   renderer.shadowMap.autoUpdate=false
   const profile=cinematicProfile(cfg.quality,hdr)
   reflections.configure(profile)
   if(profile.steps){
     ensureComposer();volume.configure(profile)
     bloom.strength=profile.bloom;bloom.radius=profile.bloomRadius;bloom.threshold=profile.threshold
     grade.uniforms.strength.value=profile.grade
   }else releaseComposer()
   applyQuality()
   w=h=0;resize()
 }
 function frameTime(ms,active){
   if(!active||cfg.adaptive===0||!groups)return
   const next=budget.sample(ms,ceiling)
   if(next!==renderScale){renderScale=next;sizeTargets()}
 }
 // Submit the hall and effect shaders while the player reads the briefing.
 let warmKey=''
 function prepareHall(hall){
   const key=cfg.quality+'/'+cfg.shadow
   if(warmKey===key)return
   const target=renderer.getRenderTarget(),enabled=lights.map(l=>l.visible)
   try{
     lights.forEach(l=>l.visible=false);district.visible=false
     hall.removeFromParent();hall.visible=true
     if(composer)renderer.setRenderTarget(composer.readBuffer)
     renderer.compileAsync(hall,camera,scene).catch(e=>console.warn('Hall shader warmup',e))
     warmKey=key
   }finally{
     renderer.setRenderTarget(target)
     hall.visible=false;scene.add(hall);district.visible=true
     lights.forEach((l,i)=>l.visible=enabled[i])
   }
 }
 function renderFrame(dt,hall,menu,warmth=0,interior=0){
   reflections.update(camera,hall,menu)
   if(composer){
     volume.select(hall,menu)
     grade.uniforms.warmth.value=warmth
     grade.uniforms.interior.value=interior
     composer.render(dt)
   }else renderer.render(scene,camera)
 }
 function render(menu,t,player,dt=1/60,hall=false,phase=-1,selection=false,action=false){
   renderer.info.reset()
   shadowElapsed+=dt
   if(hall!==lastHall||cfg.shadow>0&&cfg.quality>=2&&shadowElapsed>=1/30){
     renderer.shadowMap.needsUpdate=true;shadowElapsed=0;lastHall=hall
   }
   const skyline=!!player.skyline
   groups.horizon.visible=skyline
   scene.backgroundIntensity=skyline?.18:1
   district.visible=!hall
   scene.background=hall?night:skyMap
   sun.position.set(hall?127:28,35,hall?11:19)
   sun.target.position.set(hall?120:0,0,hall?0:-6)
   scene.fog.color.setHex(hall?0x344f69:0xa5bac8)
   // Reset both hemispheres and the key before selecting the scene palette.
   sun.color.setHex(hall?0xd1edff:0xffd4a1)
   hemi.groundColor.setHex(hall?0x555a80:0x817992)
   hemi.color.setHex(hall?0xb2daff:0xfff7eb)
   if(hall){
     lights.forEach(l=>l.visible=false)
     camera.updateProjectionMatrix()
     hemi.intensity=1.08;scene.environmentIntensity=.38
     sun.intensity=1.37;scene.fog.density=.021
     renderer.toneMappingExposure=1.025
     renderFrame(dt,true,false,-.65,1)
     return
   }
   const p=player.p
   const under=p.y<-.45
   blend=T.MathUtils.damp(blend,menu?0:T.MathUtils.smoothstep(-p.z,-2,2)*(1-T.MathUtils.smoothstep(Math.abs(p.x),15,17))*(1-T.MathUtils.smoothstep(-p.z,29,31)),6,dt)
   depth=T.MathUtils.damp(depth,T.MathUtils.smoothstep(-p.y,.2,2.9),6,dt)
   if(selection){
     camera.fov=38
     camera.position.set(10.55+.095*Math.sin(t*.25),1.65,9.85)
     camera.lookAt(10.66,1.55,11.52)
   }else if(menu){
     camera.fov=36
     camera.position.set(-.34+.19*Math.sin(t*.24),1.6+.052*Math.cos(t*.27),11.47+.087*Math.cos(t*.2))
     camera.lookAt(-Math.min(.496,.295*camera.aspect),1.565,10)
   }else if(!player.rig.visible)camera.fov=cfg.fov
   camera.updateProjectionMatrix()
   groups.city.visible=groups.tower.visible=groups.aster.visible=groups.dawnwater.visible=groups.masquerade.visible=groups.glassEmpire.visible=groups.workshop.visible=groups.blackTide.visible=!under
   groups.lobby.visible=p.y>-4.3||p.z>-30
   groups.gallery.visible=p.z<-6
   lights.forEach((l,i)=>{l.visible=i>=3?menu:i===2?under:!menu&&p.z<6&&p.z>-27})
   hemi.intensity=menu?.39:.64+.13*blend-.08*depth
   if(under)hemi.groundColor.setHex(0x605676)
   scene.environmentIntensity=menu?.74:.65-.085*blend-.15*depth
   sun.intensity=(3.17-2.23*blend)*(1-depth)+.15*depth
   scene.fog.density=menu?.029:.009-.003*depth
   renderer.toneMappingExposure=menu?.91:.89+.045*blend+.025*depth
   lights[2].color.setHex(0xffb756)
   if(phase>=0){
     // Hold the same four point-light slots as the menu. The Lantern supplies
     // one or two, mission props supply one and the action pool supplies one.
     lights[0].visible=!under
     lights[1].visible=p.z<6&&!action
     lights[2].visible=under
     const dawn=phase===5
     scene.fog.color.setHex(dawn?0xffb77e:under?0x54526e:0x7887a5)
     hemi.color.setHex(dawn?0xffbc76:0x9dbbff)
     sun.color.setHex(dawn?0xff9f4d:0xffc494)
     if(!under){scene.fog.density=.018;sun.intensity*=dawn?1.7:.81}
     else lights[2].color.setHex(phase===4?0x709cff:dawn?0xff942d:0xffc283)
     if(skyline){
       scene.fog.color.setHex(0xe88d68);scene.fog.density=.0092
       sun.intensity=.51;scene.environmentIntensity=.33
       renderer.toneMappingExposure=.81
     }
   }
   renderFrame(dt,false,menu||selection,phase===5?1:depth>.4?.22:menu?.35:.04,Math.max(blend,depth))
 }
 function renderStory(dt,outside=false,menu=false){
   renderer.info.reset();shadowElapsed+=dt
   if(cfg.shadow>0&&shadowElapsed>=1/30){renderer.shadowMap.needsUpdate=true;shadowElapsed=0}
   district.visible=true;scene.background=night;scene.backgroundIntensity=1
   scene.fog.color.setHex(0x263948);scene.fog.density=outside?.019:.012
   sun.position.set(-8,23,-25);sun.target.position.set(0,0,-10);sun.color.setHex(0xc8e0ff);sun.intensity=outside?2.0:.68
   hemi.color.setHex(0xd1e9ff);hemi.groundColor.setHex(0x63554d);hemi.intensity=outside?.95:.72
   lights.forEach(l=>l.visible=false);scene.environmentIntensity=outside?.72:.45
   renderer.toneMappingExposure=1.07;camera.updateProjectionMatrix()
   // Existing cinematic composer; legacy reflection regions are intentionally excluded.
   reflections.update(camera,true,true)
   if(composer){volume.select(true,true);grade.uniforms.warmth.value=outside?-.55:.18;grade.uniforms.interior.value=outside?.15:.9;composer.render(dt)}
   else renderer.render(scene,camera)
 }
 function viewportReport(){
   camera.updateMatrixWorld()
   const box=renderer.domElement.getBoundingClientRect()
   const samples=[-.9,0,.9].map(x=>{
     const halfHeight=Math.tan(T.MathUtils.degToRad(camera.fov/2))*4
     const world=new T.Vector3(x*halfHeight*camera.aspect,0,-4).applyMatrix4(camera.matrixWorld)
     const projected=world.clone().project(camera)
     return {world:world.toArray(),pixel:[box.left+(projected.x+1)*box.width/2,box.top+(1-projected.y)*box.height/2]}
   })
   return {...viewport.snapshot(),canvas:{left:box.left,top:box.top,width:box.width,height:box.height},
     buffer:[renderer.domElement.width,renderer.domElement.height],scale:renderScale,aspect:camera.aspect,dpr:devicePixelRatio,centerRay:camera.getWorldDirection(new T.Vector3()).toArray(),samples}
 }
 function cinematicReport(){return {hdr,postprocessing:!!composer,depthVolume:volume?.enabled?volume.zone:null,steps:volume?.uniforms.stepCount.value??0,reflection:reflections.report(),bloom:bloom?{strength:bloom.strength,radius:bloom.radius,threshold:bloom.threshold}:null,grade:grade?.uniforms.strength.value??0}}
 return {scene,district,camera,renderer,quality,gpu,frameTime,viewportReport,cinematicReport,get renderScale(){return renderScale},prepareHall,configure,resize,render,renderStory,setGroups,
 dispose(){unsubscribe();reflections.dispose();releaseComposer();renderer.dispose()}}
}