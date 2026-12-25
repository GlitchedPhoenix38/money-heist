import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {cinematicFX,rewardFX,filmSample,effectSettings} from '../src/rendering/film-effects.js'
import {director} from '../src/missions/director.js'
const surfaces=[]
let reduced=false
globalThis.window={matchMedia:()=>({get matches(){return reduced}})}
function node(){return {hidden:false,style:{},dataset:{},children:[],append(el){this.children.push(el)},setAttribute(){}}}
globalThis.document={
 body:node(),
 createElement(tag){
   const el=node()
   if(tag==='div'){el.firstChild=node();el.lastChild=node();return el}
   const context={writes:0,pixels:null,createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
      putImageData(img){this.pixels=img.data.slice();this.writes++},clearRect(){this.pixels=null}}
   el.getContext=()=>context;el.ctx=context;surfaces.push(el);return el
 }
}
const parent=node(),f=cinematicFX(parent),canvas=parent.children[0]
const alpha=(pixels)=>pixels.filter((_,i)=>i%4===3)
assert(effectSettings({fx:1},false));assert(!effectSettings({fx:0},false));assert(!effectSettings({fx:2},true))
assert.equal(filmSample(0,4),1);assert.equal(filmSample(2,4),null);assert.equal(filmSample(4,4),1)
assert(f.sample(1));assert.equal(canvas.width,320);assert(alpha(canvas.ctx.pixels).every(v=>v>240),'full cut coverage')
const copy=canvas.ctx.pixels.slice(),writes=canvas.ctx.writes;f.sample(1);assert.equal(canvas.ctx.writes,writes)
f.sample(1.5);assert(alpha(canvas.ctx.pixels).some(v=>v===0),'revealing scene')
f.sample(1);assert.deepEqual(canvas.ctx.pixels,copy,'deterministic wipe')
assert.equal(f.sample(null),false);assert(canvas.hidden);assert.equal(canvas.ctx.pixels,null)
const r=rewardFX(parent),c=parent.children[1]
r.start();assert(!c.hidden);assert(alpha(c.ctx.pixels).some(v=>v>0))
r.tick(.3);assert(!c.hidden);r.tick(2);assert(c.hidden)
r.start();r.clear();assert(c.hidden);r.start();assert(!c.hidden);r.clear()
const cfg={fx:1},cam=new PerspectiveCamera(),movie=director(cam,()=>{},cfg)
const path=[[3,[0,1,0],[1,1,0],[0,1,3],'vale','Test'],[3,[1,1,0],[2,1,0],[0,1,3],'vale','Test 2']]
let completed=0
const play=()=>movie.play('arrival','Test',path,()=>completed++)
play();const film=document.body.children.at(-1),overlay=film.lastChild.children[0]
assert(!overlay.hidden);movie.frame(1.5);assert(overlay.hidden);movie.frame(1.5);assert(!overlay.hidden)
movie.frame(.2);assert(!overlay.hidden);movie.skip();assert(overlay.hidden);assert.equal(completed,1)
play();movie.frame(.2);reduced=true;movie.frame(.2);assert(overlay.hidden);assert.equal(film.lastChild.style.opacity,'0');movie.stop()
reduced=false;cfg.fx=0;play();movie.frame(.1);assert(overlay.hidden);movie.skip();assert.equal(completed,2)
assert.equal(film.lastChild.children.length,1,'reuse canvas instead of creating a new one per film')
console.log('PASS PixelFX deterministic cut coverage, reward expiry, low/reduced motion, skip/reset, bounded canvas reuse')
