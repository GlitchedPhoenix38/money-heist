// PixelFX visual-only overlay. No game clock, input, camera or save state.
import {createFrame,clearFrame,painterFor,resolveOptions,createFx,composite} from '../vendor/pixelfx/src/core/index.js'
import * as diamond from '../vendor/pixelfx/src/fx/transitions/diamond-wipe.js'
import * as collect from '../vendor/pixelfx/src/fx/pickups/collect-burst.js'
import {atlases} from './pixelfx-atlas.js'

const gold=['#100d14','#211724','#442a32','#77423e','#996347','#bd8b54','#d9b17d','#e7c79b']
const ink='#090b12'
export const effectSettings=(cfg,reduced)=>!reduced&&Number(cfg?.fx)>=1
const loaded=new Map()
function atlas(name){
 if(typeof Image==='undefined')return null
 if(!loaded.has(name)){
   const img=new Image(),meta=atlases[name]
   img.decoding='async';img.src=new URL('assets/visuals/'+meta.filename,document.baseURI).href
   loaded.set(name,img)
 }
 const picture=loaded.get(name),meta=atlases[name]
 return picture.complete&&picture.naturalWidth===meta.w*meta.cols&&picture.naturalHeight===meta.h*meta.rows?{picture,meta}:null
}
export function preloadVisuals(cfg){
 if(!effectSettings(cfg,globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches))return Promise.resolve([])
 for(const name of Object.keys(atlases))atlas(name)
 return Promise.allSettled([...loaded.values()].map(img=>img.decode?.()))
}
export const filmTheme=name=>['transit','restoration','complication'].includes(name)?'memory':'diamond'
export function atlasIndex(meta,t){return Math.min(meta.n-1,Math.max(0,Math.round(t*meta.fps)))}


// 15 samples/s for the overlay; world still renders at its own frame rate.
export function filmSample(elapsed,duration){
 const edge=Math.min(.65,duration*.2),steps=Math.max(1,Math.round(edge*15))
 if(elapsed<edge)return 1+Math.floor(Math.max(0,elapsed)/edge*steps)/steps
 if(elapsed>=duration-edge)return Math.min(1,Math.floor((elapsed-duration+edge)/edge*steps)/steps)
 return null
}
function surface(parent,kind,w,h){
 const canvas=document.createElement('canvas')
 canvas.className='pixel-overlay '+kind;canvas.setAttribute('aria-hidden','true')
 canvas.width=w;canvas.height=h;canvas.hidden=true
 let ctx,image
 try{ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return null;image=ctx.createImageData(w,h)}catch{return null}
 parent.append(canvas)
 const frame=createFrame(w,h)
 let shown=false
 return {
   draw(paint,light=.22){
     clearFrame(frame);paint(frame);composite(frame,image.data,null,light)
     ctx.putImageData(image,0,0);canvas.hidden=false;shown=true;delete canvas.dataset.atlas;delete canvas.dataset.atlasName
   },
   drawAtlas(asset,t){
     if(!asset||typeof ctx.drawImage!=='function')return false
     const {picture,meta}=asset,i=atlasIndex(meta,t)
     try{
       ctx.clearRect(0,0,w,h)
       ctx.drawImage(picture,(i%meta.cols)*meta.w,Math.floor(i/meta.cols)*meta.h,meta.w,meta.h,0,0,w,h)
       canvas.hidden=false;shown=true;canvas.dataset.atlas='true';canvas.dataset.atlasName=meta.filename;return true
     }catch{return false}
   },
   clear(){if(shown){ctx.clearRect(0,0,w,h);canvas.hidden=true;shown=false}}
 }
}
export function cinematicFX(parent){
 const s=surface(parent,'pixel-film',320,180)
 if(!s)return null
 const options=resolveOptions(diamond.meta,{palette:gold,color:ink,seed:11})
 let last=null
 return {
   sample(t,theme='diamond'){
     if(t===null){this.clear();return false}
     const baked=atlas(theme),key=baked?theme+':'+atlasIndex(baked.meta,t):'fallback:'+t
     if(last!==key){
       if(!s.drawAtlas(baked,t))s.draw(frame=>diamond.draw(painterFor(frame),t,options),.18)
       last=key
     }
     return true
   },
   clear(){s.clear();last=null}
 }
}
export function rewardFX(parent){
 const [w,h]=collect.meta.size
 const s=surface(parent,'pixel-reward',w,h)
 if(!s)return null
 let instance=null,time=0,drawn=-1
 return {
   start(){instance=createFx(collect,{x:collect.meta.origin[0],y:collect.meta.origin[1],palette:gold,seed:3,light:.3});time=0;drawn=-1;this.tick(0)},
   tick(dt){
     if(!instance)return
     time+=Math.max(0,dt)
     if(time>=collect.meta.duration){this.clear();return}
     const next=Math.floor(time*15)
     if(next===drawn)return
     const baked=atlas('reward')
     if(!s.drawAtlas(baked,time)){
       instance.update(Math.max(0,next/15-instance.t))
       s.draw(frame=>instance.draw(frame),.22)
     }
     drawn=next
   },
   clear(){instance=null;s.clear();drawn=-1}
 }
}


// A results-only decorative badge: no playback loop once expired or removed.
export function resultFX(parent){
 const m=atlases.achievement,s=surface(parent,'pixel-achievement',m.w,m.h)
 if(!s)return null
 let time=0,drawn=-1,active=true
 return {
   get active(){return active},
   tick(dt){
     if(!active)return
     time+=Math.max(0,dt)
     if(time>=m.duration){this.clear();return}
     const a=atlas('achievement'),index=atlasIndex(m,time)
     if(a&&index!==drawn){s.drawAtlas(a,time);drawn=index}
   },
   clear(){active=false;s.clear()}
 }
}
