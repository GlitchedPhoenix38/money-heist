import {aster} from './aster-layout.js'
import {dawnwater} from './dawnwater-layout.js'

// The original side limits are intact except for the two explicitly
// authored district entrances. Match each aperture to the new perimeter.
export function citySideBoundary(physics,side){
 const x=side*38
 const [far,near]=side<0?[aster.far,aster.near]:[dawnwater.gateFar,dawnwater.gateNear]
 for(const [a,b] of [[-50,far],[near,50]])
   physics.box(x,2,(a+b)/2,.2,5,b-a)
}
