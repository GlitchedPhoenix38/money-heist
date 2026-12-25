import assert from 'node:assert/strict'
import {outsideReport,crewReport} from '../src/missions/coordination.js'
import {definitions} from '../src/missions/definitions.js'
const empty={};assert.equal(outsideReport(null),null);assert.equal(outsideReport(empty),null)
for(const def of definitions){
 const data={remaining:0,done:[]}
 for(const objective of def.objectives.filter(o=>!o.optional)){
   const run={def,data,current:()=>objective,available:()=>false};const before=JSON.stringify(data)
   assert.equal(outsideReport(run,false),null)
   const report=outsideReport(run,true)
   if(objective.type==='encounter')assert.equal(report,null)
   else{assert.equal(report.name,'Neri');assert.equal(report.role,'Outside coordinator');assert(report.text.length>0);assert(Object.isFrozen(report))}
   assert.equal(JSON.stringify(data),before)
   if(objective.type!=='encounter')assert(crewReport(run,{}, {x:0,z:0}),'Original crew report still present')
 }
}
const run={data:{remaining:8},def:definitions[0],current:()=>({type:'puzzle'})};assert(outsideReport(run).text.includes('optional bonus'));run.data.remaining=0;assert(!outsideReport(run).text.includes('countdown'))
for(const type of ['unknown','encounter','__proto__'])assert.equal(outsideReport({data:{},def:definitions[0],current:()=>({type})}),null)
console.log('Outside coordinator: read-only context for both original operations, disabled/encounter guards and legacy H report preservation passed')
