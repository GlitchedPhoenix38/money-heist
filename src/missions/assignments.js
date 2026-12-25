const stamps=[
 ['Proofreader','The missing tower was left out on purpose. A blank plate kept the ink off the windows.'],
 ['Night passenger','The last eastbound tram carried the plate wrapped in a conductor’s blue scarf.'],
 ['Keeper of light','The tower windows spell the initials of the night shift in pairs of brass dots.']
]
export const routes=[
 {id:'print',title:'The missing print',steps:[
   ['collection-poster','Read the poster west of the bank doors'],
   ['square-sun','Inspect the sun in the square'],
   ['atrium-rings','Examine the rings under the chandelier']
 ],ending:'Sable · One tower is missing from the poster. Find the original plate.'},
 {id:'tram',title:'The last tram',steps:[
   ['proof','Go around the west side of the bank to the print room'],
   ['ledger','Cross the square to the shelter along the east wall'],
   ['first-series','Inspect the first banknotes in the gallery']
 ],ending:'Rook · The tram workers printed that tower on every note. Who paid them?'},
 {id:'issue',title:'First issue',steps:[
   ['cast-gold','Read the date on the gallery gold'],
   ['meridian-seal','Check the seal at the far end'],
   ['square-sun','Return to the mosaic outside the bank']
 ],ending:'Vale · No patron. Every worker gave one hour of pay. That tower belongs to them.'}
]
const key='meridian.field.v1'
const validRelayTime=n=>Number.isFinite(n)&&n>0&&n<=Number.MAX_SAFE_INTEGER/10
export function assignments(storage=()=>globalThis.localStorage){
 const progress=new Map(),finished=new Set()
 let tools=true
 let selected=null,relay=-1,elapsed=0,best=Infinity
 const circuit=[
   ['square-sun','Inspect the square sun to start'],
   ['proof','West Print Room'],
   ['ledger','East Tram Shelter'],
   ['atrium-rings','Atrium rings'],
   ['meridian-seal','Gallery seal']
 ]
 function trial(){
   selected=null;relay=0;elapsed=0
 }
 function tick(dt){
   if(relay>0&&relay<circuit.length)elapsed+=dt
 }
 function record(){return Number.isFinite(best)?' · Best '+best.toFixed(1)+' s':''}
 try{
   const data=JSON.parse(storage().getItem(key))
   if(validRelayTime(data?.relayBest))best=data.relayBest
   for(const r of routes){
     const n=data?.[r.id]
     if(Number.isInteger(n)&&n>=0&&n<=r.steps.length)progress.set(r,n)
     if(n===r.steps.length||(Array.isArray(data?.completed)&&data.completed.includes(r.id)))finished.add(r)
   }
 }catch{}
 function save(){
   try{storage().setItem(key,JSON.stringify({...Object.fromEntries(routes.map(r=>[r.id,count(r)])),completed:[...finished].map(r=>r.id),...(Number.isFinite(best)?{relayBest:best}:{})}))}catch{}
 }
 const count=r=>progress.get(r)||0
 function unlocked(r){
   return routes.slice(0,routes.indexOf(r)).every(previous=>finished.has(previous))
 }
 function choose(r){
   if(r&&!unlocked(r))return
   relay=-1;selected=r
   if(r&&count(r)===r.steps.length){progress.set(r,0);save()}
 }
 function inspect(id){
   if(relay>=0){
     if(circuit[relay]?.[0]===id&&++relay===circuit.length&&validRelayTime(elapsed)&&elapsed<best){best=elapsed;save()}
     return
   }
   if(!selected||selected.steps[count(selected)]?.[0]!==id)return
   progress.set(selected,count(selected)+1)
   if(count(selected)===selected.steps.length)finished.add(selected)
   save()
 }
 function guidance(p,location){
   if(!tools||!p||!location||!finished.size||!selected)return ''
   const n=count(selected),step=selected.steps[n]
   if(!step)return ''
   const point=location(step[0])
   if(!point)return ''
   const [x,y,z]=point
   let text=''
   if(finished.has(routes[0]))text+=' · Rook: '+Math.ceil(Math.hypot(p.x-x,p.y-y,p.z-z))+' m'
   if(finished.has(routes[1]))text+=' · Lumen: '+(y<0?'B1':'Ground')
   const next=selected.steps[n+1]
   if(finished.has(routes[2])&&next)text+=' · Sable: next, '+next[1].toLowerCase()
   return text
 }
 function goal(fallback,p,location){
   if(relay>=0)return 'Relay · '+elapsed.toFixed(1)+' s · '+(circuit[relay]?.[1]||'Finished'+record()+' [J]')
   if(!selected)return fallback+'   ·   [J] Journal'
   const n=count(selected)
   return selected.title+'   '+n+'/'+selected.steps.length+'   ·   '+(selected.steps[n]?.[1]||selected.ending+' [J]')+guidance(p,location)
 }
 function roleContext(p,location){
   if(!tools||relay>=0||!selected||!p||typeof location!=='function')return null
   const step=count(selected),entry=selected.steps[step]
   if(!entry)return null
   const point=location(entry[0])
   if(!point||point.length!==3)return null
   const [x,y,z]=point
   return {route:selected.id,step,total:selected.steps.length,floor:y,
     distance:Math.hypot(p.x-x,p.y-y,p.z-z),next:selected.steps[step+1]?.[1]}
 }
 function rewards(){
   return routes.flatMap((r,i)=>finished.has(r)?[stamps[i]]:[])
 }
 return {toggleTools(){tools=!tools},get tools(){return tools},trial,tick,record,get racing(){return relay>=0},get active(){return !!selected||relay>=0},rewards,unlocked,choose,count,inspect,goal,roleContext,routes}
}
