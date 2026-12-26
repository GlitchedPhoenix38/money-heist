import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {reflectionRegion,reflectionSize} from './cinematic-profile.js'

// The oblique-clipped reflected camera comes from Three's Reflector addon. The
// reflected radiance is composited on the real PBR floor, not painted on scenery.
// Schlick-like grazing reflection, softened by a small texture footprint, keeps
// polished stone distinct from a literal mirror. Only one reflector is active.
const shader={
 name:'MeridianPolishedStoneReflection',
 uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},
   texel:{value:new T.Vector2(1,1)},strength:{value:.44}},
 vertexShader:`
   uniform mat4 textureMatrix;
   varying vec4 reflectedUv;
   varying vec2 floorUv;
   varying vec3 worldPoint;
   void main(){
     floorUv=uv;
     reflectedUv=textureMatrix*vec4(position,1.0);
     worldPoint=(modelMatrix*vec4(position,1.0)).xyz;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   }`,
 fragmentShader:`
   uniform sampler2D tDiffuse;
   uniform vec2 texel;
   uniform float strength;
   varying vec4 reflectedUv;
   varying vec2 floorUv;
   varying vec3 worldPoint;
   void main(){
     vec2 q=reflectedUv.xy/reflectedUv.w;
     if(reflectedUv.w<=0.0||any(lessThan(q,vec2(0.0)))||any(greaterThan(q,vec2(1.0))))discard;
     vec2 e=1.65*texel;
     vec3 radiance=texture2D(tDiffuse,q).rgb*.42;
     radiance+=.145*(texture2D(tDiffuse,q+vec2(e.x,0.0)).rgb+texture2D(tDiffuse,q-vec2(e.x,0.0)).rgb+
                     texture2D(tDiffuse,q+vec2(0.0,e.y)).rgb+texture2D(tDiffuse,q-vec2(0.0,e.y)).rgb);
     vec3 viewDir=normalize(cameraPosition-worldPoint);
     float fresnel=pow(1.0-clamp(viewDir.y,0.0,1.0),4.0);
     float edge=min(min(floorUv.x,floorUv.y),min(1.0-floorUv.x,1.0-floorUv.y));
     float alpha=strength*mix(.18,1.0,fresnel)*smoothstep(0.0,.025,edge);
     gl_FragColor=vec4(radiance*vec3(.97,.985,1.0),alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
   }`
}
export function planarReflections(scene){
 let mirror=null,preset=null,width=1,height=1,region=null,renders=0
 function release(){
   if(!mirror)return
   mirror.removeFromParent();mirror.dispose();mirror.geometry.dispose();mirror=null;region=null
 }
 function resize(w,h){
   width=w;height=h
   if(!mirror)return
   const [rw,rh]=reflectionSize(w,h,preset),target=mirror.getRenderTarget()
   if(target.width!==rw||target.height!==rh)target.setSize(rw,rh)
   mirror.material.uniforms.texel.value.set(1/rw,1/rh)
 }
 function configure(value){
   preset=value
   if(!preset.reflection)release()
   else resize(width,height)
 }
 function update(camera,hall,menu){
   region=preset?.reflection?reflectionRegion(camera.position,hall,menu):null
   if(!region){if(mirror)mirror.visible=false;return}
   if(!mirror){
     const [rw,rh]=reflectionSize(width,height,preset)
     mirror=new Reflector(new T.PlaneGeometry(1,1),{
       clipBias:.001,textureWidth:rw,textureHeight:rh,multisample:0,shader
     })
     mirror.name='Meridian planar reflection'
     mirror.rotation.x=-Math.PI/2
     mirror.material.transparent=true
     mirror.material.depthWrite=false
     // Render after opaque stone; its grout lines and shadow decals remain above it.
     mirror.renderOrder=-1
     const reflect=mirror.onBeforeRender
     mirror.onBeforeRender=function(renderer,world,activeCamera){
       // The reflection callback itself temporarily conceals this mesh. Only
       // count real mirror-facing draws; no nested reflectors are created.
       if(activeCamera.position.y>mirror.position.y){renders++;return reflect.call(this,renderer,world,activeCamera)}
     }
     scene.add(mirror)
     resize(width,height)
   }
   mirror.position.fromArray(region.center)
   mirror.scale.set(region.size[0],region.size[1],1)
   mirror.material.uniforms.strength.value=region.strength
   mirror.visible=true
 }
 return {configure,update,resize,dispose:release,
   report:()=>({active:!!mirror?.visible,region:region?.id??null,renders,
     buffer:mirror?[mirror.getRenderTarget().width,mirror.getRenderTarget().height]:null})}
}
