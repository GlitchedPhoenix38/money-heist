// The public reception of an original Meridian residence.
export const masquerade={west:-54,east:-38,far:2,near:17,gateFar:4,gateNear:11.5,
 salon:{west:-53,east:-45.5,far:3.2,near:15.8,door:7.75,opening:3.5}}
export const masqueradeLandmarks=[
 {id:'invitation',point:[-41.15,0,7.75],radius:1.6,action:'Read the reception invitation',message:'ROSE COURT · Everyone is welcome at the annual exhibition of remembered art.'},
 {id:'mask',point:[-49.3,0,7.75],radius:1.65,action:'Inspect the ceremonial masks',message:'ROSE SALON · Every mask remembers an artist who donated a work to the city.'},
 {id:'portrait',point:[-49.4,0,12.8],radius:1.65,action:'Inspect the framed portrait',message:'ROSE SALON · The portrait was painted by several neighbors, each contributing a color.'}]
export function masqueradeArea({x,y,z}){
 const d=masquerade,s=d.salon
 if(Math.abs(y)>.85||x<=d.west||x>=d.east||z<=d.far||z>=d.near)return ''
 return x<s.east&&x>s.west&&z>s.far&&z<s.near?'Rose Salon':'Rose Court'
}
export function masqueradeInspection(p){
 const area=masqueradeArea(p)
 if(!area)return null
 return masqueradeLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius&&
  (point[0]<masquerade.salon.east?area==='Rose Salon':area==='Rose Court'))||null
}
