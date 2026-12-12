export const crewData=[
 {id:'vale',name:'Vale',role:'The Coordinator',color:0x33384c,edge:0xffc164,mask:0xe2d4b9,
  path:[[9.94,11.42],[10.56,12.34]],yaw:2.36,
  line:'Wren. You found the Lantern. I picked this table because you can hear the whole square from here.',
  choices:[['Who else is here?','Lumen builds things. Rook gets us places. Sable notices what the rest of us miss. I make time for all three.'],['Why meet here?','My father sold coffee under this awning. Whenever he needed a decision, he took a walk around the block. Try it.']]},
 {id:'lumen',name:'Lumen',role:'The Technician',color:0x166269,edge:0x65fff1,mask:0x243849,
  path:[[11.68,12.35],[11.03,11.85]],yaw:3.05,
  line:'Please tell me you noticed the glowing tiles. I spent all night getting the chimes in tune.',
  choices:[['How do I play?','See the little stand by the tree? Copy the row of shapes from left to right. I call it Prism.'],['You compose music?','Badly. Fortunately, a triangle never complains when I make it sing the same note twice.']]},
 {id:'rook',name:'Rook',role:'The Driver',color:0x965628,edge:0xfde3b3,mask:0x322935,
  path:[[14.04,11.52],[14.46,12.37]],yaw:-2.25,
  line:'I know every street in Meridian and I still take the long way home. That skyline gets me every time.',
  choices:[['Favourite stretch?','The old tram bridge at sunrise. Windows on both sides light up like a second river.'],['What do you drive?','A coupe older than Lumen. Six shades of blue, depending on which door you open.']]},
 {id:'sable',name:'Sable',role:'The Specialist',color:0x543a68,edge:0xff91bf,mask:0x928697,
  path:[[13.92,9.36],[13.11,9.05]],yaw:-.88,
  line:'There’s a gold seam running through the marble in the atrium. They built an entire room around a crack.',
  choices:[['You study architecture?','Restoration. I like leaving just enough of the old work visible to tell a story.'],['What should I look for?','Down in the gallery, the old seal echoes the roofline. Stand in the middle and look up.']]}
]
export const prism={x:9.36,y:0,z:8.86}
export function roster(){
 const people=crewData.map((d,i)=>({...d,crew:true,kind:'crew',width:[1,.86,1.09,.91][i],height:[1,.91,1.035,.956][i],style:i}))
 function add(id,name,kind,role,path,yaw,line,action='idle',tier=0,y=0){
  people.push({id,name,kind,role,path,yaw,line,action,tier,y})
 }
 add('dawn','Dawn','public','Commuter',[[2.35,6.05],[6.38,6.03],[11.3,5.98],[17.3,5.92]],1.57,'I catch the early tram just to have the square to myself.')
 add('ellis','Ellis','public','Illustrator',[[-3.14,5.78],[-5.53,5.8],[-11.87,5.82]],-1.57,'The light changes so fast here. I’m on my third sketch.')
 add('inez','Inez','public','Visitor',[[-3.53,8.63]],1.25,'We used to come here after school for the street concerts.','talk')
 add('kit','Kit','public','Visitor',[[-2.46,8.82]],-1.72,'The musicians usually set up across the street.','talk',1)
 add('ray','Ray','public','Commuter',[[-8,7.31]],0,'Five minutes until my bus. Plenty of time.','sit',1)
 add('tom','Tom','public','Pedestrian',[[-17.9,11.65],[-9.9,11.65],[-3,11.71]],1.57,'The river walk is lovely this time of year.','idle',1)
 add('bea','Bea','public','Pedestrian',[[18.2,11],[18.2,1],[18.2,-14]],3.14,'I walk this block every morning.','idle',2)
 add('ori','Ori','public','Commuter',[[-19,-11],[-19,9]],0,'I wish the café stayed open later.','idle',2)
 add('erin','Erin','guard','Square steward',[[3.58,2.28],[6.25,2.4],[11.22,2.45]],-.9,'Good afternoon. If you’re here for the exhibition, the stairs are straight through the lobby.')
 add('sol','Sol','guard','Atrium steward',[[-2.48,-5.36],[-2.42,-8.85]],.26,'Welcome to Meridian. My favourite piece is the founder’s seal downstairs.')
 add('mei','Mei','desk','Reception',[[4.43,-12.46]],0,'Welcome. You’ll find the gold collection down the central staircase.','talk')
 add('rafe','Rafe','desk','Reception',[[-4.35,-12.49]],0,'The west offices are just beyond my desk.','talk',1)
 add('asha','Asha','public','Visitor',[[2.19,-4.68],[2.03,-8.36]],3.14,'I’m meeting my sister for lunch.')
 add('kai','Kai','public','Visitor',[[4.1,-7.71]],1.64,'That chandelier looks like a stack of wedding rings.','talk',1)
 add('lee','Lee','public','Visitor',[[5.15,-7.72]],-1.57,'It took them three days to hang it.','talk',1)
 add('ren','Ren','public','Visitor',[[-11,-4.07]],3.14,'I’m waiting for my appointment.','sit')
 add('anya','Anya','public','Visitor',[[10.6,-8.99]],0,'It’s so much quieter in here.','sit',2)
 add('jules','Jules','office','Analyst',[[-10.45,-18]],-Math.PI/2,'I’m working on the city arts budget.','work')
 add('otto','Otto','office','Archivist',[[13.55,-16.68]],-Math.PI/2,'We’re putting together a new exhibit on the city’s first trams.','work',1)
 add('pat','Pat','maintenance','Maintenance',[[-11.4,-25.61],[-13.83,-25.61]],0,'The old lifts are getting a polish today.')
 add('iris','Iris','office','Curator',[[4.63,-16.17],[4.65,-24.98]],3.14,'The gallery opens early on weekends.','idle',1)
 add('luz','Luz','public','Gallery visitor',[[-1.96,-29.76],[-2,-38.78]],3.14,'All those tiny names on the old notes were drawn by hand.','idle',1,-4.5)
 add('drew','Drew','maintenance','Maintenance',[[11.11,-24.8],[13.53,-24.8]],0,'The air in storage is always a little cooler.','idle',2)
 return people.map((p,i)=>({tier:0,y:0,seed:Math.random()*15,action:'idle',style:i*3+Math.floor(Math.random()*3),height:.9+Math.random()*.09,width:.84+Math.random()*.17,...p}))
}