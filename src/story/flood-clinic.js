/** Stable fictional occupant identities and authored shelter assignments.
 * The convoy is an animation on a known walkable civic route, not a real
 * evacuation protocol, security bypass, or operational instruction. */
export const shelterGroups=Object.freeze([
 Object.freeze({id:'claimants',label:'Claimants',need:'Mara, Eli and their neighbors want to remain together.',bay:'benches',bayLabel:'Together benches'}),
 Object.freeze({id:'workers',label:'Night shift',need:'Birn and the night shift want a shared table to talk through their accounts.',bay:'table',bayLabel:'Meeting table'}),
 Object.freeze({id:'visitors',label:'Visitors and staff',need:'The visitors and staff have asked for a quieter waiting area.',bay:'quiet',bayLabel:'Quiet seats'})
])
const people=[
 ['omi','Omi Rell',0],['sena','Sena Moss',1],['cal','Cal Dey',2],
 ['mara','Mara Doss',0],['eli','Eli Doss',0],['claimant-3','Claimant 3',0],['claimant-4','Claimant 4',0],['claimant-5','Claimant 5',0],
 ['birn','Birn Wale',1],['worker-2','Night shift 2',1],['worker-3','Night shift 3',1],['worker-4','Night shift 4',1],['worker-5','Night shift 5',1],
 ['lute','Lute Arven',2],['visitor-2','Visitor 2',2],['visitor-3','Visitor 3',2],['visitor-4','Visitor 4',2],['visitor-5','Visitor 5',2]
]
const slots=[0,0,0]
export const clinicRoster=Object.freeze(people.map(([id,name,group])=>{
 const i=slots[group]++,x=(group===1?3.5:-6.2)+(i%3)*1.15,z=(group===2?-81.2:-77.25)-Math.floor(i/3)*1.45
 return Object.freeze({id,name,group:shelterGroups[group].id,groupIndex:group,index:i,destination:Object.freeze([x,1.03,z])})
}))
export const shelterPlan='claimants-benches/workers-table/visitors-quiet'
export const assignmentCorrect=(group,bay)=>shelterGroups.some(g=>g.id===group&&g.bay===bay)
export const countClinic=(state)=>state.effects.find(e=>e.id==='clinic-verified')?.value??0
export const convoyCapacity=calSupport=>calSupport?2:1
const length=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
function itinerary(member,start,speed){
 const side=start[0]<0?-1:1,edge=side*3.35,lane=side*(.85+member.groupIndex*.35+(member.index%3)*.075)
 // Known fictional civic aisle and walkable ramp; waypoints never cross
 // the podium. Individual paths end in assigned visible shelter places.
 const points=[start,[edge,.03,start[2]],[edge,.03,-63.65],[lane,.03,-64.65],
  [lane,1.03,-70.8],[lane,1.03,-75.2],[member.destination[0],1.03,-75.2],member.destination]
 const segments=[];let duration=0
 for(let i=1;i<points.length;i++){
  const delta=length(points[i-1],points[i])/speed
  if(delta>.0001){segments.push({from:points[i-1],to:points[i],start:duration,duration:delta});duration+=delta}
 }
 return {member,points,segments,duration}
}
export function makeClinicConvoy(starts,calSupport){
 if(starts.length!==clinicRoster.length||starts.some(p=>p.length!==3||p.some(x=>!Number.isFinite(x))))throw Error('Invalid roster positions')
 const capacity=convoyCapacity(calSupport),paths=clinicRoster.map((member,i)=>itinerary(member,starts[i],3.8))
 let cursor=0
 for(let g=0;g<3;g+=capacity){
  const batch=paths.filter(p=>p.member.groupIndex>=g&&p.member.groupIndex<g+capacity)
  for(const p of batch)p.offset=cursor+p.member.index*.22
  cursor=Math.max(...batch.map(p=>p.offset+p.duration))+.35
 }
 return Object.freeze({paths,duration:Math.max(...paths.map(p=>p.offset+p.duration)),capacity})
}
export function convoySample(convoy,time){
 const t=Math.max(0,time)
 return convoy.paths.map(p=>{
  const local=t-p.offset
  if(local<=0)return {id:p.member.id,position:p.points[0],arrived:false,moving:false}
  if(t>=p.offset+p.duration-1e-9)return {id:p.member.id,position:p.member.destination,arrived:true,moving:false}
  const piece=p.segments.find(s=>local<s.start+s.duration),u=(local-piece.start)/piece.duration
  return {id:p.member.id,position:piece.from.map((a,i)=>a+(piece.to[i]-a)*u),arrived:false,moving:true,
   yaw:Math.atan2(piece.to[0]-piece.from[0],piece.to[2]-piece.from[2])}
 })
}
