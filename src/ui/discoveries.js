import {studyRequirement} from '../interactions/sunriseStudy.js'

// The notebook is a compact extension of the existing objective block.
// Only update live text on actual changes, not on every simulation tick.
export function discoveryHUD(root){
 const count=root.querySelector('#fieldNotesCount'),detail=root.querySelector('#fieldNoteDetail')
 const title=root.querySelector('#fieldNoteTitle'),body=root.querySelector('#fieldNoteText'),studyStatus=root.querySelector('#studyStatus')
 let lastCount='',lastEntry=null,lastStudy=''
 return {update(view,study){
   if(!view){
     if(!root.hidden)root.hidden=true
     if(!detail.hidden)detail.hidden=true
     lastEntry=null
     return
   }
   if(root.hidden)root.hidden=false
   const label=view.count+' / '+view.total+(view.count===view.total?' · Complete':'')
   if(lastCount!==label){
     count.textContent=label;lastCount=label
     root.dataset.complete=String(view.count===view.total)
   }
   const studyLabel=study?.state.completed?'Sunrise Study · Complete':
     study?.available?'Sunrise Study · Gold Gallery':'Sunrise Study · '+studyRequirement+' notes required'
   if(lastStudy!==studyLabel){studyStatus.textContent=studyLabel;lastStudy=studyLabel}
   studyStatus.hidden=!study
   if(view.entry!==lastEntry){
     lastEntry=view.entry
     detail.hidden=!lastEntry
     if(lastEntry){title.textContent=(lastEntry.fresh?'Recorded: ':'')+lastEntry.title;body.textContent=lastEntry.text}
   }
 }}
}
