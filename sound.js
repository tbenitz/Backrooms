// Everything, including the room's short, muffled echoes, lives in one graph.
// Loops survive a pause. Every one-shot owns its nodes until its source ends.
let ac, master, room, noise, hum, fan, pressure, wire
// Surface, dry-step level, reflection gain, decay, cutoff, mains, air, low bed.
const spaces = [
  [0,.34,.10,.19,1250,1.48,.87,.91], // offices
  [1,.30,.35,.57,3250,.24,1.5,.62], // pool
  [0,.31,.14,.30,1680,.44,.5,.73], // hotel
  [2,.37,.28,.53,2370,.62,1.4,1.12], // garage
  [3,.32,.30,.45,2940,.69,1.9,1.08], // plant
  [4,.39,.13,.24,1430,.28,.4,.86] // archive
  ,[0,.29,.12,.21,1300,1.12,.83,.68] // cubicle floor
  ,[4,.31,.18,.29,1850,.48,.64,.81] // boardroom
  ,[2,.34,.34,.57,2860,1.1,1.43,1.33] // station
  ,[2,.29,.25,.42,2680,.92,1.1,.93] // wash floor
  ,[2,.28,.16,.28,1900,.25,1.63,.51] // glasshouse
  ,[2,.32,.27,.46,2490,1.01,1.69,1.48] // cold store
  ,[2,.29,.22,.36,2360,.73,.8,.6] // ward
  ,[0,.29,.08,.16,1080,.34,.51,1.26] // cinema
  ,[2,.33,.19,.29,2170,1.11,1.04,.75] // shop
  ,[2,.32,.39,.55,1630,.03,.4,1.53] // stone

]
let theme=0, bank, loading, nextFoot=0, nextPursuer=0
let chaseBus, chasePan, chaseNext=0, chasing=false, pace=0
const layers=[], taps=[], lastClip=new Int8Array(5).fill(-1)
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
    const wet=gain(.1), feedback=gain(.19)
    room.connect(tap).connect(damp).connect(wet).connect(out).connect(limit)
    damp.connect(feedback).connect(tap)
    taps.push({wet,damp,feedback})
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
  // Fixed beds blend over a doorway transition. Pool hiss, distant boilers,
  // pipe resonance, transformer noise and the archive's slow beating tone.
  for(const [type,hz,pan] of [['triangle',179.9,.2],['noise',1810,-.28],['sine',92,.26],
    ['triangle',73.4,-.35],['triangle',166.8,.26],['sine',121.6,-.2]])
    layers.push(loop(type,hz,0,pan))
  chaseBus=gain(0); chasePan=ac.createStereoPanner()
  chaseBus.connect(chasePan).connect(room)
  for(const hz of [65.1,66.9,97.72]){
    const voice=source('triangle',hz)
    voice.connect(chaseBus); voice.start()
  }
  setAmbience(theme)
}
export function setAmbience(number) {
  theme=spaces[number]?number:0
  if(!ac)return
  const [,,amount,decay,cutoff]=spaces[theme]
  for(const {wet,damp,feedback} of taps){
    target(wet,amount,.42)
    target(feedback,decay,.39)
    damp.frequency.setTargetAtTime(cutoff,ac.currentTime,.5)
  }
  layers.forEach((g,i)=>target(g,i===[0,1,2,3,4,5,0,2,3,0,1,4,5,2,0,3][theme]?[.009,.038,.021,.022,.024,.014][i]:0,.5))
  eventIn=rnd(7,13)
  chordIn=2
  pursuit(0,0,false)
}
async function prepareFootsteps(){
  if(bank||loading)return
  loading=true
  try {
    const response=await fetch(new URL('./audio/steps.ogg',import.meta.url))
    if(!response.ok)throw Error(response.status)
    bank=await ac.decodeAudioData(await response.arrayBuffer())
  } catch(error) { console.warn('Footstep recordings unavailable',error) }
  finally { loading=false }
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
    pursuit(0,0,false)
    for(const v of voices) v.stop()
    ac.suspend().catch(()=>{})
    return
  }
  prepareFootsteps()
  loadEffects()
  ac.resume().catch(()=>{})
  target(master,.7,.07)
}
export function silenceEvents() {
  pursuit(0,0,false)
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
// No synthetic substitutes. One local bank holds six separate recordings
// per material. Buffer offsets and clip duration refer to unpitched samples.
function step(surface,volume,pan,speed,delay=0,cutoff=13000) {
  if(!bank || voices.size>=48)return
  const sample=ac.createBufferSource(), g=gain(volume), p=ac.createStereoPanner()
  const low=filter('lowpass',Math.min(cutoff,ac.sampleRate*.45),.71)
  const prev=lastClip[surface], clip=(prev+1+Math.floor(rnd(0,5)))%6
  lastClip[surface]=clip
  p.pan.value=pan
  sample.buffer=bank;sample.playbackRate.value=speed
  sample.connect(low).connect(g).connect(p).connect(room)
  voices.add(sample)
  sample.onended=()=>{
    sample.disconnect(); low.disconnect(); g.disconnect(); p.disconnect()
    voices.delete(sample)
  }
  sample.start(ac.currentTime+delay,(surface*6+clip)*.52,.5)
}
export function foot(running) {
  if(!audible||paused||ac.currentTime<nextFoot) return
  nextFoot=ac.currentTime+.16
  left=!left
  const [surface,v]=spaces[theme], level=v*rnd(.91,1.06)*(running?1.26:1)
  const pan=(left?-.14:.14)+rnd(-.025,.025), rate=(running?1.10:.98)*rnd(.94,1.05)
  step(surface,level,pan,rate)
  if(theme===2)step(4,level*.35,pan,rate*.93,.009,1820)
  if(theme===4)step(2,level*.44,pan,rate*.95,.013,2700)
}
export function pursuit(intensity,pan,stepped) {
  if(!ac||!chaseBus)return
  const t=ac.currentTime, value=audible&&!paused?Math.min(1,Math.max(0,intensity)):0
  if(value===0){
    if(chasing) target(chaseBus,0,.14)
    chasing=false
    return
  }
  pan=Math.min(1,Math.max(-1,pan))
  if(!chasing||t>=chaseNext){
    chasing=true;chaseNext=t+.06
    target(chaseBus,.037*value,.085)
    chasePan.pan.setTargetAtTime(pan,t,.06)
  }
  if(stepped&&t>=nextPursuer){
    if(theme===5||theme===13){
      nextPursuer=t+.29
      play('noise',theme===5?1410:370,215,.085*value,.76,.12,pan)
      return
    }
    nextPursuer=t+.145
    const cutoff=700+value*5000, amp=(.10+value*.39)*rnd(.95,1.05)
    step(spaces[theme][0],amp,pan,rnd(.62,.76),0,cutoff)
    // Asymmetrical, dragging gait to distinguish it from the player's.
    if(pace++%3===1)step(spaces[theme][0],amp*.42,pan,.53,.102,cutoff*.57)
  }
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
    case 'glimpse':
      play('noise',660,210,.031,1.32,.31,side,0,.68)
      play('sine',147,132,.018,1.71,.31,-side)
      eventIn=12;chordIn=4
      break
    case 'flicker':
      play('noise',3820,1300,.071,.08,.003,side)
      play('triangle',217,99,.037,.18,.006,side,.085)
      break
    case 'phone':
      for(const delay of [0,.16,.32,.48,1.22,1.38,1.54,1.70]){
        play('sine',996,982,.013,.48,.021,side,delay)
        play('sine',1374,1362,.008,.32,.022,side,delay+.058)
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
        step(spaces[theme][0],.16,p*(1-i*.4),rnd(.83,.92),i*.415,1740)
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
    const [,,,,,mains,air,rumble]=spaces[theme]
    target(hum,(.026-.021*darkness)*mains,.31)
    target(fan,(.078+.046*darkness)*air,.5)
    target(pressure,(.014+.058*darkness)*rumble,.83)
    target(wire,.001+.006*nearSecret,.34)
  }
  if(nearSecret>.24&&hintIn<=0) {
    hintIn=rnd(2.2,3.1)
    play('noise',1370,660,.039*nearSecret,1.8,.34,pan,0,.82)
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

// Dry mono effects use the same reflection network as the footsteps.
// The room determines the echo and the actor's position gives the pan.
const effects=new Map()
async function loadEffects(){
  for(const name of ['slam','snarl']){
    if(effects.has(name))continue
    effects.set(name,null)
    try{
      const r=await fetch(new URL('./audio/'+name+'.ogg',import.meta.url))
      if(!r.ok)throw Error(r.status)
      effects.set(name,await ac.decodeAudioData(await r.arrayBuffer()))
    }catch(e){effects.delete(name);console.warn('Effect unavailable',name,e)}
  }
}
function impact(name,volume,pan,rate){
  const buffer=effects.get(name)
  if(!buffer||voices.size>=45)return
  const sample=ac.createBufferSource(),g=gain(volume),p=ac.createStereoPanner()
  sample.buffer=buffer;sample.playbackRate.value=rate;p.pan.value=pan
  sample.connect(g).connect(p).connect(room)
  voices.add(sample)
  sample.onended=()=>{sample.disconnect();g.disconnect();p.disconnect();voices.delete(sample)}
  sample.start()
}
let lastHit=-1
export function startle(kind,pan){
  if(!audible||paused)return
  if(kind==='echo'){
    // A second walker takes two or three strides and stops.
    const n=Math.random()<.5?2:3
    for(let j=0;j<n;j++)step(spaces[theme][0],.29-.045*j,pan*(1-.34*j),rnd(.65,.86),.31*j,2100)
    return
  }
  if(kind==='scrape'){
    play('noise',rnd(830,1230),315,.125,.88,.13,pan,0,3.4)
    knock(pan,.68,.052)
    return
  }
  if(kind==='breath'){
    play('noise',580,1680,.086,1.25,.52,pan,.03,1.2)
    play('noise',840,330,.091,1.6,.23,pan*.74,.94,.84)
    return
  }
  if(kind==='step'){
    step(spaces[theme][0],rnd(.28,.4),pan,rnd(.64,.89),0,3800)
    return
  }
  if(kind==='rustle'){
    play('noise',2073,386,.105,.38,.056,pan,0,.74)
    target(hum,.002,.045);sampleIn=.37
    return
  }
  if(ac.currentTime-lastHit<.88)return
  lastHit=ac.currentTime;eventIn=rnd(6,10);chordIn=rnd(3,6)
  if(kind==='slam'){
    impact('slam',.6,pan,rnd(.67,1.06))
    knock(pan,.04,.116);knock(.58*pan,.31,.045)
  }else{
    const whisper=kind==='gasp'
    const rate=[.72,.53,.89,.61,.5,1.17,1.34,.56,.91,.69,1.12,.6,.73,.84,1.26,.54][theme]
    impact('snarl',whisper?.26:.47,pan,rate*rnd(.91,1.09)*(whisper?.8:1))
    play('noise',whisper?310:956,whisper?2170:151,.19,.93,whisper?.22:.017,pan,0,.57)
  }
  play('sine',112,36,.144,.96,.012,pan*.3)
}
