import test from 'node:test';
import assert from 'node:assert/strict';
import {createScene,frames,fps,bpm,cue,boundaries} from './scene.mjs';
test('exact 15-second, 144 BPM clock and aligned scene boundaries',()=>{
 assert.equal(frames/fps,15);assert.equal(fps*60/bpm,25);assert.equal(cue(750),30);
 assert.ok(boundaries.every(f=>f%25===0));
});
test('opaque, deterministic direct-frame rendering around each cut',()=>{
 const s=createScene(135);
 for(const b of boundaries.slice(1,-1)){
  for(const f of [b-1,b,b+1]){
   const canvas=s.render(f);let d=Buffer.from(canvas.data());s.render(23);
   assert.deepEqual(Buffer.from(s.render(f).data()),d);
   for(let i=3;i<d.length;i+=4)assert.equal(d[i],255);
  }
 }
});
