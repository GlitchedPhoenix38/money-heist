// Original industrial arts court and public print exhibition.
export const workshop={west:-54,east:-38,far:-9,near:1,gateFar:-3.8,gateNear:-.2,
 studio:{west:-53,east:-45,far:-8,near:0,door:-2,opening:3.2}}
export const workshopLandmarks=[
 {id:'court',point:[-41.5,0,-2],radius:1.6,action:'Inspect the workshop sign',message:'COPPER WORKS · The old workshop has become a public exhibition of Meridian’s art.'},
 {id:'print',point:[-48.1,0,-2],radius:1.65,action:'Inspect the abstract print sculpture',message:'COPPER WORKS · The print sculpture celebrates the city’s printers and painters.'},
 {id:'study',point:[-50.8,0,-2],radius:1.55,action:'Inspect the shared art study',message:'COPPER WORKS · The artists contributed their own colors to a shared canvas.'}]
export function workshopArea({x,y,z}){
 const d=workshop,s=d.studio
 if(Math.abs(y)>.85||x<=d.west||x>=d.east||z<=d.far||z>=d.near)return ''
 return x<s.east&&x>s.west&&z>s.far&&z<s.near?'Copper Works · Print Studio':'Copper Works · Court'
}
export function workshopInspection(p){
 const area=workshopArea(p)
 if(!area)return null
 return workshopLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius&&
  (point[0]<workshop.studio.east?area==='Copper Works · Print Studio':area==='Copper Works · Court'))||null
}
