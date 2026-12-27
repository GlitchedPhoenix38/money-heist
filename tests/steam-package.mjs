import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import {extractFile,listPackage} from '@electron/asar'
const folder=path.resolve(process.argv[2]??'desktop-dist/The Grand Heist-win32-x64')
const archive=path.join(folder,'resources','app.asar')
const executable=await fs.readFile(path.join(folder,'The Grand Heist.exe'))
assert.equal(executable.subarray(0,2).toString(),'MZ')
const pe=executable.readUInt32LE(0x3c)
assert.equal(executable.subarray(pe,pe+4).toString('hex'),'50450000')
assert.equal(executable.readUInt16LE(pe+4),0x8664,'Windows x64 PE executable')
for(const file of ['ffmpeg.dll','d3dcompiler_47.dll','dxcompiler.dll','icudtl.dat','resources.pak','v8_context_snapshot.bin','LICENSE','LICENSES.chromium.html'])assert((await fs.stat(path.join(folder,file))).size>0,file)
const files=listPackage(archive).map(p=>p.replace(/^[\\/]/,'').replaceAll('\\','/'))
for(const name of ['desktop/main.cjs','desktop/preload.cjs','desktop/protocol.cjs','package.json','ASSET_LICENSES.md','licenses/three.txt','licenses/rapier.txt','licenses/pixelfx-license.txt'])assert(files.includes(name),name)
assert.equal(JSON.parse(extractFile(archive,'package.json').toString()).main,'desktop/main.cjs')
async function walk(root,dir=''){
 const entries=await fs.readdir(path.join(root,dir),{withFileTypes:true})
 for(const entry of entries){
  const name=path.join(dir,entry.name)
  if(entry.isDirectory())await walk(root,name)
  else{
   const packaged=root+'/'+name.replaceAll('\\','/')
   assert(files.includes(packaged),'missing '+packaged)
   assert.deepEqual(extractFile(archive,path.join(root,name)),await fs.readFile(path.join(root,name)),packaged+' bytes differ')
  }
 }
}
await walk('dist')
await walk('desktop')
assert(!files.some(p=>/(?:^|\/)(?:\.git|node_modules|\.env(?:\.|$)|tests)(?:\/|$)/.test(p)),'unexpected source, test or sensitive directory')
console.log('PASS Windows x64 PE, bundled runtime, ASAR entrypoints, licenses and byte-identical desktop entry and complete production assets')
