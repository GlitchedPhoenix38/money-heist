// One physical control owns one action until release. The simulation receives
// one press at the first owner and one release after the last owner leaves.
export function actionOwners(onPress, onRelease) {
  const byOwner = new Map()
  const counts = new Map()

  function press(owner, action, event) {
    if (byOwner.has(owner)) return
    byOwner.set(owner, action)
    const count = counts.get(action) || 0
    counts.set(action, count + 1)
    if (count === 0) onPress(action, event)
  }

  function release(owner, cancelled=false) {
    if (!byOwner.has(owner)) return
    const action = byOwner.get(owner)
    byOwner.delete(owner)
    const remaining = counts.get(action) - 1
    if (remaining) {
      counts.set(action, remaining)
    } else {
      counts.delete(action)
      onRelease(action,cancelled)
    }
  }

  function clear() {
    for (const owner of byOwner.keys()) release(owner,true)
  }

  return {press, release, clear}
}
