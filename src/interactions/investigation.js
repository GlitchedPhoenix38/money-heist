// Original fictional archive evidence. This is deductive reconstruction, not
// a pattern-matching grid, and has no relation to real-world investigation.
const cards={
 proof:{id:'proof',title:'Print room proof',text:'The final edition names printer Iona as the person who closed the press, just before the last bell.'},
 ledger:{id:'ledger',title:'Night tram ledger',text:'Iona, printer, boarded the last tram after the bell. Her name is marked in the night register.'},
 ticket:{id:'ticket',title:'Recovered return ticket',text:'Issued to Iona, printer. Last tram after the final edition. Stamped for the night register; the return was never recorded.'},
 dawn:{id:'dawn',title:'Morning notice',text:'The day crew opened the press after sunrise. Their names were already recorded.'},
 artist:{id:'artist',title:'Exhibition notice',text:'A painter delivered a picture the following afternoon, long after the final edition.'},
 signal:{id:'signal',title:'Maintenance note',text:'The tram lamp was repaired before sunset. The note does not mention any passenger.'}
}
const theories=[
 {id:'printer',text:'Iona finished the last edition and took the night tram. Her missing name is in the night register.'},
 {id:'day',text:'The day crew wrote the final edition and its names were erased.'},
 {id:'artist',text:'The missing passenger was the painter arriving for the afternoon exhibition.'},
 {id:'lamp',text:'The maintenance note identifies the unnamed passenger.'}
]
export function investigationGame(level,hasTicket=false){
 if(!Number.isInteger(level)||level<0||level>2)throw Error('Invalid investigation difficulty')
 const order=[['proof','dawn','ledger'],['artist','ledger','dawn','proof'],['signal','dawn','proof','artist','ledger']][level]
 if(hasTicket)order.splice(1,0,'ticket')
 const available=Object.freeze(order.map(id=>Object.freeze({...cards[id]})))
 const possibilities=(level===0?theories.slice(0,2):level===1?theories.slice(0,3):theories).map(t=>Object.freeze({...t}))
 // Deliberately vary display order; the answer is not always first.
 const options=level===0?[possibilities[1],possibilities[0]]:level===1?[possibilities[1],possibilities[0],possibilities[2]]:[possibilities[2],possibilities[3],possibilities[0],possibilities[1]]
 Object.freeze(options)
 let selected=new Set(),inspected=new Set(),theory=null,solved=false,message='Read the evidence and choose the two records that directly support your conclusion.'
 const byId=new Set(available.map(c=>c.id))
 return {
   get state(){return {cards:available,options,selected:[...selected],inspected:[...inspected],theory,solved,message}},
   inspect(id){
     if(solved||!byId.has(id))return false
     inspected.add(id);message='Read the record. Pin it if it directly supports your conclusion.';return true
   },
   pin(id){
     if(solved||!inspected.has(id))return false
     if(selected.has(id))selected.delete(id)
     else if(selected.size===2){message='Two records are already pinned. Unpin one before choosing another.';return false}
     else selected.add(id)
     message=selected.size+' of 2 supporting records pinned.';return true
   },
   conclude(id){if(solved||!options.some(o=>o.id===id))return false;theory=id;message='Conclusion selected. Check it against your pinned records.';return true},
   check(){
     if(solved)return false
     if(!theory||selected.size!==2){message='Choose a conclusion and pin exactly two supporting records.';return false}
     if(theory!=='printer'){message='That conclusion does not account for the final edition and the night tram. Re-read the records.';return false}
     if(!selected.has('proof')||!(selected.has('ledger')||selected.has('ticket'))){message='The two records must connect the last edition to the same named passenger and the night tram.';return false}
     solved=true;message='The records agree. Restore Iona’s name in the night register.';return true
   },
   reset(){selected=new Set();inspected=new Set();theory=null;solved=false;message='Read the evidence and choose the two records that directly support your conclusion.'}
 }
}
