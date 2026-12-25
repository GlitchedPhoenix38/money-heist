// Read-only callback selection from the already validated campaign choice map.
export function decisionLine(objective,value){return objective.choiceLines?.[value]??objective.line}
export function missionFilmName(run,name){
 const def=run.def,spec=def.runtime?.choiceFinale
 if(name==='finale'&&spec){
   const value=run.choices[spec.objective],variant=Object.hasOwn(spec.films,value)?spec.films[value]:null
   if(variant&&Array.isArray(def.films?.[variant])&&def.films[variant].length)return variant
 }
 return name
}

export function missionFilmFrames(run,name){return run.def.films[missionFilmName(run,name)]}
export function missionFilmCaption(run,name){return run.def.captions[missionFilmName(run,name)]??run.def.captions[name]??name}
