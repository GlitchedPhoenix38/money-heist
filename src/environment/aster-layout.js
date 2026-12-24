// A new public district on the far west side of Meridian. Coordinates are
// shared by geometry, collision, location labels and optional interactions.
export const aster={
 west:-54,east:-38,near:-10,far:-26,
 hall:{west:-53,east:-44.5,near:-11.2,far:-24.8,door:-18,opening:3.6}
}
export const asterLandmarks=[
 {id:'almanac',point:[-41.25,0,-23],radius:1.65,action:'Read the courtyard almanac',
  message:'ASTER COURT · The city marks its seasons with four brass petals.'},
 {id:'hours',point:[-49.75,0,-18],radius:1.75,action:'Inspect the civic clock',
  message:'HOUSE OF HOURS · The dial celebrates the people who keep Meridian’s time.'}
]
export function asterArea({x,y,z}){
 if(Math.abs(y)>.85||x>=aster.east||x<=aster.west||z<=aster.far||z>=aster.near)return ''
 const h=aster.hall
 return x<h.east&&x>h.west&&z>h.far&&z<h.near?'House of Hours':'Aster Court'
}
export function asterInspection(p){
 if(!asterArea(p))return null
 return asterLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius&&
   (point[0]<aster.hall.east?asterArea(p)==='House of Hours':asterArea(p)==='Aster Court'))||null
}
// Keep the previous ±38 city side boundaries everywhere except this opening.
export function citySideBoundary(physics,side){
 if(side>0){physics.box(38,2,0,.2,5,100);return}
 for(const [a,b] of [[-50,aster.far],[aster.near,50]])
   physics.box(aster.east,2,(a+b)/2,.2,5,b-a)
}
