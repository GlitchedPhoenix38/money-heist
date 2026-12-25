// Contextual hints appear only in the opening chapter and respect Guides.
const desktop={
 vale:'WASD to move · Mouse to look · E to speak',
 atrium:'Follow Vale to the doors · V asks Vale to wait',
 prism:'E opens Prism · Match the shapes in order',
 tide:'E opens the rings · The countdown is only a bonus',
 gallery:'Follow the marked stairs to the lower gallery',
 notes:'Approach a glowing memory · E collects it',
 sun:'E restores dawn · Echoes will appear next',
 echo:'F focuses · Mouse pulses · R recharges',
 seal:'Follow the gold marker to finish this chapter'
}
const touch={
 vale:'Joystick to move · Drag to look · Use to speak',
 atrium:'Follow Vale to the doors · Vale asks them to wait',
 prism:'Tap Use · Match the shapes in order',
 tide:'Tap Use · The countdown is only a bonus',
 gallery:'Follow the marked stairs to the lower gallery',
 notes:'Approach a glowing memory · Tap Use to collect',
 sun:'Tap Use to restore dawn · Echoes appear next',
 echo:'Use Focus, Aim, Pulse and Load',
 seal:'Follow the gold marker to finish this chapter'
}
export function openingHint(mission,id,coarse=false,guides=true){
 return mission==='crimson-dawn'&&guides?(coarse?touch:desktop)[id]??'':''
}
export function compactOpening(path){
 if(!Array.isArray(path)||path.length!==4)return path
 return [
   [5.5,path[0][1],path[0][2],path[0][3],'vale','Yesterday my father forgot the sunrise. Today the whole square did. The dream archive has caught the light.'],
   [6,path[3][1],path[3][2],path[3][3],'sable','Four fragments, one core. Rook promised the night shift a sunrise. Bring the dawn home, Wren.']
 ]
}
