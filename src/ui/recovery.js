// Existing menu typography, not a new results screen. Warnings are only
// displayed when progress is not durably acknowledged.
export function saveWarning(status,pending=false){
 if(pending)return 'Completion recovery pending. The previous checkpoint is protected; reload to retry saving.'
 if(status==='protected')return 'Save data could not be verified. Existing records are protected; new progress may be session only.'
 if(status==='stale-save')return 'Save changed in another tab. Close the other tab and reload before continuing.'
 if(status==='unverified-save'||status==='session-only')return 'Save unavailable. Progress may be lost when this session closes.'
 if(status==='recovery-pending')return 'Completion recovery pending. Reload to retry saving.'
 return ''
}
export function appendSaveWarning(parent,status,pending){
 const message=saveWarning(status,pending)
 if(!message)return
 const note=document.createElement('small')
 note.setAttribute('role','status');note.textContent=message;parent.append(note)
}
