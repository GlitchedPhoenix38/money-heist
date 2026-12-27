import {browserTrace} from './rendering/performance-report.js'
import {desktopSupported} from './platform/desktop.js'
import {viewportController,gameRoot} from './platform/viewport.js'
import {platform} from './platform/index.js'
import {gameModes} from './game/modes.js'
import {bootLegacy} from './game/legacy.js'
import {shouldStartFlood} from './story/flood-route.js'

const $=selector=>document.querySelector(selector)
function fail(e){
 console.error(e);$('#load').hidden=false;$('#status').textContent='Unable to load. '+e.message+' — Reload in a WebGL 2 browser.'
 $('main').hidden=$('#hud').hidden=$('#screenActions').hidden=true
}
let trace
async function progress(v,s){
 trace?.mark(s)
 $('progress').value=v;$('#status').textContent=s
 await new Promise(resolve=>setTimeout(resolve,28))
 game.signal.throwIfAborted()
}

const boot=bootMode=>async scope=>{
 if(new URLSearchParams(location.search).has('benchmark')){
   trace=browserTrace(scope.signal)
   trace.mark('boot')
 }
 const viewport=scope.own(viewportController())
 scope.own(platform.attachScreen(gameRoot(),viewport))
 return bootMode({...scope,trace,viewport,progress,fail})
}
const game=gameModes(boot(bootLegacy),undefined,async scope=>{
 const {bootFlood}=await import('./story/flood-preview.js')
 return boot(bootFlood)(scope)
})

addEventListener('pagehide',event=>{
 platform.playing(false)
 // A cached page keeps its world and handler for the next real page exit.
 if(!event.persisted)game.dispose()
},{signal:game.signal})

if(!desktopSupported()){
 $('#status').textContent='The Grand Heist is a PC game. Use a Windows desktop or laptop with keyboard and mouse.'
 $('progress').hidden=true
}else game.start(shouldStartFlood()?'story':'legacy').then(ready=>{
 if(!ready)return
 $('#load').hidden=true
 $('#screenActions').hidden=false
 platform.ready()
}).catch(fail)
