import {portraitQuery} from './device-profile.js'

function subscribe(query,handler){
 if(query.addEventListener){query.addEventListener('change',handler);return ()=>query.removeEventListener('change',handler)}
 query.addListener?.(handler);return ()=>query.removeListener?.(handler)
}
export function waitForLandscape(query){
 if(!query.matches)return Promise.resolve()
 return new Promise(resolve=>{
   const check=()=>{if(!query.matches){unsubscribe();resolve()}}
   const unsubscribe=subscribe(query,check)
   check()
 })
}
export function orientationGate(query=matchMedia(portraitQuery)){
 const notice=document.createElement('section')
 notice.id='rotationNotice';notice.hidden=true;notice.setAttribute('role','status');notice.setAttribute('aria-live','polite')
 const content=document.createElement('div');content.className='rotationContent'
 const emblem=document.createElement('div');emblem.className='rotationEmblem';emblem.setAttribute('aria-hidden','true')
 const orbit=document.createElement('span');orbit.className='rotationOrbit'
 const phone=document.createElement('span');phone.className='rotationPhone'
 const screen=document.createElement('span');screen.className='rotationPhoneScreen'
 const camera=document.createElement('span');camera.className='rotationPhoneCamera'
 phone.append(screen,camera);emblem.append(orbit,phone)
 const title=document.createElement('h2');title.textContent='Rotate your phone'
 const body=document.createElement('p');body.textContent='Turn your device sideways for the full 3D experience.'
 const hint=document.createElement('small');hint.textContent='The game continues automatically in landscape.'
 content.append(emblem,title,body,hint);notice.append(content);document.body.append(notice)
 const sync=()=>{notice.hidden=!query.matches}
 const unsubscribe=subscribe(query,sync);sync()
 return {get portrait(){return query.matches},ready:()=>waitForLandscape(query),dispose(){unsubscribe();notice.remove()}}
}
