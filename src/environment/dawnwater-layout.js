// East-side public garden and open glass pavilion, separate from the tram
// shelter and both operations. The east opening is narrower than Aster's.
export const dawnwater={
 west:38,east:54,far:2,near:17,gateFar:4,gateNear:11.5,
 pavilion:{west:46,east:53.45,far:11.35,near:16.55}
}
export const dawnwaterLandmarks=[
 {id:'river-mosaic',point:[41.15,0,4.45],radius:1.6,action:'Read the river mosaic',
  message:'DAWNWATER WALK · Every blue tile recalls a different stretch of Meridian’s river.'},
 {id:'glassleaf',point:[50.3,0,13.95],radius:1.65,action:'Inspect the glassleaf sculpture',
  message:'GLASSLEAF PAVILION · Its bronze stems hold the colors of the garden through winter.'}
]
export function dawnwaterArea({x,y,z}){
 const d=dawnwater,p=d.pavilion
 if(Math.abs(y)>.85||x<=d.west||x>=d.east||z<=d.far||z>=d.near)return ''
 return x>p.west&&x<p.east&&z>p.far&&z<p.near?'Glassleaf Pavilion':'Dawnwater Walk'
}
export function dawnwaterInspection(p){
 const area=dawnwaterArea(p)
 if(!area)return null
 return dawnwaterLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius&&
   (point[0]>dawnwater.pavilion.west?area==='Glassleaf Pavilion':area==='Dawnwater Walk'))||null
}
