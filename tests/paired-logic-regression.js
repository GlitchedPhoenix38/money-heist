import assert from 'node:assert/strict'
import {pairedLogicGame,pairedSolutions} from '../src/interactions/paired-logic.js'
import {challenge} from '../src/missions/challenge.js'
for(let level=0;level<3;level++){
 const game=pairedLogicGame(level),solutions=pairedSolutions(level);assert.equal(solutions.length,1)
 const correct=solutions[0];assert(!game.check());assert(!game.reveal('unknown'));assert(!game.cycle(-1))
 for(let i=0;i<3;i++)while(game.state.board[i]!==correct[i])assert(game.cycle(i))
 assert(game.reveal('lumen'));assert(!game.state.clues.sable);assert(!game.check());assert(game.reveal('sable'))
 assert(game.cycle(0));assert(!game.check());while(game.state.board[0]!==correct[0])game.cycle(0)
 assert(game.check());assert(!game.check());assert(!game.cycle(0));game.reset();assert.deepEqual(game.state.board,[-1,-1,-1]);assert.deepEqual(game.state.seen,[])
}
const el=()=>({children:[],dataset:{},disabled:false,textContent:'',hidden:false,setAttribute(){},append(e){this.children.push(e)},focus(){globalThis.document.activeElement=this},click(){if(!this.disabled)this.onclick?.()}})
const panel={...el(),replaceChildren(){this.board=el();this.commands=el();this.clues=el();this.message=el()},set innerHTML(_){this.replaceChildren()},querySelector(q){
 if(q==='.latticeBoard')return this.board;if(q==='.latticeCommands')return this.commands;if(q==='.latticeMessage')return this.message;if(q==='.pairClues')return this.clues
 const list=[...this.board.children,...this.commands.children].filter(e=>!e.disabled),key=q.match(/data-key="?(\d+)/),cmd=q.match(/data-command=([a-z]+)/)
 return key?list.find(e=>e.dataset.key==key[1]):cmd?list.find(e=>e.dataset.command===cmd[1]):list[0]
},querySelectorAll(){return [...this.board.children,...this.commands.children].filter(e=>!e.disabled)}}
globalThis.document={body:el(),createElement:tag=>tag==='section'?panel:el(),activeElement:null}
const outcomes=[],ui=challenge({click(){},chime(){}},ok=>outcomes.push(ok))
ui.show('paired',1,0,false);assert(ui.open)
const key=code=>ui.key({code,preventDefault(){}})
panel.querySelector('[data-command=lumen]').click();panel.querySelector('[data-command=sable]').click()
const correct=pairedSolutions(1)[0];for(let i=0;i<3;i++)for(let n=0;n<=correct[i];n++)key('Digit'+(i+1))
const stale=panel.querySelector('[data-command=check]');stale.click();stale.click();assert.deepEqual(outcomes,[true]);assert(!ui.open)
ui.show('paired',2,0,false);const old=panel.querySelector('[data-command=lumen]');key('Escape');old.click();assert.deepEqual(outcomes,[true,false]);assert(!ui.open)
ui.show('paired',0,0,false);key('Digit1');key('KeyR');assert.match(panel.board.children[0].textContent,/Empty/);ui.close();assert(!ui.open)
console.log('Paired research logic: three unique variants, both clues required, wrong-answer recovery, real challenge keyboard/UI, reset and stale callback guards passed')
