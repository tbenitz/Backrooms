import {layout} from './layout.mjs?v=5'
import {dress} from './dress.mjs?v=5'
import {furnish,themeFor} from './floors.mjs?v=5'
import {prepare} from './architecture.js?v=5'
import {field,spill} from './light.js?v=5'

export function stage(seed,level){
 return prepare(furnish(dress(layout(seed,themeFor(level)),seed,level,8),seed,level))
}

// The preview worker owns a private copy of both light maps. Transfer typed
// mesh arrays without cloning and keep only the requested landing in memory.
if(typeof document==='undefined'&&typeof self!=='undefined'){
 self.onmessage=({data})=>{
   const {level,seed}=data
   const room=stage(seed,level)
   const low=field.image.data.slice(),reflected=spill.image.data.slice()
   const buffers=[low.buffer,reflected.buffer]
   for(const {p,uv} of room.chunks.values())buffers.push(p.buffer,uv.buffer)
   self.postMessage({seed,level,room,low,reflected},buffers)
 }
}
