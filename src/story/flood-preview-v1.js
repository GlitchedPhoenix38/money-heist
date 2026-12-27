import {compileStoryGraph} from './graph.js'

/** First playable vertical slice, independent of Meridian's legacy saves.
 * No real-world criminal methods. The fictional venue and rescue rehearsal
 * are about people and consequences, not access or security techniques. */
export const floodPreviewGraph=compileStoryGraph({
 id:'flood-dividend-preview',version:1,actors:['nell'],
 chapters:[{id:'c01',entry:'claim'},{id:'c02-opening',entry:'ferry-arrival'}],
 endings:['public-promise','crew-promise'],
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
  {id:'ferry-arrival',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'public',ending:'public-promise'},{id:'crew',ending:'crew-promise'}]}
 ]
})
