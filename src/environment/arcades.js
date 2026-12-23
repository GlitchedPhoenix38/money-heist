// The pavement stays continuous through both entrances.
export function arcades({box,solid,sign,m}){
 for(const side of [-1,1]){
   const x=22*side,west=side<0
   const trim=west?m.wood:m.steel
   solid(m.onyx,x,1.65,-10,3.6,3.3,.2)
   solid(trim,x,3.38,-8,3.8,.16,4.4)
   for(const edge of [-1,1]){
     solid(trim,x+edge*1.71,1.65,-9,.18,3.3,2)
     solid(m.onyx,x+edge*1.71,1.65,-6.25,.18,3.3,.18)
   }
   box(m.black,x,2.92,-6.22,3.6,.73,.18)
   sign(west?'WEST   /   PRINT ROOM':'EAST   /   TRAM 07',x,2.93,-6.119,3.05,.31)
   box(m.ivory,x,1.65,-9.86,2.94,2.15,.06)
   if(west){
     // A set of movable type blocks forms the river skyline in negative.
     for(let i=-5;i<=5;i++){
       const height=.5+Math.cos(i*2)**2*.95
       box(i===1?m.bronze:m.onyx,x+i*.246,.8+height/2,-9.8,.21,height,.05)
     }
   }else{
     for(let i=-1;i<=1;i++){
       box(m.onyx,x,1.65+i*.5,-9.8,2.54,.045,.04)
       for(let j=-2;j<=2;j++)box(m.bronze,x+j*.52+i*.08,1.65+i*.5,-9.76,.13,.17,.05)
     }
   }
 }
}
