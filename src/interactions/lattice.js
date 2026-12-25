// Original fictional constellation mosaic. The only rules are three symbols
// once per row and column, and the printed fixed clues. No real lock or code.
export const latticeSymbols=Object.freeze(['Sun','Moon','Star'])
const givens=Object.freeze([[0,1,-1,-1,2,-1,-1,-1,1],[2,-1,1,-1,1,-1,1,-1,0]].map(Object.freeze))
const rows=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]]
function possible(board){return rows.every(row=>{const values=row.map(i=>board[i]).filter(v=>v>=0);return new Set(values).size===values.length})}
export function latticeSolutions(clues){
 if(!Array.isArray(clues)||clues.length!==9||clues.some(v=>!Number.isInteger(v)||v< -1||v>2)||!possible(clues))return []
 const board=clues.slice(),solutions=[]
 function search(){
   const i=board.indexOf(-1)
   if(i===-1){solutions.push(board.slice());return}
   for(let v=0;v<3;v++){board[i]=v;if(possible(board))search()}board[i]=-1
 }
 search();return solutions
}
export function latticeGame(variant=0){
 const fixed=givens[Number.isInteger(variant)?Math.abs(variant)%givens.length:0],solution=latticeSolutions(fixed)[0]
 let board=[],solved=false,moves=0,message=''
 function reset(){board=fixed.slice();solved=false;moves=0;message='Each row and column must contain the Sun, Moon and Star exactly once.'}
 function cycle(i){
   if(solved||!Number.isInteger(i)||i<0||i>=9||fixed[i]>=0)return false
   board[i]=(board[i]+2)%4-1;moves++;message='Fill the empty or movable tiles, then check the mosaic.';return true
 }
 function check(){
   if(solved)return false
   if(board.includes(-1)){message='Complete every empty tile first.';return false}
   if(!possible(board)){message='A row or column repeats a symbol. Every row and column needs all three.';return false}
   solved=true;message='Constellation restored.';return true
 }
 function hint(){
   if(solved)return null
   const i=board.findIndex((v,i)=>fixed[i]<0&&v!==solution[i]);if(i<0){message='The constellation is ready. Check the mosaic.';return null}
   const value=solution[i];message=`Sable · Review row ${Math.floor(i/3)+1}, column ${i%3+1}: the ${latticeSymbols[value]} belongs there.`
   return {index:i,value}
 }
 reset();return {cycle,reset,check,hint,get state(){return {board:board.slice(),fixed:fixed.slice(),solved,moves,message}}}
}
