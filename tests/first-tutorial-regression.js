import assert from 'node:assert/strict'
import * as T from 'three'
import {tutorialPreference,tutorialLesson,tutorialPoint,tutorialSpawn,tutorialKey,tutorialInstruction} from '../src/interactions/first-tutorial.js'
import {tutorialLight} from '../src/rendering/tutorial-light.js'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
const existing='meridian.mission.v1.crimson-dawn.checkpoint',store=new Map([[existing,'existing campaign checkpoint bytes']]),storage=()=>({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)})
const p=tutorialPreference(storage),fresh={completed:0,next:{def:{id:'crimson-dawn'},saved:false}}
assert(p.shouldStart(fresh));assert(!p.shouldStart(fresh,true));assert(!p.shouldStart({completed:1,next:fresh.next}));assert(!p.shouldStart({...fresh,next:{...fresh.next,saved:true}}))
p.finish();assert.equal(store.get(existing),'existing campaign checkpoint bytes');assert.equal(store.get(tutorialKey),'complete');assert(!tutorialPreference(storage).shouldStart(fresh))
const denied=tutorialPreference(()=>{throw Error('denied')});assert(denied.shouldStart(fresh));denied.finish();assert(!denied.shouldStart(fresh))
assert.match(tutorialInstruction(0,true),/Drag/);assert.match(tutorialInstruction(0,false),/mouse/);assert.match(tutorialInstruction(2,true),/Use/)
const scene=new T.Scene(),phys=await physics(),view=tutorialLight(scene)
try{
 phys.box(0,-.27,14,110,.52,50)
 const no=()=>{},hero=player(scene,{root:new T.Group(),animate:no},phys,{blob:new T.MeshBasicMaterial()}),audio={step:no}
 const point=new T.Vector3(...tutorialPoint),spawn=new T.Vector3(...tutorialSpawn)
 assert(phys.standingAt(spawn));assert(phys.standingAt(point.clone().add(new T.Vector3(0,.04,0))))
 hero.p.copy(spawn);phys.reset(hero.p)
 const t=tutorialLesson(0,.104);assert.equal(t.state().step,0);assert(!t.use(point,true));assert.equal(t.look(.08,.104).step,0);assert.equal(t.look(.2,.104).step,1);assert.equal(t.tick(point,false).step,1)
 for(let i=0;i<300&&t.state().step===1;i++){hero.update(1/90,new Set(['KeyW']),0,audio,null);t.tick(hero.p,hero.ground)}
 assert.equal(t.state().step,2);assert(!t.use(spawn,true));assert(t.use(hero.p,hero.ground));assert.equal(t.state().step,3);assert(!t.use(hero.p,hero.ground));view.update(3);assert(view.root.visible)
 hero.update(1/90,new Set(['Space']),0,audio,null);t.tick(hero.p,hero.ground)
 for(let i=0;i<250&&t.state().step===3;i++){hero.update(1/90,new Set(),0,audio,null);t.tick(hero.p,hero.ground)}
 assert.equal(t.state().step,4);assert(t.use(hero.p,hero.ground));assert(t.state().done);assert(!t.use(hero.p,hero.ground));view.hide();assert(!view.root.visible)
 console.log('PASS first-play tutorial: storage isolation, reoffer/replay policy, real Rapier walk/jump/grounded use, no bypass, touch hints and disposal')
}finally{view.dispose();phys.dispose()}
