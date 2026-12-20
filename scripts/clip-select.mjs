// Offline transcript scouting and non-destructive, constant-rate review cuts.
import {readFileSync, mkdtempSync, rmSync, linkSync} from 'node:fs';
import {resolve, dirname, extname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const words = s => s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
function seconds(s) {
  return s.replace(',', '.').split(':').reduce((a,b) => a*60 + Number(b), 0);
}
export function search(input, query) {
  const cues = [];
  for (const block of input.replace(/\r/g,'').split(/\n[ \t]*\n/)) {
    const lines = block.trim().split('\n');
    const i = lines.findIndex(x => x.includes('-->'));
    if (i < 0 || /^(NOTE|STYLE|REGION)\b/.test(lines[0])) continue;
    const match = lines[i].match(/^\s*((?:\d+:)?\d\d:\d\d[.,]\d{3})\s+-->\s+((?:\d+:)?\d\d:\d\d[.,]\d{3})/);
    if (!match) throw Error('Invalid cue timing: '+lines[i]);
    const start = seconds(match[1]), end = seconds(match[2]);
    if (end <= start) throw Error('Empty or reversed cue');
    const text = lines.slice(i+1).join(' ').replace(/<v ([^>]+)>/g,'$1: ').replace(/<[^>]+>/g,'').trim();
    if (text) cues.push({start,end,text});
  }
  const terms = [...new Set(words(query))];
  if (!cues.length || !terms.length) throw Error('Supply readable SRT/VTT cues and search words');
  cues.sort((a,b)=>a.start-b.start);
  const hits = [];
  for (let i=0; i<cues.length; i++) {
    const start = cues[i].start;
    let text = '', end = start;
    for (const cue of cues.slice(i,i+4)) {
      if (text && (cue.start-end>2 || cue.end-start>15)) break;
      text = (text+' '+cue.text).trim();
      end = Math.max(end,cue.end);
      const tokens = new Set(words(text));
      const matched = terms.filter(t=>tokens.has(t));
      if (matched.length) hits.push({start,end,matched,text});
    }
  }
  hits.sort((a,b)=>b.matched.length-a.matched.length || (a.end-a.start)-(b.end-b.start) || a.start-b.start);
  const result = [];
  for (const hit of hits) {
    if (result.some(r=>hit.start<r.end && hit.end>r.start)) continue;
    result.push({...hit, reviewFrom:Math.max(0,Number((hit.start-20).toFixed(3))), reviewTo:Number((hit.end+20).toFixed(3))});
    if (result.length===8) break;
  }
  return result;
}

function run(tool,args) {
  const p = spawnSync(tool,args,{encoding:'utf8'});
  if (p.error) throw p.error;
  if (p.status!==0) throw Error(p.stderr || tool+' failed');
  return p.stdout;
}
export function trim(input,start,frames,fps,output) {
  if (!Number.isFinite(start) || start<0 || !Number.isSafeInteger(frames) || frames<1 ||
      !Number.isFinite(fps) || fps<=0 || fps>240 || extname(output).toLowerCase()!=='.mp4')
    throw Error('Expected nonnegative start seconds, positive frame count, fps and .mp4 output');
  const tmp = mkdtempSync(resolve(dirname(output),'.select-'));
  const file = resolve(tmp,'clip.mp4');
  try {
    run('ffmpeg',['-v','error','-nostdin','-ss',String(start),'-i',resolve(input),
      '-t',String(frames/fps),'-map','0:v:0','-map','0:a:0?','-vf','fps='+fps+':start_time=0',
      '-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-ar','48000',
      '-b:a','192k','-movflags','+faststart',file]);
    const streams = JSON.parse(run('ffprobe',['-v','error','-count_frames','-show_entries',
      'stream=codec_type,nb_read_frames,duration','-of','json',file])).streams;
    const video = streams.find(s=>s.codec_type==='video');
    if (Number(video?.nb_read_frames)!==frames) throw Error('Frame count mismatch. Check source length and fps.');
    linkSync(file,resolve(output)); // Never replace a previous selection.
    return {output,start,sourceEndExclusive:start+frames/fps,frames,fps,streams};
  } finally {
    rmSync(tmp,{recursive:true,force:true});
  }
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [command,...a] = process.argv.slice(2);
  try {
    let result;
    if (command==='search' && a.length>=2) result=search(readFileSync(a[0],'utf8'),a.slice(1).join(' '));
    else if (command==='trim' && a.length===5) result=trim(a[0],Number(a[1]),Number(a[2]),Number(a[3]),a[4]);
    else throw Error('Usage: search captions.srt words... | trim source.mp4 startSeconds frames fps out.mp4');
    console.log(JSON.stringify(result,null,2));
  } catch(e) {
    console.error(e.message);
    process.exitCode=1;
  }
}
