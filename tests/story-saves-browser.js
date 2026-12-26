// Real IndexedDB transactions in Chromium, without enabling the bank campaign.
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {chromium} from 'playwright-core'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{
 name:'h04-storage-fixture',configureServer(s){s.middlewares.use('/h04-test',(_req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><title>Storage fixture</title>')})}
}]})
let browser
try{
 await server.listen();browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/h04-test')
 const report=await page.evaluate(async()=>{
   const {compileStoryGraph}=await import('/src/story/graph.js')
   const {createStorySession,completionEvent,completeStoryBeat,consumeStoryResult}=await import('/src/story/session.js')
   const {openStorySaves,validateStoryState}=await import('/src/story/saves.js')
   const check=(condition,label)=>{if(!condition)throw Error(label)}
   const graph=compileStoryGraph({id:'storage-fixture',version:1,actors:['one'],endings:['complete'],chapters:[
     {id:'first',entry:'start'},{id:'second',entry:'next'}],beats:[
     {id:'start',chapter:'first',actors:['one'],outcomes:[{id:'done',next:'next',effects:[{id:'one-effect',value:1}]}]},
     {id:'next',chapter:'second',actors:['one'],outcomes:[{id:'done',ending:'complete'}]}]})
   const name='h04-db-'+crypto.randomUUID(),open=()=>openStorySaves(graph,{name})
   const initial=createStorySession(graph,{runId:'first-run',difficulty:2})
   const pending=completeStoryBeat(graph,initial,completionEvent(initial,'one','done')).state
   const next=consumeStoryResult(graph,pending,pending.pending.key).state
   const finalPending=completeStoryBeat(graph,next,completionEvent(next,'one','done')).state
   const ended=consumeStoryResult(graph,finalPending,finalPending.pending.key).state
   for(const state of [initial,pending,next,finalPending,ended])check(validateStoryState(graph,structuredClone(state)), 'legitimate state')
   for(const invalid of [{...next,effects:[]},{...next,chapterId:'unreachable'},{...next,revision:999},{...next,events:[{...next.events[0],actor:'unknown'}]},{...next,extra:true}]){
     check(!validateStoryState(graph,invalid),'reject forged state')
   }
   let a=await open(),b=await open()
   check(a.available&&b.available,'open real DB')
   check((await a.load('story')).kind==='empty','empty slot')
   check((await a.save('story',initial,null)).revision===1,'initial entry')
   check((await a.save('story',pending,1)).revision===2,'result checkpoint')
   a.close();a=await open();const savedResult=await a.load('story')
   check(savedResult.state.pending.key===pending.pending.key&&savedResult.state.status==='result','pending result reconstructed after close')
   check(consumeStoryResult(graph,savedResult.state,pending.pending.key).state.chapterId==='second','acknowledged boundary resumes exactly once')
   const results=await Promise.all([a.save('story',next,2),b.save('story',next,2)])
   check(results.filter(r=>r.ok).length===1&&results.some(r=>r.reason==='stale-revision'),'atomic concurrent expected revision')
   a.close();b.close();a=await open()
   const restored=await a.load('story');check(restored.state.chapterId==='second'&&restored.revision===3,'close and reopen')
   const copy=await a.replay('first','replay-run');check(copy.ok&&copy.entry.beatId==='start'&&copy.state.intent==='replay','entry copy')
   check((await a.save('replay-one',copy.state,null)).ok,'separate replay slot')
   check((await a.save('story',copy.state,3)).reason==='invalid-state','replay cannot write story slot')
   check((await a.load('story')).revision===3,'story unchanged')
   const exported=await a.export('story');check(exported.ok,'export verified')
   check((await a.import('story',exported.json,3)).kind==='duplicate','idempotent import')
   const imported=await openStorySaves(graph,{name:name+'-copy'})
   check((await imported.import('story',exported.json,null)).ok,'fresh import')
   check((await imported.entry('first')).state.beatId==='start','import preserves prior entry copy');imported.close()
   const future=JSON.parse(exported.json);future.schema=99
   check((await a.import('story',JSON.stringify(future),3)).reason==='protected-schema','future import refused')
   check((await a.import('story','{bad',3)).reason==='invalid-import','truncated import refused')
   check((await a.save('story',initial,3)).reason==='nonmonotonic-state','old revision refused')
   // Force an actual IndexedDB abort after scheduling a put, and an
   // exception before the put. Both must leave the last verified generation.
   const put=IDBObjectStore.prototype.put
   for(const mode of ['throw','abort']){
     IDBObjectStore.prototype.put=function(...args){
       if(this.name==='slots'){
         if(mode==='throw')throw Error('quota fixture')
         const req=put.apply(this,args);this.transaction.abort();return req
       }
       return put.apply(this,args)
     }
     try{check(!(await a.save('story',finalPending,3)).ok,'failed write not acknowledged')}
     finally{IDBObjectStore.prototype.put=put}
     check((await a.load('story')).revision===3,'transaction preserved current')
   }
   check((await a.save('story',finalPending,3)).revision===4,'result persisted')
   // Simulate an actually corrupted current generation via a separate DB
   // handle. The public loader must recover the prior generation explicitly.
   const raw=await new Promise((resolve,reject)=>{const req=indexedDB.open(name,1);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})
   async function mutate(fn){await new Promise((resolve,reject)=>{
     const tx=raw.transaction('slots','readwrite'),store=tx.objectStore('slots'),req=store.get(graph.id+':story')
     req.onsuccess=()=>{const data=req.result;fn(data);store.put(data,graph.id+':story')}
     tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)
   })}
   await mutate(data=>{data.current.state.effects=[]})
   const fallback=await a.load('story');check(fallback.kind==='previous'&&fallback.state.chapterId==='second','previous generation read')
   check((await a.save('story',next,4)).reason==='recovery-required','no silent overwrite')
   check((await a.recover('story',4)).kind==='recovered','explicit recovery')
   check((await a.load('story')).revision===5,'recovered new pointer')
   check((await a.save('story',finalPending,5)).revision===6,'continue after recovery')
   check((await a.save('story',ended,6)).revision===7,'ending persisted')
   check((await a.entry('first')).state.beatId==='start','entry protected')
   await mutate(data=>{data.schema=99})
   check((await a.load('story')).reason==='protected-schema','future DB preserved')
   check((await a.save('story',ended,7)).reason==='protected-schema','future DB write rejected')
   raw.close();a.close()
   const denied=await openStorySaves(graph,{factory:{open(){throw Error('denied')}}})
   check(!denied.available&&denied.reason==='session-only','unavailable IDB explicit')
   return 'PASS real IndexedDB: atomic stale-tab rejection, forced abort and quota fixture, prior revision recovery, close/reopen, protected replay, import/export, future schema and denied storage'
 })
 assert.deepEqual(errors,[]);console.log(report)
}finally{await browser?.close();await server.close()}
