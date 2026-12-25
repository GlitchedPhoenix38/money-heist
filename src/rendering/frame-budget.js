// Resolution is a session-only ceiling adjustment; do not rewrite saved graphics preferences.
export function initialQuality(gpu,coarse=false){
 return coarse||/SwiftShader|llvmpipe|software rasterizer/i.test(gpu)?0:/RTX|Radeon RX/i.test(gpu)?2:1
}
export function pixelScale(requested,width,height,adaptive=true,coarse=false){
 if(!adaptive)return requested
 const budget=coarse?750000:2211840
 return Math.min(requested,Math.sqrt(budget/Math.max(1,width*height)))
}
export function frameBudget(){
 let scale=1,elapsed=0,frames=0,fast=0,slow=0,cooldown=0
 function reset(value){scale=value;elapsed=frames=fast=slow=cooldown=0}
 function sample(ms,ceiling,enabled=true){
   if(!enabled)return ceiling
   // Ignore background/resume gaps and individual compilation stalls.
   if(!Number.isFinite(ms)||ms<=0){return scale}
   ms=Math.min(ms,250)
   elapsed+=ms;frames++;cooldown=Math.max(0,cooldown-ms)
   if(elapsed<2000)return scale
   const average=elapsed/frames;elapsed=frames=0
   if(average>32){slow++;fast=0}
   else if(average<19){fast++;slow=0}
   else{slow=fast=0}
   const floor=Math.min(ceiling,.45)
   if(!cooldown&&slow>=2&&scale>floor){
     scale=Math.max(floor,scale*.82);slow=0;cooldown=4000
   }else if(!cooldown&&fast>=6&&scale<ceiling){
     scale=Math.min(ceiling,scale*1.08);fast=0;cooldown=8000
   }
   return scale
 }
 return {reset,sample,get scale(){return scale}}
}
