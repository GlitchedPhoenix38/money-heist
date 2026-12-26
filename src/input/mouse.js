// Device-typed pointer events give desktop/hybrid mice their own genuine
// action edges without handling compatibility mouse events emitted by touch.
// Pointerdown/up describe the first/last mouse button; chord changes are
// delivered as pointermove with a nonnegative button and a new buttons bitmask.
export function mouseActions(actions,enabled){
  let pointer=null
  function sync(buttons,cancelled=false){
    if(buttons&1)actions.press('mouse:0','fire')
    else actions.release('mouse:0',cancelled)
    if(buttons&2)actions.press('mouse:2','aim')
    else actions.release('mouse:2',cancelled)
  }
  function clear(){
    pointer=null
    sync(0,true)
  }
  function buttons(event,movement=false){
    if(pointer!==event.pointerId)return
    if(!enabled()){clear();return}
    // A normal motion (button === -1) is not a button transition. Pointer
    // lock can deliver a queued motion with a stale zero button mask after
    // a native down; processing that mask spuriously ended held aim/fire.
    if(movement&&!(event.button>=0))return
    sync(event.buttons)
    if(!(event.buttons&3))pointer=null
  }
  return {
    down(event){
      if(event.pointerType!=='mouse'||!enabled()||!(event.buttons&3))return
      pointer=event.pointerId;buttons(event)
    },
    move(event){if(event.pointerType==='mouse')buttons(event,true)},
    up(event){if(event.pointerType==='mouse')buttons(event)},
    cancel(event){if(pointer===event.pointerId)clear()},
    clear
  }
}
