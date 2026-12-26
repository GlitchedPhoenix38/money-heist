// Only the bundled game files can resolve under this stable, secure origin.
const path=require('node:path')
const SCHEME='grandheist', HOST='game', ENTRY=SCHEME+'://'+HOST+'/index.html'
function bundlePath(root,url){
 try{
  const parsed=new URL(url)
  if(parsed.protocol!==SCHEME+':'||parsed.hostname!==HOST||parsed.port||parsed.username||parsed.password)return null
  const decoded=decodeURIComponent(parsed.pathname)
  if(decoded.includes('\\')||decoded.includes('\0')||decoded.split('/').some(p=>p==='..'||p==='.'||p.includes(':')))return null
  const target=path.resolve(root,'.'+(decoded==='/'?'/index.html':decoded))
  const relative=path.relative(root,target)
  if(!relative||path.isAbsolute(relative)||relative==='..'||relative.startsWith('..'+path.sep))return null
  return target
 }catch{return null}
}
function gameOrigin(url){
 try{const parsed=new URL(url);return parsed.protocol===SCHEME+':'&&parsed.host===HOST&&!parsed.username&&!parsed.password}catch{return false}
}
module.exports={SCHEME,HOST,ENTRY,bundlePath,gameOrigin}
