import {gameRoot} from '../platform/viewport.js'
import {Vector3,MathUtils} from 'three'
import {cinematicFX,effectSettings,filmSample,filmTheme} from '../rendering/film-effects.js'

export function director(camera,onLine,cfg){
 let shots,index,t,complete,blend=0
 const film=document.createElement('div')
 film.id='film';film.hidden=true
 film.innerHTML='<strong role="status" aria-live="polite"></strong><span>SPACE / ENTER &nbsp; / &nbsp; SKIP</span><div aria-hidden="true"></div>'
 gameRoot().append(film)
 const end=new Vector3(),position=new Vector3(),rotation=camera.quaternion.clone()
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
 let lens,still=false,framed=false,visual=null
 const fade=film.lastChild
 const clearVisual=()=>{visual?.clear();fade.style.background='';fade.style.opacity='0'}
 function cut(i){
   index=i;t=0
   if(!shots[i]){skip();return}
   onLine(shots[i][4],shots[i][5],shots[i][0])
 }
 function stop(){
   shots=null;complete=null;film.hidden=true;blend=0;clearVisual()
 }
 function skip(){
   if(!shots)return
   const done=complete
   stop();blend=still||motion.matches||!framed?0:.73
   position.copy(camera.position);rotation.copy(camera.quaternion);lens=camera.fov
   done()
 }
 return {
   play(name,title,path,done){
     const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
     if(!Array.isArray(path)||!path.length||path.some(s=>!Array.isArray(s)||s.length!==6||!Number.isFinite(s[0])||s[0]<=0||!s.slice(1,4).every(vector)||s.slice(4).some(v=>typeof v!=='string'||!v)))throw Error('Invalid authored cinematic path')
     still=motion.matches;framed=false
     if(effectSettings(cfg,still)&&!visual)visual=cinematicFX(fade)
     shots=path;complete=done;film.hidden=false;blend=0;clearVisual()
     film.dataset.film=name;film.firstChild.textContent=title
     if(!still){
       const showing=effectSettings(cfg,still)&&visual?.sample(1,filmTheme(name))
       fade.style.background=showing?'transparent':''
       fade.style.opacity='1'
     }
     cut(0)
   },
   skip,stop,get active(){return !!shots},get index(){return index},
   frame(dt){
     const [duration,a,b,focus]=shots[index]
     t+=dt
     framed=true
     const portrait=film.dataset.film==='briefing'&&index>0
     const wide=film.dataset.film.startsWith('finale')&&index===1
     // Leave a short hold at either end to let each cut settle.
     const travel=MathUtils.smoothstep(t,duration*.09,duration*.88)
     const u=(still||motion.matches)?.5:portrait?.32+.36*travel:travel
     camera.position.fromArray(a).lerp(end.fromArray(b),u)
     camera.lookAt(...focus);camera.fov=wide?43+6*u:portrait?40:44-4*u
     camera.updateProjectionMatrix()
     const reduced=still||motion.matches
     const sample=visual&&effectSettings(cfg,reduced)?filmSample(t,duration):null
     const showing=visual?.sample(sample,filmTheme(film.dataset.film))??false
     fade.style.background=showing?'transparent':''
     fade.style.opacity=reduced?'0':showing?'1':String(1-Math.min(1,t*4,Math.max(0,(duration-t)*4)))
     if(visual&&effectSettings(cfg,reduced)&&sample===null)fade.style.opacity='0'
     if(t>=duration)cut(index+1)
   },
   release(dt){
     if(motion.matches){blend=0;return}
     if(blend<=0)return
     blend=Math.max(0,blend-dt)
     const k=MathUtils.smoothstep(blend,0,.73)
     camera.position.lerp(position,k);camera.quaternion.slerp(rotation,k)
     camera.fov=MathUtils.lerp(camera.fov,lens,k)
     camera.updateProjectionMatrix()
   }
 }
}
