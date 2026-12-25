import {aster} from './aster-layout.js'
import {dawnwater} from './dawnwater-layout.js'
import {masquerade} from './masquerade-layout.js'
import {glassEmpire} from './glass-empire-layout.js'
import {workshop} from './workshop-layout.js'
import {blackTide} from './black-tide-layout.js'

// The original side limits are intact except for the explicitly
// authored district entrances. Match each aperture to the new perimeter.
export function citySideBoundary(physics,side){
 const x=side*38
 const limits=side<0?[[-50,aster.far],[aster.near,workshop.gateFar],[workshop.gateNear,masquerade.gateFar],[masquerade.gateNear,50]]:[[-50,glassEmpire.gateFar],[glassEmpire.gateNear,blackTide.gateFar],[blackTide.gateNear,dawnwater.gateFar],[dawnwater.gateNear,50]]
 for(const [a,b] of limits)
   physics.box(x,2,(a+b)/2,.2,5,b-a)
}
