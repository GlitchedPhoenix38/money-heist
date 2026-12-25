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
