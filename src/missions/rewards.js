// Earned-only fictional archive seals, separate from all v1 mission records.
// The balance is derived from unique completed operations and owned choices.
const key='meridian.rewards.v1'
const grant=3
export const loadouts=Object.freeze([
 Object.freeze({id:'halo',name:'Halo',slot:0,cost:0}),
 Object.freeze({id:'ripple',name:'Ripple',slot:1,cost:2}),
 Object.freeze({id:'eclipse',name:'Eclipse',slot:2,cost:3})
])
const byId=new Map(loadouts.map(x=>[x.id,x]))
const blank=()=>({version:1,claims:[],purchases:[],selected:'halo'})
const cost=state=>state.purchases.reduce((sum,id)=>sum+byId.get(id).cost,0)
const balance=state=>state.claims.length*grant-cost(state)
export function rewardLedger(operationIds,storage=()=>globalThis.localStorage){
 const known=new Set(operationIds)
 let data=blank(),mode='persistent'
 function valid(v){
   return !!(v&&v.version===1&&Object.keys(v).length===4&&Array.isArray(v.claims)&&Array.isArray(v.purchases)&&
    v.claims.every(id=>known.has(id))&&new Set(v.claims).size===v.claims.length&&
    v.purchases.every(id=>byId.has(id)&&id!=='halo')&&new Set(v.purchases).size===v.purchases.length&&
    (v.selected==='halo'||v.purchases.includes(v.selected))&&balance(v)>=0)
 }
 function read(){
   try{const raw=storage().getItem(key);if(raw===null)return {data:blank(),mode:'persistent'}
     const v=JSON.parse(raw);return valid(v)?{data:v,mode:'persistent'}:{data:blank(),mode:'protected'}
   }catch{return {data:blank(),mode:'session'}}
 }
 const initial=read();data=initial.data;mode=initial.mode
 function refresh(){if(mode!=='persistent')return;const v=read();if(v.mode==='persistent')data=v.data;else mode=v.mode}
 function save(){if(mode==='persistent')try{const raw=JSON.stringify(data),s=storage();s.setItem(key,raw);if(s.getItem(key)!==raw)mode='session'}catch{mode='session'}}
 function earn(ids){
   refresh();let count=0
   for(const id of ids)if(known.has(id)&&!data.claims.includes(id)){data.claims.push(id);count++}
   if(count)save();return count*grant
 }
 return {
   get mode(){return mode},get tokens(){refresh();return balance(data)},get claims(){refresh();return data.claims.slice()},
   get selected(){refresh();return byId.get(data.selected)},get preferredSlot(){refresh();return byId.get(data.selected).slot},
   recover(entries){return earn(entries.filter(e=>Number.isSafeInteger(e.best)&&e.best>0).map(e=>e.def?.id))},
   claimCompleted(id){return earn([id])},
   owned(id){refresh();return id==='halo'||data.purchases.includes(id)},
   buy(id){refresh();const l=byId.get(id);if(!l||id==='halo'||data.purchases.includes(id)||balance(data)<l.cost)return false
     data.purchases.push(id);save();return true},
   select(id){refresh();if(!byId.has(id)||id!=='halo'&&!data.purchases.includes(id))return false
     if(data.selected!==id){data.selected=id;save()}return true},loadouts
 }
}
// Production invokes this only at the campaign's successful final transition.
// The run contract rejects unfinished runs and returns false on repeated finish.
export function reconcileLegacyFinish(run,journal,ledger,history){
 let award=0
 if(journal.history){
   if(!history)return {ok:false,award}
   history.completed(run,journal.first);history.recordOutcome?.(run)
   if(history.mode!=='persistent'||history.outcomeMode!=='persistent')return {ok:false,award}
   if(journal.first&&(!history.known(run.def.id)||!Object.entries(run.choices).every(([k,v])=>history.choice(run.def.id,k)===v)))return {ok:false,award}
   if(!history.outcomes(run.def.id).some(c=>Object.keys(run.choices).every(k=>c[k]===run.choices[k])))return {ok:false,award}
 }
 if(journal.rewards){
   if(!ledger)return {ok:false,award}
   award=ledger.claimCompleted(run.def.id)
   if(ledger.mode!=='persistent'||!ledger.claims.includes(run.def.id))return {ok:false,award}
 }
 return {ok:true,award}
}
export function finishAndReward(run,ledger,history){
 let award=0
 const finished=run.finish(journal=>{
   const result=reconcileLegacyFinish(run,journal,ledger,history);award=result.award;return result.ok
 },{history:!!history,rewards:!!ledger})
 return finished?award:0
}
