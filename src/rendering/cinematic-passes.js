import * as T from 'three'
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js'
import {atmosphereRegion} from './cinematic-profile.js'

const vertexShader=`
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
`

// Both composer ping-pong targets own independent depth textures (Three clones
// the texture with the target). RenderPass writes opaque scene depth; the
// scattering stage must run immediately afterward, before other fullscreen passes.
export function cinematicTarget(){
 const depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 depthTexture.minFilter=depthTexture.magFilter=T.NearestFilter
 return new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture,depthBuffer:true})
}
const zoneSettings={
 atrium:{min:[-6.1,.05,-17.6],max:[6.1,6.65,-.15],source:[0,5.45,-8],source2:[0,3.05,-15.85],tint:[1.0,.61,.27],tint2:[1.0,.81,.56],density:.042,shaft:.88},
 gallery:{min:[-8.9,-4.45,-43.8],max:[8.9,-.05,-26.1],source:[0,-.65,-35],source2:[4.3,-1.7,-39],tint:[1.0,.52,.23],tint2:[.31,.58,1.0],density:.055,shaft:.64},
 hall:{min:[108.7,.08,-13.5],max:[131.3,8.8,13.5],source:[114,5.0,0],source2:[126,5.0,0],tint:[1.0,.19,.28],tint2:[.3,.72,1.0],density:.024,shaft:.45}
}
// Depth-limited single scattering in bounded volumes with a small fixed step
// count. This is a stylized light-volume approximation, not shadow-map ray
// tracing: the hit surface stops the camera ray; authored volumes keep shafts
// out of neighboring rooms. Transparent glass intentionally permits light.
const volumeShader={
 name:'MeridianDepthVolume',
 uniforms:{
   tDiffuse:{value:null},tDepth:{value:null},invProjection:{value:new T.Matrix4()},worldMatrix:{value:new T.Matrix4()},
   boxMin:{value:new T.Vector3()},boxMax:{value:new T.Vector3()},source:{value:new T.Vector3()},source2:{value:new T.Vector3()},
   tint:{value:new T.Vector3()},tint2:{value:new T.Vector3()},density:{value:0},shaft:{value:0},stepCount:{value:6},localVolume:{value:false}
 },vertexShader,
 fragmentShader:`
 varying vec2 vUv;
 uniform sampler2D tDiffuse,tDepth;
 uniform mat4 invProjection,worldMatrix;
 uniform vec3 boxMin,boxMax,source,source2,tint,tint2;
 uniform float density,shaft;
 uniform int stepCount;
 uniform bool localVolume;
 vec2 slab(vec3 origin,vec3 dir){
   vec3 safeDir=mix(vec3(.00001),dir,step(vec3(.00001),abs(dir)));
   vec3 t0=(boxMin-origin)/safeDir,t1=(boxMax-origin)/safeDir;
   vec3 a=min(t0,t1),b=max(t0,t1);
   return vec2(max(max(a.x,a.y),a.z),min(min(b.x,b.y),b.z));
 }
 float beam(vec3 p,vec3 lamp){
   vec3 d=p-lamp;
   float drop=-d.y;
   float width=.30+max(drop,0.0)*.41;
   float cone=(1.0-smoothstep(0.0,width*width,dot(d.xz,d.xz)))
     *smoothstep(-.25,.1,drop)*(1.0-smoothstep(3.8,6.8,drop));
   return 0.64/(1.0+.16*dot(d,d))+shaft*cone;
 }
 void main(){
   vec3 base=texture2D(tDiffuse,vUv).rgb;
   if(!localVolume){gl_FragColor=vec4(base,1.0);return;}
   float z=texture2D(tDepth,vUv).r*2.0-1.0;
   vec4 eye=invProjection*vec4(vUv*2.0-1.0,z,1.0);
   vec3 delta=eye.xyz/max(eye.w,.0000001);
   vec3 origin=worldMatrix[3].xyz;
   vec3 ray=normalize((worldMatrix*vec4(delta,0.0)).xyz);
   vec2 interval=slab(origin,ray);
   float start=max(.02,interval.x);
   float end=min(min(length(delta),45.0),interval.y);
   if(end<=start){gl_FragColor=vec4(base,1.0);return;}
   float dt=(end-start)/float(stepCount);
   vec3 accum=vec3(0.0);
   float transmittance=1.0;
   for(int i=0;i<10;i++){
     if(i>=stepCount)break;
     vec3 p=origin+ray*(start+(float(i)+.5)*dt);
     vec3 edge=min(p-boxMin,boxMax-p);
     float boundary=smoothstep(0.0,.8,min(min(edge.x,edge.y),edge.z));
     float localDensity=density*boundary;
     float absorb=1.0-exp(-localDensity*dt);
     vec3 incident=.82*tint*beam(p,source)+.70*tint2*beam(p,source2)+vec3(.035,.045,.06);
     accum+=transmittance*absorb*incident;
     transmittance*=1.0-absorb;
   }
   // Preserve shadow contrast by keeping extinction restrained while adding
   // HDR scattered radiance. Opaque geometry nearer than the volume is untouched.
   gl_FragColor=vec4(base*mix(1.0,transmittance,.52)+accum,1.0);
 }`
}
export class DepthVolumePass extends ShaderPass{
 constructor(camera){super(volumeShader);this.camera=camera;this.material.depthTest=false;this.material.depthWrite=false}
 configure(preset){this.uniforms.stepCount.value=Math.max(1,preset.steps)}
 select(hall,menu){
   const zone=atmosphereRegion(this.camera.position,hall,menu)
   const settings=zoneSettings[zone],u=this.uniforms
   this.zone=zone;u.localVolume.value=!!settings
   // Outdoor and main-menu haze is already provided by the physically based
   // world fog. Do not pay a fullscreen pass or darken those views twice.
   this.enabled=!!settings
   if(!settings)return
   for(const key of ['boxMin','boxMax','source','source2','tint','tint2'])
     u[key].value.fromArray(settings[key==='boxMin'?'min':key==='boxMax'?'max':key])
   u.density.value=settings.density;u.shaft.value=settings.shaft
 }
 render(renderer,writeBuffer,readBuffer){
   if(!readBuffer.depthTexture)throw new Error('Depth-volume stage requires opaque scene depth')
   this.uniforms.tDepth.value=readBuffer.depthTexture
   this.uniforms.invProjection.value.copy(this.camera.projectionMatrixInverse)
   this.uniforms.worldMatrix.value.copy(this.camera.matrixWorld)
   super.render(renderer,writeBuffer,readBuffer)
 }
}

// Scene-linear split tone, restrained contrast and soft vignette before ACES.
// No per-pixel grain/chromatic aberration: legible objectives and silhouettes
// survive, and the DOM HUD/captions are not color-graded.
const gradeShader={
 name:'MeridianCinemaGrade',
 uniforms:{tDiffuse:{value:null},strength:{value:.66},warmth:{value:0},interior:{value:0}},
 vertexShader,fragmentShader:`
 varying vec2 vUv;
 uniform sampler2D tDiffuse;
 uniform float strength,warmth,interior;
 void main(){
   vec3 base=max(texture2D(tDiffuse,vUv).rgb,0.0);
   float luma=dot(base,vec3(.2126,.7152,.0722));
   float low=1.0-smoothstep(.05,.68,luma);
   float hi=smoothstep(.3,1.85,luma);
   vec3 split=base*(vec3(1.0)+low*vec3(-.045,.01,.085)+hi*vec3(.055,.007,-.048));
   split*=vec3(1.0+warmth*.048,1.0-warmth*.006,1.0-warmth*.03);
   split=mix(vec3(luma),split,.955+hi*.065);
   split*=mix(.965,1.055,smoothstep(.05,.85,luma));
   float frame=dot(vUv-.5,vUv-.5);
   split*=1.0-(.07+.035*interior)*smoothstep(.07,.48,frame);
   gl_FragColor=vec4(mix(base,split,strength),1.0);
 }`
}
export function cinemaGrade(){
 const pass=new ShaderPass(gradeShader)
 pass.material.depthTest=false;pass.material.depthWrite=false
 return pass
}
