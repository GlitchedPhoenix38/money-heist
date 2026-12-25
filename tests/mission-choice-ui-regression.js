import assert from 'node:assert/strict'
import {missionChoicePanel} from '../src/ui/mission-choice.js'
import {campaign} from '../src/missions/campaign.js'
import {missionRoute} from '../src/missions/route.js'
import {missionFilmFrames,decisionLine} from '../src/missions/choice-presentation.js'
import {phaseLifecycle} from '../src/missions/lifecycle.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
const objective={id:'promise',phase:1,type:'choice',text:'Choose an archive promise',options:['public','personal'],choiceLabels:{public:'Public art',personal:'Personal memories'},choiceLines:{public:['sable','Preserve the mural.'],personal:['vale','Preserve the story.']}}
const def={...definitions[0],id:'choice-ui-fixture',runtime:{choiceFinale:{objective:'promise',films:{public:'public-end',personal:'personal-end'}}},films:{...definitions[0].films,'public-end':[[1,[0,0,0],[1,0,0],[0,0,1],'sable','Public art.']],'personal-end':[[1,[0,0,0],[1,0,0],[0,0,1],'vale','Personal memories.']]},objectives:[objective,{id:'finish',phase:5,type:'finish'}]}
const initial={hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)}
const element=()=>({children:[],textContent:'',append(b){this.children.push(b)},focus(){globalThis.document.activeElement=this},click(){this.onclick?.()}})
globalThis.document={createElement:element,activeElement:null}
const panel={setAttribute(){},set innerHTML(_){this.list=element();this.prompt=element()},querySelector(q){return q==='p'?this.prompt:this.list}}
const audio={click(){}}
for(const [value,index,film] of [['public',1,'public-end'],['personal',2,'personal-end']]){
 const run=campaign(def);run.begin(0,initial);const life=phaseLifecycle(()=>{});life.start(run);let callbacks=0
 const ui=missionChoicePanel(panel,objective,audio,life.once(choice=>{callbacks++;assert(run.choose(objective.id,choice));life.advance(run)}));ui.show()
 assert.deepEqual(panel.list.children.map(b=>b.textContent),['Public art','Personal memories','Decide later']);assert.equal(panel.prompt.textContent,objective.text)
 const stale=panel.list.children[0];ui.key({code:'Digit'+index,preventDefault(){}});stale.click();assert.equal(callbacks,1);assert.equal(run.choices.promise,value)
 assert.deepEqual(decisionLine(objective,value),objective.choiceLines[value]);assert.equal(missionFilmFrames(run,'finale'),def.films[film]);assert.equal(missionFilmFrames(run,'briefing'),def.films.briefing)
 assert(run.save([0,.032,10],[]));const restored=campaign(def);assert(restored.restore());assert.equal(restored.choices.promise,value)
}
const run=campaign(def);run.begin(0,initial);const life=phaseLifecycle(()=>{});life.start(run);let cancel=0
let ui=missionChoicePanel(panel,objective,audio,life.once(value=>{assert.equal(value,null);cancel++}));ui.show();ui.key({code:'Escape',preventDefault(){}});assert.equal(cancel,1);assert.equal(run.current().id,'promise')
ui=missionChoicePanel(panel,objective,audio,life.once(()=>{throw Error('stale decision')}));ui.show();const button=panel.list.children[0];ui.invalidate();life.reset();button.click();assert.deepEqual(run.choices,{})
assert.throws(()=>missionRoute({...def,objectives:[{...objective,choiceLabels:{public:'only'}},def.objectives[1]]}),/choice labels/)
assert.throws(()=>missionRoute({...def,runtime:{choiceFinale:{objective:'promise',films:{public:'public-end',personal:'missing'}}}}),/choice finale/)
console.log('Mission choice UI: explicit labels, keyboard options, cancel, stale callback isolation, saved selections and alternate finale frames passed (DOM fixture)')
