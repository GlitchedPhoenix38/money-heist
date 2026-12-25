// Stage 10: lightweight DOM contract for the real mission radio HUD.
// This is a fixture, not a public-input, WebGL or hardware acceptance test.
import assert from 'node:assert/strict'
import {missionHUD} from '../src/missions/hud.js'
import {campaign} from '../src/missions/campaign.js'
import {blackTideDefinition} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
import {PerspectiveCamera,Vector3} from 'three'

const nodes=new Map()
const element=()=>({hidden:false,textContent:'',style:{},children:[],insertAdjacentHTML(){},querySelector(){return null}})
for(const selector of ['#hud','#operation','#radio','#notice','#markers','#bonus','#objective small','#goal','#bars meter','#place','#reserve','#prompt','#crewHint'])nodes.set(selector,element())
const radio=nodes.get('#radio')
radio.firstChild={src:''}
const radioName=element(),radioText=element()
radio.querySelector=selector=>selector==='small'?radioName:selector==='span'?radioText:null
nodes.get('#markers').children=[element(),element()]
globalThis.document={body:element(),querySelector:selector=>nodes.get(selector)??null}

const calls=[],audio={line(){calls.push(['audio'])}}
const members=new Map(['vale','lumen','rook','sable'].map(id=>[id,{d:{name:id,role:'Crew'}}]))
const cast={active:members,photo:()=>'',cue:(speaker,follow)=>calls.push(['cue',speaker,follow])}
const cfg={subtitles:true,guides:false}
let objective='vale'
let run={def:{runtime:{doorAfter:'vale',escort:{crew:'vale',objective:'atrium'}}},data:{done:[]},current:()=>({id:objective})}
const hud=missionHUD(cfg,cast,audio,()=>run)
const lastCue=()=>calls.filter(c=>c[0]==='cue').at(-1)

hud.toggle(true)
assert.deepEqual(lastCue(),['cue','',false])
hud.say('vale','Meet me at the entrance')
assert.deepEqual(lastCue(),['cue','vale',false])
assert.equal(hud.speaking,true)
assert.equal(radio.hidden,false)
assert.equal(radioName.textContent,'vale    /    Crew')
assert.equal(radioText.textContent,'Meet me at the entrance')
hud.tick(4)
assert.equal(hud.speaking,true)
hud.tick(.8)
assert.equal(hud.speaking,false)
assert.deepEqual(lastCue(),['cue','',false])

// Completed entrance objective enables Vale's scripted following; closing
// the mission must remove that cue, even before a new mission is selected.
run.data.done.push('vale');objective='atrium'
hud.tick(.01)
assert.deepEqual(lastCue(),['cue','',true])
hud.say('lumen','Follow the light')
assert.deepEqual(lastCue(),['cue','lumen',true])
objective='prism'
hud.say('lumen','Enter the archive')
assert.deepEqual(lastCue(),['cue','lumen',false])
hud.tick(5)
assert.deepEqual(lastCue(),['cue','',false])
hud.toggle(false)
assert.deepEqual(lastCue(),['cue','',false])
assert.equal(hud.speaking,false)
assert.equal(radio.hidden,true)

// A fresh run must not inherit the previous crew cue or cooldown.
run={def:{runtime:{doorAfter:'witness'}},data:{done:['witness']},current:()=>({id:'proof'})}
hud.toggle(true)
assert.deepEqual(lastCue(),['cue','',false])
hud.tick(.01)
assert.deepEqual(lastCue(),['cue','',false])
const audioCount=calls.filter(c=>c[0]==='audio').length
hud.say('missing','No actor loaded')
assert.equal(calls.filter(c=>c[0]==='audio').length,audioCount)
assert.equal(hud.speaking,false)

// With subtitles disabled the cooldown still runs, without showing radio.
cfg.subtitles=false
hud.say('rook','Check the route')
assert.equal(radio.hidden,true)
assert.equal(hud.speaking,true)
assert.deepEqual(lastCue(),['cue','rook',false])
hud.tick(5)
assert.equal(hud.speaking,false)
assert.deepEqual(lastCue(),['cue','',false])
hud.toggle(false)
assert.deepEqual(lastCue(),['cue','',false])

// Explicitly requested text-only link never plays audio or cues a cast actor.
const before=calls.length
const remote={name:'Neri',role:'Outside coordinator',text:'The archive is listening.'}
assert(hud.sayRemote(remote));assert(hud.speaking);assert(!radio.hidden);assert(radio.firstChild.hidden)
assert.equal(radioName.textContent,'Neri    /    Outside coordinator');assert.equal(radioText.textContent,remote.text)
assert.equal(calls.length,before);assert(!hud.sayRemote(remote));hud.tick(5);assert(!hud.speaking);assert(radio.hidden)
assert(hud.sayRemote(remote));hud.toggle(false);assert(!hud.speaking);assert(!radio.firstChild.hidden);assert(radio.hidden)
hud.say('rook','Original radio');assert(!radio.firstChild.hidden);assert(radio.hidden);hud.toggle(false)

console.log('Crew radio HUD: cooldown, missing actor, entrance cue, mute subtitles, run/reset isolation PASS (DOM fixture only)')

// Simultaneous physical clue and optional timed bonus: preserve both text
// signals and use the physical clue for the second world marker.
globalThis.localStorage={getItem:()=>null,setItem(){}}
run=campaign(blackTideDefinition);run.begin(0,{hp:145,slot:0,ammo:kits.map(k=>k.capacity)})
while(run.current().id!=='rings'){const o=run.current();assert(o.type==='choice'?run.choose(o.id,'welcome'):run.emit(o.type,o.id))}
run.data.remaining=20;cfg.guides=true
const cam=new PerspectiveCamera(60,16/9),position=new Vector3(49,0,-1.2);cam.position.set(48,2,1);cam.lookAt(position)
hud.update(.1,cam,position,{active:false},null)
assert.match(nodes.get('#bonus').textContent,/waterfront welcome art/);assert.match(nodes.get('#bonus').textContent,/Settle the tide/)
assert(!nodes.get('#markers').children[1].hidden)
run.data.remaining=0;hud.update(.1,cam,position,{active:false},null)
assert.match(nodes.get('#bonus').textContent,/waterfront welcome art/);assert.match(nodes.get('#bonus').textContent,/Bonus expired/)
console.log('HUD simultaneous optional countdown and world clue passed')

// Authored cinematic duration owns captions; skip clears immediately.
cfg.subtitles=true;hud.say('vale','Long cinematic caption',8);hud.tick(5);assert(hud.speaking&&!radio.hidden);hud.clearLine();assert(!hud.speaking&&radio.hidden);hud.say('vale','Short cinematic caption',3);hud.tick(3.1);assert(!hud.speaking&&radio.hidden)
console.log('Cinematic subtitle shot duration and immediate skip cleanup passed')
