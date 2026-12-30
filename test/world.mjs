import { strict as assert } from 'node:assert'
import { layout, gates, hub, dirs, N } from '../layout.mjs'
import { furnish } from '../floors.mjs'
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

for (let n=0; n<100; n++) {
  const seed = Math.imul(n, 2654435761) >>> 0
  const w = furnish(dress(layout(seed), seed, n, 8), seed, n)
  const hidden = new Set()
  assert.equal(reachable(w, hidden).size, N*N)
  assert(w.secrets.length >= 4)
  for (const t of w.secrets) {
    assert.equal(t.entry+dirs[t.dir], t.trail.at(-1))
    assert.equal(w.steps.get(t.end), t)
    assert([2,3].includes(t.skip))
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
  assert.equal(w.theme,n%6)
  assert(w.lamps.includes(2) && w.dark.includes(1))
}
console.log('100 floor layouts passed')
