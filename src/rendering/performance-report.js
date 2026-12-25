// Local opt-in report with a bounded rolling window. No network or persisted telemetry.
export function performanceReport(capacity=120){
 const gaps=new Float64Array(capacity)
 let index=0,length=0,worst=0,stalls=0,maxMain=0,elapsed=0
 function sample(gap,main){
   if(!Number.isFinite(gap)||gap<=0)return false
   gaps[index]=gap;index=(index+1)%capacity;length=Math.min(capacity,length+1)
   worst=Math.max(worst,gap);if(gap>=1000)stalls++
   if(Number.isFinite(main))maxMain=Math.max(maxMain,main)
   elapsed+=gap
   if(elapsed<1000)return false
   elapsed=0;return true
 }
 function snapshot(){
   const sorted=Array.from(gaps.subarray(0,length)).sort((a,b)=>a-b)
   const avg=sorted.reduce((a,b)=>a+b,0)/Math.max(1,length)
   return {fps:avg?1000/avg:0,p95:sorted[Math.min(length-1,Math.floor(length*.95))]??0,worst,stalls,maxMain}
 }
 return {sample,snapshot}
}

// Bounded, chronological copies on demand. The hot path only replaces slots.
function ring(size){
 const data=[]
 let cursor=0,total=0
 return {
   add(value){data[cursor]=value;cursor=(cursor+1)%size;total++},
   read(){return {total,rows:structuredClone(data.slice(cursor).concat(data.slice(0,cursor)))}}
 }
}
export function sessionTrace(clock=performance){
 const start=clock.now(),events=ring(128),frames=ring(600),tasks=ring(128)
 let phase='',since=start,active=false,activeMs=0,input=null,first=false
 const elapsed=now=>activeMs+(active?now-since:0)
 function mark(name,playing=false){
   if(name===phase&&playing===active)return
   const now=clock.now()
   activeMs=elapsed(now);since=now;active=playing;phase=name
   events.add({at:now,phase,activeMs})
 }
 return {
   mark,
   input(time){
     const now=clock.now()
     if(!active||input!==null||!Number.isFinite(time)||time<start||time>now)return
     input={time,dispatchMs:now-time}
     if(!first){first=true;events.add({at:now,phase:'first-input',activeMs:elapsed(now)})}
   },
   task(at,duration){tasks.add([at,duration])},
   frame(at,metrics){
     frames.add({at,phase,...metrics,...(input&&{dispatchMs:input.dispatchMs,toFrameMs:at-input.time})})
     input=null
   },
   read(){
     const now=clock.now()
     return {start,wallMs:now-start,activeMs:elapsed(now),events:events.read(),frames:frames.read(),longTasks:tasks.read()}
   }
 }
}

export function browserTrace(signal){
 const trace=sessionTrace()
 let observer
 if(globalThis.PerformanceObserver?.supportedEntryTypes?.includes('longtask')){
   observer=new PerformanceObserver(list=>{
     for(const entry of list.getEntries())trace.task(entry.startTime,entry.duration)
   })
   observer.observe({type:'longtask',buffered:true})
   signal.addEventListener('abort',()=>observer.disconnect(),{once:true})
 }
 for(const type of ['keydown','pointerdown','pointermove','mousemove']){
   window.addEventListener(type,e=>{if(e.isTrusted)trace.input(e.timeStamp)},{capture:true,passive:true,signal})
 }
 document.addEventListener('visibilitychange',()=>trace.mark(document.hidden?'hidden':'visible'),{signal})
 return {...trace,longTasksSupported:!!observer}
}
