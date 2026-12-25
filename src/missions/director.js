import {Vector3,MathUtils} from 'three'

export function director(camera,onLine){
 let shots,index,t,complete,blend=0
 const film=document.createElement('div')
 film.id='film';film.hidden=true
 film.innerHTML='<strong></strong><span>SPACE &nbsp; / &nbsp; SKIP</span><div></div>'
 document.body.append(film)
 const end=new Vector3(),position=new Vector3(),rotation=camera.quaternion.clone()
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
 let lens,still=false,framed=false
 function cut(i){
   index=i;t=0
   if(!shots[i]){skip();return}
   onLine(shots[i][4],shots[i][5])
 }
 function stop(){
   shots=null;complete=null;film.hidden=true;blend=0
 }
 function skip(){
   if(!shots)return
   const done=complete
   stop();blend=still||!framed?0:.73
   position.copy(camera.position);rotation.copy(camera.quaternion);lens=camera.fov
   done()
 }
 return {
   play(name,title,path,done){
     still=motion.matches;framed=false
     shots=path;complete=done;film.hidden=false;blend=0
     film.dataset.film=name;film.firstChild.textContent=title;cut(0)
   },
   skip,stop,get active(){return !!shots},get index(){return index},
   frame(dt){
     const [duration,a,b,focus]=shots[index]
     t+=dt
     framed=true
     const portrait=film.dataset.film==='briefing'&&index>0
     const wide=film.dataset.film==='finale'&&index===1
     // Leave a short hold at either end to let each cut settle.
     const travel=MathUtils.smoothstep(t,duration*.09,duration*.88)
     const u=still?.5:portrait?.32+.36*travel:travel
     camera.position.fromArray(a).lerp(end.fromArray(b),u)
     camera.lookAt(...focus);camera.fov=wide?43+6*u:portrait?40:44-4*u
     camera.updateProjectionMatrix()
     film.lastChild.style.opacity=1-Math.min(1,t*4,Math.max(0,(duration-t)*4))
     if(still)film.lastChild.style.opacity=0
     if(t>=duration)cut(index+1)
   },
   release(dt){
     if(blend<=0)return
     blend=Math.max(0,blend-dt)
     const k=MathUtils.smoothstep(blend,0,.73)
     camera.position.lerp(position,k);camera.quaternion.slerp(rotation,k)
     camera.fov=MathUtils.lerp(camera.fov,lens,k)
     camera.updateProjectionMatrix()
   }
 }
}
