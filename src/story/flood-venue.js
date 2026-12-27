import * as T from 'three'
import {builder} from '../environment/builder.js'
import {storyAnchors} from './flood-dividend.js'
import {waterLedger} from './flood-water.js'
import {guideLane,guidePosition,guideComplete} from './flood-crossing.js'

/** Walkable printworkers' hall and connected waterfront. All authored
 * procedural meshes, using the existing PBR/material and instance pipeline. */
export function floodVenue(scene,phys){
 const b=builder(scene,phys),m=b.m
 const wall=m.limestone,trim=m.black
 b.zone('club')
 b.solid(m.stone,0,-.2,-8,18,.4,28)
 b.solid(m.stone,-9,2.8,-8,.45,5.6,28)
 b.solid(m.stone,9,2.8,-8,.45,5.6,28)
 b.solid(m.stone,0,2.8,6.3,18,5.6,.5)
 // Open exit at the rear; no false collision across doorway.
 for(const x of [-5.1,5.1])b.solid(wall,x,2.8,-22,7.7,5.6,.4)
 b.box(wall,0,4.95,-22,3.2,1.3,.4)
 b.box(trim,0,5.65,-8,18,.3,28)
 for(let x=-6;x<=6;x+=6)for(let z=-19;z<6;z+=5.5){
  b.box(trim,x,5.3,z,.22,.32,5.4)
  b.box(m.steel,x,5.45,z,1.25,.23,.28)
 }
 for(let z=-19;z<=4;z+=5.5)for(const sign of [-1,1]){
  const x=sign*8.74
  b.box(m.wood,x,1.05,z,.12,2.1,4.9)
  b.box(m.facade,x,3.5,z,.1,2.1,3.5)
  for(const dz of [-1.75,0,1.75])b.box(m.black,x-sign*.13,3.5,z+dz,.16,2.3,.09)
  b.box(m.black,x-sign*.13,3.5,z,.17,.08,3.6)
 }
 for(let z=-19;z<6;z+=4.3){
  b.box(m.black,0,5.25,z,4,.18,.18)
  b.box(m.warm,0,5.14,z,3.5,.12,.20)
 }
 // Floor seams, industrial columns and furniture — collision only on actual obstacles.
 for(let z=-21;z<6;z+=2)b.box(m.detailInk,0,.009,z,17.5,.008,.018)
 for(const x of [-8.25,8.25])for(const z of [-18,-9,0]){
  b.solid(m.black,x,2.65,z,.4,5.3,.4)
  b.box(m.bronze,x,.22,z,.65,.44,.65)
 }
 function table(x,z,w,d){
  b.solid(m.wood,x,.88,z,w,.13,d)
  for(const a of [-1,1])for(const c of [-1,1])b.box(m.black,x+a*(w/2-.14),.42,z+c*(d/2-.13),.12,.82,.12)
 }
 function shelf(x,z){
  b.solid(m.black,x,1.3,z,1.4,2.6,.62)
  for(let h=.4;h<2.6;h+=.58){
   b.box(m.wood,x,h,z,1.42,.09,.67)
   for(let j=0;j<3;j++)b.box(j%2?m.ivory:m.sofa,x+(j-1)*.39,h+.2,z,.32,.33,.4)
  }
 }
 table(-3.7,4.15,2.4,1.5)
 b.box(m.ivory,-3.7,.965,4.55,.56,.028,.72)
 b.box(m.detailInk,-3.7,.984,4.57,.38,.006,.12)
 b.sign('CLOSURE AUCTION',-3.7,1.24,4.12,2.2,.22)
 for(const x of [-6.2,-3.7,-1.2])shelf(x,5.95)
 table(4.05,-12.2,3.5,1.8)
 b.box(m.onyx,4.05,1.04,-12.15,1.6,.055,1.05)
 b.box(m.black,4.6,1.12,-12.04,.46,.24,.35)
 b.box(m.warm,4.6,1.25,-12.03,.15,.035,.12)
 b.sign('DISPATCH / ADA VENN',4.0,1.35,-12.19,2.7,.25)
 table(-6.75,-4.45,1.8,1.05)
 b.sign('SUPPLIES',-6.7,1.38,-4.42,1.5,.25)
 // abstract demonstration apparatus, no operational mechanical detail
 b.solid(m.black,5.6,.67,-7.7,2.4,1.34,1.6)
 b.box(m.steel,5.6,1.49,-7.7,2.44,.25,1.65)
 for(const x of [4.6,6.6])b.solid(m.black,x,2.22,-7.7,.24,1.68,1.55)
 b.box(m.black,5.6,3.08,-7.7,2.5,.44,1.7)
 b.sign('PRACTICE STAND',5.6,3.33,-6.82,2.35,.3)
 b.solid(m.wood,-6.8,.45,-11.25,2.1,.9,.75)
 for(let x=-7.8;x<-5.8;x+=.55)b.box(m.sofa,x,.95,-11.25,.52,.12,.8)
 b.sign('PRINTWORKERS UNION',0,3.7,-21.70,6,.75)
 b.sign('ORRA     /     LAST FERRY',0,2.7,-21.68,5.7,.35)
 // Waterfront shares the same coordinate system and exit: no menu reset.
 b.zone('landing')
 b.solid(m.stone,0,-.2,-25,18,.4,6)
 b.solid(m.wood,0,-.2,-29,5,.4,5.7)
 for(const x of [-2.6,2.6])b.solid(m.black,x,.53,-28,.10,1.07,7)
 b.solid(m.stone,-7.8,.43,-26,2.4,.86,4)
 b.solid(m.stone,7.8,.43,-26,2.4,.86,4)
 // The ferry gangway joins the covered public arcade; no teleport or
 // disconnected menu between the club, landing and customer hall.
 b.solid(m.wood,0,-.2,-35.52,5,.4,7.5)
 for(const x of [-2.6,2.6])b.solid(m.black,x,.56,-35.5,.12,1.12,7.5)
 b.sign('MUTUAL RESERVE',0,1.65,-34,5,.55)
 // Civic arcade and customer hall: original architecture and clear
 // walking routes. No security mechanisms or operational access details.
 b.zone('reserve')
 b.box(m.facade,0,-.42,-50,42,.15,42)
 b.solid(m.stone,0,-.2,-42.5,18,.4,7.5)
 b.solid(m.marble,0,-.2,-55.4,18,.4,18.6)
 for(const x of [-9,9]){
  b.solid(wall,x,3.3,-55.4,.44,6.6,18.6)
  b.solid(m.stone,x,1.15,-42.45,.4,2.3,7.3)
  for(let z=-46.5;z>-64;z-=4.4){
   b.box(m.onyx,x-Math.sign(x)*.27,2.8,z,.16,3.6,2.8)
   b.box(m.facade,x-Math.sign(x)*.39,3.55,z,.11,1.75,2.6)
   b.box(m.bronze,x-Math.sign(x)*.49,3.55,z,.09,1.9,.08)
   b.box(m.warm,x-Math.sign(x)*.48,2.52,z,.085,.07,2.55)
  }
 }
 // Open arch in the rear of the customer hall, leading to the raised
 // clinic. The adjacent walls remain solid.
 for(const x of [-5.75,5.75])b.solid(wall,x,3.3,-65,6.5,6.6,.45)
 b.box(wall,0,5.5,-65,5,2.2,.45)
 b.box(m.onyx,0,6.65,-55.4,18,.25,18.6)
 for(const x of [-7.5,7.5]){
  b.solid(wall,x,2.1,-39.1,3,4.2,.4)
  for(const z of [-41,-47,-56,-62]){
   b.solid(wall,x,2.45,z,.56,4.9,.56)
   b.box(m.bronze,x,.18,z,.78,.36,.78)
   b.box(m.bronze,x,4.8,z,.85,.2,.85)
  }
 }
 b.box(wall,0,5.3,-39.1,12,1.3,.5)
 b.sign('MUTUAL RESERVE  /  PUBLIC HEARING',0,5.45,-38.8,10,.65)
 b.sign('ACCOUNTABILITY  /  ALL PERSONS',0,4.9,-64.7,9,.5,Math.PI)
 for(const z of [-42,-47,-53,-59,-63]){
  b.box(m.black,0,6.25,z,5,.19,.22)
  b.box(m.warm,0,6.1,z,4.7,.13,.22)
  for(const x of [-4.6,4.6])b.box(m.detailBronze,x,.015,z,1.55,.025,.12)
 }
 b.box(m.onyx,0,.008,-55,.18,.01,18)
 // The display stand, informational board and podium are only scenery.
 table(-5,-59.4,2.5,1.2)
 b.sign('OCCUPANCY BOARD',-5,2.05,-59.4,2.8,.3)
 for(let i=0;i<3;i++)b.sign(['CLAIMANTS  6','NIGHT SHIFT  6','VISITORS + STAFF  6'][i],-5,1.8-i*.22,-59.35,2.7,.18)
 b.solid(m.wood,0,.55,-61,2.6,1.1,.8)
 b.sign('PUBLIC HEARING',0,1.5,-60.52,2.5,.25,0)
 b.box(m.detailInk,0,.009,-63.1,4,.012,1.8)
 b.sign('SAFE WAITING AREA',0,2.5,-64.7,4.5,.5,Math.PI)
 b.sign('FIND THE DELEGATION',-5,2.8,-44,4,.4)
 // C03: real inclined civic passage, raised shelter and observation
 // gallery. All three are connected to the existing hall.
 b.zone('clinic')
 const rise=1,run=6,angle=Math.atan2(rise,run),length=Math.hypot(rise,run)
 b.box(m.stone,0,.43,-67.7,4.7,.14,length,0,angle)
 phys.box(0,.43,-67.7,4.7,.14,length,angle)
 for(const x of [-2.45,2.45]){
  b.box(m.black,x,1.06,-67.7,.12,1.12,length,0,angle)
  phys.box(x,1.06,-67.7,.12,1.12,length,angle)
  b.box(m.bronze,x,1.63,-67.7,.18,.08,length,0,angle)
 }
 b.solid(m.marble,0,.8,-80.1,18,.4,18.8)
 for(const x of [-9,9]){
  {
   b.solid(wall,x,4.2,-76.5,.45,6.4,11.6)
   b.solid(wall,x,4.2,-88.35,.45,6.4,2.3)
   b.box(wall,x,6.0,-84.55,.45,2.8,4.5)
  }
  for(const z of [-73.5,-78.3,-83.2,-87.5]){
   if(z===-83.2||z===-87.5)continue
   b.box(m.wood,x-Math.sign(x)*.28,1.85,z,.13,1.65,3.8)
   b.box(m.facade,x-Math.sign(x)*.31,3.9,z,.12,2.0,3.55)
   b.box(m.bronze,x-Math.sign(x)*.42,3.9,z,.075,2.2,.09)
   b.box(m.warm,x-Math.sign(x)*.42,2.82,z,.065,.06,3.55)
  }
 }
 b.solid(wall,0,4.2,-89.5,18,6.4,.45);b.box(m.onyx,0,7.45,-80.1,18,.24,18.8)
 for(const x of [-5.75,5.75])b.solid(wall,x,4.1,-70.8,6.5,6.2,.45)
 b.box(m.onyx,0,5.2,-70.8,5,1.0,.45)
 b.sign('UPPER SHELTER  /  ALL WELCOME',0,5.1,-70.55,5.8,.52)
 for(const z of [-73,-78,-83,-87]){
  b.box(m.black,0,7.06,z,5.4,.2,.24);b.box(m.warm,0,6.93,z,5.1,.14,.24)
  b.box(m.detailBronze,0,1.009,z,3.25,.012,.075)
 }
 // Open bays use furniture along wall edges. The central route remains
 // clear and all eighteen authored standing positions are unobstructed.
 for(const [x,z,label] of [[-6.5,-76.3,'TOGETHER BENCHES'],[6.5,-76.3,'MEETING TABLE'],[-6.5,-80.8,'QUIET SEATS']]){
  b.box(m.onyx,x,1.012,z,4.1,.012,.09)
  b.sign(label,x,2.7,z-1.25,3.9,.31)
 }
 for(const x of [-8.1,8.1])for(const z of [-76.5,-80.4,-84]){
  if(z===-84)continue
  b.solid(m.wood,x,1.36,z,.65,.72,2.3)
  b.box(m.sofa,x,1.82,z,.69,.13,2.3)
 }
 b.sign('CLINIC INTAKE  /  18',0,2.65,-76.75,3.9,.32)
 // A symbolic display beyond a safety railing, no working machinery.
 b.solid(m.black,0,1.55,-88.5,11.3,1.1,.15)
 b.box(m.onyx,0,3.95,-89.2,11.5,4.75,.12)
 b.box(m.facade,0,3.8,-89.05,10.8,3.9,.09)
 b.sign('PUBLIC ISSUE  /  RECORDED BEFORE THE BELL',0,4.7,-88.95,9.7,.52)
 b.sign('DIRECTORS’ MARK',0,3.55,-88.93,6.4,.58)
 for(const x of [-4.5,4.5])b.box(m.warm,x,3.2,-88.91,.22,2.1,.09)
 // C04: across the radio cut, a distinct civic dispatch office.
 // Wide navigation aisles connect the waiting chairs, notice alcove,
 // receiving desk and hearing window. Weathered notices and empty
 // furniture establish the contrast with the populated clinic.
 b.zone('dispatch')
 b.solid(m.stone,0,-.2,-113.5,18,.4,29)
 for(const x of [-9,9])b.solid(wall,x,3,-113.5,.45,6,29)
 b.solid(wall,0,3,-99,18,6,.45)
 for(const x of [-6.5,6.5])b.solid(wall,x,3,-128,5,6,.45)
 b.box(wall,0,5.1,-128,8,1.8,.45)
 b.box(m.onyx,0,6.25,-113.5,18,.3,29)
 for(const z of [-102,-108,-114,-120,-125]){
  b.box(m.black,0,5.8,z,7,.2,.27)
  b.box(m.warm,0,5.63,z,6.7,.14,.2)
 }
 for(const x of [-8.65,8.65])for(const z of [-104,-110,-116,-122]){
  b.box(m.facade,x,3.6,z,.12,3,3.8)
  b.box(m.bronze,x-Math.sign(x)*.1,3.6,z,.14,3.2,.13)
 }
 b.sign('ORRA / DISPATCH OFFICE',0,4.9,-99.3,8,.65,Math.PI)
 table(0,-100,2.9,1.1)
 b.box(m.black,0,1.08,-100,.6,.25,.38)
 b.box(m.warm,0,1.23,-100,.28,.025,.18)
 for(const x of [5.7,7.0]){
  b.solid(m.wood,x,.42,-106,1.05,.84,.95)
  b.box(m.sofa,x,.89,-106,1.05,.12,.95)
  b.box(m.sofa,x,1.27,-106.43,1.05,.76,.14)
 }
 b.sign('FAMILY WAITING',6.1,2.2,-106,4,.4)
 b.solid(m.black,-7.9,1.65,-111,.6,3.3,3.5)
 b.box(m.ivory,-7.54,2,-111,.06,1.9,2.8)
 b.sign('PUBLIC NOTICE',-5.6,2.72,-111.35,3,.34)
 b.sign('BUILDING EMPTY?',-5.6,2.15,-111.32,3,.46)
 table(4.8,-119,3.8,1.5)
 b.sign('RECEIVING LOG',4.8,1.5,-118.4,3,.35)
 table(-4.8,-119,3.8,1.6)
 b.sign('TRANSCRIPT / VERIFIED FACTS',-4.8,1.5,-118.3,3.9,.3)
 for(const x of [-5.7,-4.8,-3.9,4.1,5.1])b.box(m.ivory,x,.98,-118.8,.52,.035,.66)
 b.solid(m.wood,5.9,.65,-124.3,3.5,1.3,1.2)
 b.sign('PUBLIC HEARING',5.9,2.2,-124.25,3.9,.4)
 b.solid(m.wood,0,.6,-126.7,4,1.2,.85)
 b.sign('MEDICAL RECEIVING',0,2.4,-126.5,4.3,.4)
 for(const z of [-102,-110,-118,-124])b.box(m.detailBronze,0,.01,z,5,.02,.08)
 // The receiving annex is physically connected through the broad
 // doorway beside the dispatch desk. Five original roster models occupy
 // separate marked reception positions; the old clinic slots are vacated.
 b.zone('receiving')
 b.solid(m.stone,0,-.2,-134,18,.4,12)
 for(const x of [-9,9])b.solid(wall,x,2.8,-134,.45,5.6,12)
 for(const x of [-5.75,5.75])b.solid(wall,x,2.8,-140,6.5,5.6,.45)
 b.box(wall,0,4.85,-140,5,1.5,.45)
 b.box(m.onyx,0,5.8,-134,18,.22,12)
 for(const z of [-131,-137]){
  b.box(m.black,0,5.48,z,8,.22,.3)
  b.box(m.warm,0,5.30,z,7.8,.16,.25)
 }
 for(let i=0;i<5;i++){
  const x=-5.7+i*2.35
  b.solid(m.wood,x,.4,-135.85,1.7,.8,.72)
  b.box(m.sofa,x,.87,-135.85,1.7,.14,.72)
  b.box(m.detailBronze,x,.012,-134.65,1.8,.02,.09)
 }
 b.sign('RECEIVING / FAMILY WAITING',0,4.7,-139.65,5,.42)
 b.sign('INDIVIDUAL RECEIPTS',-5.75,2.7,-139.65,5.6,.37)
 b.solid(m.wood,7.05,.42,-137,1.9,.84,2.2)
 b.box(m.sofa,7.05,.9,-137,1.9,.14,2.2)
 // Quiet read-only record displays in the existing clinic gallery.
 b.box(m.black,5.3,2.45,-87.5,2.3,1.85,.16)
 b.box(m.ivory,5.3,2.45,-87.39,2.03,1.6,.06)
 b.sign('EARLIER REGISTER',5.3,3.55,-87.34,2.5,.29)
 // C05 symbolic art gallery. A real wide doorway joins the clinic
 // on the same floor, with no actual press or industrial equipment.
 b.zone('issue-gallery')
 b.solid(m.marble,16,.8,-84.5,14,.4,10)
 for(const z of [-79.5,-89.5])b.solid(wall,16,4.2,z,14,6.4,.45)
 for(const z of [-80.8,-88.2])b.solid(wall,23,4.2,z,.45,6.4,2.6)
 b.box(wall,23,6.0,-84.5,.45,2.8,4.7)
 b.box(m.onyx,16,7.4,-84.5,14,.24,10)
 b.sign('THE SECOND ISSUE',15.9,4.9,-89.2,7,.65)
 for(const x of [11.5,16,20.7]){
  b.box(m.black,x,6.75,-84.5,.23,.2,8)
  b.box(m.warm,x,6.58,-84.5,.24,.14,7.8)
  b.box(m.detailBronze,x,1.012,-84.5,.075,.02,8.7)
 }
 // Central display furniture makes carrying a physical route, not a menu.
 b.solid(m.wood,15.7,1.52,-85.25,3.25,1.04,1.65)
 b.box(m.bronze,15.7,2.11,-85.25,3.4,.14,1.79)
 b.sign('PROMISE MOSAIC',15.7,3.4,-85.3,3.8,.37)
 b.solid(m.wood,20.1,1.52,-87.7,3.5,1.04,1.35)
 b.box(m.bronze,20.1,2.1,-87.7,3.65,.14,1.45)
 b.sign('ISSUE / LIFT CHOICE',20.1,3.25,-88.55,4.5,.32)
 b.sign('A PROMISE IS NOT A PERSON',16,2.7,-89.1,7.5,.36)
 // C06: a civic records foyer, authentic Rapier incline, raised
 // witness lounge. The available lift is a narrative arrival cut only.
 b.zone('records-balcony')
 b.solid(m.marble,27.5,.8,-84.4,9,.4,11.2)
 b.solid(wall,27.5,4.2,-78.8,9,6.4,.4)
 b.solid(wall,27.5,4.2,-90,9,6.4,.4)
 b.solid(wall,32,3.2,-82.25,.4,4.4,6.7)
 b.box(m.onyx,27.5,7.4,-84.4,9,.25,11.2)
 b.solid(m.black,24.9,2.5,-80.05,2.1,3,.32)
 b.box(m.steel,24.9,2.5,-80.22,1.9,2.8,.1)
 b.sign('CIVIC LIFT',24.9,4.05,-79.85,2.1,.38,Math.PI)
 b.box(m.detailBronze,26.1,1.012,-82.4,3,.02,2.5)
 const recordsRise=1.3,recordsRun=6.4,recordsAngle=Math.atan2(recordsRise,recordsRun),recordsLength=Math.hypot(recordsRise,recordsRun)
 b.box(m.stone,29.5,1.58,-83.1,3.5,.14,recordsLength,0,recordsAngle)
 phys.box(29.5,1.58,-83.1,3.5,.14,recordsLength,recordsAngle)
 for(const x of [27.65,31.35]){
  b.box(m.black,x,2.24,-83.1,.14,1.15,recordsLength,0,recordsAngle)
  phys.box(x,2.24,-83.1,.14,1.15,recordsLength,recordsAngle)
  b.box(m.bronze,x,2.86,-83.1,.22,.10,recordsLength,0,recordsAngle)
 }
 b.solid(m.marble,30.75,2.1,-88.15,6.5,.4,3.7)
 b.solid(m.marble,38,2.1,-86,10,.4,8.2)
 b.solid(wall,38,5.2,-90.2,10,5.8,.4)
 b.solid(wall,32.5,5.2,-90.2,1.25,5.8,.4)
 b.solid(wall,38,5.2,-81.8,10,5.8,.4)
 b.solid(wall,43,5.2,-86,.4,5.8,8.4)
 b.solid(wall,33,5.2,-83.9,.4,5.8,4.2)
 b.solid(wall,27.5,4.8,-88.15,.38,5,3.7)
 b.sign('RECORDS BALCONY',38,6.8,-90,8,.58)
 b.box(m.onyx,38,8.2,-86,10,.25,8.4)
 for(const z of [-84,-88]){
  b.box(m.black,38,7.75,z,8,.22,.24)
  b.box(m.warm,38,7.6,z,7.9,.15,.22)
 }
 b.solid(m.wood,37.9,2.65,-87.1,2.25,.7,.82)
 b.box(m.sofa,37.9,3.06,-87.1,2.25,.13,.82)
 b.sign('QUIET LISTENING AREA',37.9,4.3,-87.7,4.5,.4)
 b.solid(m.wood,39.15,2.85,-82.65,2.9,1.1,.7)
 b.box(m.ivory,39.15,3.43,-82.65,.6,.035,.48)
 b.sign('ORIGINAL SIGNED RECORD',39.15,4.5,-82.05,4.2,.36,Math.PI)
 // C07: connected west waiting room, relief bridge, and receiving room.
 // The crossing is off-camera; these are original civic spaces.
 b.zone('six-waiting')
 b.solid(m.marble,-16.5,.8,-84.5,15,.4,9)
 b.solid(wall,-16.5,3.7,-80,15,5.4,.3)
 b.solid(wall,-14.75,3.7,-89,11.5,5.4,.3)
 b.box(wall,-22.25,5.6,-89,3.5,1.6,.3)
 for(const z of [-88,-81])b.solid(wall,-24,3.7,z,.3,5.4,2)
 b.box(m.onyx,-16.5,6.5,-84.5,15,.22,9)
 for(const x of [-12,-15,-17.8,-21]){
  b.box(m.detailBronze,x,1.012,-84.5,1.6,.022,.11)
  b.solid(m.wood,x,1.53,-87.8,1.8,1.05,.65)
  b.box(m.ivory,x,2.1,-87.8,1.45,.08,.5)
 }
 b.sign('SENA / LISTEN',-12,3.2,-88.78,2.6,.32)
 b.sign('OMI / LISTEN',-15,3.2,-88.78,2.6,.32)
 b.sign('CHOOSE FREELY',-17.8,3.2,-88.78,2.8,.32)
 b.sign('SIX SEATS / EMBLEMS',-21,3.2,-88.78,3.5,.32)
 b.sign('RELIEF PIER',-23.5,4.5,-84.5,4,.4,Math.PI/2)
 b.zone('six-pier')
 b.solid(m.stone,-28.5,.8,-84.5,9,.4,9)
 for(const z of [-89,-80]){
  b.solid(m.black,-28.5,1.55,z,9,1.1,.16)
  b.box(m.bronze,-28.5,2.15,z,9,.12,.24)
 }
 b.solid(m.black,-33,1.55,-84.5,.16,1.1,9)
 b.box(m.bronze,-33,2.15,-84.5,.24,.12,9)
 for(const x of [-27,-28.8,-30.6])for(const z of [-87.6,-81.4]){
  b.box(m.detailBronze,x,1.012,z,1.2,.022,1.2)
  b.box(m.sofa,x,1.032,z,1.02,.025,1.02)
 }
 b.sign('SIX VOLUNTARY PLACES',-32.75,3,-84.5,5.5,.42,Math.PI/2)
 b.zone('six-receiving')
 b.solid(m.stone,0,-.2,-145.5,18,.4,11)
 for(const x of [-9,9])b.solid(wall,x,2.8,-145.5,.45,5.6,11)
 // Connected dry readiness vestibule: a broad doorway to the empty
 // receiving places, not an opened waterside crossing.
 b.solid(wall,-3.9,2.8,-151,10.2,5.6,.45)
 b.solid(wall,6.8,2.8,-151,4.4,5.6,.45)
 b.solid(wall,2.9,4.5,-151,3.4,2.2,.45)
 b.box(m.onyx,0,5.8,-145.5,18,.22,11)
 for(const x of [-5.2,5.2])for(const z of [-143.5,-145.9,-148.3]){
  b.box(m.detailBronze,x,.012,z,1.4,.022,1.4)
  b.box(m.sofa,x,.032,z,1.22,.025,1.22)
 }
 b.sign('SIX INDIVIDUAL RECEIPTS',-3.6,3.2,-150.65,6,.42)
 b.sign('18 PEOPLE / ONE ACCOUNT',0,4.3,-150.65,8,.52)
 b.box(m.wood,0,.48,-150.2,2.5,.96,.55)
 // Seven empty, independently marked places. The closed far wall ensures
 // this preview cannot begin a crossing. No passenger is placed here.
 b.zone('cross-receiving')
 b.solid(m.stone,0,-.2,-156,18,.4,10)
 for(const x of [-9,9])b.solid(wall,x,2.8,-156,.45,5.6,10)
 b.solid(wall,0,2.8,-161,18,5.6,.45)
 b.box(m.onyx,0,5.8,-156,18,.22,10)
 for(const z of [-153,-157,-160]){
  b.box(m.black,0,5.48,z,11.8,.22,.28)
  b.box(m.warm,0,5.30,z,11.6,.16,.22)
 }
 for(let i=0;i<7;i++){
  const x=i<4?-5.6:6.5,z=-152.8-(i<4?i:i-4)*2.05
  b.box(m.detailBronze,x,.012,z,1.6,.022,1.6)
  b.box(m.sofa,x,.034,z,1.36,.022,1.36)
  b.box(m.wood,x,.42,z-.75,1.65,.84,.35)
  b.sign('EMPTY '+String(i+1),x,1.36,z-.75,1.7,.23)
 }
 b.box(m.detailBronze,2.9,.012,-155.6,2.2,.022,.12)
 b.box(m.detailBronze,2.9,.012,-159,2.2,.022,.12)
 b.solid(m.wood,2.9,.62,-160.45,2.75,1.24,.65)
 b.sign('RECEIVING / PREPARE ONLY',-3.7,3.7,-160.65,6.8,.48)
 b.sign('CROSSING CLOSED',2.9,3.75,-160.65,4.7,.46)
 b.sign('SEVEN EMPTY / ZERO NEW RECEIPTS',2.9,2.75,-160.65,5.4,.31)

 // C08: the original dark civic gallery, its abstract flood-stripe art,
 // and a connected accessible raised terrace. No operating machinery.
 b.zone('water-gallery')
 b.solid(m.stone,-19,.8,-97,12,.4,16)
 for(const x of [-25,-13])b.solid(wall,x,3.7,-97,.3,5.4,16)
 b.solid(wall,-16.4,3.7,-105,6.8,5.4,.3)
 b.box(m.onyx,-19,6.5,-97,12,.22,16)
 for(const z of [-92,-96,-100,-104]){
  b.box(m.black,-19,5.98,z,11.2,.2,.22)
  b.box(m.detailBronze,-19,1.012,z,7.4,.022,.07)
 }
 // Decorative flood lines, not a real flood-management device.
 for(const x of [-24.78,-13.22]){
  b.box(m.steel,x,1.62,-97,.08,.24,14.6)
  b.box(m.detailBronze,x,2.12,-97,.09,.075,14.6)
  b.box(m.facade,x,3.7,-95.2,.07,2.5,4)
 }
 b.sign('THE WATER TAKES / CIVIC GALLERY',-19,4.7,-89.25,8,.48,Math.PI)
 b.box(m.black,-13.24,2.5,-95.2,.12,.23,4.45)
 b.box(m.black,-13.24,3.85,-95.2,.15,.35,1.1)
 b.box(m.warm,-13.13,3.76,-95.2,.09,.12,.88)
 b.sign('FLOOD STRIPE / ABOVE THE TIDE',-13.1,3.25,-95.2,4.45,.37,-Math.PI/2)
 b.sign('SEVEN PEOPLE / STILL SHELTERED',-24.75,3.58,-99,4.5,.37,Math.PI/2)
 b.sign('ISSUE LEDGER',-13.35,3.65,-102.5,4.3,.4,-Math.PI/2)
 b.sign('CIVIC LIGHT / ABSTRACT LIFT',-15.8,3.8,-104.75,4.1,.32)
 for(const x of [-23,-15.4])for(const z of [-97,-99,-101]){
  b.box(m.detailBronze,x,1.012,z,1.42,.02,1.08)
  b.box(m.sofa,x,1.032,z,1.24,.025,.9)
 }
 b.box(m.detailBronze,-23,1.012,-102.7,1.42,.02,1.08)
 b.box(m.sofa,-23,1.032,-102.7,1.24,.025,.9)
 b.sign('QUIET WITNESS SPACE',-24.75,2.9,-102.6,3,.3,Math.PI/2)
 b.box(m.onyx,-22.25,4.4,-104.95,4.6,.64,.35)
 b.sign('LONG ACCESSIBLE RAMP',-22.25,4.4,-104.74,4.2,.36)
 b.zone('water-ramp')
 const terraceRise=1.3,terraceRun=7.2,terraceAngle=Math.atan2(terraceRise,terraceRun),terraceLength=Math.hypot(terraceRise,terraceRun)
 b.box(m.stone,-22.35,1.58,-108.5,4.8,.14,terraceLength,0,terraceAngle)
 phys.box(-22.35,1.58,-108.5,4.8,.14,terraceLength,terraceAngle)
 for(const x of [-24.75,-19.95]){
  b.box(m.black,x,2.2,-108.5,.13,1.12,terraceLength,0,terraceAngle)
  phys.box(x,2.2,-108.5,.13,1.12,terraceLength,terraceAngle)
  b.box(m.bronze,x,2.78,-108.5,.17,.08,terraceLength,0,terraceAngle)
 }
 b.zone('water-terrace')
 b.solid(m.stone,-19,2.1,-116.1,12,.4,8.2)
 for(const x of [-25,-13]){b.solid(m.black,x,2.85,-116.1,.18,1.1,8.2);b.box(m.bronze,x,3.45,-116.1,.24,.1,8.2)}
 b.solid(m.black,-19,2.85,-120.2,12,1.1,.18)
 b.box(m.bronze,-19,3.45,-120.2,12,.1,.24)
 b.solid(m.black,-16.4,2.85,-112,6.8,1.1,.18)
 b.box(m.bronze,-16.4,3.45,-112,6.8,.1,.24)
 b.sign('TERRACE / CROSSING NOT YET OPEN',-19,4.1,-119.95,8,.48)
 b.box(m.detailBronze,-19,2.312,-116,4.3,.022,.12)
 b.box(m.detailBronze,-15.8,2.312,-113.45,2.2,.022,.1)
 // Dry rehearsal floor markings and directional stations (decorative,
 // no additional obstacles on the prior C08 accessible landing).
 for(const x of [guideLane.startX,guideLane.startX+guideLane.half,guideLane.endX]){
  b.box(m.detailBronze,x,2.314,guideLane.z,.09,.028,1.55)
  b.box(m.detailBronze,x+.95,2.314,guideLane.guideZ,.14,.028,1.15)
 }
 for(const z of [guideLane.guideZ-.78,guideLane.guideZ+.78])
  b.box(m.detailBronze,-18.6,2.314,z,8.25,.028,.08)

 // Exterior flood cue (visual only) is tied to the authored conclusion.
 const floodScreen=new T.Mesh(new T.BoxGeometry(5.5,3.6,.15),m.steel)
 floodScreen.position.set(0,5,-39.1);scene.add(floodScreen)
 const floodBoundary=phys.box(0,5,-39.1,5.5,3.6,.15);let wasClosed=false
 // block running off the dock; colliders are physical railings or exterior walls.
 b.solid(m.black,-9,.6,-25,.25,1.2,6);b.solid(m.black,9,.6,-25,.25,1.2,6)
 const groups=b.finish()
 const lights=[]
 function light(c,i,r,x,y,z){const a=new T.PointLight(c,i,r);a.position.set(x,y,z);scene.add(a);lights.push(a)}
 for(let z=-19;z<6;z+=6)light(0xffc58e,28,11,0,4.7,z)
 light(0xb1d6ff,30,13,0,3.5,-25)
 for(const z of [-42,-49,-57,-63])light(0xdcc8a4,32,11,0,4.8,z)
 for(const z of [-74,-81,-87])light(0xdbe8dc,36,12,0,5.9,z)
 for(const z of [-102,-110,-118,-124,-132,-138])light(0xc1d8f3,34,12,0,4.7,z)
 light(0xeabf88,38,13,15.7,5.65,-84.5);light(0xc1d8f3,24,9,20.1,4.8,-87)
 light(0xc9d8e7,36,12,28,5.9,-84.5);light(0xeacb9c,42,13,38,6.8,-86)
 light(0xeacb9c,38,12,-16.5,5.7,-84.5);light(0xb1d6ff,26,10,-28.5,4.8,-84.5);light(0xc1d8f3,38,12,0,4.7,-145.5)
 const waterGlow=new T.PointLight(0xc3d9ea,42,15),terraceGlow=new T.PointLight(0xebbb79,28,12),crossGlow=new T.PointLight(0xc1d8f3,31,10)
 waterGlow.position.set(-19,5.5,-97);terraceGlow.position.set(-19,4.8,-116);scene.add(waterGlow,terraceGlow);crossGlow.position.set(0,4.7,-155.5);scene.add(crossGlow);lights.push(waterGlow,terraceGlow,crossGlow);waterGlow.visible=terraceGlow.visible=crossGlow.visible=false
 const box=new T.Mesh(new T.BoxGeometry(.52,.31,.38),m.wood)
 box.position.set(-6.75,1.08,-4.45);box.castShadow=true;box.receiveShadow=true;scene.add(box)
 const strip=new T.Mesh(new T.BoxGeometry(.56,.035,.4),m.bronze);strip.position.y=.17;box.add(strip)
 // Entirely fictional safe-stop training indicator. It shows the running
 // state and a clear call to stop, without simulating any real machinery.
 const practice=new T.Group();practice.position.set(5.6,2.38,-6.83)
 const practiceFace=new T.Mesh(new T.TorusGeometry(.48,.035,8,36),new T.MeshBasicMaterial({color:0x7ba4b6}))
 practice.add(practiceFace)
 const indicator=new T.Mesh(new T.BoxGeometry(.62,.075,.075),new T.MeshBasicMaterial({color:0xf9bd58}))
 practice.add(indicator);scene.add(practice)
 // Fictional spring display panel used for an abstract rescue coordination
 // interaction. It is not a simulation of structural or rescue technique.
 const panel=new T.Group();panel.position.set(5.55,.12,-54.2)
 const panelMesh=new T.Mesh(new T.BoxGeometry(1.35,2.5,.14),m.limestone)
 panelMesh.position.y=1.25;panel.add(panelMesh);scene.add(panel)
 const braceLamp=new T.Mesh(new T.SphereGeometry(.14,12,8),new T.MeshBasicMaterial({color:0xf9bd58}))
 braceLamp.position.set(5.55,2.85,-54.2);scene.add(braceLamp)
 const marker=new T.Group()
 const ring=new T.Mesh(new T.TorusGeometry(.61,.026,8,48),new T.MeshBasicMaterial({color:0xf7c86b}))
 ring.rotation.x=-Math.PI/2;marker.add(ring)
 const gem=new T.Mesh(new T.OctahedronGeometry(.16),new T.MeshBasicMaterial({color:0xffd481}))
 gem.position.y=1.42;marker.add(gem);scene.add(marker)
 // Animated exhibition rings and a large abstract seal; no mechanism.
 const mosaic=new T.Group(),seal=new T.Group(),secondSeal=new T.Group()
 const mosaicMat=new T.MeshBasicMaterial({color:0xe0ba74})
 const litMat=new T.MeshBasicMaterial({color:0x95dfca})
 const sealMat=new T.MeshBasicMaterial({color:0xffcf79})
 const ringGeo=new T.TorusGeometry(.45,.055,8,40)
 const rings=[]
 for(let i=0;i<3;i++){
  const holder=new T.Group(),r=new T.Mesh(ringGeo,mosaicMat),tip=new T.Mesh(new T.OctahedronGeometry(.12),litMat)
  tip.position.y=.45;holder.add(r,tip);holder.position.x=(i-1)*1.03;mosaic.add(holder);rings.push(holder)
 }
 mosaic.position.set(15.7,2.55,-85.12);scene.add(mosaic)
 for(const group of [seal,secondSeal]){
  const mesh=new T.Mesh(new T.OctahedronGeometry(.26),sealMat)
  group.add(mesh);scene.add(group);group.visible=false
 }
 const carryOffset=new T.Vector3()
 function updateIssue(state,hero,t){
  const aligned=state.effects.some(e=>e.id==='issue-pattern-aligned')
  const carried=state.beatId==='issue-display',placed=state.effects.some(e=>e.id==='first-lot-displayed')
  const two=state.effects.some(e=>e.id==='double-lot')
  mosaicMat.color.setHex(aligned?0x95dfca:0xe0ba74)
  for(let i=0;i<rings.length;i++)rings[i].rotation.z=aligned?0:Math.sin(t*.7+i)*.16
  seal.visible=aligned
  if(carried){carryOffset.set(0,1.02,.55).applyAxisAngle(T.Object3D.DEFAULT_UP,hero.rig.rotation.y);seal.position.copy(hero.p).add(carryOffset)}
  else seal.position.set(placed?19.45:16.6,placed?2.43:1.68,placed?-87.7:-83.15)
  seal.rotation.y=t*.9
  secondSeal.visible=two;secondSeal.position.set(20.75,2.43,-87.7);secondSeal.rotation.y=t*.8
 }
 // Original civic art markers react to durable facts; no machinery is
 // simulated. Tokens only depict the reconciled fictional ledger.
 const waterRoot=new T.Group();scene.add(waterRoot)
 const glowMat=new T.MeshBasicMaterial({color:0x4c6269}),beaconMat=new T.MeshBasicMaterial({color:0xdcb976})
 const stripe=new T.Mesh(new T.BoxGeometry(.075,.09,4.1),glowMat);stripe.position.set(-13.12,2.5,-95.2);waterRoot.add(stripe)
 const beacon=new T.Mesh(new T.OctahedronGeometry(.36),beaconMat);beacon.position.set(-19,4,-119.85);waterRoot.add(beacon)
 const tokenGeo=new T.BoxGeometry(.38,.72,.72),tokenMats=[],tokens=[]
 for(let i=0;i<2;i++){
  const mat=new T.MeshBasicMaterial({color:0xcba57b}),mesh=new T.Mesh(tokenGeo,mat);mesh.position.set(-13.48,2.1,-101.6-i*1.35);waterRoot.add(mesh);tokenMats.push(mat);tokens.push(mesh)
 }
 let waterFrameState=null,waterActive=false,waterLit=false
 function updateWater(state,hero,t){
  // Reconcile visuals only when the immutable story checkpoint changes;
  // steady gameplay updates only local visibility and beacon rotation.
  if(state!==waterFrameState){
   waterFrameState=state;waterActive=['c08-water','c09-crossing'].includes(state.chapterId)
   waterLit=waterActive&&state.effects.some(e=>e.id==='water-lamp-lit'&&e.value===true)
   waterRoot.visible=waterActive;glowMat.color.setHex(waterLit?0x8fe4dc:0x4c6269)
   if(waterActive){
    const l=waterLedger(state),colors=[...Array(l.publicLot).fill(0x9ccf97),...Array(l.transfer).fill(0x85b5e2),...Array(l.ballast).fill(0xd7be70),...Array(Math.max(0,l.crew)).fill(0xdf9b68)]
    tokens.forEach((mesh,i)=>{mesh.visible=i<l.produced;tokenMats[i].color.setHex(colors[i]??0xa4a5a2)})
   }
  }
  waterGlow.visible=waterLit&&hero.p.x<-9&&hero.p.z>-110;terraceGlow.visible=waterActive&&hero.p.x<-9&&hero.p.z<-108
  if(waterActive)beacon.rotation.y=t*.7
 }
 // Empty, abstract lantern carriage moves along a fixed dry stage path.
 // The collider follows the visible object; it is disabled on earlier beats.
 // Keep the historical receiving-room boundary closed until Ada's C09
 // handoff. Only the dry preparation vestibule opens, never the crossing.
 const readinessGate=new T.Mesh(new T.BoxGeometry(3.4,3.4,.43),m.stone)
 readinessGate.position.set(2.9,1.7,-151);scene.add(readinessGate)
 const readinessGateCollider=phys.box(2.9,1.7,-151,3.4,3.4,.43)
 let readinessOpen=false
 const carriage=new T.Group(),carriageGeometries=[],carriageLamp=new T.MeshBasicMaterial({color:0xe8c58c})
 function cartPart(material,w,h,d,x,y,z){
  const geo=new T.BoxGeometry(w,h,d);carriageGeometries.push(geo)
  const mesh=new T.Mesh(geo,material);mesh.position.set(x,y,z);carriage.add(mesh)
 }
 cartPart(m.steel,.96,.17,1.02,0,.30,0)
 cartPart(m.wood,.87,.12,.93,0,.45,0)
 for(const x of [-.35,.35])for(const z of [-.37,.37]){
  const geo=new T.CylinderGeometry(.19,.19,.13,12);carriageGeometries.push(geo)
  const wheel=new T.Mesh(geo,m.black);wheel.rotation.x=Math.PI/2;wheel.position.set(x,.19,z);carriage.add(wheel)
  cartPart(m.bronze,.09,.56,.09,x,.78,z)
 }
 cartPart(m.bronze,.83,.08,.86,0,1.05,0)
 cartPart(m.black,.36,.44,.36,0,1.28,0)
 cartPart(carriageLamp,.25,.24,.25,0,1.34,0)
 carriage.visible=false;scene.add(carriage)
 const carriageCollider=phys.box(guideLane.startX,guideLane.y+.64,guideLane.z,.98,1.28,1.06)
 carriageCollider.setEnabled(false)
 let carriageActive=false,carriageX=null,carriageMode=''
 function updateCrossing(state,guide,hero){
  const open=state.chapterId==='c09-crossing'&&state.beatId!=='cross-guide-brief'&&state.beatId!=='cross-guide'
  if(open!==readinessOpen){readinessOpen=open;readinessGate.visible=!open;readinessGateCollider.setEnabled(!open)}
  crossGlow.visible=state.chapterId==='c09-crossing'&&hero.p.z<-151&&Math.abs(hero.p.x)<9
  const active=state.chapterId==='c09-crossing'&&['cross-guide-brief','cross-guide'].includes(state.beatId)
  if(active!==carriageActive){carriageActive=active;carriage.visible=active;carriageCollider.setEnabled(active)}
  if(!active)return
  const [x,y,z]=guidePosition(guide)
  if(state.beatId==='cross-guide'&&!guideComplete(guide)){marker.position.set(x+1.35,y,guideLane.guideZ)}
  if(x!==carriageX){carriageX=x;carriage.position.set(x,y,z);carriageCollider.setTranslation({x,y:y+.64,z})}
  const mode=guideComplete(guide)?'complete':guide.armed?'moving':'stopped'
  if(mode!==carriageMode){carriageMode=mode;carriageLamp.color.setHex(mode==='complete'?0x91d7ba:mode==='moving'?0xeac17d:0xd18b6b)}
 }
 const pos=new T.Vector3()
 function point(id){const a=storyAnchors[id];return a?pos.fromArray(a):null}
 function restoreSupply(delivered){
  box.position.set(delivered?-6.2:-6.75,delivered?.9:1.08,delivered?-11.25:-4.45);box.rotation.y=0
 }
 function update(target,t,carry,hero,running=false,drillTime=0,stopCall=false,stopped=false,brace=0,braced=false,closed=false){
  panel.rotation.z=braced?0:.34*(1-brace)
  braceLamp.material.color.setHex(braced?0x80d9ae:brace>0?0xf9bd58:0xf66157)
  floodScreen.position.y=closed?1.8:5
  floodScreen.visible=closed
  if(closed!==wasClosed){floodBoundary.setTranslation({x:0,y:closed?1.8:5,z:-39.1});wasClosed=closed}
  indicator.rotation.z=running?drillTime*3:0
  indicator.material.color.setHex(stopped?0x80d9ae:stopCall?0xf66157:0xf9bd58)
  practiceFace.material.color.setHex(stopped?0x80d9ae:running?0xf4c175:0x7ba4b6)
  const at=point(target)
  marker.visible=!!at
  if(at){marker.position.copy(at);ring.position.y=.045;gem.position.y=1.4+.12*Math.sin(t*2.7);gem.rotation.y=t}
  if(carry){
   const v=new T.Vector3(0,.98,.52).applyAxisAngle(new T.Vector3(0,1,0),hero.rig.rotation.y)
   box.position.copy(hero.p).add(v);box.rotation.y=hero.rig.rotation.y
  }
 }
 return {groups,point,update,updateIssue,updateWater,updateCrossing,carriage,restoreSupply,box,marker,seal,secondSeal,dispose(){readinessGateCollider.setEnabled(false);readinessGate.removeFromParent();readinessGate.geometry.dispose();carriageCollider.setEnabled(false);carriage.removeFromParent();carriageGeometries.forEach(g=>g.dispose());carriageLamp.dispose();waterRoot.removeFromParent();stripe.geometry.dispose();beacon.geometry.dispose();tokenGeo.dispose();glowMat.dispose();beaconMat.dispose();tokenMats.forEach(m=>m.dispose());mosaic.removeFromParent();seal.removeFromParent();secondSeal.removeFromParent();ringGeo.dispose();mosaicMat.dispose();litMat.dispose();sealMat.dispose();for(const root of [mosaic,seal,secondSeal])root.traverse(o=>{if(o.isMesh&&o.geometry!==ringGeo)o.geometry.dispose()});for(const l of lights)l.removeFromParent();for(const group of [marker,practice,panel,braceLamp,floodScreen]){group.removeFromParent();group.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material===ring.material||o.material===gem.material||o.material===practiceFace.material||o.material===indicator.material||o.material===braceLamp.material)o.material.dispose()}})}}}
}
