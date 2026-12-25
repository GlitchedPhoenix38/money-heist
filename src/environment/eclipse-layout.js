// Original fictional light chamber, connected to the public dream laboratory.
export const eclipseChamber={floor:-4.5,west:-36,east:-23,far:-44,near:-30,gateFar:-38.8,gateNear:-36.2}
export const eclipseLandmarks=[
 {id:'entry',point:[-24.5,-4.5,-37.5],radius:1.3,action:'Inspect the eclipse chamber diagram',message:'ECLIPSE CHAMBER · The public exhibition studies an imaginary cycle of light.'},
 {id:'core',point:[-31.4,-4.5,-37.5],radius:1.5,action:'Inspect the eclipse sculpture',message:'ECLIPSE CHAMBER · A dark circle and warm halo symbolize the return of light.'}]
export function eclipseArea({x,y,z}){
 const d=eclipseChamber
 return Math.abs(y-d.floor)<.7&&x>d.west&&x<d.east&&z>d.far&&z<d.near?'Eclipse · Light Chamber':''
}
export function eclipseInspection(p){
 return eclipseArea(p)?eclipseLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius)||null:null
}
// Abstract in-game echo staging, entirely inside the fictional room's clear floor.
export const eclipseStage={floor:-4.5,points:[[-31.5,-40.5],[-29.2,-34.1],[-33.6,-35.4],[-26.8,-41.4],[-33.2,-41.8],[-26.5,-33.4],[-31.5,-32.3],[-34.2,-37.5]],
 clear:(x,z,r)=>x>eclipseChamber.west+.3+r&&x<eclipseChamber.east-.3-r&&z>eclipseChamber.far+.3+r&&z<eclipseChamber.near-.3-r}
