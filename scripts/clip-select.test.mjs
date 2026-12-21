import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {search,trim} from './clip-select.mjs';

test('rank neighboring cues above partial hits and suppress overlap',()=>{
  const s = '1\r\n00:00:01,000 --> 00:00:04,000\r\nport\r\n\r\n2\r\n01:00:02,500 --> 01:00:04,000\r\nPort\r\n\r\n3\r\n01:00:04,000 --> 01:00:05,000\r\nfees rose.';
  const hits = search(s,'PORT fees');
  assert.deepEqual(hits.map(h=>h.start),[3602.5,1]);
  assert.equal(hits[0].end,3605);
  assert.equal(hits[1].reviewFrom,0);
  assert.equal(search(s,'sport').length,0);
});
test('VTT cue settings, speaker, Unicode and invalid input',()=>{
  const v='WEBVTT\n\n00:03.100 --> 00:05.000 align:start\n<v Guest>پاکستان</v>';
  assert.equal(search(v,'پاکستان')[0].text,'Guest: پاکستان');
  assert.throws(()=>search('untimed','word'));
  assert.throws(()=>trim('missing',0,-1,30,'clip.mp4'));
});
test('trim a non-keyframe start, retain audio and protect earlier work',()=>{
  const dir=mkdtempSync(join(tmpdir(),'select-'));
  try {
    const input=join(dir,'test.mp4'), output=join(dir,'one.mp4'), bad=join(dir,'two.mp4');
    execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=size=160x90:rate=24:duration=4',
      '-f','lavfi','-i','sine=duration=4','-c:v','libx264','-c:a','aac',input]);
    assert.equal(trim(input,0.25,30,30,join(dir,'fraction.mp4')).frames,30);
    const cut=trim(input,0.75,60,30,output);
    assert.ok(cut.streams.some(s=>s.codec_type==='audio' && Math.abs(Number(s.duration)-2)<0.04));
    assert.throws(()=>trim(input,1,30,30,output),/EEXIST/);
    assert.throws(()=>trim(input,3,60,30,bad),/Frame count/);
    assert.ok(!existsSync(bad));
  } finally {rmSync(dir,{recursive:true,force:true});}
});
