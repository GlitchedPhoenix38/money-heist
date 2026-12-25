// Original educational logic puzzle: two crew members contribute
// complementary clues to an invented three-symbol artwork.
export const pairedSymbols=Object.freeze(['Sun','Moon','Star'])
const variants=[{left:0,right:1,center:2},{left:1,right:2,center:0},{left:2,right:0,center:1}]
export function pairedSolutions(level=0){
 const v=variants[Math.max(0,Math.min(2,Number.isInteger(level)?level:0))]
 const out=[]
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){
   const x=[a,b,c]
   if(new Set(x).size===3&&x[1]===v.center&&x.indexOf(v.left)<x.indexOf(v.right))out.push(x)
 }
 return out
}
export function pairedLogicGame(level=0){
 const v=variants[Math.max(0,Math.min(2,Number.isInteger(level)?level:0))],solution=pairedSolutions(level)[0]
 const clues=Object.freeze({lumen:'Lumen · The '+pairedSymbols[v.center]+' belongs in the center.',
  sable:'Sable · The '+pairedSymbols[v.left]+' belongs somewhere to the left of the '+pairedSymbols[v.right]+'.'})
 let board,seen,solved,message
 function reset(){board=[-1,-1,-1];seen=new Set();solved=false;message='Ask both crew members for their clues.'}
 function reveal(id){if(solved||!Object.hasOwn(clues,id))return false;seen.add(id);message=clues[id];return true}
 function cycle(i){if(solved||!Number.isInteger(i)||i<0||i>2)return false;board[i]=(board[i]+2)%4-1;message='Arrange each symbol exactly once.';return true}
 function check(){
   if(solved)return false
   if(seen.size!==2){message='Ask both Lumen and Sable before checking.';return false}
   if(board.includes(-1)||new Set(board).size!==3){message='Fill all three positions with different symbols.';return false}
   if(!board.every((x,i)=>x===solution[i])){message='That arrangement does not fit both clues. Try again.';return false}
   solved=true;message='Both perspectives fit together. Constellation restored.';return true
 }
 reset()
 return {reset,reveal,cycle,check,get state(){return {board:board.slice(),seen:[...seen],clues:{lumen:seen.has('lumen')?clues.lumen:null,sable:seen.has('sable')?clues.sable:null},solved,message}}}
}
