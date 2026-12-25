import assert from 'node:assert/strict'
import * as T from 'three'
import {joystickVector} from '../src/ui/joystick.js'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
assert.deepEqual(joystickVector(0,0,40),{x:0,z:0,thumbX:0,thumbZ:0})
assert.equal(joystickVector(3,0,40).x,0)
assert.equal(joystickVector(100,0,40).x,1)
assert.equal(joystickVector(0,-40,40).z,-1)
const half=joystickVector(20,0,40);assert(half.x>0&&half.x<.5)
const diagonal=joystickVector(100,-100,40);assert(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-9)
assert.equal(Math.hypot(diagonal.thumbX,diagonal.thumbZ).toFixed(4),'40.0000')
assert.equal(joystickVector(NaN,1,40).x,0)
const phys=await physics()
try{
 phys.box(0,-.5,8,40,1,40)
 const hero=player(new T.Scene(),{root:new T.Group(),animate(){}},phys,{blob:new T.MeshBasicMaterial()})
 const audio={step(){}},keys=new Set()
 function distance(stick,key){
   hero.reset();if(key)keys.add(key)
   for(let i=0;i<90;i++)hero.update(1/90,keys,0,audio,null,stick)
   keys.clear();return hero.p.x
 }
 const slower=distance(half),full=distance({x:1,z:0}),keyboard=distance(null,'KeyD')
 assert(slower>0&&slower<full*.6);assert(Math.abs(full-keyboard)<.001)
 hero.reset();for(let i=0;i<90;i++)hero.update(1/90,keys,0,audio,null,{x:0,z:-1})
 assert(hero.p.z<8);const stopped=hero.p.z
 for(let i=0;i<90;i++)hero.update(1/90,keys,0,audio,null,{x:0,z:0})
 assert(stopped-hero.p.z<.4,'release settles instead of latched movement')
 console.log('PASS radial dead zone, normalized diagonal, actual Rapier analog movement and keyboard equivalence')
}finally{phys.dispose()}
