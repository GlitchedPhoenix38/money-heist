// PixelFX visual-only overlay. No game clock, input, camera or save state.
import {createFrame,clearFrame,painterFor,resolveOptions,createFx,composite} from '../vendor/pixelfx/src/core/index.js'
import * as diamond from '../vendor/pixelfx/src/fx/transitions/diamond-wipe.js'
import * as collect from '../vendor/pixelfx/src/fx/pickups/collect-burst.js'

const gold=['#100d14','#211724','#442a32','#77423e','#996347','#bd8b54','#d9b17d','#e7c79b']
const ink='#090b12'
export const effectSettings=(cfg,reduced)=>!reduced&&Number(cfg?.fx)>=1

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
     ctx.putImageData(image,0,0);canvas.hidden=false;shown=true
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
   sample(t){
     if(t===null){this.clear();return false}
     if(last!==t){s.draw(frame=>diamond.draw(painterFor(frame),t,options),.18);last=t}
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
     instance.update(Math.max(0,next/15-instance.t))
     s.draw(frame=>instance.draw(frame),.22);drawn=next
   },
   clear(){instance=null;s.clear();drawn=-1}
 }
}
