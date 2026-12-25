// Read-only reflection of actual recorded campaign decisions.
// Legacy completion never manufactures an original ending.
export function campaignArchive(entries,history){
 const snapshot=history.snapshot()
 const rows=entries.map(({def,best,available})=>{
   const record=snapshot[def.id],first=record?.first
   const decisions=def.objectives.filter(o=>o.type==='choice')
   const label=values=>decisions.map(o=>o.choiceLabels?.[values[o.id]]??values[o.id]).join(' / ')||'No story choice'
   const original=first?label(first):best?'Original choice not recorded':'Not completed'
   return {id:def.id,title:def.menu?.name??def.title,status:best?'Completed':available?'Available':'Locked',best,original,
    outcomes:(record?.outcomes??[]).map(label)}
 })
 const final=entries.find(e=>e.def.id==='final-heist'),choice=snapshot['final-heist']?.first?.['final-promise']
 const epilogue=!final?.best?'Complete Final Heist to read the campaign epilogue.':
  choice==='shared'?'A city of art. Meridian displays the works their artists chose to share.':
  choice==='personal'?'A city of stories. Every personal memory belongs to the person who tells it.':
  'Meridian remembers. The original final promise was not recorded; any observed replay outcomes appear below without replacing it.'
 return {rows,completed:rows.filter(x=>x.status==='Completed').length,epilogue}
}
