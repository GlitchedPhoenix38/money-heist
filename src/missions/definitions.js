import {dawn,films} from './dawn.js'
import {lanternEcho} from './lantern-echo.js'
import {silentVault} from './silent-vault.js'
import {phantomExpress} from './phantom-express.js'
import {masqueradeOperation} from './masquerade.js'
import {glassEmpireOperation} from './glass-empire.js'
import {belowMeridianOperation} from './below-meridian.js'
import {brokenAllegiance} from './broken-allegiance.js'
import {blackTideOperation} from './black-tide.js'
import {architectOperation} from './architect.js'
import {eclipseOperation} from './eclipse.js'
import {finalHeistOperation} from './final-heist.js'

export const gallery={
 floor:-4.5,points:[[-.62,-32],[1.68,-29],[-1.4,-27.4],[1.58,-34.3],[-1.76,-35.6]],
 clear:(x,z,r)=>Math.abs(x)<3.08-r&&z>-42+r&&z<-26.5-r
}

// The renderer's six presentation phases and shared gallery encounter remain
// stable. Definitions supply the route, cue text, actors, puzzles and staging.
export const dawnDefinition={
 ...dawn,films,
 menu:{number:'01',name:'CRIMSON DAWN',location:'Meridian',plan:[
   'Meet Vale and tune the light engine','Recover four fragments and the dawn core','Clear the echo swarm and reach the seal'
 ]},
 captions:{briefing:'The Lantern    /    Briefing',arrival:'Meridian Square    /    05:42',complication:'Gold Gallery    /    Echo swarm',finale:'Extraction    /    First light'},
 runtime:{
   spawn:[0,.032,10],lead:'vale',doorAfter:'vale',
   escort:{crew:'vale',objective:'atrium'},
   puzzles:{prism:'prism',tide:'rings'},timer:{start:'prism',end:'tide',bonus:'tempo'},
   encounters:{echo:{stage:gallery,angle:Math.PI,afterAngle:0}},
   phaseEntryFilms:{'echo-swarm':'complication'},
   actionPhase:4,finalPhase:5,finalObject:'seal',beaconAt:[0,-4.5,-38],
   skyline:[0,0,10],skylineShot:1
 }
}
export const echoDefinition=lanternEcho(gallery)
export const silentVaultDefinition=silentVault(gallery)
export const phantomExpressDefinition=phantomExpress(gallery)
export const masqueradeDefinition=masqueradeOperation()
export const glassEmpireDefinition=glassEmpireOperation()
export const belowMeridianDefinition=belowMeridianOperation()
export const brokenAllegianceDefinition=brokenAllegiance(gallery)
export const blackTideDefinition=blackTideOperation()
export const architectDefinition=architectOperation()
export const eclipseDefinition=eclipseOperation()
export const finalHeistDefinition=finalHeistOperation()
export const definitions=[dawnDefinition,echoDefinition,silentVaultDefinition,phantomExpressDefinition,masqueradeDefinition,glassEmpireDefinition,belowMeridianDefinition,brokenAllegianceDefinition,blackTideDefinition,architectDefinition,eclipseDefinition,finalHeistDefinition]
