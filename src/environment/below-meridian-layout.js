import {architect} from './architect-layout.js'
// Public dream-memory exhibition annex, not a real tunnel or secure facility.
export const belowMeridian={floor:-4.5,entry:10,passageEnd:14,gateFar:-33.8,gateNear:-31.2,
 chamber:{west:14,east:23,far:-38,near:-28}}
export const belowMeridianLandmarks=[
 {id:'guide',point:[12,-4.5,-32.5],radius:1.2,action:'Inspect the memory guide',message:'BELOW MERIDIAN · The old dream carriage carries the colors of forgotten stories.'},
 {id:'carriage',point:[17.2,-4.5,-32.5],radius:1.5,action:'Inspect the phantom carriage mural',message:'MEMORY TERMINUS · The carriage is a painting of a journey, not a real train.'},
 {id:'archive',point:[20.9,-4.5,-35.6],radius:1.4,action:'Inspect the forgotten archive',message:'FORGOTTEN ARCHIVE · Each illuminated page is a shared memory waiting to be returned.'}]
export function belowMeridianArea({x,y,z}){
 const d=belowMeridian,c=d.chamber
 if(Math.abs(y-d.floor)>.7)return ''
 if(x>d.entry&&x<c.west&&z>d.gateFar&&z<d.gateNear)return 'Below Meridian · Memory Passage'
 if(x>=c.west&&x<c.east&&z>c.far&&z<c.near)return 'Below Meridian · Forgotten Archive'
 return ''
}
export function belowMeridianInspection(p){
 if(!belowMeridianArea(p))return null
 return belowMeridianLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius)||null
}

export function gallerySideWall(side,add){
 const d=belowMeridian
 for(const [a,b] of side<0?[[-44,architect.gateFar],[architect.gateNear,-26]]:[[-44,d.gateFar],[d.gateNear,-26]])add(side*10,-2.25,(a+b)/2,.32,4.5,b-a)
}
