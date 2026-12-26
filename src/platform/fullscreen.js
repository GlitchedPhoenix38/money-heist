// Native fullscreen is asynchronous and can change without our intervention.
// The actual document element, never a resolved Promise, is authoritative.
export function fullscreenController(root,{doc=document,win=window,fit=()=>{},timeout=1800}={}){
 const abort=new AbortController(),{signal}=abort,listeners=new Set()
 let pending=null,timer=null,denied=false,disposed=false,sequence=0
 const active=()=>doc.fullscreenElement===root
 const supported=()=>doc.fullscreenEnabled!==false&&typeof root.requestFullscreen==='function'
 const state=()=>active()?(pending==='exit'?'requesting':'exit'):pending?'requesting':denied||!supported()?'fit':'enter'
 function emit(){if(disposed)return;fit();for(const fn of listeners)fn(state())}
 function clear(){win.clearTimeout(timer);timer=null;pending=null}
 function sync(){
   // A late native transition is still valid even after a timed-out request.
   if(active()){denied=false;if(pending!=='exit')clear()}
   else if(pending==='exit')clear()
   emit()
 }
 function fail(){if(disposed)return;clear();denied=!active();emit()}
 function request(retry=false){
   if(disposed||pending)return
   if(!active()&&(!supported()||denied&&!retry)){denied=true;emit();return}
   pending=active()?'exit':'enter';emit()
   const intent=pending,requestId=++sequence
   timer=win.setTimeout(fail,timeout)
   try{
     const result=intent==='exit'?doc.exitFullscreen():root.requestFullscreen()
     // Browsers may resolve before dispatching fullscreenchange; sync against
     // actual state and leave the timeout armed if it has not changed.
     Promise.resolve(result).then(()=>{if(!disposed&&requestId===sequence&&pending===intent&&(intent==='enter'?active():!active()))sync()},()=>{if(requestId===sequence&&pending===intent)fail()})
   }catch{fail()}
 }
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal})
 on(doc,'fullscreenchange',sync);on(doc,'fullscreenerror',fail)
 on(win,'focus',sync);on(win,'blur',()=>{if(pending)fail();else sync()})
 return {get state(){return state()},get active(){return active()},request,
   subscribe(fn){listeners.add(fn);fn(state());return ()=>listeners.delete(fn)},
   dispose(){disposed=true;clear();abort.abort();listeners.clear()}}
}
