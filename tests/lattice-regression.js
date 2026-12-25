import assert from 'node:assert/strict'
import {latticeGame,latticeSolutions} from '../src/interactions/lattice.js'
import {latticePanel} from '../src/ui/lattice.js'
for(let v=0;v<2;v++){
 const game=latticeGame(v),fixed=game.state.fixed,solutions=latticeSolutions(fixed);assert.equal(solutions.length,1)
 const solution=solutions[0];assert(!game.check());assert(!game.cycle(-1));assert(!game.cycle(9));assert(!game.cycle(1.5));assert(!game.cycle(fixed.findIndex(x=>x>=0)))
 const original=game.state.board;const hint=game.hint();assert.equal(hint.value,solution[hint.index]);assert.deepEqual(game.state.board,original)
 for(let i=0;i<9;i++)if(fixed[i]<0){let n=0;while(game.state.board[i]!==solution[i]){assert(game.cycle(i));assert(++n<=4)}}
 assert(game.check());assert(game.state.solved);assert(!game.check());assert(!game.cycle(hint.index));game.reset();assert.deepEqual(game.state.board,fixed);assert.equal(game.state.moves,0)
 // A completely filled, but invalid grid must not solve. Restart remains available.
 for(let i=0;i<9;i++)if(fixed[i]<0)game.cycle(i)
 assert(!game.check());assert(!game.state.solved);game.reset()
}
assert.deepEqual(latticeSolutions([0,0,-1,-1,-1,-1,-1,-1,-1]),[])
// Lightweight actual UI-controller fixture: DOM shape only; no visual/browser claim.
const element=()=>({children:[],dataset:{},disabled:false,textContent:'',setAttribute(){},append(e){this.children.push(e)},focus(){globalThis.document.activeElement=this},click(){if(!this.disabled)this.onclick?.()}})
globalThis.document={createElement:element,activeElement:null}
const panel={setAttribute(){},set innerHTML(_){this.board=element();this.commands=element();this.message=element()},querySelector(q){
 if(q==='.latticeBoard')return this.board;if(q==='.latticeCommands')return this.commands;if(q==='.latticeMessage')return this.message
 const list=[...this.board.children,...this.commands.children].filter(e=>!e.disabled)
 const key=q.match(/data-key="?(\d+)/),cmd=q.match(/data-command=([a-z]+)/)
 return key?list.find(e=>e.dataset.key==key[1]):cmd?list.find(e=>e.dataset.command===cmd[1]):list[0]
},querySelectorAll(){return [...this.board.children,...this.commands.children].filter(e=>!e.disabled)}}
const game=latticeGame(),solution=latticeSolutions(game.state.fixed)[0];let solved=0,exits=0,clicks=0
const ui=latticePanel(panel,game,{click(){clicks++}},{done(){solved++},exit(){exits++}});ui.show()
const key=code=>ui.key({code,preventDefault(){}})
const before=game.state.board;key('Digit1');assert.deepEqual(game.state.board,before,'fixed clue unaffected by keyboard')
for(let i=0;i<9;i++)if(game.state.fixed[i]<0)while(game.state.board[i]!==solution[i])key('Digit'+(i+1))
panel.querySelector('[data-command=check]').click();assert.equal(solved,1);assert(game.state.solved);assert(clicks>0)
ui.show();assert(!panel.querySelector('[data-command=check]'));key('KeyR');assert(!game.state.solved);key('Escape');assert.equal(exits,1)
console.log('Archive lattice: two unique solutions, fixed clues, hint/reset, wrong-grid rejection and actual keyboard/UI callbacks passed (DOM fixture)')
