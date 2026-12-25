import assert from 'node:assert/strict'
import * as T from 'three'
import {tideBalance,tideStation,tideMemories} from '../src/interactions/tide-balance.js'
import {tideBalanceView} from '../src/rendering/tide-balance.js'
import {campaign} from '../src/missions/campaign.js'
import {blackTideDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
import {physics} from '../src/physics/world.js'
import {tideTerminal} from '../src/environment/black-tide.js'
const p=new T.Vector3(...tideStation),far=new T.Vector3(20,0,0),scene=new T.Scene(),view=tideBalanceView(scene)
const phys=await physics()
try{
 phys.box(0,-.27,14,110,.52,50)
 const no=()=>{},m=new Proxy({}, {get:(_t,k)=>k==='p'?()=>({}):{}})
 tideTerminal({zone:no,m,box:no,solid:(_m,...a)=>phys.box(...a),put:no,shadow:no,sign:no,physics:phys})
 assert(phys.standingAt(p.clone().add(new T.Vector3(0,.04,0))))
 for(const memory of tideMemories)assert(phys.standingAt(new T.Vector3(...memory.at).add(new T.Vector3(0,.04,0))))
 for(const choice of ['listen','welcome'])for(let i=0;i<3;i++){
   const task=tideBalance(i,choice),tick=(n,point=p,ground=true)=>{for(let j=0;j<n;j++)task.tick(.1,point,ground);return task.state()}
   assert(!task.cycle(far,true));assert(!task.cycle(p,false))
   const initial=task.state();assert.deepEqual(tick(40),initial)
   assert(task.cycle(p,true));assert.equal(task.state().mode,1)
   const one=tick(30);assert(one.charge[0]>.98&&one.charge[1]<.2&&!one.done)
   assert.deepEqual(tick(40,far),one);assert.deepEqual(tick(20,p,false),one)
   assert(task.cycle(p,true));const two=tick(30);assert(two.charge[1]>.9&&two.charge[0]>=.73&&!two.done)
   assert(task.cycle(p,true));const both=tick(15);assert(both.done,'both simultaneous memories should settle '+JSON.stringify(both))
   view.update(two);assert(view.root.visible);view.update(both);assert(!view.root.visible)
 }
 const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}
 const old={...def,runtime:{...def.runtime,puzzles:{beacon:'prism',rings:'rings'}},objectives:def.objectives.map(o=>['beacon','rings'].includes(o.id)?{...o,type:'puzzle'}:o)}
 for(const choice of ['listen','welcome'])for(const id of ['beacon','quay','rings','memory']){
   store.clear();const r=campaign(old);r.begin(1,{hp:old.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(r.current().id!==id){const o=r.current();assert(o.type==='choice'?r.choose(o.id,choice):r.emit(o.type,o.id))}
   assert(r.save(r.current().at,r.castPositions));const next=campaign(def);assert(next.saved);next.restore();assert.equal(next.current().id,id);assert.equal(next.choices.protection,choice)
 }
 console.log('PASS tidal sculpture: six difficulty/choice variants, simultaneous light, pause/retry, Rapier positions, eight legacy checkpoints')
}finally{view.dispose();assert(!scene.children.length);phys.dispose()}
