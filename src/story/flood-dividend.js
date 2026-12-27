import {compileStoryGraph} from './graph.js'
import {sixGroupIds} from './flood-six.js'
import {waterOutcomeAllowed} from './flood-water.js'
import {crossingOutcomeAllowed} from './flood-crossing.js'

/** First playable vertical slice, independent of Meridian's legacy saves.
 * No real-world criminal methods. The fictional venue and rescue rehearsal
 * are about people and consequences, not access or security techniques. */
export const floodGraph=compileStoryGraph({
 id:'flood-dividend-crossing',version:10,actors:['nell','tamsin','ivo','ada'],
 chapters:[{id:'c01',entry:'claim'},{id:'c02-opening',entry:'ferry-arrival'},{id:'c03-clinic',entry:'clinic-intake'},{id:'c04-dispatch',entry:'dispatch-call'},{id:'c05-issue',entry:'issue-call'},{id:'c06-signature',entry:'signature-call'},{id:'c07-six-seats',entry:'six-call'},{id:'c08-water',entry:'water-call'},{id:'c09-crossing',entry:'cross-guide-brief'}],
 endings:['crossing-prepared'],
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
  {id:'discovery',chapter:'c03-clinic',actors:['ivo'],outcomes:[{id:'sena',next:'dispatch-call'},{id:'nell',next:'dispatch-call'}]},
  {id:'dispatch-call',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'listen',next:'empty-chair'}]},
  {id:'empty-chair',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'record',next:'notice',effects:[{id:'family-heard',value:true}]}]},
  {id:'notice',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'record',next:'dispatch-log',effects:[{id:'false-report-seen',value:true}]}]},
  {id:'dispatch-log',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'record',next:'transcript-review',effects:[{id:'dispatch-order-seen',value:true}]}]},
  {id:'transcript-review',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'verified',next:'rusk',effects:[{id:'account-verified',value:true}]}]},
  {id:'rusk',chapter:'c04-dispatch',actors:['ada'],join:'medical-agreement',outcomes:[
   {id:'disclose',next:'disclose-reply',effects:[{id:'ada-disclosed',value:true}]},
   {id:'observer',next:'observer-reply',effects:[{id:'observer-required',value:true}]}
  ]},
  {id:'disclose-reply',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'acknowledge',next:'medical-agreement'}]},
  {id:'observer-reply',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'acknowledge',next:'medical-agreement'}]},
  {id:'medical-agreement',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'disclose',next:'release-intake',effects:[{id:'longer-medical-pause',value:true}]},{id:'observer',next:'release-intake',effects:[{id:'observed-medical-pause',value:true}]}]},
  {id:'release-intake',chapter:'c04-dispatch',actors:['tamsin'],outcomes:[{id:'listen',next:'release-consent'}]},
  {id:'release-consent',chapter:'c04-dispatch',actors:['tamsin'],outcomes:[{id:'consent',next:'release-board',effects:[{id:'release-consent-ids',value:'mara/eli/claimant-3/worker-2/visitor-2'}]}]},
  {id:'release-board',chapter:'c04-dispatch',actors:['tamsin'],outcomes:[{id:'handover',next:'receipt-review',effects:[{id:'release-handover',value:true}]}]},
  {id:'receipt-review',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'acknowledge',next:'family-reunion',effects:[{id:'medical-receipts',value:'mara/eli/claimant-3/worker-2/visitor-2'},{id:'released-count',value:5}]}]},
  {id:'family-reunion',chapter:'c04-dispatch',actors:['ada'],outcomes:[{id:'listen',next:'issue-call',effects:[{id:'families-informed',value:true}]}]},
  {id:'issue-call',chapter:'c05-issue',actors:['ivo'],outcomes:[{id:'read',next:'issue-register',effects:[{id:'issue-opened',value:true}]}]},
  {id:'issue-register',chapter:'c05-issue',actors:['ivo'],outcomes:[{id:'public',next:'issue-operator',effects:[{id:'public-pledge-recalled',value:true}]},{id:'crew',next:'issue-operator',effects:[{id:'crew-pledge-recalled',value:true}]}]},
  {id:'issue-operator',chapter:'c05-issue',actors:['ivo'],outcomes:[{id:'listen',next:'issue-align',effects:[{id:'operator-volunteered',value:true}]}]},
  {id:'issue-align',chapter:'c05-issue',actors:['ivo'],outcomes:[{id:'aligned',next:'issue-seal',effects:[{id:'issue-pattern-aligned',value:true}]}]},
  {id:'issue-seal',chapter:'c05-issue',actors:['ivo'],outcomes:[{id:'lift',next:'issue-display',effects:[{id:'issue-seal-lifted',value:true}]}]},
  {id:'issue-display',chapter:'c05-issue',actors:['ivo'],outcomes:[{id:'place',next:'issue-choice',effects:[{id:'first-lot-displayed',value:true}]}]},
  {id:'issue-choice',chapter:'c05-issue',actors:['nell'],outcomes:[{id:'one',next:'signature-call',effects:[{id:'single-lot',value:true},{id:'lift-available',value:true}]},{id:'two',next:'signature-call',effects:[{id:'double-lot',value:true},{id:'lift-idle',value:true}]}]},
  {id:'signature-call',chapter:'c06-signature',actors:['tamsin'],join:'witness-listen',outcomes:[
   {id:'lift',next:'lift-crossing',effects:[{id:'signature-lift-route',value:true}]},
   {id:'ramp',next:'ramp-crossing',effects:[{id:'signature-ramp-route',value:true}]}
  ]},
  {id:'lift-crossing',chapter:'c06-signature',actors:['tamsin'],outcomes:[{id:'arrived',next:'witness-listen',effects:[{id:'lift-arrived',value:true}]}]},
  {id:'ramp-crossing',chapter:'c06-signature',actors:['tamsin'],outcomes:[{id:'arrived',next:'witness-listen',effects:[{id:'ramp-arrived',value:true}]}]},
  {id:'witness-listen',chapter:'c06-signature',actors:['tamsin'],outcomes:[{id:'heard',next:'signed-order',effects:[{id:'witness-heard',value:true}]}]},
  {id:'signed-order',chapter:'c06-signature',actors:['tamsin'],outcomes:[{id:'record',next:'admission-choice',effects:[{id:'nell-signature-seen',value:true}]}]},
  {id:'admission-choice',chapter:'c06-signature',actors:['nell'],join:'ada-review',outcomes:[
   {id:'public',next:'public-record',effects:[{id:'nell-public-admission',value:true}]},
   {id:'closed',next:'closed-record',effects:[{id:'sena-closed-review',value:true}]}
  ]},
  {id:'public-record',chapter:'c06-signature',actors:['nell'],outcomes:[{id:'confirm',next:'ada-review'}]},
  {id:'closed-record',chapter:'c06-signature',actors:['nell'],outcomes:[{id:'confirm',next:'ada-review'}]},
  {id:'ada-review',chapter:'c06-signature',actors:['ada'],outcomes:[{id:'authenticate',next:'witness-secure',effects:[{id:'ada-authenticated',value:true}]}]},
  {id:'witness-secure',chapter:'c06-signature',actors:['ada'],outcomes:[
   {id:'public',next:'six-call',effects:[{id:'public-witness-record',value:true}]},
   {id:'closed',next:'six-call',effects:[{id:'sealed-witness-record',value:true}]}
  ]},
  {id:'six-call',chapter:'c07-six-seats',actors:['ada'],outcomes:[{id:'listen',next:'six-priority'}]},
  {id:'six-priority',chapter:'c07-six-seats',actors:['ada'],outcomes:[{id:'confirm',next:'six-sena-offer',effects:[{id:'six-priority-reconfirmed',value:true}]}]},
  {id:'six-sena-offer',chapter:'c07-six-seats',actors:['tamsin'],outcomes:[{id:'hear',next:'six-omi-offer',effects:[{id:'six-sena-heard',value:true}]}]},
  {id:'six-omi-offer',chapter:'c07-six-seats',actors:['tamsin'],outcomes:[{id:'hear',next:'six-group-choice',effects:[{id:'six-omi-heard',value:true}]}]},
  {id:'six-group-choice',chapter:'c07-six-seats',actors:['tamsin'],join:'six-manifest',outcomes:[
   {id:'sena',next:'six-sena-privacy',effects:[{id:'six-sena-selected',value:true},{id:'six-sena-consent-ids',value:sixGroupIds('sena').join('/')}]},
   {id:'omi',next:'six-omi-privacy',effects:[{id:'six-omi-selected',value:true},{id:'six-omi-consent-ids',value:sixGroupIds('omi').join('/')}]}
  ]},
  {id:'six-sena-privacy',chapter:'c07-six-seats',actors:['tamsin'],join:'six-manifest',outcomes:[{id:'sealed',next:'six-manifest',effects:[{id:'six-sena-sealed',value:true}]},{id:'request',next:'six-sena-consent'}]},
  {id:'six-omi-privacy',chapter:'c07-six-seats',actors:['tamsin'],join:'six-manifest',outcomes:[{id:'sealed',next:'six-manifest',effects:[{id:'six-omi-sealed',value:true}]},{id:'request',next:'six-omi-refusal'}]},
  {id:'six-sena-consent',chapter:'c07-six-seats',actors:['tamsin'],outcomes:[{id:'respect',next:'six-manifest',effects:[{id:'six-statement-consented',value:true}]}]},
  {id:'six-omi-refusal',chapter:'c07-six-seats',actors:['tamsin'],outcomes:[{id:'respect',next:'six-manifest',effects:[{id:'six-statement-refused',value:true}]}]},
  {id:'six-manifest',chapter:'c07-six-seats',actors:['tamsin'],outcomes:[{id:'matched',next:'six-pier',effects:[{id:'six-manifest-verified',value:true}]}]},
  {id:'six-pier',chapter:'c07-six-seats',actors:['tamsin'],outcomes:[{id:'handover',next:'six-receipt',effects:[{id:'six-handover',value:true}]}]},
  {id:'six-receipt',chapter:'c07-six-seats',actors:['ada'],outcomes:[{id:'acknowledge',next:'six-roll-call',effects:[{id:'six-receipts-verified',value:true},{id:'six-total-received',value:11}]}]},
  {id:'six-roll-call',chapter:'c07-six-seats',actors:['ada'],outcomes:[{id:'verify',next:'water-call',effects:[{id:'six-roll-call-verified',value:true}]}]},
  {id:'water-call',chapter:'c08-water',actors:['ada'],outcomes:[{id:'listen',next:'water-lamp',effects:[{id:'water-prior-verified',value:true}]}]},
  {id:'water-lamp',chapter:'c08-water',actors:['ivo'],outcomes:[{id:'glow',next:'water-stripe',effects:[{id:'water-lamp-lit',value:true}]}]},
  {id:'water-stripe',chapter:'c08-water',actors:['ivo'],outcomes:[{id:'read',next:'water-seven',effects:[{id:'water-stripe-read',value:true}]}]},
  {id:'water-seven',chapter:'c08-water',actors:['ivo'],outcomes:[{id:'verify',next:'water-allocation',effects:[{id:'water-seven-confirmed',value:true}]}]},
  {id:'water-allocation',chapter:'c08-water',actors:['nell'],outcomes:[{id:'public',next:'water-restitution',effects:[{id:'water-public-reserved',value:true}]},{id:'crew',next:'water-restitution',effects:[{id:'water-crew-reserved',value:true}]}]},
  {id:'water-restitution',chapter:'c08-water',actors:['nell'],outcomes:[{id:'apology',next:'water-route-choice',effects:[{id:'water-promise-acknowledged',value:true}]},{id:'transfer',next:'water-route-choice',effects:[{id:'water-share-transferred',value:true}]}]},
  {id:'water-route-choice',chapter:'c08-water',actors:['nell'],join:'water-terrace',outcomes:[{id:'ramp',next:'water-buddies',effects:[{id:'water-ramp-selected',value:true}]},{id:'lift',next:'water-lift-check',effects:[{id:'water-lift-selected',value:true}]}]},
  {id:'water-lift-check',chapter:'c08-water',actors:['nell'],join:'water-terrace',outcomes:[{id:'ready',next:'water-terrace',effects:[{id:'water-lift-lot',value:true}]},{id:'defer',next:'water-buddies',effects:[{id:'water-lift-deferred',value:true}]}]},
  {id:'water-buddies',chapter:'c08-water',actors:['nell'],outcomes:[{id:'confirmed',next:'water-ramp',effects:[{id:'water-buddy-plan',value:true}]}]},
  {id:'water-ramp',chapter:'c08-water',actors:['nell'],outcomes:[{id:'reached',next:'water-terrace',effects:[{id:'water-ramp-reached',value:true}]}]},
  {id:'water-terrace',chapter:'c08-water',actors:['nell'],outcomes:[{id:'ready',next:'cross-guide-brief',effects:[{id:'water-plan-ready',value:true}]}]},
  {id:'cross-guide-brief',chapter:'c09-crossing',actors:['nell'],outcomes:[{id:'ramp',next:'cross-guide',effects:[{id:'cross-route-ramp',value:true}]},{id:'lift',next:'cross-guide',effects:[{id:'cross-route-lift',value:true}]}]},
  {id:'cross-guide',chapter:'c09-crossing',actors:['nell'],outcomes:[{id:'guided-ivo',next:'cross-berth',effects:[{id:'cross-guided-ivo',value:true}]},{id:'guided-tamsin',next:'cross-berth',effects:[{id:'cross-guided-tamsin',value:true}]}]},
  {id:'cross-berth',chapter:'c09-crossing',actors:['ada'],outcomes:[{id:'reserved',next:'cross-ready',effects:[{id:'cross-berth-reserved',value:true}]}]},
  {id:'cross-ready',chapter:'c09-crossing',actors:['ada'],outcomes:[{id:'ready',ending:'crossing-prepared',effects:[{id:'cross-prepared',value:true}]}]}
 ]
},{allowOutcome:(state,outcome)=>waterOutcomeAllowed(state,outcome)&&crossingOutcomeAllowed(state,outcome)})
export const beatPresentation=Object.freeze({
 claim:{target:'letter',goal:'Read the rejected claim on the auction table.',speaker:'NELL ORIS',line:'They rejected a whole neighborhood. My neighbors have nowhere left to go. If I can bring this record into the Mutual Reserve, they cannot pretend it never existed.',choices:[['Read the list','read']]},
 ivo:{target:'ivo',goal:'Speak to Ivo near the demonstration press.',speaker:'IVO PELL',line:'The presses are closing. A public issue could help those families, but the crew needs to know what they are risking. Before anything else, someone hurt their leg by the loading bench.',choices:[['I will help first.','agree']]},
 'rescue-kit':{target:'kit',goal:'Collect the rescue supply case.',direct:'lift'},
 'rescue-delivery':{target:'volunteer',goal:'Carry the case to the seated volunteer.',direct:'deliver'},
 tamsin:{target:'tamsin',goal:'Check in with Tamsin by the volunteer.',speaker:'TAMSIN BRECK',line:'Thank you. He can move now, but not far. I will go with you on one condition: when someone asks for help, no promise about money outranks a person.',choices:[['You have my word.','listen']]},
 pledge:{target:'radio',goal:'Meet the crew at the planning table and make your pledge.',speaker:'ADA VENN / RADIO',line:'The families will hear about this tomorrow. Ivo needs his pay, Nell needs the money for the neighborhood. Which promise comes first if our plans collide?',choices:[['Public issue first','public-first'],['Guarantee the crew a share first','crew-first']]},
 'public-reply':{target:'radio',goal:'Hear Ivo’s response.',speaker:'IVO PELL',line:'Then I will put the neighborhood first. But we still owe the people walking into danger an honest answer. I will hold you to that.',choices:[['We will tell them the truth.','acknowledge']]},
 'crew-reply':{target:'radio',goal:'Hear Ada’s response.',speaker:'ADA VENN / RADIO',line:'I understand the promise, but there may not be enough for everyone. If it comes to that, you will have to answer to the families yourself.',choices:[['I understand.','acknowledge']]},
 'drill-start':{target:'press',goal:'Begin the crew’s safe-stop rehearsal at the demonstration stand.',speaker:'TAMSIN BRECK',line:'Just a rehearsal. Stay by the training stand, and stop the moving demonstration when I call. No one gets left behind.',choices:[['Start the rehearsal','begin']]},
 'drill-stop':{target:'press',goal:'Stop the rehearsal when Tamsin calls.',direct:'stop'},
 rooftop:{target:'exit',goal:'Walk out to the ferry landing. The closing bell is approaching.',speaker:'NELL ORIS',line:'Four people. One promise. We take the same ferry, together. From here we do not get to turn this into a different story.',choices:[['Continue to the ferry','board']]},
 'ferry-arrival':{target:'landing',goal:'Walk to the ferry rail and look toward the Mutual Reserve.',speaker:'ADA VENN / RADIO',line:'There it is. The Reserve closes at the next bell. When you reach the hall, remember what you promised.',choices:[['Continue','public'],['Continue','crew']]},
 delegation:{target:'delegation',goal:'As Tamsin, find Omi at the arcade. Listen before moving anyone.',speaker:'OMI RELL',line:'Sena was with me at the ferry, but the crowd split us. She has the other half of the list. I cannot leave until I find her.',choices:[['We will find her together.','offer']]},
 reunion:{target:'sena',goal:'Find Sena by the arcade windows and reunite the delegation.',speaker:'SENA MOSS',line:'Omi! I thought the ferry had taken you. Tamsin, walk with us to the hall. We need to see the director before the bell.',choices:[['Stay close. We go together.','gather']]},
 escort:{target:'assembly',goal:'Escort Omi and Sena into the customer hall. Wait if they fall behind.',direct:'arrived'},
 'brace-intro':{target:'partition',goal:'Help the queue by the unstable exhibition panel.',speaker:'CAL DEY',line:'The storm has shifted the exhibition stand. People are waiting to get past. Tamsin, can you keep it steady while I move them clear?',choices:[['I will hold until everyone is clear.','steady']]},
 brace:{target:'partition',goal:'Hold E at the exhibition panel until Cal calls clear. Release to retry safely.',direct:'braced'},
 headcount:{target:'roster',goal:'Check the three witness groups on the occupancy board. Confirm the full count.',speaker:'SENA MOSS',line:'Six claimants, six night-shift workers, six visitors and staff. We checked each group. How many people are here?',choices:[['18 people accounted for','eighteen']]},
 handoff:{target:'handoff',goal:'Meet Nell by the raised hearing dais. Hand over the verified count.',speaker:'TAMSIN BRECK',line:'The delegation is safe and all eighteen are accounted for. Nell, you promised us an honest hearing. It is your turn.',choices:[['Switch to Nell','nell']]},
 'speaker-choice':{target:'spokesperson',goal:'Decide who will address the room before the bell.',speaker:'NELL ORIS',line:'No one came here for another closed door. Cal knows the people and the flood. I know why we came and what we promised. Who should speak first?',choices:[['Give Cal the floor','cal'],['Nell admits why she came','nell']]},
 'cal-reply':{target:'spokesperson',goal:'Hear Cal’s public commitment.',speaker:'CAL DEY',line:'I will explain the danger and help the night shift get upstairs. I am doing this for the people in this room, not endorsing anyone’s plan.',choices:[['We accept your help.','acknowledge']]},
 'nell-reply':{target:'spokesperson',goal:'Give Ada a clear, honest statement.',speaker:'ADA VENN / RADIO',line:'I heard every word, Nell. No false account, no anonymous accusation. I can repeat your promise to the families outside.',choices:[['Tell them exactly what I said.','acknowledge']]},
 'hall-stabilized':{target:'balcony',goal:'Walk to the safe hearing area. The closing bell has stopped the crowd.',speaker:'SENA MOSS',line:'Eighteen people. No one was left behind. The flood has cut off the lower arcade, and the night shift needs shelter. We face the next decision together.',choices:[['Continue to the clinic','cal'],['Continue to the clinic','nell']]},
 'clinic-intake':{target:'clinic-intake',goal:'Listen to Sena at the hall exit before planning shelter.',speaker:'SENA MOSS',line:'We are not guests, Nell. People are afraid and cannot go home. I will help them find shelter, but I will not pretend they chose this situation.',choices:[['You are right. Let us listen first.','listen']]},
 'employer-account':{target:'employer',goal:'Record Director Lute’s account separately.',speaker:'LUTE ARVEN',line:'The missing district was an administrative mistake. I was told the list was closed after the flood. I cannot explain why it was missing before today.',choices:[['Record that account without changing it.','record']]},
 'worker-account':{target:'worker',goal:'Ask night-shift worker Birn what was recorded before the flood.',speaker:'BIRN WALE',line:'I saw the district missing from the printed public roster yesterday, before the river rose. The directors’ mark was already there. I can only tell you what I saw.',choices:[['Record the worker’s account.','record']]},
 reconcile:{target:'clinic-board',goal:'Compare the two accounts before making a public claim.',speaker:'NELL ORIS',line:'The accounts disagree about when the district was omitted. We need a statement that preserves what each person actually knows.',choices:[['The worker saw the omission before the flood; the director claims it was accidental.','compare']]},
 pair:{target:'pair',goal:'Ask Mara and Eli whether they consent to move upstairs.',speaker:'MARA DOSS',line:'Eli has not spoken since the doors closed. We will move if we can stay together. Please do not send us to different groups.',choices:[['Stay together; you decide when to move.','together']]},
 'board-choice':{target:'clinic-board',goal:'Choose who takes responsibility for the shelter roster.',speaker:'SENA MOSS',line:'I know the night shift. I can hold the roster and confirm each arrival, or you can keep it and take responsibility yourself.',choices:[['Give Sena the roster','sena'],['Nell keeps the roster','nell']]},
 'sena-board-reply':{target:'clinic-board',goal:'Accept Sena’s independent responsibility.',speaker:'SENA MOSS',line:'I will keep the names and report each arrival. If someone changes their mind, I ask them first.',choices:[['You have the floor.','acknowledge']]},
 'nell-board-reply':{target:'clinic-board',goal:'Accept personal responsibility for each arrival.',speaker:'NELL ORIS',line:'I will keep the roster and personally confirm all eighteen. No person becomes a number we can forget.',choices:[['I will account for everyone.','acknowledge']]},
 routing:{target:'clinic-board',goal:'Assign the three consenting groups to appropriate shelter areas. Press E or G at the board.',speaker:'SHELTER ROSTER',line:'Listen to each group and choose the area that meets its stated need.',choices:[['Approve all three shelter groups','approved']]},
 'clinic-arrival':{target:'clinic-check',goal:'Walk to the raised clinic. Wait for every group and verify the roster.',direct:'verify'},
 'ivo-handoff':{target:'ivo-clinic',goal:'Meet Ivo near the clinic’s observation passage.',speaker:'IVO PELL',line:'All eighteen are sheltered. I heard a strange rhythm from the overlooking window. We should see what the night shift had already recorded.',choices:[['Switch to Ivo','ivo']]},
 overlook:{target:'overlook',goal:'As Ivo, walk to the overlook and read the symbolic public-issue display.',speaker:'IVO PELL',line:'There is the directors’ mark on the display. Birn was right: the night shift had started an issue before Nell addressed the hall. We should tell Ada only what we observed.',choices:[['Record the directors’ mark','observe']]},
 discovery:{target:'discovery',goal:'Report the observation at the upper window. The shelter remains accounted for.',speaker:'ADA VENN / RADIO',line:'I hear you, Ivo. The shelter count and your observation are separate facts. When the families ask, we must keep both accurate.',choices:[['Open the outside line','sena'],['Open the outside line','nell']]},
 'dispatch-call':{target:'dispatch-call',goal:'As Ada, answer Ivo’s call in the dispatch office.',speaker:'ADA VENN',line:'The radio says the Reserve is empty. Ivo says eighteen are sheltered. I will not let the families hear another guess.',choices:[['Investigate the report','listen']]},
 'empty-chair':{target:'empty-chair',goal:'Walk to the family waiting area. Hear Maelin’s account beside the empty chair.',speaker:'MAELIN RELL',line:'Omi left this chair for me. His message said he was waiting upstairs. Then the board said the building was empty. I heard his voice, not a departure announcement.',choices:[['Keep her direct testimony','record']]},
 notice:{target:'dispatch-notice',goal:'Read the public notice in the west alcove.',speaker:'PUBLIC NOTICE',line:'The board reads “building empty.” It cites a planned departure list, not observed arrivals. The footer says the notice was drafted before the closing bell.',choices:[['Record the notice and its source','record']]},
 'dispatch-log':{target:'dispatch-log',goal:'Inspect the independent desk record in the north alcove.',speaker:'RECEIVING DESK',line:'No arrivals have been signed in since the bell. This record describes the reception desk only; it does not prove anyone’s location elsewhere.',choices:[['Record the limits of this evidence','record']]},
 'transcript-review':{target:'transcript-table',goal:'Build a supportable public account at Ada’s transcript table. Press L to review your evidence.',speaker:'PUBLIC ACCOUNT',line:'Three claims are waiting for correction. Preserve testimony, distinguish plans from observations, and state what is still unknown.',choices:[['Verify the account','verified']]},
 rusk:{target:'rusk',goal:'Bring the corrected account to Rusk at the hearing window.',speaker:'RUSK',line:'I will accept a medical pause, but the families must know who is speaking. Identify yourself publicly, or ask an independent witness to confirm each statement.',choices:[['Disclose Ada’s role','disclose'],['Accept an independent observer','observer']]},
 'disclose-reply':{target:'rusk',goal:'Hear the consequence of Ada’s public disclosure.',speaker:'ADA VENN',line:'My name goes on the record. I accept the risk of detention after people reach care. The longer pause belongs to them, not to us.',choices:[['Keep my name on the record','acknowledge']]},
 'observer-reply':{target:'rusk',goal:'Hear the condition attached to independent observation.',speaker:'RUSK',line:'An independent observer will sit in on the next hearing. No private version of these statements. Medical assistance is not conditional on money or promises.',choices:[['Accept the witness','acknowledge']]},
 'medical-agreement':{target:'medical-window',goal:'Confirm the written medical agreement at the receiving window.',speaker:'RECEIVING TEAM',line:'The agreement is recorded. Anyone who consents will receive care. Nobody has crossed yet; all eighteen still remain sheltered inside.',choices:[['Confirm the medical agreement','disclose'],['Confirm the medical agreement','observer']]},
 'release-intake':{target:'release-intake',goal:'Switch inside to Tamsin in the raised clinic. Listen to the waiting people.',speaker:'TAMSIN BRECK',line:'Ada has made an agreement. It gives people a choice, not an order. Five have asked for the receiving team, but they each have something they need us to hear.',choices:[['Listen before making any promise','listen']]},
 'release-consent':{target:'release-consent',goal:'Open the consent ledger in the clinic. Respond to each person’s request.',speaker:'VOLUNTARY CARE',line:'The five people must be able to decide without pressure. Their privacy, companions and personal wishes matter.',choices:[['Record voluntary consent','consent']]},
 'release-board':{target:'release-board',goal:'Walk to the clinic handover desk. Confirm that the receiving team has accepted the five requests.',speaker:'TAMSIN BRECK',line:'They have agreed, and the receiving team has replied. The crossing happens away from our view, under their care. We can only mark an arrival when Ada has actually seen them.',choices:[['Leave the crossing to the receiving team','handover']]},
 'receipt-review':{target:'receipt-review',goal:'As Ada, meet the five people in the receiving annex. Review their individual receipt statements.',speaker:'ADA VENN',line:'Here they are. We have five independent statements from the people who arrived, not an estimate from inside.',choices:[['Acknowledge the five receipts','acknowledge']]},
 'family-reunion':{target:'family-reunion',goal:'Walk to the family waiting bench. Share the corrected public account without private details.',speaker:'MAELIN RELL',line:'Thank you for telling us precisely what you know. Omi is still inside; at least I know that now. Please don’t forget the thirteen who are still waiting.',choices:[['Keep the line open','listen']]},
 'issue-call':{target:'issue-call',goal:'Return as Ivo to the upper observation gallery. Read the reopened public-issue display.',speaker:'IVO PELL',line:'The others reached care. The hall is quieter now. But the missing district was excluded before tonight. The record has to matter more than this empty display.',choices:[['Inspect the earlier record','read']]},
 'issue-register':{target:'issue-register',goal:'Compare the original rejected claim with the symbolic register in the gallery.',speaker:'IVO PELL',line:'The exclusion predates the flood. The public issue is not a solution unless somebody accepts responsibility for the people who were left out.',choices:[['Remember the public-first pledge','public'],['Remember the crew-first pledge','crew']]},
 'issue-operator':{target:'issue-operator',goal:'Walk through the gallery door to the symbolic exhibition. Listen to the operator’s recorded offer.',speaker:'BIRN WALE / RECORDED',line:'The old exhibition’s three rings tell the story of a promise. You can bring its symbols into alignment. I will share the reference, but I will not decide who gets the next issue. That choice belongs to you.',choices:[['Accept the symbolic reference','listen']]},
 'issue-align':{target:'issue-align',goal:'Align the three rings of the fictional promise mosaic. E opens the interactive display.',speaker:'PROMISE MOSAIC',line:'Bring the three symbols to match the reference. Each ring can be turned independently.',choices:[['Complete the reference','aligned']]},
 'issue-seal':{target:'issue-seal',goal:'Collect the completed symbolic seal.',direct:'lift'},
 'issue-display':{target:'issue-display',goal:'Carry the glowing exhibition seal around the display furniture to the presentation stand.',direct:'place'},
 'issue-choice':{target:'issue-choice',goal:'As Nell, choose the future of the second issue at the gallery model.',speaker:'NELL ORIS',line:'One lot preserves the available lift. A second lot honors a larger share but leaves the lift idle. These are commitments in our story, not an instruction to run any machinery.',choices:[['One lot / keep the lift available','one'],['Two lots / accept the idle lift','two']]},
 'signature-call':{target:'signature-call',goal:'As Tamsin, answer the call from the records balcony.',speaker:'TAMSIN BRECK',line:'Arven claims our account is invented. Birn has volunteered to wait in the quiet records lounge. He is not a bargaining piece. We can hear his account and keep him out of the argument.',choices:[['Continue by the available lift','lift'],['Continue by the upper ramp','ramp']]},
 'lift-crossing':{target:'lift-crossing',goal:'Walk to the civic lift alcove; the lift remains available from your earlier decision.',direct:'arrived'},
 'ramp-crossing':{target:'ramp-crossing',goal:'Walk the long upper ramp to the records balcony; the lift is idle.',direct:'arrived'},
 'witness-listen':{target:'witness-listen',goal:'Enter the marked listening circle. Let Birn finish his statement before responding.',speaker:'BIRN WALE',line:'Thank you for waiting. I can explain what I saw, but I cannot say what another person intended.',choices:[['Record his statement accurately','heard']]},
 'signed-order':{target:'signed-order',goal:'Walk to the records balcony and examine the original signed exclusion notice.',speaker:'TAMSIN BRECK',line:'The signature is Nell’s. The record was signed before the flood. It shows an earlier decision, but not what she understood when she signed it.',choices:[['Record the signature without inventing a motive','record']]},
 'admission-choice':{target:'admission-choice',goal:'As Nell, decide how to acknowledge the signed record.',speaker:'NELL ORIS',line:'That is my name. I thought I was agreeing to a delay. I cannot erase what happened. I can acknowledge my responsibility publicly or give Sena custody for a closed review.',choices:[['Make a public admission','public'],['Give Sena custody for closed review','closed']]},
 'public-record':{target:'admission-choice',goal:'Confirm the terms of the public statement.',speaker:'NELL ORIS',line:'Put my admission on the record. Do not include Birn’s personal information, and do not claim I knew something you cannot prove.',choices:[['Confirm the public admission','confirm']]},
 'closed-record':{target:'admission-choice',goal:'Confirm independent custody of the record.',speaker:'SENA MOSS / RADIO',line:'I accept custody for an independent review. I will not hide the signature, and the witness can decide whether his details become public.',choices:[['Confirm independent custody','confirm']]},
 'ada-review':{target:'ada-review',goal:'As Ada at the outside dispatch desk, verify the signed account against the established record.',speaker:'ADA VENN',line:'The original signature and Birn’s statement are distinct pieces of evidence. We can preserve them both without exposing a private witness.',choices:[['Authenticate the two distinct records','authenticate']]},
 'witness-secure':{target:'rusk',goal:'Walk to Rusk’s hearing window. Confirm the witness is protected and the evidence is retained.',speaker:'RUSK',line:'The record will be retained. The witness remains sheltered by choice, away from public argument. No person is exchanged for a statement.',choices:[['Confirm the public record','public'],['Confirm the sealed review','closed']]},
 'six-call':{target:'rusk',goal:'Return to Rusk’s window. Hear the new request for six voluntary places.',speaker:'RUSK',line:'The care agreement stands. Six more places are available. No one is to be pressured into leaving or sharing a statement. The five earlier arrivals must remain separately acknowledged.',choices:[['Keep the earlier receipts distinct','listen']]},
 'six-priority':{target:'receipt-review',goal:'Walk to the original receiving desk. Reconfirm all five prior arrivals.',speaker:'ADA VENN',line:'Five people have already been received. We keep their receipts, then ask the thirteen remaining people what they want. The next six are not substitutions.',choices:[['Confirm the five prior receipts','confirm']]},
 'six-sena-offer':{target:'six-sena-offer',goal:'As Tamsin, walk through the west clinic doorway to Sena’s listening point.',speaker:'SENA MOSS',line:'Five others and I freely offer to leave as one group. Birn has asked to leave under the same witness protection; his account remains private. Omi would stay with the remaining six. Nobody has promised their story to the public.',choices:[['Hear Sena’s voluntary offer','hear']]},
 'six-omi-offer':{target:'six-omi-offer',goal:'Walk to the second listening point and hear Omi before choosing.',speaker:'OMI RELL',line:'Five different volunteers and I also offer to leave together. Sena would stay with the others, including Birn in the protected records lounge. I want to see my family, but I will not put anyone’s private story on a notice.',choices:[['Hear Omi’s voluntary offer','hear']]},
 'six-group-choice':{target:'six-group-choice',goal:'At the shared waiting-room board, choose one of the two freely offered groups.',speaker:'TAMSIN BRECK',line:'Both offers are voluntary and each contains six distinct people. The unchosen group stays with Cal, with their needs and privacy respected. We cannot take both groups.',choices:[['Accept Sena’s six; Omi stays','sena'],['Accept Omi’s six; Sena stays','omi']]},
 'six-sena-privacy':{target:'six-group-choice',goal:'Ask Sena about testimony, separately from her choice to leave.',speaker:'SENA MOSS',line:'Our departure is not conditional on a statement. You may keep all testimony sealed, or ask if I am comfortable sharing one short statement without identifying details.',choices:[['Keep testimony sealed','sealed'],['Ask for a redacted statement','request']]},
 'six-omi-privacy':{target:'six-group-choice',goal:'Ask Omi about testimony, separately from his choice to leave.',speaker:'OMI RELL',line:'Our departure is not conditional on a statement. You may keep all testimony sealed, or ask if I would be comfortable with a limited statement.',choices:[['Keep testimony sealed','sealed'],['Ask for a redacted statement','request']]},
 'six-sena-consent':{target:'six-group-choice',goal:'Hear Sena’s exact limits and record only what she permits.',speaker:'SENA MOSS',line:'You may share only this: Six people are leaving by their own choice. Nothing else. Keep all personal accounts sealed.',choices:[['Respect that limited consent','respect']]},
 'six-omi-refusal':{target:'six-group-choice',goal:'Hear Omi’s refusal and preserve his voluntary departure.',speaker:'OMI RELL',line:'No. Please keep my account sealed. I still want to leave with the group.',choices:[['Respect refusal; keep testimony sealed','respect']]},
 'six-manifest':{target:'six-manifest',goal:'Match each of the six voluntary cards to its chosen emblem at the waiting-room board.',speaker:'SIX SEATS',line:'Each person chose an emblem. Match all six cards before confirming the group.',choices:[['Confirm all six matches','matched']]},
 'six-pier':{target:'six-pier',goal:'Walk along the connected relief bridge to the waiting pier. Confirm the six are there.',speaker:'TAMSIN BRECK',line:'The six have gathered by choice. The receiving team will handle the crossing away from our view. We make no claims of arrival until Ada meets them.',choices:[['Leave the crossing to the receiving team','handover']]},
 'six-receipt':{target:'six-receipt',goal:'As Ada, walk to the new receiving room and review the six individual arrival receipts.',speaker:'ADA VENN',line:'The six are here. Their receipts confirm arrival, not consent to publish personal information.',choices:[['Acknowledge six independent receipts','acknowledge']]},
 'six-roll-call':{target:'six-roll-call',goal:'Walk to the final receiving board and verify the full conserved count.',speaker:'ADA VENN',line:'Five previously acknowledged and six newly acknowledged: eleven received; seven still sheltered. The original eighteen are accounted for.',choices:[['Verify all eighteen people','verify']]},
 'water-call':{target:'six-roll-call',goal:'As Ada, reopen the line from the receiving room. Confirm eleven received and seven sheltered.',speaker:'ADA VENN',line:'Eleven people are here. Seven are still inside. The water has overtaken the old delivery floor. Nobody’s departure depends on money. Ivo has offered to light the civic gallery, even if he no longer helps the crew.',choices:[['Keep the seven protected','listen']]},
 'water-lamp':{target:'water-lamp',goal:'As Ivo, walk through the waiting-room north doorway and illuminate the gallery’s fictional art lamp.',speaker:'IVO PELL',line:'This is the old flood-stripe artwork. I can light its abstract display so we can see the raised civic gallery. The remaining lead is bringing the volunteers to the gallery under staff care.',choices:[['Light the civic artwork','glow']]},
 'water-stripe':{target:'water-stripe',goal:'Inspect the illuminated flood-stripe display from the marked viewing point.',speaker:'IVO PELL',line:'The low painted stripe marks the old delivery floor. The raised line leads to the gallery. The seven can remain sheltered there while we agree on an accessible way out.',choices:[['Record the raised-gallery clue','read']]},
 'water-seven':{target:'water-seven',goal:'Walk to the new gallery and confirm the original seven sheltered people.',speaker:'IVO PELL',line:'The other lead and Cal have brought the waiting group to the gallery. Seven original identities, eleven already received. Not one of them is a bargaining token.',choices:[['Confirm all seven original people','verify']]},
 'water-allocation':{target:'water-allocation',goal:'As Nell, walk to the issue ledger. Reserve a public claims lot or keep the issue for the crew.',speaker:'NELL ORIS',line:'The water took the easy way out. We can reserve one lot for the neighborhood or keep every lot for the crew. The receiving team will help regardless. We cannot promise a lot twice.',choices:[['Reserve one lot for public claims','public'],['Reserve the issue for the crew','crew']]},
 'water-restitution':{target:'water-restitution',goal:'Meet Ivo at the gallery model and acknowledge the earlier boat promise.',speaker:'IVO PELL',line:'You promised we would help my family. Say what you can honestly promise now. If a crew lot remains unassigned, you may transfer it; I will not accept someone else’s reserved lot.',choices:[['Acknowledge the promise without a transfer','apology'],['Apologize and transfer one unassigned lot','transfer']]},
 'water-route-choice':{target:'water-route-choice',goal:'At the route ledger, choose the long accessible ramp or, if eligible, the fictional lift commitment.',speaker:'NELL ORIS',line:'The ramp is available to everyone. The civic lift’s fictional display can be restored only if a second lot exists and an unassigned crew lot is still available. No person is exchanged for cargo.',choices:[['Keep the remaining lots; prepare the ramp','ramp'],['Offer one available lot for the civic lift','lift']]},
 'water-lift-check':{target:'water-lift-check',goal:'Walk to the abstract civic lift alcove and verify its fictional ready light or choose the safe ramp fallback.',speaker:'NELL ORIS',line:'The lot is still an offer, not spent. We can accept the fictional ready signal and commit it, or decline and use the ramp without losing the lot. We never force a stalled crossing.',choices:[['Accept the ready signal; commit one lot','ready'],['Decline the signal; keep the lot and use ramp','defer']]},
 'water-buddies':{target:'water-buddies',goal:'At the ramp board, confirm the two requested companion pairs.',speaker:'NELL ORIS',line:'Two people have asked for a companion. Confirm only the people they requested. The rest remain with staff until a crossing is arranged.',choices:[['Confirm both consenting pairs','confirmed']]},
 'water-ramp':{target:'water-ramp',goal:'Walk the actual accessible terrace ramp to its upper landing.',direct:'reached'},
 'water-terrace':{target:'water-terrace',goal:'Walk onto the terrace and confirm the reconciled fictional issue and accessible plan.',speaker:'ADA VENN / RADIO',line:'The plan and the allocation are recorded. Eleven received, seven still sheltered. The route is ready, but the final crossing has not begun.',choices:[['Confirm the reconciled plan','ready']]},
 'cross-guide-brief':{target:'cross-guide-brief',goal:'Walk to the marked dry terrace lane. Prepare the empty lantern carriage with your chosen support.',speaker:'NELL ORIS',line:'The seven wait with Cal in the sheltered gallery. This empty lantern carriage is only a rehearsal. Walk ahead within the marked lane; stop for the inspection marker, then continue. Nobody crosses today.',choices:[['Rehearse the ramp approach','ramp'],['Rehearse the lift approach','lift']]},
 'cross-guide':{target:'cross-guide',goal:'Guide the empty carriage to the dry terrace marker.',speaker:'NELL ORIS',line:'Confirm the empty support carriage reached its dry rehearsal marker.',choices:[['Confirm rehearsal with Ivo','guided-ivo'],['Confirm rehearsal with Tamsin','guided-tamsin']]},
 'cross-berth':{target:'cross-berth',goal:'As Ada, walk from the receiving room through the open vestibule. Reserve seven empty places without acknowledging any arrivals.',speaker:'ADA VENN',line:'Eleven have already been received. These seven marked places are empty. Reserve them for the group sheltering with Cal. No name is a receipt until someone is actually safe here.',choices:[['Reserve seven empty places','reserved']]},
 'cross-ready':{target:'cross-ready',goal:'Walk to the dry readiness board. Confirm the approach is prepared; keep the crossing closed.',speaker:'ADA VENN',line:'The rehearsal and the receiving readiness agree. Eleven received, seven sheltered; all previous issue and testimony decisions remain intact. The crossing has not begun.',choices:[['Confirm readiness; keep crossing closed','ready']]}
})
export const hasEffect=(state,id)=>state.effects.some(x=>x.id===id&&x.value===true)
export function endingForPledge(state){return hasEffect(state,'public-first')?'public':'crew'}
export function storyTarget(state){return state.status==='playing'?beatPresentation[state.beatId]?.target:null}
export const storyAnchors=Object.freeze({
 letter:[-3.7,0.03,5.5],ivo:[4.7,.03,-5.1],kit:[-6.6,.03,-3.1],volunteer:[-5.5,.03,-10],tamsin:[-3.7,.03,-10.8],
 radio:[4.05,.03,-10.8],press:[4.9,.03,-5.6],exit:[0,.03,-17.2],landing:[0,.03,-26.5],
 delegation:[0,.03,-39.5],sena:[-5,.03,-43.3],assembly:[0,.03,-48.5],partition:[4.7,.03,-53.5],
 roster:[-5,.03,-57.8],handoff:[3,.03,-57],spokesperson:[0,.03,-59.2],balcony:[0,.03,-63.1],
 'clinic-intake':[-3,.03,-63.3],employer:[4.7,.03,-62.6],worker:[-4.4,.03,-60.5],
 'clinic-board':[-5,.03,-57.8],pair:[3.7,.03,-55.8],
 'clinic-check':[0,1.03,-76], 'ivo-clinic':[4.3,1.03,-79.7],overlook:[0,1.03,-85.4],discovery:[0,1.03,-87.2],
 'dispatch-call':[0,.03,-101], 'empty-chair':[5.4,.03,-104.5], 'dispatch-notice':[-5.6,.03,-110.3], 'dispatch-log':[4.8,.03,-117.4], 'transcript-table':[-4.8,.03,-117],rusk:[4.7,.03,-123], 'medical-window':[0,.03,-125.3],
 'release-intake':[0,1.03,-74.7],'release-consent':[0,1.03,-79.2],'release-board':[0,1.03,-83.2],
 'receipt-review':[0,.03,-132.6],'family-reunion':[5.1,.03,-136.3], 'issue-call':[0,1.03,-84.2],'issue-register':[4.8,1.03,-86],
 'issue-operator':[12,1.03,-84.4],'issue-align':[15,1.03,-82.6],'issue-seal':[16.6,1.03,-82.6],'issue-display':[20.1,1.03,-86.1],'issue-choice':[20.1,1.03,-86.1],
 'signature-call':[20.1,1.03,-86.1],'lift-crossing':[26.1,1.03,-82.4],'ramp-crossing':[29.5,2.33,-87.35],
 'witness-listen':[36.4,2.33,-85.4],'signed-order':[39.15,2.33,-83.5],'admission-choice':[39.15,2.33,-83.5], 'ada-review':[-4.8,.03,-117],
 'six-sena-offer':[-12,1.03,-84.5],'six-omi-offer':[-15,1.03,-84.5],'six-group-choice':[-17.8,1.03,-84.5],'six-manifest':[-21,1.03,-84.5],'six-pier':[-30,1.03,-84.5],'six-receipt':[0,.03,-146.5],'six-roll-call':[0,.03,-149],
 'water-lamp':[-22.7,1.03,-92.8],'water-stripe':[-18.5,1.03,-95],'water-seven':[-19,1.03,-99.6],'water-allocation':[-19,1.03,-102.4],'water-restitution':[-17.1,1.03,-102.4],'water-route-choice':[-19,1.03,-104.1],'water-lift-check':[-15.8,1.03,-104.2],'water-buddies':[-22.25,1.03,-104.1],'water-ramp':[-22.25,2.33,-113.3],'water-terrace':[-19,2.33,-116], 'cross-guide-brief':[-21.2,2.33,-115.6],'cross-guide':[-15.4,2.33,-115.6],'cross-berth':[2.9,.03,-155.6],'cross-ready':[2.9,.03,-159]
})

// Resume near an authored interaction, never at the legacy spawn (outside
// the club). The controller still validates the physical capsule placement.
export function floodSpawn(state){
 const target=storyTarget(state)
 if(target==='cross-guide-brief'||target==='cross-guide')return [-21.2,2.33,-115.6]
 if(target==='cross-berth')return [0,.03,-148.7]
 if(!target&&state.chapterId==='c09-crossing')return [2.9,.03,-157.7]
 if(target==='water-lamp')return [-19.8,1.03,-84.5]
 if(target==='water-ramp')return [-22.25,2.33,-113.4]
 if(target==='water-terrace')return state.effects.some(e=>e.id==='water-lift-lot')?[-15.8,2.33,-113.4]:[-19,2.33,-114.7]
 if(!target&&state.chapterId==='c08-water')return [-19,2.33,-114.7]
 if(target==='six-sena-offer')return [-6.7,1.03,-84.5]
 if(target==='six-receipt')return [0,.03,-142.5]
 if(!target&&state.chapterId==='c07-six-seats')return [0,.03,-147.7]
 if(target==='signature-call')return [20.1,1.03,-84.8]
 if(target==='signed-order'||target==='admission-choice')return [39.15,2.33,-84.7]
 if(target==='ramp-crossing')return [29.5,2.33,-87.9]
 if(target==='witness-listen')return [35.8,2.33,-84.6]
 if(target==='ada-review')return [-4.8,.03,-115.7]
 if(!target&&state.chapterId==='c06-signature')return [4.7,.03,-121.7]
 if(target==='release-intake')return [0,1.03,-73.6]
 if(target==='receipt-review')return [0,.03,-131.5]
 if(target==='issue-call')return [0,1.03,-83.7]
 if(!target&&state.chapterId==='c05-issue')return [20.1,1.03,-84.8]
 if(target==='dispatch-call')return [0,.03,-102.35]
 if(!target&&state.chapterId==='c04-dispatch')return [0,.03,-124]
 if(!target&&state.chapterId==='c03-clinic')return [0,1.03,-86]
 if(!target&&state.chapterId==='c02-opening')return [0,.03,-62.1]
 if(!target||target==='letter')return [0,.03,4.7]
 const [x,y,z]=storyAnchors[target]
 return [x,y,Math.min(4.7,z+1.3)]
}

export function activeFloodActor(state){
 return state.status==='playing'?floodGraph.beat(state.beatId).actors[0]:['c06-signature','c07-six-seats','c09-crossing'].includes(state.chapterId)?'ada':state.chapterId==='c05-issue'?'nell':state.chapterId==='c04-dispatch'?'ada':state.chapterId==='c03-clinic'?'ivo':'nell'
}
export function endingForSpeaker(state){return hasEffect(state,'cal-floor')?'cal':'nell'}
export function occupancyCount(state){return state.effects.find(x=>x.id==='occupants-accounted')?.value??0}

export function endingForBoard(state){return hasEffect(state,'sena-board')?'sena':'nell'}
export function clinicCount(state){return state.effects.find(x=>x.id==='clinic-verified')?.value??0}
