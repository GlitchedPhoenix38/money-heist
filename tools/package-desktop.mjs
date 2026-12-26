import fs from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {packager} from '@electron/packager'
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url))),stage=path.join(root,'.cache','desktop-stage')
const platform=process.argv.includes('--linux')?'linux':'win32'
const pkg=JSON.parse(await fs.readFile(path.join(root,'package.json'),'utf8'))
await fs.rm(stage,{recursive:true,force:true})
await fs.mkdir(stage,{recursive:true})
await fs.cp(path.join(root,'dist'),path.join(stage,'dist'),{recursive:true})
await fs.cp(path.join(root,'desktop'),path.join(stage,'desktop'),{recursive:true})
await fs.copyFile(path.join(root,'ASSET_LICENSES.md'),path.join(stage,'ASSET_LICENSES.md'))
await fs.mkdir(path.join(stage,'licenses'),{recursive:true})
for(const [name,file] of [['three','node_modules/three/LICENSE'],['rapier','node_modules/@dimforge/rapier3d-compat/LICENSE'],['pixelfx','src/vendor/pixelfx/NOTICE.md'],['pixelfx-license','src/vendor/pixelfx/LICENSE']]){
 try{await fs.copyFile(path.join(root,file),path.join(stage,'licenses',name+'.txt'))}catch(err){if(err.code!=='ENOENT')throw err;console.warn('License file not found:',file)}
}
await fs.writeFile(path.join(stage,'package.json'),JSON.stringify({name:pkg.name,productName:'The Grand Heist',version:pkg.version,main:'desktop/main.cjs',description:'The Grand Heist standalone PC game',author:'The Grand Heist developers',private:true},null,2))
const result=await packager({dir:stage,name:'The Grand Heist',executableName:'The Grand Heist',platform,arch:'x64',electronVersion:pkg.devDependencies.electron,out:path.join(root,'desktop-dist'),overwrite:true,asar:true,prune:false})
console.log('Desktop package:',result)
