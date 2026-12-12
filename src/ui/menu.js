import './training.css'
import {briefing,clock} from './training.js'
import {platform} from '../platform/index.js'
const icons={
 Training:'M12 1V6M12 18V23M1 12H6M18 12H23M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM10 12H14',
 Play:'M5 3L20 12L5 21Z',Settings:'M3 6H9M13 6H21M3 12H14M18 12H21M3 18H6M10 18H21M9 4H13V8H9ZM14 10H18V14H14ZM6 16H10V20H6Z',
 Controls:'M2 5H22V19H2ZM5 9H7M9 9H11M13 9H15M17 9H19M5 12H7M9 12H11M13 12H15M17 12H19M7 15H17',
 Credits:'M5 3H19V21H5ZM8 8H16M8 12H16M8 16H13'}
export const $=q=>document.querySelector(q)
export function menu(cfg,change,audio,apply,sim){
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
  for(let [text,k,items] of [['Graphics','quality',['Low','Medium','High','Ultra']],['Resolution','scale',[.5,1.5,.05]],['Shadows','shadow',['Off','Medium','High','Ultra']],['Mouse sensitivity','mouse',[.2,3,.1]],['Master volume','volume',[0,1,.01]],['Music','music',[0,1,.01]],['Crowd density','density',['Light','Regular','Busy']],['Fullscreen','full'],['Field of view','fov',[48,82,1]],['Aim sensitivity','aimSpeed',[.15,1.6,.05]],['Camera shake','shake',[0,1,.05]],['Effects','fx',['Low','Medium','High']],['Sound effects','effects',[0,1,.01]],['Dialogue','dialogue',[0,1,.01]],['Ambient','ambient',[0,1,.01]]]){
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
    apply(k)
   }
   label.append(e);nav.append(label)
  }
 }
 function show(page){
   const home=page==='Home',paused=page==='Paused',play=page==='Game'
   if(home||paused)back=page
   if(page===sim.ending)back='Home'
   change(page,back)
   document.body.className=play?'play':home?'':'panel'
   $('main').hidden=play;$('#hud').hidden=!play
   $('#logo').hidden=!home;$('footer').hidden=!home
   $('h1').hidden=home;$('h1').textContent=page.toUpperCase()
   nav.className=home||paused?'':'wide';nav.replaceChildren()
   if(play)return
   if(home||paused){
    button(home?'Play':'Resume',()=>show('Game'),true)
    if(home)button('Training',()=>show('Training'))
    if(paused)button('Restart',()=>{change('Reset');show('Game')})
    button('Settings',()=>show('Settings'))
    if(home){
     button('Controls',()=>show('Controls'))
     button('Credits',()=>show('Credits'))
    }else button('Main menu',()=>show('Home'))
    return
   }
   if(page==='Training'){
     briefing(nav,cfg,apply)
     button('Start training',()=>{change('Train');show('Game')},true)
   }
   if(page===sim.ending){
     nav.innerHTML='<small>FOUNDRY &nbsp; / &nbsp; '+sim.level.name+'</small><p>'+sim.score+' PTS &nbsp; / &nbsp; '+clock(sim.time)+' &nbsp; / &nbsp; '+sim.remaining+' drones left</p>'
     button('Restart',()=>{change('Train');show('Game')},true)
     button('Main menu',()=>show('Home'))
     return
   }
   if(page==='Settings'){nav.classList.add('settings');options()}
   if(page==='Controls')nav.classList.add('bindings')
   if(page==='Controls')for(let [a,k] of [['Move','W A S D'],['Look','MOUSE / DRAG'],['Walk','LEFT ALT'],['Sprint','SHIFT'],['Jump','SPACE'],['Crouch','CTRL / C'],['Talk / interact','E'],['Choose / leave','ARROWS · ENTER · ESC'],['Prism reset','R'],['Aim','RIGHT MOUSE'],['Arcade attack','LEFT MOUSE'],['Recharge','R'],['Shoulder','Q'],['Equipment','1 · 2 · 3'],['Pause','ESC']])nav.innerHTML+='<div class="row">'+a+'<b>'+k+'</b></div>'
   if(page==='Credits')nav.innerHTML='<p>THE GRAND HEIST<br>Meridian City &nbsp; / &nbsp; Stage 03</p><p>Original environment, Wren character and score created for this project.<br>Built with Three.js, Rapier, Blender and Vite.</p>'
   button('Back',()=>show(back))
 }
 return {show,back:()=>show(back)}
}