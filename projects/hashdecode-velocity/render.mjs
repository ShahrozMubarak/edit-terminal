import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {once} from 'node:events';
import {createCanvas} from '@napi-rs/canvas';
import {createScene,fps,frames,boundaries} from './scene.mjs';
const mode=process.argv[2]||'full',root=fileURLToPath(new URL('.',import.meta.url));
if(!['preview','full','stills'].includes(mode))throw Error('Run preview, full, or stills.');
const output=root+'out';mkdirSync(output,{recursive:true});
const {render,width,height}=createScene(mode==='preview'?540:1080);
if(mode==='stills'){
 for(const f of [20,75,145,248,340,430,475,525,636,725,820])writeFileSync(output+'/frame-'+f+'.png',render(f).toBuffer('image/png'));
}else{
 const scorePath=output+'/score.wav';
 const result=spawnSync(process.env.PYTHON|| (process.platform==='win32'?'python':'python3'),[root+'score.py',scorePath],{stdio:'inherit'});
 if(result.status!==0)throw Error('Original score failed: install Python requirements');
 const file=output+'/'+(mode==='preview'?'preview.mp4':'HashDecode-Afterglow.mp4');
 const child=spawn('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-video_size',width+'x'+height,'-framerate',String(fps),'-pix_fmt','rgba','-i','pipe:0','-i',scorePath,'-vf','scale=out_color_matrix=bt709,format=yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-af','loudnorm=I=-14:TP=-1.5:LRA=6','-c:v','libx264','-threads','5','-preset','veryfast','-crf',mode==='preview'?'24':'17','-movflags','+faststart','-c:a','aac','-b:a','256k','-ar','48000','-t','15',file],{stdio:['pipe','inherit','inherit']});
 // Short shutter integration only during rapid moves. Never sample across hard cuts.
 const accum=createCanvas(width,height),ctx=accum.getContext('2d');
 const isFast=f=>[50,100,200,300,400,450,500,600,700,750].some(x=>Math.abs(f-x)<11);
 function* pics(){
  for(let f=0;f<frames;f++){
   if(f%60===0)console.log('frame',f,'/',frames);
   if(isFast(f)&&!boundaries.some(b=>Math.abs(f-b)<1)){
    ctx.globalAlpha=1;ctx.drawImage(render(f-.26),0,0);ctx.globalAlpha=.5;ctx.drawImage(render(f+.26),0,0);ctx.globalAlpha=1;
    yield Buffer.from(accum.data());
   }else yield Buffer.from(render(f).data());
  }
 }
 const [[code]]=await Promise.all([once(child,'close'),pipeline(Readable.from(pics()),child.stdin)]);
 if(code)throw Error('FFmpeg failed '+code);console.log(file);
}
