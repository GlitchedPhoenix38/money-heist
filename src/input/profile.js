// Apply a device preference only at a contact boundary. Keep orientation
// capability separate: the existing phone portrait gate does not depend on
// what controls a player selected in Settings.
import {touchQuery,resolveTouchProfile} from '../ui/device-profile.js'

export function inputProfile(settings,{
  match=query=>globalThis.matchMedia?.(query)??{matches:false},
  touchPoints=()=>globalThis.navigator?.maxTouchPoints??0,
  resolve=resolveTouchProfile
}={}){
  const primary=match(touchQuery),any=match('(any-pointer: coarse)')
  const contacts=new Set()
  let lastPointerType=''
  const desired=()=>!!resolve(settings.controlProfile??0,{
    primaryCoarse:primary.matches,anyCoarse:any.matches,
    maxTouchPoints:touchPoints(),lastPointerType
  })
  let touch=desired()
  return {
    get touch(){return touch},
    get lastPointerType(){return lastPointerType},
    get held(){return contacts.size},
    down(event){
      contacts.add(event.pointerId)
      if(['touch','mouse','pen'].includes(event.pointerType))lastPointerType=event.pointerType
    },
    end(event){contacts.delete(event.pointerId)},
    clear(){contacts.clear()},
    refresh(){
      if(contacts.size)return false
      const next=desired()
      if(touch===next)return false
      touch=next
      return true
    }
  }
}
