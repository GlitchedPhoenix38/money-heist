// A touch-capable player can recover from choosing keyboard-only controls
// without showing the virtual joystick/action pad or changing preferences.
export function showTouchEscape({playing,touchHUD,landscape,primaryCoarse,anyCoarse,maxTouchPoints}){
 return !!(playing&&!touchHUD&&landscape&&(primaryCoarse||anyCoarse||maxTouchPoints>0))
}
export function touchEscape({root,signal,pause,playing,touchHUD,match=matchMedia,touchPoints=()=>navigator.maxTouchPoints??0}){
 const coarse=match('(pointer: coarse)'),any=match('(any-pointer: coarse)'),landscape=match('(orientation: landscape)')
 const visible=()=>showTouchEscape({playing:playing(),touchHUD:touchHUD(),landscape:landscape.matches,
   primaryCoarse:coarse.matches,anyCoarse:any.matches,maxTouchPoints:touchPoints()})
 const button=document.createElement('button')
 button.id='touchEscape';button.type='button';button.textContent='Pause';button.setAttribute('aria-label','Pause game')
 button.hidden=true
 const update=()=>{const hidden=!visible();if(button.hidden!==hidden)button.hidden=hidden}
 button.addEventListener('click',e=>{
   e.preventDefault()
   if(!visible())return
   pause();update()
 },{signal})
 signal?.addEventListener('abort',()=>button.remove(),{once:true})
 root.append(button)
 return update
}
