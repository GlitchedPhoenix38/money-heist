// Read-only role insights for fictional field assignments. No rewards, puzzle
// completion, save writes, combat effects or permission changes occur here.
const labels=Object.freeze({vale:'Plan',lumen:'Level',rook:'Range',sable:'Preview'})
export function crewInsight(){
 let activeKey='',remaining=0,message=''
 function resolve(id,context,enabled){
  if(!enabled||!Object.hasOwn(labels,id)||!context)return null
  const {route,step,total,floor,distance,next}=context
  if(typeof route!=='string'||!Number.isInteger(step)||!Number.isInteger(total)||step<0||step>=total||!Number.isFinite(distance)||distance<0||!Number.isFinite(floor))return null
  const text=id==='vale'?`Vale · ${total-step} inspection${total-step===1?'':'s'} left`:
    id==='lumen'?`Lumen · ${floor<-.3?'Lower level':'Ground level'}`:
    id==='rook'?`Rook · ${Math.ceil(distance)} m straight-line`:
    `Sable · ${typeof next==='string'&&next?next:'Final inspection'}`
  return {key:`${id}:${route}:${step}`,label:labels[id],text}
 }
 function reset(){activeKey='';remaining=0;message=''}
 function tick(dt,option){
  if(!option||option.key!==activeKey){reset();return}
  remaining=Math.max(0,remaining-Math.max(0,Number.isFinite(dt)?dt:0))
  if(!remaining)message=''
 }
 function activate(option){
  if(!option)return false
  if(activeKey===option.key&&remaining>0)return false
  activeKey=option.key;message=option.text;remaining=4
  return true
 }
 return {resolve,tick,activate,reset,get message(){return message},get cooling(){return remaining>0}}
}
