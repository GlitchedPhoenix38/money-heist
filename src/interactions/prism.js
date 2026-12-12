export const tiles=[
 ['◆','Ruby','#ff4261'],['✦','Amber','#ffd280'],['⬢','Jade','#56e6c1'],['●','Azure','#7fafff']]
export function prismGame(level=0){
 let target=[],input=[],status
 function reset(n=level){
   level=n
   target=Array.from({length:[3,5,8][level]},()=>Math.floor(Math.random()*tiles.length))
   input=[];status='playing'
 }
 function pick(i){
   if(status!=='playing'||!tiles[i])return
   input.push(i)
   if(target[input.length-1]!==i)status='miss'
   else if(input.length===target.length)status='solved'
 }
 reset()
 return {pick,reset,get level(){return level},get status(){return status},get target(){return target},get input(){return input}}
}