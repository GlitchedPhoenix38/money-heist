// Web Storage is synchronous but a series of writes is not transactional.
// Use exact bytes/read-back guards; never reset an unrecognized record.
export function readLegacy(key){
 try{const raw=globalThis.localStorage.getItem(key)
   if(raw===null)return {ok:true,raw,value:null}
   try{return {ok:true,raw,value:JSON.parse(raw)}}catch{return {ok:false,raw,reason:'protected'}}
 }catch{return {ok:false,raw:undefined,reason:'session-only'}}
}
export function writeLegacy(key,value,expected){
 try{
   const storage=globalThis.localStorage
   if(storage.getItem(key)!==expected)return {ok:false,reason:'stale-save'}
   const raw=JSON.stringify(value)
   storage.setItem(key,raw)
   if(storage.getItem(key)!==raw)return {ok:false,reason:'unverified-save'}
   return {ok:true,raw}
 }catch{return {ok:false,reason:'session-only'}}
}
export const validBest=value=>value===null||Number.isSafeInteger(value)&&value>=0
