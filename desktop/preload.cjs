const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('grandHeistDesktop',Object.freeze({
 quit:()=>ipcRenderer.invoke('grandheist:quit')
}))
