// Original civic observatory with one safely connected upper floor.
export const glassEmpire={west:38,east:54,far:-26,near:-10,gateFar:-20.5,gateNear:-15.5,
 stair:{start:43.1,steps:24,tread:.35,rise:.12,z:-18,width:2.6},deck:{west:51.5,east:53.7,far:-23.6,near:-12.4,y:2.88}}
export const glassEmpireLandmarks=[
 {id:'foundation',point:[41.4,0,-18],radius:1.55,action:'Inspect the observatory model',message:'GLASS EMPIRE · The civic observatory tracks the colors of Meridian, not the people.'},
 {id:'orrery',point:[52.6,2.88,-21.6],radius:1.4,action:'Inspect the upper orrery',message:'GLASS EMPIRE · The upper gallery remembers a constellation of three colors.'},
 {id:'view',point:[52.6,2.88,-14.15],radius:1.4,action:'Inspect the city panorama',message:'GLASS EMPIRE · Every district contributes one color to the city’s light.'}]
export function glassEmpireArea({x,y,z}){
 const d=glassEmpire,b=d.deck
 if(x<=d.west||x>=d.east||z<=d.far||z>=d.near||y<-.8||y>b.y+.85)return ''
 return y>2.1?'Glass Empire · Upper Gallery':y>.5?'Glass Empire · Stairway':'Glass Empire · Court'
}
export function glassEmpireInspection(p){
 if(!glassEmpireArea(p))return null
 return glassEmpireLandmarks.find(({point,radius})=>Math.abs(p.y-point[1])<.55&&Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius)||null
}
