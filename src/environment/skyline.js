// Profiles are chosen from the tower's grid position. No calls to the city's
// seeded generator, so landscape, parked vehicles and vegetation remain stable.
export function skyline(b){
 const {box,m}=b
 const faces=[m.city,m.citySlate,m.cityCopper]
 function tower(x,z,w,h,d,index,detail=true){
   const style=Math.abs(index)%3
   const face=faces[style]
   const cap=Math.min(h*.17,w*.64)
   const top=h-cap
   box(face,x,top/2,z,w,top,d)
   box(m.black,x,top,z,w+.21,.33,d+.21)
   if(style===0){
     // A two-stage Art Deco setback with a narrow central lantern.
     box(face,x,top+cap*.28,z,w*.78,cap*.56,d*.78)
     box(m.facade,x,top+cap*.78,z,w*.46,cap*.44,d*.52)
     box(m.bronze,x,h,z,w*.47,.24,d*.53)
     if(detail){
       for(const a of [-1,1])box(m.bronze,x+a*w*.33,top*.56,z,w*.024,top*.94,d+.18)
     }
   }else if(style===1){
     // A glass crown crossed by a narrow service core.
     box(m.facade,x,top+cap*.42,z,w*.93,cap*.84,d*.93)
     box(m.black,x+w*.2,top+cap*.52,z,w*.18,cap*1.04,d*.79)
     box(m.steel,x,top+cap*.85,z,w*.96,.21,d*.96)
     if(detail)for(let j=1;j<4;j++)box(m.black,x,top*j/4,z,w+.16,.39,d+.16)
   }else{
     // Paired mechanical housings create an asymmetric silhouette.
     box(face,x-w*.14,top+cap*.5,z,w*.62,cap,d*.85)
     box(m.black,x+w*.28,top+cap*.23,z,w*.18,cap*.46,d*.58)
     if(detail)box(m.steel,x-w*.14,h+.13,z,w*.65,.26,d*.88)
   }
   if(index%4===0){
     box(m.black,x,h+1.86,z,.17,4.6,.17)
     box(m.red,x,h+4.21,z,.21,.19,.21)
   }
 }
 return tower
}
