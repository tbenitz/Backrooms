// Everything, including the room's short, muffled echoes, lives in one graph.
// Loops survive a pause. Every one-shot owns its nodes until its source ends.
let ac, master, room, noise, hum, fan, pressure, wire
let audible = false, paused = true, left = false, inDark = false
let eventIn = 8, chordIn = 3, hintIn = 0, sampleIn = 0, chord = 0, last = -1
const voices = new Set(), cooldown = new Map()
const rnd = (a,b) => a + (b-a)*Math.random()
const gain = value => { const g = ac.createGain(); g.gain.value = value; return g }
const target = (g,v,time) => g.gain.setTargetAtTime(v,ac.currentTime,time)
function filter(type,hz,q) {
  const f = ac.createBiquadFilter()
  f.type = type; f.frequency.value = hz; f.Q.value = q
  return f
}
function source(type,hz) {
  if(type === 'noise') {
    const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; return s
  }
  const s = ac.createOscillator(); s.type = type; s.frequency.value = hz; return s
}
function build() {
  ac = new AudioContext()
  noise = ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
  const data = noise.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i] = rnd(-1,1)
  room = gain(1); master = gain(0)
  const limit = ac.createDynamicsCompressor()
  limit.threshold.value = -14; limit.knee.value = 8; limit.ratio.value = 14
  limit.attack.value = .004; limit.release.value = .24
  room.connect(filter('highpass',38,.707)).connect(limit).connect(master).connect(ac.destination)
  for(const [sec,pan] of [[.113,-.7],[.187,.65]]) {
    const tap = ac.createDelay(.25), damp = filter('lowpass',1380,.6)
    tap.delayTime.value = sec
    const out = ac.createStereoPanner(); out.pan.value = pan
    room.connect(tap).connect(damp).connect(gain(.21)).connect(out).connect(limit)
    damp.connect(gain(.31)).connect(tap)
  }
  // A pair of nearly matched ballasts beats slowly against the air handler.
  function loop(type,hz,vol,pan) {
    const s = source(type,hz), g = gain(vol), p = ac.createStereoPanner()
    p.pan.value = pan
    if(type==='noise') s.connect(filter('lowpass',hz,.55)).connect(g)
    else s.connect(g)
    g.connect(p).connect(room); s.start()
    return g
  }
  hum = loop('triangle',119.84,.028,-.28)
  loop('sine',120.37,.016,.28)
  loop('sine',239.9,.005,.15)
  fan = loop('noise',930,.09,.1)
  pressure = loop('sine',54.9,0,-.12)
  wire = loop('sine',329.1,0,.25)
}
export function startSound(on) {
  if(!ac && on) {
    try { build() } catch { ac?.close(); ac = undefined; return }
  }
  if(!ac) return
  paused = false; audible = !!on
  if(!on) {
    master.gain.cancelScheduledValues(ac.currentTime)
    master.gain.value = 0
    for(const v of voices) v.stop()
    ac.suspend().catch(()=>{})
    return
  }
  ac.resume().catch(()=>{})
  target(master,.7,.07)
}
export function silenceEvents() {
  for(const v of voices)v.stop()
  eventIn=rnd(7,14); chordIn=2
}
export function pauseSound() {
  paused = true
  ac?.suspend().catch(()=>{})
}

// Pitch glides for pitched sounds, moving bandpass center for foley.
function play(type,hz,end,amp,len,attack,pan=0,offset=0,q=1.6) {
  if(voices.size>=44) return
  const t = ac.currentTime + offset, s = source(type,hz)
  const g = gain(0), p = ac.createStereoPanner()
  p.pan.value = pan
  let pitch = s.frequency, f
  if(type==='noise') {
    f = filter('bandpass',hz,q); pitch = f.frequency
    s.connect(f).connect(g)
  } else s.connect(g)
  pitch.setValueAtTime(hz,t); pitch.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(amp,t+attack)
  g.gain.exponentialRampToValueAtTime(.00002,t+len)
  g.connect(p).connect(room)
  voices.add(s)
  s.onended = () => {
    s.disconnect(); f?.disconnect(); g.disconnect(); p.disconnect(); voices.delete(s)
  }
  if(f) s.start(t,rnd(0,3))
  else s.start(t)
  s.stop(t+len+.01)
}
export function foot(running) {
  if(!audible||paused) return
  left=!left
  const pan = left ? -.18 : .18, v = running?1.35:1
  play('noise',rnd(1200,1700),340,.11*v,.31,.035,pan,.018,.8)
  play('sine',rnd(105,127),47,.054*v,.20,.012,pan)
}
function knock(pan,at,vol) {
  play('triangle',rnd(192,209),135,vol,.37,.003,pan,at)
  play('noise',1420,385,vol*.9,.15,.004,pan,at,1)
}
export function cue(name) {
  if(!audible||paused) return
  const t = ac.currentTime
  if(t < (cooldown.get(name) || 0)) return
  cooldown.set(name,t+({phone:8,flicker:.55,sting:3}[name]||.55))
  const side = Math.random()>.5?.72:-.72
  switch(name) {
    case 'secret':
      knock(0,0,.082)
      play('noise',260,780,.26,1.65,.32,-.2,.11,.6)
      play('triangle',96,41,.15,1.86,.48,.1,.12)
      knock(-.19,1.11,.11)
      break
    case 'level':
      play('sine',152,39,.18,2.6,.12)
      play('noise',2180,150,.10,1.73,.15)
      play('sine',415.3,409,.05,3,.008,0,.44)
      eventIn=rnd(6,11); chordIn=1.2
      break
    case 'sting':
      // A buckling cabinet, a split metal shriek, then the bass tail.
      play('noise',1340,96,.26,1.4,.014,side,.0,.62)
      play('triangle',167,43,.19,2.7,.026)
      play('triangle',714,285,.061,1.18,.011,-side,.025)
      play('sine',733,294,.057,1.33,.034,side,.04)
      knock(0,.135,.088)
      eventIn=12; chordIn=6
      break
    case 'flicker':
      play('noise',3820,1300,.071,.08,.003,side)
      play('triangle',217,99,.037,.18,.006,side,.085)
      break
    case 'phone':
      for(const delay of [0,.16,.32,.48,1.22,1.38,1.54,1.70]){
        play('sine',996,982,.029,.48,.004,side,delay)
        play('sine',1374,1362,.014,.32,.003,side,delay+.058)
      }
      break
  }
}
function incident() {
  const p = Math.random()>.5?.8:-.8
  // Never repeat the last incident.
  last = (last+1+Math.floor(rnd(0,4)))%5
  switch(last){
    case 0: // knocks from inside the wall
      for(const delay of [0,.26,.94]) knock(p,delay,rnd(.039,.074))
      break
    case 1: // a file drawer dragged past an opening
      play('noise',1890,380,.14,2.7,.71,p,0,4)
      play('sine',493,269,.018,2.9,.78,p,.12)
      knock(p,1.91,.052)
      break
    case 2: // a second gait crosses the next room
      for(let i=0;i<6;i++){
        play('noise',950,330,.085,.33,.05,p*(1-i*.4),i*.415,.65)
        play('sine',110,54,.029,.19,.013,p*(1-i*.4),i*.415)
      }
      break
    case 3:
      cue('phone')
      break
    case 4: // air sucked through a register
      play('noise',570,1730,.135,3.2,1.48,p,0,2)
      play('noise',2040,465,.072,2.8,.46,-p,1.53,1)
      break
  }
}
export function updateSound(dt,darkness,nearSecret,scares,pan=0) {
  if(!audible||paused) return
  sampleIn-=dt; hintIn-=dt
  if(sampleIn<=0) {
    sampleIn=.12
    target(hum,.026-.021*darkness,.24)
    target(fan,.078+.046*darkness,.5)
    target(pressure,.014+.058*darkness,.83)
    target(wire,.001+.019*nearSecret,.34)
  }
  if(nearSecret>.24&&hintIn<=0) {
    hintIn=2.4-1.4*nearSecret
    play('sine',660,628,.023*nearSecret,1.12,.014,pan)
    play('sine',493,486,.016*nearSecret,.72,.02,pan*.7,.2)
  }
  if(!scares) { inDark=false; return }
  if(!inDark && darkness>.62) {
    inDark=true; chordIn=Math.min(chordIn,.36); eventIn=Math.min(eventIn,2.1)
  } else if(darkness<.36) inDark=false
  eventIn-=dt*(1+.35*darkness); chordIn-=dt
  if(eventIn<=0){ incident(); eventIn=rnd(13,28) }
  if(chordIn<=0) {
    // Loosely tuned tape loops. The upper register slides out of tune in shadow.
    const hz=[110,116.54,82.41,103.83,110,77.78][chord++%6], a=.017+darkness*.033
    play('triangle',hz,hz*.981,a,11,2.4,-.4)
    play('sine',hz*1.498,hz*1.512,a*.67,9,3.1,.37,.64)
    play('sine',hz*2.006,hz*(2+.11*darkness),a*.45,10,3.7,.53,1.06)
    chordIn=rnd(7,11)-darkness*2.5
  }
}
