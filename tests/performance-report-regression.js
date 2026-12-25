import assert from 'node:assert/strict'
import {performanceReport} from '../src/rendering/performance-report.js'
const report=performanceReport(120)
for(let i=0;i<120;i++)report.sample(16,4)
assert.equal(report.snapshot().fps,62.5)
assert.equal(report.snapshot().p95,16)
report.sample(1500,320)
assert.equal(report.snapshot().stalls,1);assert.equal(report.snapshot().worst,1500);assert.equal(report.snapshot().maxMain,320)
for(let i=0;i<120;i++)report.sample(20,2)
assert.equal(report.snapshot().fps,50);assert.equal(report.snapshot().p95,20);assert.equal(report.snapshot().stalls,1)
assert.equal(report.sample(NaN,0),false)
console.log('PASS bounded opt-in performance report tracks rolling FPS and persistent stalls')
