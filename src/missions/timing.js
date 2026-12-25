// Optional pressure never blocks the main objective. Only the actual timed
// end objective can claim the bonus while time remains.
export function claimTimedBonus(run,objective){
 const timer=run.def.runtime.timer
 return !!(timer&&run.current()===objective&&run.available(objective)&&objective.id===timer.end&&run.data.remaining>0&&run.emit('bonus',timer.bonus))
}
