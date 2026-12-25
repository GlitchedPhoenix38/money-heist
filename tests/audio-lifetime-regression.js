// Fake Web Audio graph verifies scheduler behavior, not audio waveform or music.
import assert from 'node:assert/strict'
import {sound} from '../src/audio/sound.js'
let automated=0,disconnected=0
const ended=[]
function param(){return {value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){automated++}}}
function node(){return {gain:param(),frequency:param(),connect(n){return n},disconnect(){disconnected++},start(){},stop(){ended.push(this)}}}
globalThis.AudioContext=class{currentTime=0;sampleRate=100;destination=node();createGain=node;createOscillator=node;createBufferSource=node;createBiquadFilter=node;createBuffer(){return {getChannelData(){return new Float32Array(200)}}}resume(){}suspend(){}close(){}}
const cfg={volume:.5,effects:.5,music:.5,ambient:.5,dialogue:.5}
const audio=sound(cfg);audio.start()
audio.update(1/60,false,0,false,'')
const initial=automated
for(let i=0;i<3600;i++)audio.update(1/60,false,0,false,'')
assert.equal(automated,initial,'identical ambience must not enqueue 7200 events per minute')
audio.update(1/60,true,0,false,'');assert.equal(automated,initial+2)
audio.update(1/60,true,0,false,'');assert.equal(automated,initial+2)
for(const n of ended)n.onended?.()
assert(disconnected>=ended.length*2)
console.log('PASS 3600-frame audio automation bounded; completed transient audio nodes disconnected')
