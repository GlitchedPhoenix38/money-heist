import {levels,spawnPoints} from './config.js'
// Optional fictional simulation playlist. Only wave pacing and achievements
// inside this mode vary; no changes to aim, damage, targeting or real devices.
const goals=[['swap'],['full'],['swap','full']]
const labels=['Change resonance color','Restore resonance charge','Change color and restore charge']
export function foundryRemix(){
 let counts=[],wave=0,events=new Set(),results=[],status='idle'
 function reset(){counts=[];wave=0;events=new Set();results=[];status='idle'}
 function begin(difficulty,count){
   reset();const level=levels[difficulty]
   if(!level||!Number.isInteger(count)||count<0||count>spawnPoints.length)return false
   const base=count||level.count;counts=[Math.max(1,base-1),base,Math.min(spawnPoints.length,base+1)]
   status='ready';return true
 }
 function startWave(next){
   if(!Number.isInteger(next)||next<1||next>3||next!==results.length+1||status!=='ready')return false
   wave=next;events=new Set();status='playing';return true
 }
 function note(type){if(status==='playing'&&goals[wave-1].includes(type))events.add(type)}
 function finish(sim,next){
   if(status!=='playing'||next!==wave)return false
   if(sim.ending==='Simulation failed'&&sim.hp<=0){status='failed';return false}
   if(sim.ending!=='Training complete'||sim.remaining!==0||!(sim.hp>0))return false
   results.push({wave,count:counts[wave-1],goal:goals[wave-1].every(type=>events.has(type))})
   status=wave===3?'complete':'ready';return true
 }
 return {begin,reset,startWave,note,finish,get count(){return counts[wave-1]??0},view(){return {status,wave,count:counts[wave-1]??0,label:labels[wave-1]??'',goal:wave>0&&goals[wave-1].every(type=>events.has(type)),completed:results.length,goals:results.filter(r=>r.goal).length,results:results.map(r=>({...r}))}}}
}
