// The impossible carriage carries fictional memories, never a real vehicle.
// Select a window and keep attention there as its image stabilizes.
const windows={
 river:[{name:'River mosaic',shape:'Ripple',side:'left',color:0x7be1ed},{name:'A lantern reflected in water',shape:'Lantern',side:'right',color:0xffce81},{name:'Dawnwater together',shape:'Petal',side:'left',color:0x9fe6af}],
 garden:[{name:'Bronze garden leaf',shape:'Leaf',side:'right',color:0x9fe6af},{name:'A sunlit glassleaf',shape:'Sun',side:'left',color:0xffce81},{name:'Dawnwater together',shape:'Ripple',side:'right',color:0x7be1ed}]
}
export function memoryRide(choice,level){
 if(!windows[choice]||![0,1,2].includes(level))throw Error('Invalid memory journey')
 let index=0,charge=0,side=null,approach=0,done=false
 const needed=[1.1,1.5,1.9][level],travel=.7
 function state(){
   if(done)return {done:true,index,count:3,progress:1}
   const w=windows[choice][index],ready=approach>=travel
   return {...w,index,count:3,ready,selected:side,charge:Math.min(1,charge/needed),progress:(index+.24*Math.min(1,approach/travel)+.76*charge/needed)/3,done:false}
 }
 return {state,focus(value){if(!done&&['left','right'].includes(value)){side=value;return true}return false},tick(dt){
   if(done)return state()
   const step=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0
   if(approach<travel)approach=Math.min(travel,approach+step)
   else if(side===windows[choice][index].side)charge+=step
   if(charge+1e-8>=needed){index++;charge=approach=0;side=null;if(index===3)done=true}
   return state()
 }}
}
