import {compileStoryGraph} from './graph.js'

/** First playable vertical slice, independent of Meridian's legacy saves.
 * No real-world criminal methods. The fictional venue and rescue rehearsal
 * are about people and consequences, not access or security techniques. */
export const floodPreviewGraphV3=compileStoryGraph({
 id:'flood-dividend-clinic',version:3,actors:['nell','tamsin','ivo'],
 chapters:[{id:'c01',entry:'claim'},{id:'c02-opening',entry:'ferry-arrival'},{id:'c03-clinic',entry:'clinic-intake'}],
 endings:['sena-shelter','nell-shelter'],
 beats:[
  {id:'claim',chapter:'c01',actors:['nell'],outcomes:[{id:'read',next:'ivo',effects:[{id:'claim-read',value:true}]}]},
  {id:'ivo',chapter:'c01',actors:['nell'],outcomes:[{id:'agree',next:'rescue-kit'}]},
  {id:'rescue-kit',chapter:'c01',actors:['nell'],outcomes:[{id:'lift',next:'rescue-delivery'}]},
  {id:'rescue-delivery',chapter:'c01',actors:['nell'],outcomes:[{id:'deliver',next:'tamsin',effects:[{id:'helped-volunteer',value:true}]}]},
  {id:'tamsin',chapter:'c01',actors:['nell'],outcomes:[{id:'listen',next:'pledge'}]},
  {id:'pledge',chapter:'c01',actors:['nell'],join:'drill-start',outcomes:[
    {id:'public-first',next:'public-reply',effects:[{id:'public-first',value:true}]},
    {id:'crew-first',next:'crew-reply',effects:[{id:'crew-first',value:true}]}
  ]},
  {id:'public-reply',chapter:'c01',actors:['nell'],outcomes:[{id:'acknowledge',next:'drill-start'}]},
  {id:'crew-reply',chapter:'c01',actors:['nell'],outcomes:[{id:'acknowledge',next:'drill-start'}]},
  {id:'drill-start',chapter:'c01',actors:['nell'],outcomes:[{id:'begin',next:'drill-stop'}]},
  {id:'drill-stop',chapter:'c01',actors:['nell'],outcomes:[{id:'stop',next:'rooftop',effects:[{id:'safe-stop',value:true}]}]},
  {id:'rooftop',chapter:'c01',actors:['nell'],outcomes:[{id:'board',next:'ferry-arrival'}]},
  {id:'ferry-arrival',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'public',next:'delegation'},{id:'crew',next:'delegation'}]},
  {id:'delegation',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'offer',next:'reunion'}]},
  {id:'reunion',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'gather',next:'escort',effects:[{id:'delegation-reunited',value:true}]}]},
  {id:'escort',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'arrived',next:'brace-intro',effects:[{id:'delegation-in-hall',value:true}]}]},
  {id:'brace-intro',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'steady',next:'brace'}]},
  {id:'brace',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'braced',next:'headcount',effects:[{id:'partition-safe',value:true}]}]},
  {id:'headcount',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'eighteen',next:'handoff',effects:[{id:'occupants-accounted',value:18}]}]},
  {id:'handoff',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'nell',next:'speaker-choice',effects:[{id:'nell-returned',value:true}]}]},
  {id:'speaker-choice',chapter:'c02-opening',actors:['nell'],join:'hall-stabilized',outcomes:[
   {id:'cal',next:'cal-reply',effects:[{id:'cal-floor',value:true}]},
   {id:'nell',next:'nell-reply',effects:[{id:'nell-account',value:true}]}
  ]},
  {id:'cal-reply',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'acknowledge',next:'hall-stabilized'}]},
  {id:'nell-reply',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'acknowledge',next:'hall-stabilized'}]},
  {id:'hall-stabilized',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'cal',next:'clinic-intake'},{id:'nell',next:'clinic-intake'}]},
  {id:'clinic-intake',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'listen',next:'employer-account'}]},
  {id:'employer-account',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'record',next:'worker-account',effects:[{id:'employer-heard',value:true}]}]},
  {id:'worker-account',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'record',next:'reconcile',effects:[{id:'worker-heard',value:true}]}]},
  {id:'reconcile',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'compare',next:'pair',effects:[{id:'accounts-reconciled',value:true}]}]},
  {id:'pair',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'together',next:'board-choice',effects:[{id:'pair-consented',value:true}]}]},
  {id:'board-choice',chapter:'c03-clinic',actors:['nell'],join:'routing',outcomes:[
   {id:'sena',next:'sena-board-reply',effects:[{id:'sena-board',value:true}]},
   {id:'nell',next:'nell-board-reply',effects:[{id:'nell-board',value:true}]}
  ]},
  {id:'sena-board-reply',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'acknowledge',next:'routing'}]},
  {id:'nell-board-reply',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'acknowledge',next:'routing'}]},
  {id:'routing',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'approved',next:'clinic-arrival',effects:[{id:'clinic-plan',value:'claimants-benches/workers-table/visitors-quiet'}]}]},
  {id:'clinic-arrival',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'verify',next:'ivo-handoff',effects:[{id:'clinic-verified',value:18}]}]},
  {id:'ivo-handoff',chapter:'c03-clinic',actors:['nell'],outcomes:[{id:'ivo',next:'overlook',effects:[{id:'ivo-lead',value:true}]}]},
  {id:'overlook',chapter:'c03-clinic',actors:['ivo'],outcomes:[{id:'observe',next:'discovery',effects:[{id:'directors-mark-seen',value:true}]}]},
  {id:'discovery',chapter:'c03-clinic',actors:['ivo'],outcomes:[{id:'sena',ending:'sena-shelter'},{id:'nell',ending:'nell-shelter'}]}
 ]
})
