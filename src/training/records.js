import {levels,spawnPoints} from './config.js'

// Local personal records, independent of mission checkpoints and scores.
const key='meridian.foundry.v1'
const modes=['training','survival']
const maxCount=spawnPoints.length
const validScore=n=>Number.isSafeInteger(n)&&n>=0
const validTime=n=>Number.isFinite(n)&&n>0&&n<=Number.MAX_SAFE_INTEGER/10
const validRow=row=>validScore(row?.bestScore)&&validTime(row?.fastest)&&Number.isSafeInteger(row?.completed)&&row.completed>0

function category(mode,difficulty,count){
 if(!modes.includes(mode)||!Number.isInteger(difficulty)||!levels[difficulty]||!Number.isInteger(count)||count<0||count>maxCount)return null
 return mode+':'+difficulty+':'+(count||levels[difficulty].count)
}

export function recordTime(seconds){
 const tenths=Math.round(seconds*10)
 return String(Math.floor(tenths/600)).padStart(2,'0')+':'+String(Math.floor(tenths%600/10)).padStart(2,'0')+'.'+tenths%10
}

export function foundryRecords(storage=()=>globalThis.localStorage){
 const rows=new Map()
 let active=null,last=null
 try{
   const data=JSON.parse(storage().getItem(key))
   if(data?.version===1)for(const mode of modes)for(let level=0;level<levels.length;level++)for(let count=1;count<=maxCount;count++){
     const id=category(mode,level,count),row=data.records?.[id]
     if(validRow(row))rows.set(id,{bestScore:row.bestScore,fastest:row.fastest,completed:row.completed})
   }
 }catch{}
 function save(){
   try{storage().setItem(key,JSON.stringify({version:1,records:Object.fromEntries(rows)}))}catch{}
 }
 function get(mode,difficulty,count=0){
   const row=rows.get(category(mode,difficulty,count))
   return row?{...row}:null
 }
 function begin(mode,difficulty,count=0){
   const id=category(mode,difficulty,count)
   active=id?{id,waves:mode==='survival'?3:1}:null
   last=null
 }
 function cancel(){active=null;last=null}
 function finish(sim,wave){
   if(!active)return null
   if(sim.ending==='Simulation failed'){cancel();return null}
   if(sim.ending!=='Training complete'||sim.remaining!==0||!(sim.hp>0)||wave!==active.waves)return null
   const {id}=active
   active=null // exactly once, even if the result UI redraws
   if(!validScore(sim.score)||!validTime(sim.time))return null
   const previous=rows.get(id)
   const row={bestScore:Math.max(previous?.bestScore??0,sim.score),fastest:Math.min(previous?.fastest??Infinity,sim.time),completed:Math.min(Number.MAX_SAFE_INTEGER,(previous?.completed??0)+1)}
   last={...row,newScore:!previous||sim.score>previous.bestScore,newTime:!previous||sim.time<previous.fastest}
   rows.set(id,row);save()
   return {...last}
 }
 return {get,begin,cancel,finish,get result(){return last?{...last}:null}}
}
