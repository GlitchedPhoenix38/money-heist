export const routes=[
 {id:'print',title:'The missing print',steps:[
   ['collection-poster','Read the poster west of the bank doors'],
   ['square-sun','Inspect the sun in the square'],
   ['atrium-rings','Examine the rings under the chandelier']
 ]}
]
const key='meridian.field.v1'
export function assignments(){
 const progress=new Map()
 let selected=null
 try{
   const data=JSON.parse(localStorage.getItem(key))
   for(const r of routes){
     const n=data?.[r.id]
     if(Number.isInteger(n)&&n>=0&&n<=r.steps.length)progress.set(r,n)
   }
 }catch{}
 function save(){
   try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(routes.map(r=>[r.id,count(r)]))))}catch{}
 }
 const count=r=>progress.get(r)||0
 function choose(r){
   selected=r
   if(r&&count(r)===r.steps.length){progress.set(r,0);save()}
 }
 function inspect(id){
   if(!selected||selected.steps[count(selected)]?.[0]!==id)return
   progress.set(selected,count(selected)+1)
   save()
 }
 function goal(fallback){
   if(!selected)return fallback+'   ·   [J] Journal'
   const n=count(selected)
   return selected.title+'   '+n+'/'+selected.steps.length+'   ·   '+(selected.steps[n]?.[1]||'Complete · [J]')
 }
 return {choose,count,inspect,goal,routes}
}
