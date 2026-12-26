// Measurements are in CSS pixels. Do not multiply by DPR here; the renderer
// owns its effective pixel scale. Pinch zoom is intentional: keep layout
// bounds stable while the browser pans/magnifies them.
export function availableBounds(layout,visual){
 const valid=n=>Number.isFinite(n)&&n>0
 if(!valid(layout.width)||!valid(layout.height))return null
 if(!visual||Math.abs((visual.scale??1)-1)>.01)return {left:0,top:0,width:layout.width,height:layout.height}
 if(!valid(visual.width)||!valid(visual.height))return null
 const left=Math.max(0,visual.offsetLeft||0),top=Math.max(0,visual.offsetTop||0)
 const width=Math.min(visual.width,layout.width-left),height=Math.min(visual.height,layout.height-top)
 return valid(width)&&valid(height)?{left,top,width,height}:null
}
export function gameRoot(){return document.getElementById?.('gameRoot')??document.body}
const rect=el=>{
 const {left,top,width,height}=el.getBoundingClientRect()
 return {left,top,width,height}
}
export function viewportController(root=gameRoot(),win=window,doc=document){
 const callbacks=new Set(),abort=new AbortController(),{signal}=abort
 let pending=null,settle=null,last=null,applied=null
 const layout=()=>({width:win.innerWidth,height:win.innerHeight})
 const visible=()=>win.visualViewport
 const same=(a,b)=>a&&b&&['left','top','width','height'].every(k=>Math.abs(a[k]-b[k])<.01)
 function measure(){
   const bounds=availableBounds(layout(),visible())
   if(!bounds)return
   if(!same(bounds,applied)){
     applied=bounds
     for(const k of ['left','top','width','height'])root.style[k]=bounds[k]+'px'
   }
   const next=rect(root)
   if(next.width<=0||next.height<=0||same(next,last))return
   last=next
   for(const fn of callbacks)fn(next)
 }
 function schedule(){
   if(signal.aborted||pending!==null)return
   pending=win.requestAnimationFrame(()=>{pending=null;measure()})
 }
 function changed(){
   schedule()
   win.clearTimeout(settle)
   settle=win.setTimeout(schedule,220)
 }
 const on=(target,event,fn)=>target?.addEventListener(event,fn,{signal})
 for(const event of ['resize','orientationchange','pageshow','focus'])on(win,event,changed)
 for(const event of ['resize','scroll'])on(visible(),event,changed)
 for(const event of ['fullscreenchange','fullscreenerror','visibilitychange'])on(doc,event,changed)
 on(win.screen?.orientation,'change',changed)
 const observer=win.ResizeObserver?new win.ResizeObserver(schedule):null
 observer?.observe(root);if(root.parentElement)observer?.observe(root.parentElement)
 measure()
 return {
   get bounds(){return last??rect(root)},schedule,
   subscribe(fn){callbacks.add(fn);if(last)fn(last);return ()=>callbacks.delete(fn)},
   snapshot(){
     const v=visible()
     return {layout:layout(),parent:root.parentElement?rect(root.parentElement):null,
       visible:v?{width:v.width,height:v.height,left:v.offsetLeft,top:v.offsetTop,scale:v.scale}:null,root:rect(root)}
   },
   dispose(){abort.abort();observer?.disconnect();if(pending!==null)win.cancelAnimationFrame(pending);win.clearTimeout(settle);callbacks.clear()}
 }
}
