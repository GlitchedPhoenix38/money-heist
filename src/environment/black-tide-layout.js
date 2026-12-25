// Original tidal-memory terminal along Meridian's invented waterfront.
export const blackTide={west:38,east:54,far:-9,near:1,gateFar:-3.8,gateNear:-.2,
 basin:{west:46.1,east:53.2,far:-7.4,near:-3.5}}
export const blackTideLandmarks=[
 {id:'terminal',point:[41.5,0,-2],radius:1.55,action:'Read the terminal memory board',message:'TIDE TERMINAL · The waterfront remembers how the city welcomes its visitors.'},
 {id:'beacon',point:[45.0,0,-2],radius:1.45,action:'Inspect the tide beacon',message:'TIDE TERMINAL · The beacon guides fictional memories, not real vessels.'},
 {id:'quay',point:[50.6,0,-1.15],radius:1.45,action:'Inspect the waterfront mosaic',message:'TIDE TERMINAL · Every blue tile recalls a story of the imagined sea.'}]
export function blackTideArea({x,y,z}){
 const d=blackTide,b=d.basin
 if(Math.abs(y)>.85||x<=d.west||x>=d.east||z<=d.far||z>=d.near)return ''
 if(x>b.west&&x<b.east&&z>b.far&&z<b.near)return ''
 return x>=b.west?'Tide Terminal · Quay':'Tide Terminal · Court'
}
export function blackTideInspection(p){
 if(!blackTideArea(p))return null
 return blackTideLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius)||null
}
