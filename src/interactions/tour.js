import {assignments} from '../missions/assignments.js'
import {asterArea,asterInspection} from '../environment/aster-layout.js'
import {dawnwaterArea,dawnwaterInspection} from '../environment/dawnwater-layout.js'
import {masqueradeArea,masqueradeInspection} from '../environment/masquerade-layout.js'
import {glassEmpireArea,glassEmpireInspection} from '../environment/glass-empire-layout.js'
import {belowMeridianArea,belowMeridianInspection} from '../environment/below-meridian-layout.js'
import {workshopArea,workshopInspection} from '../environment/workshop-layout.js'
import {blackTideArea,blackTideInspection} from '../environment/black-tide-layout.js'
import {architectArea,architectInspection} from '../environment/architect-layout.js'
import {eclipseArea,eclipseInspection} from '../environment/eclipse-layout.js'
import {discoveries} from './discoveries.js'
import {echoTrail} from './echo-trail.js'
import {sunriseStudy,studyNear,studyRequirement} from './sunriseStudy.js'

export function tour(panels,audio){
 let open=false,fraction=0,appliedFraction=null,index=0,near=null,message='',timer=0
 const route=['Enter Meridian Bank','Visit the reception desk','Descend to the Gold Gallery','Inspect the gold display','Explore Meridian Bank']
 const spots=[
   {point:[4.2,0,-11],action:'Read directory',message:'Gold Gallery  /  B1     •     Boardroom  /  East'},
   {point:[-4.2,0,-11],action:'Read directory',message:'Private offices  /  West     •     Lifts  /  North'},
   {point:[5,-4.5,-35],action:'Inspect gold',message:'MERIDIAN COLLECTION     /     Cast gold, 1924',note:'cast-gold'},
   {point:[-5,-4.5,-35],action:'Inspect notes',message:'ARCHIVE     /     First issue banknotes',note:'first-series'},
   {point:[0,-4.5,-42],action:'Inspect seal',message:'The Meridian Seal     /     Founders’ collection',note:'meridian-seal'},
   {point:[-22,0,-8.55],radius:1.45,action:'Read the proof',event:'proof',message:'A gap in the skyline · Plate 07 went east on the last tram.'},
   {point:[22,0,-8.55],radius:1.45,action:'Read tram ledger',event:'ledger',message:'Plate 07 · Donated to the bank for its first issue.'}
 ]
 const locations=new Map(spots.map(spot=>[spot.event||spot.note,spot.point]))
 const journal=assignments(),trail=echoTrail()
 const notes=discoveries(),study=sunriseStudy(()=>notes.view.count)
 // Existing door and exhibit/directory interactions always keep priority.
 function resolve(p){
   if(Math.abs(p.z)<2.75&&Math.abs(p.x)<2.6)return 'door'
   const spot=spots.find(({point:[x,y,z],radius=3.61})=>Math.hypot(x-p.x,y-p.y,z-p.z)<radius)
   if(spot)return spot
   const extra=notes.nearest(p)
   if(extra)return {action:extra.action,note:extra.id}
   if(studyNear(p))return {study:true,action:study.available?
     (study.state.completed?'Revisit Sunrise Study':'Open Sunrise Study'):
     'Sunrise Study · '+studyRequirement+' field notes needed'}
   return asterInspection(p)||dawnwaterInspection(p)||masqueradeInspection(p)||glassEmpireInspection(p)||belowMeridianInspection(p)||workshopInspection(p)||blackTideInspection(p)||architectInspection(p)||eclipseInspection(p)
 }
 function reset(){journal.choose(null);trail.cancel();open=false;fraction=index=timer=0;near=null;message='';notes.reset();study.reset();move(0)}
 function move(dt){
  fraction=Math.max(0,Math.min(1,fraction+dt*(open?1.58:-1.58)))
  if(fraction===appliedFraction)return
  appliedFraction=fraction
  for(let {s,g,c} of panels){
    g.position.x=s*(1+2.04*fraction)
    c.setTranslation({x:g.position.x,y:1.65,z:0})
  }
 }
 function location(id){return locations.get(id)||notes.location(id)}
 function label(el,value){
   if(el.textContent!==value)el.textContent=value
 }
 function update(dt,p,hud){
   if(Math.abs(p.z)<.63&&Math.abs(p.x)<2&&!open&&fraction>.05)open=true
   move(dt);timer-=dt;notes.update(dt);journal.tick(dt)
   if(journal.active&&trail.active)trail.cancel();trail.tick(dt)
   const inside=p.z<0&&Math.abs(p.x)<16&&p.z>-30
   const gallery=p.y< -3.8
   let name=gallery?'Gold Gallery':!inside?'Meridian Square':p.y<-.3?'Gallery Stairs':p.z<-14&&Math.abs(p.x)>7.8?(p.z<-22?(p.x>0?'Storage':'Maintenance'):(p.x>0?'Boardroom':'Private Offices')):'Grand Atrium'
   if(index===0&&inside&&p.z<-.9)index=1
   if(index===1&&inside&&p.z<-8)index=2
   if(index===2&&gallery)index=3
   near=resolve(p)
   const district=asterArea(p)||dawnwaterArea(p)||masqueradeArea(p)||glassEmpireArea(p)||belowMeridianArea(p)||workshopArea(p)||blackTideArea(p)||architectArea(p)||eclipseArea(p)
   label(hud.place,district||(Math.abs(Math.abs(p.x)-22)<1.7&&p.z<-6&&p.z>-10?(p.x<0?'West Print Room':'East Tram Shelter'):name))
   label(hud.goal,trail.goal()??journal.goal(district?'Explore '+district:route[index],p,location))
   label(hud.prompt,timer>0?message:near?'[ E ]   '+(near==='door'?(open?'Close doors':'Open doors'):near.action):'')
   const hidden=!hud.prompt.textContent
   if(hud.prompt.hidden!==hidden)hud.prompt.hidden=hidden
 }
 function interact(p){
  // Recheck current position on E instead of acting on a stale frame target.
  near=resolve(p)
  if(near==='door'){
    if(open&&Math.abs(p.z)<.71){message='Step clear of the doors';timer=1;return}
    open=!open;audio.door()
  }else if(near?.study){
    if(study.available){message='';timer=0;return 'study'}
    message='Record '+studyRequirement+' field notes to begin the optional study.';timer=3;audio.click()
  }else if(near){
    if(near.message){message=near.message;timer=3}
    else{message='';timer=0}
    audio.click()
    if(near.note){notes.record(near.note);journal.inspect(near.note);if(journal.active)trail.cancel();else trail.inspect(near.note)}
    if(near.event)journal.inspect(near.event)
    if(near===spots[2])index=4
  }
 }
 return {journal,update,reset,interact,trail:{routes:trail.routes,start(id){if(journal.racing||!trail.start(id))return false;journal.choose(null);return true},cancel:trail.cancel,goal:trail.goal},roleContext:p=>journal.roleContext(p,location),notes:notes.view,study,admit(dt){open=true;move(dt)},open(){open=true;move(1)}}
}
