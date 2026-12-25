import assert from 'node:assert/strict'
import * as T from 'three'
import {eclipsePath,eclipseRoutes} from '../src/interactions/eclipse-path.js'
import {eclipsePathView} from '../src/rendering/eclipse-path.js'
import {campaign} from '../src/missions/campaign.js'
import {eclipseDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const scene=new T.Scene(),view=eclipsePathView(scene),vec=p=>new T.Vector3(...p)
try{
 for(const promise of ['light','memory'])for(const level of [0,1,2]){
   const t=eclipsePath(level,promise),first=t.state()
   assert.equal(first.lane,promise==='light'?0:1)
   assert(!t.toggle(vec(first.at),false));assert(!t.toggle(vec(first.route[1]),true))
   assert(t.toggle(vec(first.at),true));assert.notDeepEqual(t.state().route,first.route)
   t.tick(vec(first.at),true);assert(t.state().armed)
   t.tick(vec(t.state().route.at(-1)),true);assert(!t.state().armed,'shortcut cannot restore a ribbon')
   assert(!t.state().done)
   t.tick(vec(first.at),false);assert(!t.state().armed)
   t.tick(vec(first.at),true);assert(t.state().armed)
   for(let stage=0;stage<2;stage++){
     const route=t.state().route
     for(let i=1;i<route.length;i++){
       for(let n=0;n<=10;n++){const p=vec(route[i-1]).lerp(vec(route[i]),n/10);t.tick(p,true)}
     }
     if(stage===0)t.tick(vec(t.state().route[0]),true)
   }
   assert(t.state().done)
   view.update(first);assert(view.root.visible);view.update(t.state());assert(!view.root.visible)
 }
 const retry=eclipsePath(2,'light'),points=retry.state().route;retry.tick(vec(points[0]),true);retry.tick(vec(points[1]),true);assert.equal(retry.state().next,2);retry.tick(vec(points[0]),true);assert(!retry.state().armed);assert.deepEqual(retry.state().at,points[1]);retry.tick(vec(points[1]),true);assert(retry.state().armed);assert.equal(retry.state().next,2)
 const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}
 const old={...def,objectives:def.objectives.map(o=>o.id==='core'?{...o,type:'puzzle'}:o.id==='echo'?{...o,type:'encounter',at:undefined}:o),runtime:{...def.runtime,puzzles:{core:'paired'}}}
 for(const promise of ['light','memory'])for(const id of ['core','restore','echo','return']){
   store.clear();let r=campaign(old);r.begin(1,{hp:old.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(r.current().id!==id){const o=r.current();assert(o.type==='choice'?r.choose(o.id,promise):r.emit(o.type,o.id))}
   assert(r.save(r.current().at??[-30,-4.468,-37.5],r.castPositions));const next=campaign(def);assert(next.saved);next.restore();assert.equal(next.current().id,id);assert.equal(next.choices.choice,promise)
 }
 console.log('PASS eclipse alternate ribbons, grounded choice, shortcut reset, two continuous routes, geometry disposal, eight legacy checkpoints')
}finally{view.dispose();assert(!scene.children.length)}
