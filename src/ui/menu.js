import {platform} from '../platform/index.js'
const icons={
 Play:'M5 3L20 12L5 21Z',Settings:'M3 6H9M13 6H21M3 12H14M18 12H21M3 18H6M10 18H21M9 4H13V8H9ZM14 10H18V14H14ZM6 16H10V20H6Z',
 Controls:'M2 5H22V19H2ZM5 9H7M9 9H11M13 9H15M17 9H19M5 12H7M9 12H11M13 12H15M17 12H19M7 15H17',
 Credits:'M5 3H19V21H5ZM8 8H16M8 12H16M8 16H13'}
export const $=q=>document.querySelector(q)
export function menu(cfg,change,audio,apply){
 let back='Home'
 const nav=$('nav')
 function button(title,fn,primary=false){
   const el=document.createElement('button')
   el.className=primary?'primary':''
   el.innerHTML='<svg viewBox="0 0 24 24" fill="'+(title==='Play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7"><path d="'+(icons[title]||'M5 12H19M12 5L19 12L12 19')+'"/></svg>'+title
   el.onclick=()=>{audio.start();audio.click();fn()}
   nav.append(el)
 }
 function options(){
  for(let [text,k,items] of [['Graphics','quality',['Low','Medium','High','Ultra']],['Resolution','scale',[.5,1.5,.05]],['Shadows','shadow',['Off','Medium','High','Ultra']],['Mouse sensitivity','mouse',[.2,3,.1]],['Master volume','volume',[0,1,.01]],['Music','music',[0,1,.01]],['Crowd density','density',['Light','Regular','Busy']],['Fullscreen','full']]){
   let label=document.createElement('label')
   label.textContent=text
   let select=typeof items?.[0]==='string'
   let e=document.createElement(select?'select':'input')
   if(select)items.forEach((s,i)=>e.add(new Option(s,i)))
   else if(items)Object.assign(e,{type:'range',min:items[0],max:items[1],step:items[2]})
   else {e.type='checkbox';e.checked=!!document.fullscreenElement}
   e.value=cfg[k]
   e.onchange=async()=>{
    if(!items){try{await platform.fullscreen()}catch{label.firstChild.textContent='Fullscreen unavailable'}e.checked=!!document.fullscreenElement;return}
    cfg[k]=+e.value
    if(k==='quality'){cfg.shadow=cfg.quality;cfg.scale=[.65,.85,1,1.15][cfg.quality];show('Settings')}
    apply()
   }
   label.append(e);nav.append(label)
  }
 }
 function show(page){
   const home=page==='Home',paused=page==='Paused',play=page==='Game'
   if(home||paused)back=page
   change(page,back)
   document.body.className=play?'play':home?'':'panel'
   $('main').hidden=play;$('#hud').hidden=!play
   $('#logo').hidden=!home;$('footer').hidden=!home
   $('h1').hidden=home;$('h1').textContent=page.toUpperCase()
   nav.className=home||paused?'':'wide';nav.replaceChildren()
   if(play)return
   if(home||paused){
    button(home?'Play':'Resume',()=>show('Game'),true)
    if(paused)button('Restart',()=>{change('Reset');show('Game')})
    button('Settings',()=>show('Settings'))
    if(home){
     button('Controls',()=>show('Controls'))
     button('Credits',()=>show('Credits'))
    }else button('Main menu',()=>show('Home'))
    return
   }
   if(page==='Settings')options()
   if(page==='Controls')for(let [a,k] of [['Move','W A S D'],['Look','MOUSE / DRAG'],['Walk','LEFT ALT'],['Sprint','SHIFT'],['Jump','SPACE'],['Crouch','CTRL / C'],['Talk / interact','E'],['Choose / leave','ARROWS ? ENTER ? ESC'],['Pause','ESC']])nav.innerHTML+='<div class="row">'+a+'<b>'+k+'</b></div>'
   if(page==='Credits')nav.innerHTML='<p>THE GRAND HEIST<br>Meridian City &nbsp; / &nbsp; Stage 02</p><p>Original environment, Wren character and score created for this project.<br>Built with Three.js, Rapier, Blender and Vite.</p>'
   button('Back',()=>show(back))
 }
 return {show,back:()=>show(back)}
}