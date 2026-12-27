// One top-level game per document. Home, training and mission changes are
// routes inside the legacy world, never reasons to start another render loop.
export function gameModes(bootLegacy,clock,bootStory){
 return modeRegistry([
   {id:'legacy',enabled:true,boot:bootLegacy},
   {id:'story',enabled:typeof bootStory==='function',boot:bootStory}
 ],clock)
}

export function modeRegistry(descriptors,clock=globalThis){
 const modes=new Map()
 for(const {id,enabled,boot} of descriptors){
   if(modes.has(id))throw Error('Duplicate game mode: '+id)
   if(!id||typeof enabled!=='boolean'||enabled&&typeof boot!=='function')throw Error('Invalid game mode')
   modes.set(id,{enabled,boot})
 }
 const controller=new AbortController(),{signal}=controller
 const resources=[]
 let active=null,started,frameId=null
 // Register at acquisition time so partial boots also unwind in reverse order.
 function own(resource){
   if(signal.aborted){
     resource.dispose()
     throw signal.reason
   }
   resources.push(resource)
   return resource
 }
 function dispose(){
   if(signal.aborted)return
   controller.abort()
   if(frameId!==null)clock.cancelAnimationFrame(frameId)
   frameId=null
   while(resources.length){
     try{resources.pop().dispose()}catch(error){console.error('Game cleanup failed',error)}
   }
 }
 async function run(mode){
   try{
     if(signal.aborted)return false
     const draw=await mode.boot({own,signal})
     if(signal.aborted)return false
     function frame(now){
       if(signal.aborted)return
       draw(now)
       if(!signal.aborted)frameId=clock.requestAnimationFrame(frame)
     }
     frame(performance.now())
     return !signal.aborted
   }catch(error){
     if(signal.aborted)return false
     dispose()
     throw error
   }
 }
 async function start(id){
   const mode=modes.get(id)
   if(!mode)throw Error('Unknown game mode: '+id)
   if(!mode.enabled)throw Error('Game mode disabled: '+id)
   if(signal.aborted)throw Error('Game disposed')
   if(active!==null&&active!==id)throw Error('Game already active')
   if(active===null){
     active=id
     started=Promise.resolve().then(()=>run(mode))
   }
   return started
 }
 return {start,dispose,signal}
}
