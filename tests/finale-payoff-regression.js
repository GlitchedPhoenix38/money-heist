import assert from 'node:assert/strict'
import * as T from 'three'
import {finaleDesk,finaleSkyDesk,finaleResumePosition,finaleRecapFrames,completeFinaleRecap,finaleArtwork} from '../src/missions/finale-payoff.js'
import {finaleArtworkView} from '../src/rendering/finale-artwork.js'
import {campaign} from '../src/missions/campaign.js'
import {finalHeistDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
import {physics} from '../src/physics/world.js'
import {prism} from '../src/cast/roster.js'
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}
const oldPositions={hours:[-42,0,-10],workshop:[-40,0,-16],terminal:[-45,0,-6],observatory:[41.5,0,-2],'upper-puzzle':[53,2.88,-21.6],atrium:[52.6,2.88,-18.4],research:[20,-4.5,-33]}
const scene=new T.Scene(),view=finaleArtworkView(scene),phys=await physics()
try{
 phys.box(0,-.27,14,110,.52,50);phys.box(12,.52,10.62,1.21,1,1.21);phys.box(prism.x,.583,prism.z,.824,1.133,.67)
 for(const at of [finaleDesk,finaleSkyDesk,[10.05,0,12.6],[14.3,0,12.3],[12.9,0,12.85]])assert(phys.standingAt(new T.Vector3(...at).add(new T.Vector3(0,.04,0))))
 const memory={choice:(id,key)=>({'silent-vault':'public','broken-allegiance':'reflect','black-tide':'listen','glass-empire':'city','architect':'design','eclipse':'memory'}[id]??null)}
 const alternate={choice:(id,key)=>({'silent-vault':'personal','broken-allegiance':'collaborate','black-tide':'welcome','glass-empire':'sky','architect':'people','eclipse':'light'}[id]??null)}
 const shared=finaleArtwork('shared',memory),personal=finaleArtwork('personal',memory),unknown=finaleArtwork('shared',null)
 assert(shared.tiles.every(t=>t.known));assert(unknown.tiles.every(t=>!t.known));assert.notDeepEqual(shared.tiles,personal.tiles);assert.notDeepEqual(shared.tiles,finaleArtwork('shared',alternate).tiles)
 view.update(shared);assert(view.root.visible);const sharedPositions=view.root.children.slice(1).map(o=>o.position.toArray())
 view.update(personal);assert.notDeepEqual(view.root.children.slice(1).map(o=>o.position.toArray()),sharedPositions)
 let grouped=0
 for(const promise of ['shared','personal'])for(const current of ['hours','workshop','terminal','observatory','upper-puzzle','atrium','research']){
   store.clear();const old={...def,objectives:def.objectives.map(o=>['hours','upper-puzzle'].includes(o.id)?{...o,type:'puzzle'}:['workshop','terminal'].includes(o.id)?{...o,type:'reach'}:o.id==='echo'?{...o,type:'encounter',at:undefined}:o)}
   let r=campaign(old);r.begin(1,{hp:old.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(r.current().id!==current){const o=r.current();assert(o.type==='choice'?r.choose(o.id,promise):r.emit(o.type,o.id))}
   assert(r.save(oldPositions[current],r.castPositions));const k='meridian.mission.v1.final-heist.checkpoint',before=store.get(k);r=campaign(def);r.restore();assert.equal(r.current().id,current);assert.equal(store.get(k),before);assert.notDeepEqual(finaleResumePosition(current,r.data.position),r.data.position);assert.equal(r.choices['final-promise'],promise)
   if(['hours','workshop','terminal'].includes(current)){
     const beforeCount=r.stats().count,frames=finaleRecapFrames(r,memory);assert(frames.length>=1);assert.notDeepEqual(frames,finaleRecapFrames(r,alternate));assert(frames.every(f=>f.length===6))
     if(promise==='shared'&&current==='hours'){const opt=def.objectives.find(o=>o.id==='shared-clue');assert(r.available(opt));assert(r.emit(opt.type,opt.id))}
     const completed=completeFinaleRecap(r);assert.equal(completed.length,frames.length);assert.equal(r.current().id,'observatory');assert.equal(r.stats().count,beforeCount+frames.length);assert.deepEqual(completeFinaleRecap(r),[]);assert.equal(store.get(k),before);grouped++
   }
 }
 assert.equal(grouped,6)
 assert.deepEqual(finaleResumePosition('hours',[10.7,.032,12.3]),[10.7,.032,12.3])
 assert.deepEqual(finaleResumePosition('echo',[-30,-4.468,-37.5]),[-30,-4.468,-37.5])
 console.log('PASS compact finale recap: six grouped legacy suffixes, 14 old spawn/save cases, optional windows, real hub clearance, known/unknown and distinct artwork layouts')
}finally{view.dispose();assert(!scene.children.length);phys.dispose()}
