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
export function assignments(){
 const progress=new Map(),finished=new Set()
 let selected=null
 try{
   const data=JSON.parse(localStorage.getItem(key))
   for(const r of routes){
     const n=data?.[r.id]
     if(Number.isInteger(n)&&n>=0&&n<=r.steps.length)progress.set(r,n)
     if(n===r.steps.length||data?.completed?.includes?.(r.id)===true)finished.add(r)
   }
 }catch{}
 function save(){
   try{localStorage.setItem(key,JSON.stringify({...Object.fromEntries(routes.map(r=>[r.id,count(r)])),completed:[...finished].map(r=>r.id)}))}catch{}
 }
 const count=r=>progress.get(r)||0
 function unlocked(r){
   return routes.slice(0,routes.indexOf(r)).every(previous=>finished.has(previous))
 }
 function choose(r){
   if(r&&!unlocked(r))return
   selected=r
   if(r&&count(r)===r.steps.length){progress.set(r,0);save()}
 }
 function inspect(id){
   if(!selected||selected.steps[count(selected)]?.[0]!==id)return
   progress.set(selected,count(selected)+1)
   if(count(selected)===selected.steps.length)finished.add(selected)
   save()
 }
 function goal(fallback){
   if(!selected)return fallback+'   ·   [J] Journal'
   const n=count(selected)
   return selected.title+'   '+n+'/'+selected.steps.length+'   ·   '+(selected.steps[n]?.[1]||selected.ending+' [J]')
 }
 return {unlocked,choose,count,inspect,goal,routes}
}
