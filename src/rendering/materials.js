import * as T from 'three'
let seed=714
export function rand(){seed=seed*16807%2147483647;return seed/2147483647}
export function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h
 paint(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
 return t
}
const grid=Array.from({length:65536},rand)
function noise(x,y,n=256){
 let u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
 a*=a*(3-2*a);b*=b*(3-2*b)
 const g=(i,j)=>grid[((u+i+n*256)%n)+256*((v+j+n*256)%n)]
 return (1-b)*(g(0,0)*(1-a)+g(1,0)*a)+b*(g(0,1)*(1-a)+g(1,1)*a)
}
function fbm(x,y){
 let s=0
 for(let k=4;k<=128;k*=2)s+=noise(x*k,y*k,k)*2/k
 return s
}
export function sky(){
 const w=1024,h=512,d=new Float32Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h-.5,a=Math.atan2(Math.sin((u-.64)*6.283),Math.cos((u-.64)*6.283))
   const haze=Math.exp(-Math.max(v,0)*10),glow=Math.exp(-Math.hypot(a,v*4)*2)
   const cloud=Math.max(0,fbm(u*3,v*9)-.46)*Math.min(1,Math.max(0,v*28))
   const r2=(v-.066)**2+a*a*.1
   const sun=42*Math.exp(-12000*r2),aureole=Math.exp(-420*r2)
   const rim=cloud*glow*5.8
   const k=v<-.02?.11:1
   const offset=4*(x+y*w)
   d[offset]=k*(.066+haze*1.54+glow*5.4+sun+cloud*1.46+rim+aureole*2.6)
   d[offset+1]=k*(.17+haze*1.14+glow*2.12+sun*.74+cloud*1.46+rim*.58+aureole*1.19)
   d[offset+2]=k*(.375+haze*1.05+glow*.78+sun*.38+cloud*1.58+rim*.31+aureole*.42)
   d[offset+3]=1
 }
 const t=new T.DataTexture(d,w,h,T.RGBAFormat,T.FloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}
// Albedo pixels are authored in linear reflectance, then encoded to sRGB;
// height, normal and packed occlusion/roughness/metalness stay linear. A
// shared ORM texture avoids separate GPU allocations for each material map.
const encode=Uint8Array.from({length:256},(_,i)=>{
 const v=i/255
 return Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055))
})
const byte=x=>Math.max(0,Math.min(255,Math.round(x)))
function materialRandom(seed=7419){
 return ()=>{seed=seed*16807%2147483647;return seed/2147483647}
}
const tau=2*Math.PI
// Pure CPU pixel builder: tested independently of canvas and WebGL. The
// periodic macro noise/veins/grain lines wrap as the authored UVs repeat.
export function surfacePixels(kind,n=512,grainSource=materialRandom()){
 const field=new Float32Array(n*n),rgb=new Uint8ClampedArray(n*n*4)
 const normal=new Uint8ClampedArray(rgb.length),orm=new Uint8ClampedArray(rgb.length)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,f=fbm(u,v),grain=grainSource()-.5
   const micro=noise(u*64,v*64,64),pit=Math.max(0,noise(u*192,v*192,192)-.67)
   let a=171+f*76+grain*22-50*pit,relief=190+f*44+grain*20-80*pit
   let rough=218+(193-a)*.22+grain*12,metal=0,ao=248-145*pit
   let warm=1.3
   if(kind==='marble'){
     const vein=Math.abs(Math.sin(Math.PI*(u*3+v*2+f*3+grain*.015)))
     const hair=Math.abs(Math.sin(Math.PI*(u*5+v*4+f*5.4+grain*.009)))
     a=221+f*27-103*Math.exp(-vein*23)-27*Math.exp(-vein*5)-37*Math.exp(-hair*63)+grain*5
     relief=175+micro*14-grain*3-9*Math.exp(-vein*8)
     rough=217+(240-a)*.5+grain*10;ao=253-Math.max(0,220-a)*.14;warm=1.2
   }else if(kind==='wood'){
     const rings=Math.sin(tau*67*u+fbm(u,v)*20)
     a=146+f*68+28*rings+grain*15
     relief=150+micro*30+11*rings+grain*13
     rough=219+(181-a)*.31+grain*14;ao=249-10*(1-rings);warm=6
   }else if(kind==='cloth'){
     const warp=Math.sin(tau*x/2+Math.PI*.5),weft=Math.sin(tau*y/2+Math.PI*.5)
     const weave=warp*weft
     a=187+grain*44+weave*16;relief=170+weave*20+grain*15
     rough=241+grain*10;ao=244+weave*9;warm=1
   }else if(kind==='metal'){
     // Brushed anisotropic streaks and occasional natural oxidation: the
     // surface remains reflective, with high metalness except in worn pits.
     const brush=Math.sin(tau*u*93+f*8),fine=Math.sin(tau*u*211+micro*4)
     const oxide=Math.max(0,micro-.46)
     a=222+f*19+brush*7+fine*3+grain*7-oxide*55
     relief=170+brush*5+fine*3+grain*2-oxide*5
     rough=212+brush*15+fine*5+oxide*63+grain*7
     metal=254-oxide*100;ao=254-oxide*12;warm=.8
   }
   const i=y*n+x,j=4*i
   field[i]=relief
   rgb[j]=encode[byte(a+warm)];rgb[j+1]=encode[byte(a)]
   rgb[j+2]=encode[byte(a-warm)];rgb[j+3]=255
   orm[j]=byte(ao);orm[j+1]=byte(rough);orm[j+2]=byte(metal);orm[j+3]=255
 }
 const strength={marble:.008,cloth:.008,metal:.012,wood:.016,stone:.018}[kind]??.014
 for(let i=0;i<field.length;i++){
   const x=i%n,row=i-x,j=i*4
   const dx=strength*(field[row+(x+n-1)%n]-field[row+(x+1)%n])
   const dy=strength*(field[(i+n*n-n)%field.length]-field[(i+n)%field.length])
   const inv=1/Math.hypot(dx,dy,1)
   normal[j]=127.5*(1+dx*inv);normal[j+1]=127.5*(1+dy*inv)
   normal[j+2]=127.5*(1+inv);normal[j+3]=255
 }
 return {rgb,normal,orm,width:n,height:n}
}
function pbrTexture(data,width,height,size,kind,name,colorSpace=T.NoColorSpace){
 const t=new T.DataTexture(data,width,height)
 t.name=kind+' / '+name;t.colorSpace=colorSpace
 t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(1/size);t.anisotropy=8;t.needsUpdate=true
 return t
}
function physicalMaps(normal,orm,width,height,size,kind){
 const packed=pbrTexture(orm,width,height,size,kind,'ORM')
 packed.userData.packedORM=true
 return {normalMap:pbrTexture(normal,width,height,size,kind,'normal'),
  roughnessMap:packed,metalnessMap:packed,aoMap:packed,aoMapIntensity:.55}
}
function surface(kind,size,preserveSeed=true){
 // The original four material fields consumed exactly one global random draw
 // per texel. Keep that sequence so city and plant placement remain intact.
 // The added brushed metal surface has an independent fixed seed.
 const {rgb,normal,orm,width,height}=surfacePixels(kind,512,preserveSeed?rand:materialRandom())
 return {map:pbrTexture(rgb,width,height,size,kind,'albedo',T.SRGBColorSpace),
  ...physicalMaps(normal,orm,width,height,size,kind)}
}
// Derive shallow grain/pits from the existing original limestone albedo,
// without another external texture source or altering its art. Canvas rows
// are top-first; reverse them once to align with the GPU's bottom-first UVs.
export function limestoneSurfacePixels(rgba,width,height){
 const field=new Float32Array(width*height),normal=new Uint8ClampedArray(width*height*4),orm=new Uint8ClampedArray(normal.length)
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const i=((height-1-y)*width+x)*4
   field[y*width+x]=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2]
 }
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const i=y*width+x,j=4*i
   const left=field[y*width+(x+width-1)%width],right=field[y*width+(x+1)%width]
   const down=field[((y+height-1)%height)*width+x],up=field[((y+1)%height)*width+x]
   const pit=Math.max(0,(left+right+down+up)*.25-field[i])
   const dx=(left-right)*.024,dy=(down-up)*.024,inv=1/Math.hypot(dx,dy,1)
   normal[j]=127.5*(1+dx*inv);normal[j+1]=127.5*(1+dy*inv)
   normal[j+2]=127.5*(1+inv);normal[j+3]=255
   orm[j]=byte(251-pit*1.6);orm[j+1]=byte(215+pit*1.8);orm[j+2]=0;orm[j+3]=255
 }
 return {normal,orm}
}
// Only enabled texture varyings are patched; the identical projected base
// UV scales every PBR channel (including ORM, emission and legacy albedos).
// This preserves world-size repeats across differently scaled instances.
export function instanceSurfaceUV(shader){
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
  #include <uv_vertex>
  #ifdef USE_INSTANCING
  vec3 S=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec2 tiles=abs(normal.y)>.8?S.xz:(abs(normal.x)>.8?S.zy:S.xy);
  #ifdef USE_MAP
  vMapUv*=tiles;
  #endif
  #ifdef USE_EMISSIVEMAP
  vEmissiveMapUv*=tiles;
  #endif
  #ifdef USE_NORMALMAP
  vNormalMapUv*=tiles;
  #endif
  #ifdef USE_ROUGHNESSMAP
  vRoughnessMapUv*=tiles;
  #endif
  #ifdef USE_METALNESSMAP
  vMetalnessMapUv*=tiles;
  #endif
  #ifdef USE_AOMAP
  vAoMapUv*=tiles;
  #endif
  #endif`)
}
export function materials(){
 const stone=surface('stone',3),wood=surface('wood',2),marble=surface('marble',4),leather=surface('cloth',.4),metal=surface('metal',1.5,false)
 function p(color,roughness=.55,metalness=0,maps={}){
   // Some older authored venues pass just albedo/normal/roughness. Reuse
   // their packed texture as the other PBR channels, not another allocation.
   if(maps.roughnessMap?.userData.packedORM)maps={metalnessMap:maps.roughnessMap,aoMap:maps.roughnessMap,aoMapIntensity:.55,...maps}
   const m=new T.MeshStandardMaterial({color,roughness,metalness,...maps})
   if(m.map||m.normalMap||m.roughnessMap||m.metalnessMap||m.aoMap||m.emissiveMap){m.onBeforeCompile=instanceSurfaceUV;m.userData.worldSurfaceUV=true}
   return m
 }
 function textured(color,roughness,metalness,maps,tint=0){
   const m=p(color,roughness,metalness,maps)
   m.userData.instanceTint=tint
   return m
 }
 // Original generated limestone albedo on real meshes; keep the procedural
 // stone map and physically shaded normal/roughness as a safe load fallback.
 const limestone=textured(0xe0d8c9,.72,0,stone,.045)
 limestone.name='Meridian limestone'
 limestone.userData.textureReady=false
 new T.TextureLoader().load('./assets/textures/meridian-limestone.png',texture=>{
   texture.name='Meridian limestone albedo'
   texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping
   texture.repeat.copy(stone.map.repeat);texture.anisotropy=8
   try{
     const c=document.createElement('canvas');c.width=c.height=512
     const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(texture.image,0,0,512,512)
     const maps=limestoneSurfacePixels(ctx.getImageData(0,0,512,512).data,512,512)
     Object.assign(limestone,physicalMaps(maps.normal,maps.orm,512,512,3,'limestone'))
     limestone.userData.matchedPBR=true
   }catch{limestone.userData.matchedPBR=false} // procedural maps remain valid
   limestone.map=texture;limestone.userData.textureReady=true;limestone.needsUpdate=true
 },undefined,()=>{limestone.userData.textureReady=false})
 const detailBronze=textured(0xb99a62,.31,.92,metal,.02),detailInk=textured(0x324455,.53,0,stone,.02)
 detailBronze.userData.minQuality=detailInk.userData.minQuality=1
 const light=(color,i=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(i)})
 const windows=canvas(512,512,c=>{
   for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    let u=x*64,v=y*64
    c.fillStyle='#23323e';c.fillRect(u,v,64,64)
    c.fillStyle=rand()<.14?['#fcd198','#ad8564','#fff0cb'][Math.floor(rand()*3)]:'hsl(205,22%,'+(18+rand()*20)+'%)'
    c.fillRect(u+3,v+3,58,47)
    c.fillStyle='#15222c70';c.fillRect(u+3,v+3,58,rand()*29);c.fillRect(u+29,v+3,3,47)
    c.fillStyle='#a8b8bb75';c.fillRect(u,v+54,64,2)
    c.fillStyle='#07192588';c.fillRect(u+3,v+3,58,5)
    c.fillStyle='#d8f2ff35';c.fillRect(u+4,v+9,2,39)
    if((x+3*y)%5===1){
      c.fillStyle='#101b2bb0'
      c.fillRect(u+8,v+42,45,8);c.fillRect(u+15,v+35,13,7)
    }
   }
 })
 windows.repeat.setScalar(1/22)
 // A separate emission mask prevents reflections in unlit rooms from glowing.
 const lit=canvas(512,512,c=>{
   c.drawImage(windows.image,0,0)
   const pixels=c.getImageData(0,0,512,512),d=pixels.data
   for(let i=0;i<d.length;i+=4){
     const amount=Math.max(0,d[i]-d[i+2])*2.4
     d[i]=d[i+1]=d[i+2]=amount
   }
   c.putImageData(pixels,0,0)
 })
 lit.repeat.copy(windows.repeat)
 const office=(color,emissive)=>p(color,.34,.37,{map:windows,emissiveMap:lit,emissive,emissiveIntensity:.62})
 const glass=p(0x73aec5,.103,.54);glass.transparent=true;glass.opacity=.2;glass.envMapIntensity=1.42;glass.depthWrite=false
 const blob=new T.MeshBasicMaterial({map:canvas(128,128,c=>{
 const g=c.createRadialGradient(64,64,2,64,64,64)
 g.addColorStop(0,'#000c');g.addColorStop(.6,'#0005');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false})
 return {p,light,blob,glass,limestone,detailBronze,detailInk,marble:textured(0xe6ded2,.23,0,marble,.035),onyx:textured(0x212a39,.19,0,marble,.025),
 stone:textured(0x989791,.78,0,stone,.11),ivory:textured(0xeee4cc,.65,0,stone,.06),asphalt:textured(0x363e49,.63,0,stone,.025),
 bronze:textured(0xc39859,.26,.9,metal,.035),steel:textured(0x93a3ad,.25,.94,metal,.02),gold:textured(0xffb331,.23,.96,metal,.02),
 black:textured(0x18232d,.38,.42,metal,.025),wood:textured(0x975539,.52,0,wood,.045),sofa:textured(0x542827,.61,0,leather,.04),
 facade:textured(0x284455,.19,.75,metal,.02),city:office(0xbfceda,0xffc486),
 citySlate:office(0x839fac,0xffd89c),cityCopper:office(0xe0b99b,0xffac6e),
 warm:light(0xffc071,3.6),white:light(0xfff2cb,2.2),red:light(0xf32a29,2),paint:p(0xe3d9bb),leaf:p(0x55632a),bark:p(0x483634)}
}