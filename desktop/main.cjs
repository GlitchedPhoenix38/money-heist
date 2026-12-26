const {app,BrowserWindow,protocol,net,session,ipcMain,dialog,Menu}=require('electron')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {SCHEME,ENTRY,bundlePath,gameOrigin}=require('./protocol.cjs')
const root=path.join(__dirname,'..','dist')
protocol.registerSchemesAsPrivileged([{scheme:SCHEME,privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true,stream:true,codeCache:true}}])
app.setName('The Grand Heist')
// A stable dedicated Electron profile survives updated executable paths.
// Never point this at a user's existing web/browser profile.
app.setPath('userData',path.join(app.getPath('appData'),'The Grand Heist'))
let win
const csp="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'"
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}})
 app.whenReady().then(async()=>{
  Menu.setApplicationMenu(null)
  await protocol.handle(SCHEME,request=>{
   const target=bundlePath(root,request.url)
   if(!target||request.method!=='GET')return new Response('Not found',{status:404})
   return net.fetch(pathToFileURL(target).href)
  })
  const s=session.defaultSession
  s.webRequest.onHeadersReceived({urls:[SCHEME+'://*/*']},(details,callback)=>{
   const headers={...details.responseHeaders,'Content-Security-Policy':[csp]}
   callback({responseHeaders:headers})
  })
  // This game needs only keyboard/mouse pointer lock and fullscreen.
  const allowed=(wc,permission,url)=>wc===win?.webContents&&gameOrigin(url)&&['pointerLock','fullscreen'].includes(permission)
  s.setPermissionCheckHandler((wc,permission,origin)=>allowed(wc,permission,origin))
  s.setPermissionRequestHandler((wc,permission,cb,detail)=>cb(allowed(wc,permission,detail.requestingUrl||wc.getURL())))
  s.on('will-download',event=>event.preventDefault())
  win=new BrowserWindow({title:'The Grand Heist',width:1440,height:900,minWidth:960,minHeight:540,backgroundColor:'#111520',show:false,autoHideMenuBar:true,
   webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,devTools:!app.isPackaged}})
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',(event,url)=>{if(url!==ENTRY)event.preventDefault()})
  win.webContents.on('will-redirect',(event,url)=>{if(url!==ENTRY)event.preventDefault()})
  win.webContents.on('will-attach-webview',event=>event.preventDefault())
  ipcMain.handle('grandheist:quit',event=>{
   if(event.sender!==win?.webContents||!gameOrigin(event.senderFrame?.url))return false
   app.quit();return true
  })
  win.once('ready-to-show',()=>{win.maximize();win.show()})
  win.on('closed',()=>{win=null})
  win.webContents.on('render-process-gone',(_event,details)=>{if(details.reason!=='clean-exit'&&win)dialog.showErrorBox('The Grand Heist','The game renderer stopped. Your saved progress remains on disk. Please relaunch the game.')})
  await win.loadURL(ENTRY)
 }).catch(err=>{dialog.showErrorBox('Unable to start The Grand Heist',String(err));app.quit()})
 app.on('window-all-closed',()=>app.quit())
}
