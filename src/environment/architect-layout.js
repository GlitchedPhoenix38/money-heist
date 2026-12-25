// Original public research-art annex, fictional archive devices only.
export const architect={floor:-4.5,entry:-10,gateFar:-38.8,gateNear:-36.2,
 lab:{west:-23,east:-14,far:-42,near:-32}}
export const architectLandmarks=[
 {id:'diagram',point:[-12,-4.5,-37.5],radius:1.2,action:'Inspect the research diagram',message:'ARCHITECT · Three invented symbols describe how shared dreams fit together.'},
 {id:'prism',point:[-17.4,-4.5,-37.5],radius:1.4,action:'Inspect the prism sculpture',message:'ARCHITECT · The imaginary prism remembers colors from different perspectives.'},
 {id:'lattice',point:[-20.8,-4.5,-34.5],radius:1.4,action:'Inspect the constellation table',message:'ARCHITECT · The public research artists use a Sun, Moon and Star lattice.'}]
export function architectArea({x,y,z}){
 const d=architect,l=d.lab
 if(Math.abs(y-d.floor)>.7)return ''
 if(x<d.entry&&x>l.east&&z>d.gateFar&&z<d.gateNear)return 'Architect · Research Passage'
 if(x<=l.east&&x>l.west&&z>l.far&&z<l.near)return 'Architect · Dream Laboratory'
 return ''
}
export function architectInspection(p){
 if(!architectArea(p))return null
 return architectLandmarks.find(({point,radius})=>Math.hypot(p.x-point[0],p.y-point[1],p.z-point[2])<radius)||null
}
