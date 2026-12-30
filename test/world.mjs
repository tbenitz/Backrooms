import { strict as assert } from 'node:assert'
import { layout, gates, hub, dirs, N } from '../layout.mjs'
import { furnish, order, themeFor } from '../floors.mjs'
import { dress } from '../dress.mjs'

function reachable(w, sealed) {
  const queue = [gates[0]], seen = new Set(queue)
  for (const i of queue) {
    for (let j=0; j<4; j++) {
      if (!(w.links[i] >> j & 1)) continue
      const dest = i+dirs[j]
      assert(w.links[dest] >> ((j+2)%4) & 1)
      if (seen.has(dest) || sealed.has(dest)) continue
      seen.add(dest)
      queue.push(dest)
    }
  }
  return seen
}

assert.equal(new Set(order).size,16)
assert.deepEqual(order.slice(0,3),[0,6,7])
for (let n=0; n<160; n++) {
  const level=n%16
  const seed = Math.imul(n, 2654435761) >>> 0
  const w = furnish(dress(layout(seed,themeFor(level)), seed, level, 8), seed, level)
  const hidden = new Set()
  assert.equal(reachable(w, hidden).size, N*N)
  assert.equal(w.secrets.length,4)
  if(level===0){
    assert.equal(w.props.length,8)
    assert(w.heights.every(h=>Math.abs(h-2.7)<.01))
  }
  for (const t of w.secrets) {
    assert(t.depth>=24)
    assert.equal(t.entry+dirs[t.dir], t.trail.at(-1))
    assert.equal(w.steps.get(t.end), t)
    assert([2,3].includes(t.skip) || (t.skip===1 && level>=14))
    assert(level+t.skip<=Math.max(15,level+1))
    for (const i of t.trail) {
      assert(!hub(i) && !hidden.has(i))
      hidden.add(i)
    }
  }
  const floor = reachable(w, hidden)
  assert.equal(floor.size+hidden.size, N*N)
  assert(floor.has(w.exit))
  for (const s of w.secrets) assert(floor.has(s.entry))
  for (const p of w.props) {
    assert(floor.has(p.i))
    assert(!hub(p.i + dirs[p.j]))
    assert(!(w.links[p.i] >> p.j & 1))
  }
  for (const p of w.fixtures) {
    assert(floor.has(p.i))
    assert(!(w.links[p.i] >> p.j & 1))
  }
  assert(w.props.length>=8)
  assert.equal(w.theme,themeFor(level))
  assert(w.lamps.includes(2) && w.dark.includes(1))
}
console.log('160 floor layouts passed')
