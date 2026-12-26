import {resolveLegacyStart,resolveLegacyResult} from '../story/legacy.js'

// Preserve the existing storyChapter entry API. The resolver owns selection,
// including older profiles with gaps, rather than treating menu order as a cursor.
export function storyChapter(entries,after=null){
 const target=after===null?resolveLegacyStart(entries):resolveLegacyResult(entries,{finishedId:after})
 return target.kind==='operation'?entries.find(e=>e.def.id===target.operationId):null
}
export function storyProgress(entries){
 const completed=entries.filter(e=>e.best>0).length
 return {completed,total:entries.length,next:storyChapter(entries),finished:completed===entries.length}
}
const links={
 'lantern-echo':'The dawn is back, but the city has forgotten the people who brought it. Our next clue is the night register.',
 'silent-vault':'The restored register points to a silence at the House of Hours. This is another part of the same missing history.',
 'phantom-express':'The bells remember, and an impossible carriage now follows their rhythm. Its colors lead us toward Dawnwater.',
 'masquerade':'The garden remembers its colors. Their makers are gathering at Rose Salon, where the missing names have divided the artists.',
 'glass-empire':'The exhibit is restored, and its artists have pointed us toward the observatory. The city still has pieces of the same story.',
 'below-meridian':'From the upper gallery we saw something missing below the archive. Follow the stories that never reached their destination.',
 'broken-allegiance':'The travelers are safe, but restoring their memories has exposed a disagreement in our own crew. We need to hear both sides.',
 'black-tide':'The workshop brought us back together. The waterfront has begun losing the memories we promised to protect.',
 'architect':'The tide is quiet. Its pattern suggests a connection to the archive research exhibit, where the crew can compare what we have learned.',
 'eclipse':'The shared design has revealed a chamber where the archive loses light. This is the last missing connection.',
 'final-heist':'The eclipse has passed. We can finally bring every district and the stories we recovered together.'
}
export function linkedBriefing(def,path){
 const link=links[def?.id]
 if(!link||!path?.length)return path
 const [first,...rest]=path
 // Combine the causal transition and original opening line rather than
 // adding another cut. Keep every later authored story beat intact.
 const line=link+' '+first[5]
 return [[Math.min(10,Math.max(first[0],line.split(/\s+/).length/2.9)),first[1],first[2],first[3],first[4],line],...rest]
}
export function chapterCaption(def,name,caption){
 const number=def.menu?.number??'01'
 return name==='briefing'?'Story / Chapter '+number+' / '+def.menu.name:caption
}

// A fresh sequential chapter already delivers this same crew briefing on
// screen. Advance that one speech only after its arrival film; no arbitrary
// skip, changed IDs, rewards or choice. Legacy resumed saves stay untouched.
export function linkedGreeting(run,continuous,linked){
 const o=run?.current()
 return continuous&&linked&&run.def.after&&o===run.route[0]&&o.type==='speak'&&o.id===run.def.runtime.doorAfter&&!o.value&&!run.def.runtime.escort?o:null
}
