// Original Meridian architecture and exhibit observations. The three extra
// inspection points are tied to already-authored public art; the other three
// are recorded by the existing tour's exhibit interactions.
const entries=[
 {id:'square-sun',title:'First light mosaic',text:'Brass rays meet around the Meridian emblem. The same paired chevrons appear above the entrance.',
  point:[0,0,5.8],radius:2,action:'Examine sun mosaic'},
 {id:'collection-poster',title:'The Collection',text:'The exhibition poster brings the Meridian emblem to the street. Its dark frame and gold lettering echo the gallery displays.',
  point:[-12.88,0,1.9],radius:1.85,action:'Read exhibition poster'},
 {id:'atrium-rings',title:'Rings of light',text:'A second sun mosaic sits beneath the suspended rings. Brass and glass carry the sunrise motif from the square into the atrium.',
  point:[0,0,-8],radius:1.85,action:'Examine atrium rings'},
 {id:'cast-gold',title:'Cast gold, 1924',text:'The cast ingots are arranged in stepped rows. Their warm finish echoes the brass inlays running across the gallery floor.'},
 {id:'first-series',title:'First issue banknotes',text:'The pale first-series notes are grouped into neat stacks, a quieter counterpart to the gold across the gallery.'},
 {id:'meridian-seal',title:'The Meridian Seal',text:'The founders’ emblem repeats the chevrons and concentric circles seen throughout Meridian. The surrounding rings frame the same symbol.'}
]
const byId=new Map(entries.map(item=>[item.id,item]))

export function discoveries(){
 const recorded=new Set(),view={count:0,total:entries.length,entry:null}
 let remaining=0
 function reset(){
   recorded.clear();view.count=0;view.entry=null;remaining=0
 }
 function nearest(p){
   let best=null,distance=Infinity
   for(const item of entries){
     if(!item.point)continue
     const [x,y,z]=item.point
     // Keep the interaction on the item's own level and public side.
     if(Math.abs(p.y-y)>.85||(z>0&&p.z<.85))continue
     const r=Math.hypot(x-p.x,z-p.z)
     if(r<=item.radius&&r<distance){best=item;distance=r}
   }
   return best
 }
 function record(id){
   const item=byId.get(id)
   if(!item)return false
   const fresh=!recorded.has(id)
   recorded.add(id) // Unique records only; re-inspection still reveals the note.
   view.count=recorded.size;view.entry={title:item.title,text:item.text,fresh};remaining=7
   return true
 }
 function update(dt){
   if(!view.entry)return
   remaining=Math.max(0,remaining-dt)
   if(!remaining)view.entry=null
 }
 return {view,nearest,record,update,reset,location:id=>byId.get(id)?.point}
}
