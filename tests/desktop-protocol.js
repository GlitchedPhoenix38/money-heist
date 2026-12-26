import assert from 'node:assert/strict'
import path from 'node:path'
import {createRequire} from 'node:module'
const {bundlePath,gameOrigin,ENTRY}=createRequire(import.meta.url)('../desktop/protocol.cjs')
const root=path.resolve('dist')
assert.equal(bundlePath(root,ENTRY),path.join(root,'index.html'))
assert.equal(bundlePath(root,'grandheist://game/assets/file.glb'),path.join(root,'assets/file.glb'))
assert.equal(bundlePath(root,'grandheist://game/'),path.join(root,'index.html'))
for(const url of ['https://game/index.html','grandheist://evil/index.html','grandheist://x@y/index.html','grandheist://game:12/index.html','grandheist://game/%2e%2e%2fsecret','grandheist://game/%5c..%5csecret','grandheist://game/%00','grandheist://game/C%3A/secret','grandheist://game/%ZZ'])assert.equal(bundlePath(root,url),null,url)
assert(gameOrigin(ENTRY));assert(!gameOrigin('https://game/index.html'));assert(!gameOrigin('grandheist://game.evil/index.html'))
console.log('PASS isolated desktop origin and safe packaged asset paths')
