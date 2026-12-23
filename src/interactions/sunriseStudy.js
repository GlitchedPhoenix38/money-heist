// An optional fictional art restoration puzzle. This is wholly separate
// from the mission engine, real security, progression and saved scores.
export const studyPoint=[0,-4.5,-31.6]
export const studyRequirement=3
export const studyNear=p=>Math.abs(p.y-studyPoint[1])<.85&&
 Math.hypot(p.x-studyPoint[0],p.z-studyPoint[2])<1.6

const order=[0,1,2,3,4,5,6,7,8]
// Every pair is horizontally or vertically adjacent on a 3x3 board.
// Reversing these swaps always reconstructs the original mosaic.
const shuffle=[[0,1],[1,4],[4,5],[5,8],[8,7],[7,6],[6,3],[3,0],[1,2],[2,5],[4,7]]
const neighbors=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1

export function sunriseStudy(noteCount){
 const state={tiles:[],selected:-1,moves:0,solved:false,completed:false,message:''}
 const instructions='Select two neighboring pieces to swap them. Match the reference mosaic.'
 function restart(){
   state.tiles=order.slice()
   for(const [a,b] of shuffle)[state.tiles[a],state.tiles[b]]=[state.tiles[b],state.tiles[a]]
   state.selected=-1;state.moves=0;state.solved=false;state.message=instructions
 }
 function reset(){state.completed=false;restart()}
 function pick(i){
   if(!Number.isInteger(i)||i<0||i>=order.length||state.solved)return false
   const a=state.selected
   if(a===i){state.selected=-1;state.message=instructions;return true}
   if(a<0){state.selected=i;state.message='Select an adjacent piece to swap, or select the same piece to cancel.';return true}
   if(!neighbors(a,i)){state.selected=i;state.message='Selected a different piece. Choose a neighboring piece to swap.';return true}
   ;[state.tiles[a],state.tiles[i]]=[state.tiles[i],state.tiles[a]]
   state.selected=-1;state.moves++
   state.solved=state.tiles.every((v,index)=>v===index)
   if(state.solved){
     state.completed=true;state.message='Sunrise restored. Study complete for this exploration session.'
   }else state.message=instructions
   return true
 }
 reset()
 return {state,reset,restart,pick,get available(){return noteCount()>=studyRequirement}}
}
