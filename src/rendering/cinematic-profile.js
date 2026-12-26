// Effects budgets deliberately stay independent of gameplay simulation and save state.
// High/Ultra are PC effects tiers, not device heuristics. Low/Medium need no HDR targets.
const presets=Object.freeze([
 Object.freeze({reflection:0,reflectionLimit:0,bloom:0,bloomRadius:0,threshold:0,steps:0,grade:0}),
 Object.freeze({reflection:0,reflectionLimit:0,bloom:0,bloomRadius:0,threshold:0,steps:0,grade:0}),
 Object.freeze({reflection:.46,reflectionLimit:768,bloom:.24,bloomRadius:.36,threshold:1.3,steps:6,grade:.66}),
 Object.freeze({reflection:.72,reflectionLimit:1152,bloom:.34,bloomRadius:.46,threshold:1.24,steps:10,grade:.83})
])
export function cinematicProfile(quality,hdr=true){
 return presets[hdr&&Number.isInteger(quality)&&quality>=0&&quality<=3?quality:0]
}
export function reflectionSize(width,height,preset){
 const scale=Math.min(preset.reflection,preset.reflectionLimit/Math.max(1,width,height))
 return [Math.max(1,Math.floor(width*scale)),Math.max(1,Math.floor(height*scale))]
}
// One mirrored camera/target covers either authored highly polished floor, not
// a generic full-scene SSR trick. Reflection planes correspond to collision floor
// surfaces: main atrium marble (bank.js:32x16), lower gallery onyx (20x18).
export const surfaces=Object.freeze({
 atrium:Object.freeze({id:'atrium',center:[0,.001,-8],size:[31.996,15.996],strength:.44}),
 gallery:Object.freeze({id:'gallery',center:[0,-4.499,-35],size:[19.996,17.996],strength:.56})
})
export function reflectionRegion(camera,hall=false,menu=false){
 if(hall||menu||!camera)return null
 const {x,y,z}=camera
 if(Math.abs(x)<13&&y>-4.41&&y<-1.05&&z>-47&&z<-24)return surfaces.gallery
 if(Math.abs(x)<19&&y>.02&&y<7.2&&z>-21&&z<5)return surfaces.atrium
 return null
}
export function atmosphereRegion(camera,hall=false,menu=false){
 if(menu)return 'menu'
 if(hall)return 'hall'
 const {x,y,z}=camera
 if(Math.abs(x)<13&&y<.15&&z>-48&&z<-24)return 'gallery'
 if(Math.abs(x)<19&&z<6&&z>-27&&y<8)return 'atrium'
 return 'outdoors'
}
