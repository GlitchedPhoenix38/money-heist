const labels={curious:'Curious',alert:'Startled',returning:'Settling down'}

export function awarenessHUD(root){
 const state=root.querySelector('#awarenessState')
 const meter=root.querySelector('#awarenessMeter'),fill=meter.firstElementChild
 let previous='',last=-1
 function setValue(value){
   const percent=Math.round(Math.max(0,Math.min(1,value))*100)
   if(percent===last)return
   last=percent
   meter.setAttribute('aria-valuenow',String(percent))
   fill.style.transform='scaleX('+percent/100+')'
 }
 return {update(reaction){
   if(!reaction||!labels[reaction.state]){
     if(!root.hidden)root.hidden=true
     if(previous){state.textContent='';previous='';setValue(0);delete root.dataset.state}
     return
   }
   if(root.hidden)root.hidden=false
   const label=reaction.name+' · '+labels[reaction.state]
   if(previous!==label){
     state.textContent=label;previous=label
     root.dataset.state=reaction.state
   }
   setValue(reaction.value)
 }}
}
