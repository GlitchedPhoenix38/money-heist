import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import {createRequire} from 'node:module'
import {_electron as electron} from 'playwright-core'
import {extractAll,createPackage} from '@electron/asar'

const require=createRequire(import.meta.url),packaged=process.argv.includes('--packaged')
const tempRoot=await fs.realpath(os.tmpdir())
const sandbox=await fs.mkdtemp(path.join(tempRoot,'grand-heist-test-'))
let app
try{
 // Exercise the final production bundle and real custom protocol in an
 // isolated profile. The owner profile, window and saves are never opened.
 let appRoot=sandbox,exe=require('electron'),archive=null
 if(packaged){
  // Copy the actual portable binary and ASAR. Repack ONLY the disposable
  // copy with an isolated profile and hidden window; original package bytes
  // remain untouched and are checked separately by steam-package.mjs.
  const bundle=path.join(sandbox,'bundle')
  await fs.cp(path.resolve('desktop-dist','The Grand Heist-win32-x64'),bundle,{recursive:true})
  archive=path.join(bundle,'resources','app.asar')
  appRoot=path.join(sandbox,'app-copy');await fs.mkdir(appRoot)
  extractAll(archive,appRoot)
  exe=path.join(bundle,'The Grand Heist.exe')
 }else{
  await fs.cp('dist',path.join(appRoot,'dist'),{recursive:true})
  await fs.cp('desktop',path.join(appRoot,'desktop'),{recursive:true})
  await fs.writeFile(path.join(appRoot,'package.json'),JSON.stringify({name:'grand-heist-test',main:'desktop/main.cjs',version:'0.0.0'}))
 }
 const mainPath=path.join(appRoot,'desktop','main.cjs')
 let main=await fs.readFile(mainPath,'utf8')
 const profile="app.setPath('userData',path.join(app.getPath('appData'),'The Grand Heist'))"
 const show="win.once('ready-to-show',()=>{win.maximize();win.show()})"
 assert(main.includes(profile)&&main.includes(show))
 main=main.replace(profile,"app.setPath('userData',"+JSON.stringify(path.join(sandbox,'test-profile'))+')')
  .replace(show,"win.once('ready-to-show',()=>{})")
  .replace('webPreferences:{preload:','webPreferences:{backgroundThrottling:false,preload:')
 await fs.writeFile(mainPath,main)
 const preloadPath=path.join(appRoot,'desktop','preload.cjs')
 await fs.appendFile(preloadPath,"\ntry{if(!localStorage.getItem('meridian-settings'))localStorage.setItem('meridian-settings',JSON.stringify({quality:0,scale:.6,adaptive:0,shadow:0,density:0,volume:0}))}catch{}")
 if(archive)await createPackage(appRoot,archive)
 app=await electron.launch({executablePath:exe,args:packaged?[]:[appRoot],timeout:60000})
 const page=await app.firstWindow({timeout:60000});page.setDefaultTimeout(60000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text())}})
 const click=label=>page.getByRole('button',{name:label,exact:true}).evaluate(el=>el.click())
 await page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).waitFor()
 assert.equal(page.url(),'grandheist://game/index.html')
 assert.equal(await page.evaluate(()=>Boolean(window.grandHeistDesktop)),true)
 console.log('Native legacy menu ready')
 await click('The Flood Dividend (Preview)')
 await page.getByRole('button',{name:'Begin story',exact:true}).waitFor()
 await click('Begin story')
 await page.getByText('Checkpoint saved',{exact:true}).waitFor()
 assert.equal(await page.locator('.flood-ui').getAttribute('data-beat'),'claim')
 console.log('Native preview and persisted first checkpoint ready')
 await page.reload()
 await page.getByRole('button',{name:'Continue story',exact:true}).waitFor()
 await click('Continue story')
 assert.equal(await page.locator('.flood-ui').getAttribute('data-beat'),'claim')
 console.log('Native checkpoint reload ready')
 await page.keyboard.press('Escape');await page.getByRole('button',{name:'Return to legacy Meridian',exact:true}).waitFor()
 await click('Return to legacy Meridian')
 await page.getByRole('button',{name:'The Flood Dividend (Preview)',exact:true}).waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS isolated native Windows '+(packaged?'packaged executable':'Electron production protocol')+', desktop menu, persisted reload, keyboard pause and legacy return')
}finally{
 await app?.close().catch(()=>{})
 const resolved=await fs.realpath(sandbox).catch(()=>null)
 assert(resolved&&path.dirname(resolved)===tempRoot&&path.basename(resolved).startsWith('grand-heist-test-'))
 await fs.rm(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:250})
}
