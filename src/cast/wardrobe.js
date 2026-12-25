import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {skeleton} from '../player/crew.js'
import {civilianFace} from './face.js'

export async function wardrobe(wren){
 return createWardrobe(wren,(await new GLTFLoader().loadAsync('./assets/models/citizen.glb')).scene)
}
export function createWardrobe(wren,citizen){
 const template=clone(wren),cache=new Map()
 let cloth
 template.traverse(o=>{if(o.material?.name==='Crimson')cloth=o.material.map})
 const fabricNames=new Set(['Jacket','Trousers','Lapel'])
 const skins=[0xd29873,0x91563a,0xf0b493,0xae7154,0x734532]
 const coats=[0x963632,0x235357,0x465879,0xaa7645,0x333846,0x837377,0x624367]
 const hair=[0x2d1911,0x63402c,0x211c1c,0x94734b,0x534849]
 const irises=[0x61412e,0x556a60,0x344d65,0x776042,0x453425]
 function make(d){
   const i=d.style,officer=d.kind==='guard',employee=d.kind==='desk',service=d.kind==='maintenance'
   const root=clone(d.crew?template:citizen)
   root.position.setScalar(0)
   const jacket=officer?0x19314e:employee?0x233444:service?0x3d655e:coats[i%coats.length]
   const skin=skins[i%skins.length],hairColor=officer?0x231915:hair[i*3%5]
   const shade=(hex,f)=>new T.Color(hex).multiplyScalar(f).getHex()
   const colors=d.crew?{Crimson:d.color,Piping:d.color,Stitch:d.edge,Mask:d.mask,Champagne:d.edge}:
   {Skin:skin,SkinShade:shade(skin,.58),Lip:shade(skin,.72),Mouth:shade(skin,.19),
    Hair:hairColor,Brow:hairColor,SweepHair:hairColor,LongHair:hairColor,BunHair:hairColor,Beard:hairColor,
    Iris:irises[(i+Math.floor(i/5))%irises.length],Jacket:jacket,
    Lapel:new T.Color(jacket).multiplyScalar(1.38).getHex(),Trousers:officer?0x172535:[0x252534,0x433931,0x363b44][i%3],
    Scarf:officer?0xd9a251:employee?0xd05441:coats[(i+3)%7],Peak:service?0xdb8127:0x182539}
   const hairStyle=i%4,cap=officer||service,badge=cap||employee
   const parts=d.crew?{Braid:officer,PeakLeather:officer||service,Peak:officer||service,LongHair:!officer&&!service&&i%2===0,Beard:i%4===1,Glasses:i%3===1,Badge:officer||service||employee}:
   {Braid:officer,PeakLeather:cap,Peak:cap,
    SweepHair:!cap&&hairStyle===1,LongHair:!cap&&hairStyle===2,BunHair:!cap&&hairStyle===3,
    Beard:i%4===1,Glasses:i%3===1,Badge:badge,BadgeTrim:badge}
   root.traverse(o=>{
    if(!o.isMesh)return
    const name=o.material.name
    o.visible=parts[name]??true;o.frustumCulled=false;o.castShadow=true
    // UV projection is shared by all civilian clones; only materials vary.
    if(!d.crew&&cloth&&fabricNames.has(name)&&!o.geometry.attributes.uv){
     const p=o.geometry.attributes.position,uv=[]
     for(let j=0;j<p.count;j++)uv.push((p.getX(j)+p.getZ(j)*.48)*3.8,p.getY(j)*3.8)
     o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    }
    if(colors[name]!==undefined){
     const id=name+':'+colors[name]
     if(!cache.has(id)){
       const mat=o.material.clone();mat.color.setHex(colors[name])
       if(!d.crew&&cloth&&fabricNames.has(name)){
        // Reuse the existing original twill and keep wool less specular than
        // the leather, without additional downloaded textures or materials.
        Object.assign(mat,{map:cloth,roughnessMap:cloth,bumpMap:cloth,bumpScale:.0009,roughness:.87})
       }
       cache.set(id,mat)
     }
     o.material=cache.get(id)
    }
   })
   const actor=skeleton(root,d.seed,false,d.crew?null:d)
   if(!d.crew)actor.face=civilianFace(root,d)
   root.scale.set(d.width,d.height,d.width)
   return actor
 }
 return {make,dispose(){cache.forEach(m=>m.dispose())}}
}

// Portraits are rendered from the same wardrobe as the world character.
export function portrait(renderer,wardrobe,d){
 if(d.photo)return d.photo
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.01,5)
 const actor=wardrobe.make(d)
 actor.root.scale.setScalar(1);actor.animate(.1,0,false,true,0,0,true);actor.face?.update(.1,'portrait')
 scene.add(actor.root,new T.HemisphereLight(0xfff1e6,0x9aa8cf,1.38))
 const key=new T.DirectionalLight(0xffedce,3.5),rim=new T.DirectionalLight(0xff3751,4.6)
 key.position.set(2,3,3);rim.position.set(-2,2,-1);scene.add(key,rim)
 camera.position.set(-.39,1.689,1.12);camera.lookAt(0,1.639,0)
 const old=renderer.getRenderTarget(),target=new T.WebGLRenderTarget(256,256,{colorSpace:T.SRGBColorSpace})
 scene.background=new T.Color(0x24171e)
 const raw=new Uint8Array(256*256*4)
 try{
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.readRenderTargetPixels(target,0,0,256,256,raw)
 }finally{renderer.setRenderTarget(old);target.dispose();actor.root.traverse(o=>o.skeleton?.dispose())}
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d'),data=ctx.createImageData(256,256)
 for(let i=0;i<256;i++)data.data.set(raw.subarray(i*1024,(i+1)*1024),(255-i)*1024)
 ctx.putImageData(data,0,0)
 return d.photo=c.toDataURL()
}