// Local read-only summary of a route capture. Do not double-count the overlapping snapshots.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const {initial,final,cycles,requestedMs,overlap}=JSON.parse(readFileSync(process.argv[2],'utf8'))
const events=final.events.rows
const rows=final.frames.rows.filter(row=>row.phase==='crimson-dawn')
const phases=events.map(e=>e.phase)
assert.equal(overlap,false)
assert(rows.length>0)
assert.equal(final.start,initial.start)
assert(final.wallMs>=requestedMs&&final.activeMs<=final.wallMs)
assert.equal(phases.at(-1),'Home')
assert(phases.lastIndexOf('Paused')>phases.indexOf('crimson-dawn'))
assert(events.every((e,i)=>!i||e.at>=events[i-1].at&&e.activeMs>=events[i-1].activeMs))
assert(final.frames.rows.length<=600&&final.longTasks.rows.length<=128)
assert(rows.every(r=>r.debtMs>=0&&r.debtMs<1000/90&&r.steps<=10&&r.renderMs<=r.mainMs))
const round=x=>Math.round(x*100)/100
const distribution=key=>{
 const a=rows.map(r=>r[key]).filter(Number.isFinite).sort((a,b)=>a-b)
 if(!a.length)return null
 const percentile=p=>round(a[Math.ceil(p*a.length)-1])
 return {count:a.length,median:percentile(.5),p95:percentile(.95),max:percentile(1)}
}
console.log({cycles,requestedMs,wallMs:final.wallMs,activeMs:final.activeMs,
 totalFrames:final.frames.total,retainedMissionFrames:rows.length,
 retainedMissionGapsOverOrEqual1s:rows.filter(r=>r.gapMs>=1000).length,
 longTasks:final.longTasksSupported?final.longTasks.total:null,summary:final.summary})
console.table(events)
console.table(Object.fromEntries(['gapMs','mainMs','renderMs','simulationMs','steps','debtMs','clippedMs',
 'dispatchMs','toFrameMs','draws','triangles','textures','geometries','heapBytes'].map(k=>[k,distribution(k)])))
