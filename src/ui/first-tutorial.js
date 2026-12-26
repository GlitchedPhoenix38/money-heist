import {landscapeQuery} from './device-profile.js'
import {tutorialLesson,tutorialPreference,tutorialInstruction,tutorialPoint} from '../interactions/first-tutorial.js'
import {tutorialLight} from '../rendering/tutorial-light.js'
import './first-tutorial.css'
export function firstTutorial({scene,hero,camera,keys,hud,finish,touchEnabled}){
 const preference=tutorialPreference(),light=tutorialLight(scene)
 const title=document.querySelector('#objective small'),panel=document.createElement('div')
 panel.id='tutorialInstruction';panel.hidden=true;panel.setAttribute('role','status');panel.setAttribute('aria-live','polite')
 document.querySelector('#objective').append(panel)
 const touch=matchMedia(landscapeQuery),usingTouch=touchEnabled??(()=>touch.matches)
 let lesson=null,story=false
 const assign=(node,text)=>{if(node.textContent!==text)node.textContent=text}
 function reset(){
   lesson=null;story=false;panel.hidden=true;light.hide();keys.clear();hud.prompt.hidden=true
 }
 function complete(){
   if(!lesson)return
   const launch=story;preference.finish();reset();finish(launch)
 }
 function render(){
   if(!lesson)return
   const s=lesson.state();light.update(s.step)
   assign(title,'TUTORIAL  ·  '+(s.step+1)+' / 5')
   assign(hud.goal,s.name);assign(hud.place,'MERIDIAN · PRACTICE')
   assign(panel,tutorialInstruction(s.step,usingTouch())+(s.step===1||s.step===4?'  ·  '+Math.ceil(Math.hypot(hero.p.x-tutorialPoint[0],hero.p.z-tutorialPoint[2]))+' m':''))
   panel.hidden=false;hud.prompt.hidden=!(lesson.near(hero.p,hero.ground)&&[2,4].includes(s.step))
   if(!hud.prompt.hidden)assign(hud.prompt,(usingTouch()?'[ USE ]  ':'[ E ]  ')+(s.step===2?'Activate practice light':story?'Begin Crimson Dawn':'Finish tutorial'))
 }
 return {get active(){return !!lesson},get story(){return story},get state(){return lesson?.state()??null},shouldStart:preference.shouldStart,
   start(launch){lesson=tutorialLesson(camera.yaw,camera.pitch);story=!!launch;keys.clear();render()},
   reset,skip:complete,
   key(e){
     if(!lesson)return false
     if(e.code==='KeyE'){if(lesson.use(hero.p,hero.ground)&&lesson.state().done)complete();return true}
     if(e.code==='ArrowLeft'||e.code==='ArrowRight'){camera.look(e.code==='ArrowLeft'?-100:100,0,1);return true}
     return ['KeyX','KeyB','KeyG','KeyJ','KeyH','KeyT','KeyV'].includes(e.code)
   },
   update(){if(!lesson)return;lesson.look(camera.yaw,camera.pitch);lesson.tick(hero.p,hero.ground);render()},
   dispose(){reset();light.dispose();panel.remove()}
 }
}
