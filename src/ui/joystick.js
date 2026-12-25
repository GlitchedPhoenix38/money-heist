// Radial dead zone and bounded proportional movement, independent of DOM/device.
export function joystickVector(dx,dz,radius,deadZone=.16){
 if(![dx,dz,radius,deadZone].every(Number.isFinite)||radius<=0||deadZone<0||deadZone>=1)return {x:0,z:0,thumbX:0,thumbZ:0}
 const length=Math.hypot(dx,dz)
 if(length===0)return {x:0,z:0,thumbX:0,thumbZ:0}
 const raw=Math.min(1,length/radius)
 const magnitude=Math.max(0,(raw-deadZone)/(1-deadZone))
 return {x:dx/length*magnitude,z:dz/length*magnitude,thumbX:dx/length*raw*radius,thumbZ:dz/length*raw*radius}
}
