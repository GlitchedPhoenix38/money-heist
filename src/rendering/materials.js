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
   const u=x/w,v=y/h-.5,a=(u-.64)*6.283
   const haze=Math.exp(-Math.max(v,0)*10),glow=Math.exp(-Math.hypot(a,v*4)*2)
   let cloud=Math.max(0,fbm(u*3,v*9)-.46)*Math.min(1,Math.max(0,v*28))
   const sun=42*Math.exp(-12000*((v-.066)**2+a*a*.1))
   const k=v<-.02?.11:1
   d.set([k*(.082+haze*1.65+glow*6+sun+cloud*1.3),k*(.19+haze*1.18+glow*2.4+sun*.7+cloud*1.4),k*(.37+haze*.94+glow*.8+sun*.32+cloud*1.5),1],4*(x+y*w))
 }
 const t=new T.DataTexture(d,w,h,T.RGBAFormat,T.FloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;return t
}
function surface(kind,size){
 const n=512,field=[],rgb=[],normal=[],rough=[]
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   let u=x/n,v=y/n,f=fbm(u,v),grain=rand()-.5
   let a=163+f*86+grain*48-23*Math.max(0,noise(u*192,v*192,192)-.67)
   if(kind==='marble'){
     let b=Math.abs(Math.sin(Math.PI*(u*3+v*2+f*3+grain*.035)))
     const hair=Math.abs(Math.sin(Math.PI*(u*5+v*4+f*5.4+grain*.019)))
     a=222+f*29-97*Math.exp(-b*23)-33*Math.exp(-b*5)-39*Math.exp(-hair*63)+grain*9
   }
   if(kind==='wood')a=142+60*f+24*Math.sin(420*u+fbm(u,v*.1)*24)+grain*25
   if(kind==='cloth')a=180+grain*60+((x+y)%2)*33
   field.push(a);rgb.push(a,a,a,255);rough.push(a,a,a,255)
 }
 for(let i=0;i<field.length;i++){
   let a=field[i],k=kind==='marble'?.18:1
   normal.push(128+k*(a-field[(i+1)%field.length]),128+k*(a-field[(i+n)%field.length]),250,255)
 }
 function tex(data){
  let t=new T.DataTexture(new Uint8ClampedArray(data),n,n)
  t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(1/size);t.needsUpdate=true
  return t
 }
 return {map:tex(rgb),normalMap:tex(normal),roughnessMap:tex(rough)}
}
export function materials(){
 const stone=surface('stone',3),wood=surface('wood',2),marble=surface('marble',4),leather=surface('cloth',.4)
 function p(color,roughness=.55,metalness=0,maps={}){
   const m=new T.MeshStandardMaterial({color,roughness,metalness,...maps})
   if(m.map)m.onBeforeCompile=shader=>{
     shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      #ifdef USE_INSTANCING
      vec3 S=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec2 tiles=abs(normal.y)>.8?S.xz:(abs(normal.x)>.8?S.zy:S.xy);
      vMapUv*=tiles;
      #ifdef USE_NORMALMAP
      vNormalMapUv*=tiles;vRoughnessMapUv*=tiles;
      #endif
      #endif`)
   }
   return m
 }
 const light=(color,i=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(i)})
 const windows=canvas(512,512,c=>{
   for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    let u=x*64,v=y*64
    c.fillStyle='#23323e';c.fillRect(u,v,64,64)
    c.fillStyle=rand()<.14?['#fcd198','#ad8564','#fff0cb'][Math.floor(rand()*3)]:'hsl(205,22%,'+(18+rand()*20)+'%)'
    c.fillRect(u+3,v+3,58,47)
    c.fillStyle='#15222c70';c.fillRect(u+3,v+3,58,rand()*29);c.fillRect(u+29,v+3,3,47)
    c.fillStyle='#a8b8bb75';c.fillRect(u,v+54,64,2)
   }
 })
 windows.repeat.setScalar(1/22)
 const glass=p(0x6296ae,.065,.71);glass.transparent=true;glass.opacity=.234;glass.envMapIntensity=1.42;glass.depthWrite=false
 const blob=new T.MeshBasicMaterial({map:canvas(128,128,c=>{
 const g=c.createRadialGradient(64,64,2,64,64,64)
 g.addColorStop(0,'#000c');g.addColorStop(.6,'#0005');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false})
 return {p,light,blob,glass,marble:p(0xe6ded2,.21,.16,marble),onyx:p(0x25313b,.22,.24,marble),
 stone:p(0x989791,.76,.02,stone),ivory:p(0xeee4cc,.65,0,stone),asphalt:p(0x363e49,.48,.12,stone),
 bronze:p(0xc39859,.24,.79),steel:p(0x93a3ad,.245,.81),gold:p(0xffb331,.23,.72),
 black:p(0x18232d,.35,.44),wood:p(0x975539,.48,.02,wood),sofa:p(0x542827,.57,.03,leather),
 facade:p(0x284455,.17,.7),city:p(0xc8d2e0,.4,.32,{map:windows,emissiveMap:windows,emissive:0xb39b85}),
 warm:light(0xffc071,3.6),white:light(0xfff2cb,2.2),red:light(0xf32a29,2),paint:p(0xe3d9bb),leaf:p(0x55632a),bark:p(0x483634)}
}