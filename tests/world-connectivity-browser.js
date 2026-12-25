// Full static-map route from the original player spawn. Actual environment
// builders, tour and Rapier/player controller run at fixed simulation ticks in
// Chromium; no WebGL render, NPC dynamics, real-time input or hardware claim.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:0,strictPort:true},plugins:[{
 name:'world-connectivity-fixture',
 configureServer(s){s.middlewares.use('/__world_connectivity',(_req,res)=>{
   res.setHeader('Content-Type','text/html')
   res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body></body>')
 })}
}]})
let browser
try{
 await server.listen()
 const args=['--mute-audio',...(process.env.PROFILE_SW==='1'?['--no-zygote']:[])]
 browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args}:{channel:'chrome',args})
 const page=await browser.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/__world_connectivity')
 const result=await page.evaluate(async()=>{
   const {Group,Scene}=await import('/node_modules/three/build/three.module.js')
   const {physics}=await import('/src/physics/world.js')
   const {builder}=await import('/src/environment/builder.js')
   const {city,vegetation}=await import('/src/environment/city.js')
   const {bank}=await import('/src/environment/bank.js')
   const {lantern}=await import('/src/environment/lantern.js')
   const {facility}=await import('/src/training/facility.js')
   const {meridian}=await import('/src/environment/meridian.js')
   const {asterCourt}=await import('/src/environment/aster.js')
   const {dawnwaterWalk}=await import('/src/environment/dawnwater.js')
   const {roseCourt}=await import('/src/environment/masquerade.js')
   const {glassEmpireTower}=await import('/src/environment/glass-empire.js')
   const {belowMeridianAnnex}=await import('/src/environment/below-meridian.js')
   const {copperWorks}=await import('/src/environment/workshop.js')
   const {tideTerminal}=await import('/src/environment/black-tide.js')
   const {architectAnnex}=await import('/src/environment/architect.js')
   const {eclipseAnnex}=await import('/src/environment/eclipse.js')
   const {player}=await import('/src/player/controller.js')
   const {tour}=await import('/src/interactions/tour.js')
   const {asterArea}=await import('/src/environment/aster-layout.js')
   const {dawnwaterArea}=await import('/src/environment/dawnwater-layout.js')
   const {glassEmpireArea}=await import('/src/environment/glass-empire-layout.js')
   const phys=await physics(),scene=new Scene(),b=builder(scene,phys)
   const audio={step(){},door(){},click(){}}
   const log=[]
   try{
     // Match the actual game static initialization order. No cast/controller
     // fixtures are added to the static world and no physics reset after spawn.
     vegetation(b.m);city(b)
     const panels=bank(b);lantern(b);facility(b);meridian(b);asterCourt(b);dawnwaterWalk(b);roseCourt(b);glassEmpireTower(b);belowMeridianAnnex(b);copperWorks(b);tideTerminal(b);architectAnnex(b);eclipseAnnex(b)
     b.finish()
     const hero=player(scene,{root:new Group(),animate(){}},phys,b.m)
     const exploration=tour(panels,audio),hud={place:{},goal:{},prompt:{}}
     const dt=1/90
     let ticks=0,walked=0
     function tick(keys,yaw){
       const before=hero.p.clone()
       hero.update(dt,keys,yaw,audio,null)
       exploration.update(dt,hero.p,hud)
       ticks++
       walked+=hero.p.distanceTo(before)
       if(hero.p.y<-.2||hero.p.y>(glassEmpireArea(hero.p)?3.1:.25))throw Error('unexpected floor at '+hero.p.toArray())
     }
     function go(x,z,label){
       const target=[x,z]
       for(let i=0;i<1900;i++){
         const dx=x-hero.p.x,dz=z-hero.p.z,distance=Math.hypot(dx,dz)
         if(distance<.21){
           for(let j=0;j<16;j++)tick(new Set(),0)
           if(Math.hypot(x-hero.p.x,z-hero.p.z)>.35)throw Error('waypoint overshoot '+label+' at '+hero.p.toArray())
           log.push({label,point:hero.p.toArray().map(n=>+n.toFixed(2)),ground:hero.ground})
           return
         }
         tick(new Set(distance<1.2?['KeyW','AltLeft']:['KeyW']),Math.atan2(-dx,-dz))
       }
       throw Error('route blocked at '+hero.p.toArray()+' while heading to '+target+' '+label)
     }
     function inspect(action,message,area){
       if(!hud.prompt.textContent.includes(action)||hud.place.textContent!==area)
         throw Error('unexpected inspection readiness: '+hud.place.textContent+' / '+hud.prompt.textContent)
       exploration.interact(hero.p);tick(new Set(),0)
       if(!hud.prompt.textContent.includes(message))throw Error('missing inspection message: '+hud.prompt.textContent)
       // Let the prior interaction response expire in active simulation time.
       for(let i=0;i<280;i++)tick(new Set(),0)
     }
     // One continuous static route, real terrain and authored obstacles.
     go(0,20,'south crossing')
     go(-30,20,'west avenue')
     go(-30,-5.4,'west print approach')
     go(-22,-5.4,'west print entrance')
     go(-22,-8.2,'original print room')
     inspect('Read the proof','A gap in the skyline','West Print Room')
     go(-22,-5.4,'leave print room')
     go(-30,-5.4,'west avenue return')
     go(-30,-18,'aster approach')
     go(-39.7,-18,'aster gate')
     if(asterArea(hero.p)!=='Aster Court')throw Error('missing Aster district')
     go(-41.25,-22.9,'courtyard almanac')
     inspect('Read the courtyard almanac','ASTER COURT','Aster Court')
     go(-41.25,-18,'courtyard aisle')
     go(-49.75,-18,'civic clock')
     inspect('Inspect the civic clock','HOUSE OF HOURS','House of Hours')
     go(-30,-18,'return through hall and west gate')
     go(-30,-2,'Copper Works approach')
     go(-41.5,-2,'Copper Works court')
     inspect('Inspect the workshop sign','COPPER WORKS','Copper Works · Court')
     go(-48.1,-2,'print sculpture')
     inspect('Inspect the abstract print sculpture','COPPER WORKS','Copper Works · Print Studio')
     go(-50.8,-2,'shared art study')
     inspect('Inspect the shared art study','COPPER WORKS','Copper Works · Print Studio')
     go(-30,-2,'leave Copper Works')
     go(-30,7.75,'Rose Court approach')
     go(-41.15,7.75,'Rose Court invitation')
     inspect('Read the reception invitation','ROSE COURT','Rose Court')
     go(-49.3,7.75,'Rose Salon masks')
     inspect('Inspect the ceremonial masks','ROSE SALON','Rose Salon')
     go(-49.4,12.8,'Rose Salon portrait')
     inspect('Inspect the framed portrait','ROSE SALON','Rose Salon')
     go(-49.3,7.75,'leave Rose Salon')
     go(-30,7.75,'leave Rose Court')
     go(-30,20,'west crossing')
     go(0,20,'Meridian square crossing')
     go(30,20,'east avenue')
     go(30,-5.4,'east tram approach')
     go(22,-5.4,'east tram entrance')
     go(22,-8.2,'original tram shelter')
     inspect('Read tram ledger','Plate 07','East Tram Shelter')
     go(22,-5.4,'leave tram room')
     go(30,-5.4,'east avenue return')
     go(30,-18,'Glass Empire approach')
     go(41.4,-18,'observatory model')
     inspect('Inspect the observatory model','GLASS EMPIRE','Glass Empire · Court')
     go(52.6,-18,'climb observatory stairs')
     if(hero.p.y<2.7)throw Error('upper gallery not reached')
     go(52.6,-21.6,'upper orrery')
     inspect('Inspect the upper orrery','GLASS EMPIRE','Glass Empire · Upper Gallery')
     go(52.6,-14.15,'upper panorama')
     inspect('Inspect the city panorama','GLASS EMPIRE','Glass Empire · Upper Gallery')
     go(52.6,-18,'return to stairs')
     go(30,-18,'descend observatory stairs')
     go(30,-2,'Tide Terminal approach')
     go(41.5,-2,'terminal memory board')
     inspect('Read the terminal memory board','TIDE TERMINAL','Tide Terminal · Court')
     go(45,-2,'tide beacon')
     inspect('Inspect the tide beacon','TIDE TERMINAL','Tide Terminal · Court')
     go(50.6,-1.15,'waterfront mosaic')
     inspect('Inspect the waterfront mosaic','TIDE TERMINAL','Tide Terminal · Quay')
     go(45,-2,'return from quay')
     go(30,-2,'leave Tide Terminal')
     go(30,7.75,'dawnwater approach')
     go(41.15,7.75,'dawnwater gate')
     if(dawnwaterArea(hero.p)!=='Dawnwater Walk')throw Error('missing Dawnwater district')
     go(41.15,4.45,'river mosaic')
     inspect('Read the river mosaic','DAWNWATER WALK','Dawnwater Walk')
     go(41.3,13.95,'garden path around basin')
     go(50.3,13.95,'glassleaf sculpture')
     inspect('Inspect the glassleaf sculpture','GLASSLEAF PAVILION','Glassleaf Pavilion')
     go(41.3,13.95,'leave pavilion')
     go(41.3,7.75,'return around basin')
     go(30,7.75,'return through east boundary')
     go(30,20,'east crossing')
     go(0,20,'square crossing')
     go(0,10,'original spawn')
     return {log,ticks,walked,notes:exploration.notes.count,ground:hero.ground}
   }finally{phys.dispose()}
 })
 assert(result.ground)
 assert.equal(result.notes,0)
 assert(result.walked>180)
 assert(result.log.every(p=>p.ground))
 assert.deepEqual(errors,[])
 console.log('PASS world connectivity — original spawn, existing print/tram rooms, six new surface districts, sixteen new inspections and return',JSON.stringify(result))
}finally{try{await browser?.close()}finally{await server.close()}}
