import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {palette as C} from './colors.mjs';
const root=fileURLToPath(new URL('.',import.meta.url));
for (const [f,a] of [
 ['inter/700Bold/Inter_700Bold.ttf','Inter'],
 ['inter/500Medium/Inter_500Medium.ttf','Medium'],
 ['barlow-condensed/700Bold/BarlowCondensed_700Bold.ttf','Display']
]) if(!GlobalFonts.registerFromPath(root+'node_modules/@expo-google-fonts/'+f,a))throw Error('Missing font '+f);
export const fps=60, bpm=144, framesPerBeat=25, frames=900;
export const boundaries=[0,50,100,200,300,400,600,700,750,900];
const images=Object.fromEntries(await Promise.all(['logo.png','pioneersalt.jpg','hashgym.jpg','hashroofing.jpg','code-audit.jpg'].map(async f=>[f.split('.')[0],await loadImage(root+'assets/'+f)])));
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const out=t=>1-(1-clamp(t))**4;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const fast=t=>{t=clamp(t);return t<.5?8*t**4:1-8*(1-t)**4};
const pi=Math.PI, rad=x=>x*pi/180;
export function cue(f){return clamp(f,0,frames-1)/framesPerBeat}
export function interval(b,s,e){return clamp((b-s)/(e-s))}
const assets=[{key:'pioneersalt',name:'Pioneer Salt',kind:'E-commerce'},
 {key:'hashgym',name:'HashGym',kind:'Management software'},
 {key:'hashroofing',name:'Hash Roofing',kind:'Business website'}];
export function createScene(W=1080){
 const H=W*16/9, cv=createCanvas(W,H), g=cv.getContext('2d'), scale=W/1080;
 const grain=createCanvas(256,256), gg=grain.getContext('2d'), dat=gg.createImageData(256,256);
 let seed=839;
 for(let i=0;i<dat.data.length;i+=4){seed=(1664525*seed+1013904223)>>>0;let v=(seed>>>24);dat.data[i]=dat.data[i+1]=dat.data[i+2]=v;dat.data[i+3]=9;}
 gg.putImageData(dat,0,0);
 function rect(x,y,w,h,c,r=0){g.fillStyle=c;if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h)}
 function poly(pts,c,stroke=0){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(stroke){g.strokeStyle=c;g.lineWidth=stroke;g.stroke()}else{g.fillStyle=c;g.fill()}}
 function line(points,c,w=2){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
 function transform(x,y,r,s,fn){g.save();g.translate(x,y);g.rotate(rad(r));g.scale(s,s);fn();g.restore()}
 function text(s,x,y,size,col=C.ink,f='Inter',align='left'){g.fillStyle=col;g.textAlign=align;g.textBaseline='alphabetic';g.font=size+'px '+f;g.fillText(s,x,y)}
 function fitted(s,x,y,w,h,col=C.ink,f='Display',stroke=false){
  g.save();g.font='240px '+f;g.textBaseline='alphabetic';g.textAlign='left';
  const m=g.measureText(s), tw=m.actualBoundingBoxLeft+m.actualBoundingBoxRight, th=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  g.translate(x,y);g.scale(w/tw,h/th);g.translate(m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
  if(stroke){g.strokeStyle=col;g.lineWidth=1.2;g.strokeText(s,0,0)}else{g.fillStyle=col;g.fillText(s,0,0)}g.restore()
 }
 function disk(x,y,r,c){g.beginPath();g.arc(x,y,r,0,2*pi);g.fillStyle=c;g.fill()}
 function bg(dark=true){
  rect(0,0,1080,1920,dark?C.ink:C.paper);
 }
 function subtleLight(x,y,r,light=false){
  const lg=g.createRadialGradient(x,y,0,x,y,r);
  lg.addColorStop(0,light?'rgba(255,255,255,0.85)':'rgba(180,150,100,0.15)');lg.addColorStop(1,'rgba(0,0,0,0)');
  rect(0,0,1080,1920,lg);
 }
 function smallBrand(light=true){text('HASH DECODE',80,205,32,light?C.white:C.ink,'Inter');line([[82,230],[176,230]],C.gold,4)}
 function slash(x,y,length,thick,col=C.gold,angle=-33){
  transform(x,y,angle,1,()=>rect(-length/2,-thick/2,length,thick,col))
 }
 function sharpArrow(x,y,r,ang=-32,col=C.gold){
  transform(x,y,ang,r/100,()=>poly([[-45,-19],[5,-19],[5,-57],[67,0],[5,57],[5,19],[-45,19]],col))
 }
 function maskText(s,x,y,w,h,col,t,dir=1){
  const p=out(t);g.save();g.beginPath();g.rect(x-3,y-3,w+7,h+7);g.clip();fitted(s,x,y+dir*(1-p)*(h+45),w,h,col);g.restore();
 }
 function cover(img,x,y,w,h){let k=Math.max(w/img.width,h/img.height);let iw=img.width*k,ih=img.height*k;g.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
 // Camera projection for a textured plane. Each screen is a rigid surface under a perspective camera.
 function project(cx,cy,rx,ry,rz,z=0){
  rx=rad(rx);ry=rad(ry);rz=rad(rz);const sx=Math.sin(rx),sy=Math.sin(ry),sz=Math.sin(rz),cxr=Math.cos(rx),cyr=Math.cos(ry),czr=Math.cos(rz);
  return (x,y,depth=0)=>{let Y=y*cxr-depth*sx,Z=y*sx+depth*cxr,X=x*cyr+Z*sy;Z=-x*sy+Z*cyr;
   let xx=X*czr-Y*sz,yy=X*sz+Y*czr,k=1800/(1800+Z+z);return [cx+xx*k,cy+yy*k]}
 }
 function quad(p,w,h,offset=0){return [p(-w/2,-h/2,offset),p(w/2,-h/2,offset),p(w/2,h/2,offset),p(-w/2,h/2,offset)]}
 function triangle(img,a,b,c,A,B,Cc){
  const u=b[0]-a[0],v=b[1]-a[1],s=c[0]-a[0],t=c[1]-a[1],det=u*t-v*s;
  const aa=((B[0]-A[0])*t-(Cc[0]-A[0])*v)/det,cc=((Cc[0]-A[0])*u-(B[0]-A[0])*s)/det;
  const bb=((B[1]-A[1])*t-(Cc[1]-A[1])*v)/det,dd=((Cc[1]-A[1])*u-(B[1]-A[1])*s)/det;
  g.save();g.beginPath();g.moveTo(...A);g.lineTo(...B);g.lineTo(...Cc);g.closePath();g.clip();
  g.transform(aa,bb,cc,dd,A[0]-aa*a[0]-cc*a[1],A[1]-bb*a[0]-dd*a[1]);g.drawImage(img,0,0);g.restore();
 }
 function texture(img,p,w,h){
  const cols=5,rows=3;
  const to=(u,v)=>p((u-.5)*w,(v-.5)*h);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   let u=i/cols,v=j/rows,U=(i+1)/cols,V=(j+1)/rows;
   let a=[u*img.width,v*img.height],b=[U*img.width,v*img.height],c=[U*img.width,V*img.height],d=[u*img.width,V*img.height];
   let A=to(u,v),B=to(U,v),D=to(u,V),Cc=to(U,V);
   triangle(img,a,b,c,A,B,Cc);triangle(img,a,c,d,A,Cc,D);
  }
 }
 function panel(key,x,y,w,rx,ry,rz,z=0,{shadow=true}={}){
  const h=w*images[key].height/images[key].width,p=project(x,y,rx,ry,rz,z);
  if(shadow){g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=scale*55;g.shadowOffsetY=scale*30;poly(quad(p,w+32,h+32,22),'#272621');g.restore()}
  const back=quad(p,w+32,h+32,16),front=quad(p,w+32,h+32);
  poly(back,'#5B5145');poly([front[1],back[1],back[2],front[2]],'#8F7A5F');poly([front[2],back[2],back[3],front[3]],'#423A31');
  poly(front,'#111211');poly(front,'#968574',1.5);
  // Underpaint behind the triangle seams, then map the supplied project asset.
  poly(quad(p,w,h),'#D4D1C7');texture(images[key],p,w,h);
  return p;
 }
 function maskWipe(b,start,end,color,angle=-33){
  const u=fast(interval(b,start,end));transform(540,960,angle,1,()=>rect(-3650+u*2400,-3000,2500,6000,color));
 }
 // The slash remains a consistent visual motif across scene changes.
 function opening(b){
  bg(true);subtleLight(850,780,960);smallBrand();
  if(b<2){
   const p=out(b/.9), sway=lerp(-7,-2,p);
   transform(540,895,sway,1,()=>{
    fitted('IDEAS.',-457,-157,914,319,C.white,'Display');
    // The gold line sweeps across the same baseline as the word.
    const end=lerp(-620,625,smooth(b/1.62));slash(end,220,300,19,C.gold,-14);
   });
   text('Every great product starts here.',83,1295,43,C.white,'Medium');
   // subdued repetition to imply movement outside the frame.
   fitted('IDEAS.',84,378,912,230,'rgba(255,252,245,0.11)','Display',true);
   fitted('IDEAS.',84,1454,912,235,'rgba(255,252,245,0.11)','Display',true);
   if(b<.32){g.save();g.globalAlpha=1-out(b/.32);rect(0,0,1080,1920,C.ink);g.restore()}
  }else{
   const t=b-2,p=out(t/.55);bg(true);smallBrand();
   maskText('MADE',80,577,920,296,C.white,t/.6);
   maskText('REAL.',80,925,920,317,C.gold,(t-.19)/.64,-1);
   const q=interval(b,3.18,4);sharpArrow(lerp(170,1050,fast(q)),lerp(1445,440,fast(q)),lerp(135,520,fast(q)), -32);
   if(b>3.62){ // diagonal slab covers the cut at peak velocity
    maskWipe(b,3.62,4,C.paper);
   }
  }
 }
 function service(b,start,key,headline,descriptor,dark){
  let t=b-start,p=out(t/.92),exit=fast(interval(t,3.14,4)),dolly=smooth(interval(t,.9,3.18));
  bg(dark);subtleLight(dark?860:290,970,1180,!dark);smallBrand(dark);
  const fg=dark?C.white:C.ink, muted=dark?'#B7B1A5':'#746958';
  const label=assets.find(a=>a.key===key);
  if(!dark){
   // A poster headline behind a screen rising from a low-angle view.
   maskText('WEB',78,335,925,338,fg,t/.65);
   maskText('DEVELOPMENT',80,702,920,93,C.bronze,(t-.22)/.5);
   const x=540+420*(1-p)+60*dolly-950*exit,y=1150+420*(1-p)+20*dolly-235*exit;
   panel(key,x,y,1050+80*dolly+380*exit,lerp(34,9,p)+dolly*3+exit*12,lerp(-40,-13,p)+dolly*5-exit*22,lerp(-24,-6,p)+dolly*2-exit*15,lerp(270,-75,p)-90*dolly-360*exit);
   const v=out((t-.65)/.55);
   if(exit<.3){g.save();g.globalAlpha=v*(1-exit*3);
    line([[85,1575],[85+890*v,1575]],muted,1.5);
    disk(91,1632,7,C.gold);text('Pioneer Salt',115,1650,60,fg,'Inter');g.restore()}
  }else{
   // Closer camera and opposing layout, then pull out into a tangible screen.
   const initial=1-p;
   fitted('SOFTWARE',80,360,920,208,'rgba(255,252,245,.14)','Display',true);
   panel(key,540-300*initial-50*dolly+1100*exit,890-110*initial-35*dolly-375*exit,1050+440*initial+85*dolly+370*exit,
    lerp(-23,5,p)-dolly*2+exit*14,lerp(28,11,p)-dolly*5+exit*24,lerp(14,-4,p)+dolly*2+exit*18,lerp(-380,-15,p)-75*dolly-290*exit);
   maskText('SOFT',78,1220,925,192,fg,(t-.22)/.7);
   maskText('WARE.',78,1425,925,190,C.gold,(t-.5)/.7,-1);
   text('Custom tools for real business.',82,1664,40,fg,'Medium');
  }
  if(t>3.65)maskWipe(t,3.65,4,C.ink);
 }
 function security(b){
  let t=b-12,p=out(t/.7),q=fast(interval(t,3.2,4));
  bg(true);
  g.save();g.beginPath();g.rect(0,0,1080,1920);g.clip();
  const k=1.02+.08*smooth(t/4)+.18*q;
  transform(540,875,-4+4*p,k,()=>cover(images['code-audit'],-550,-720,1100,1440));
  const shade=g.createLinearGradient(0,170,0,1790);
  shade.addColorStop(0,'rgba(9,10,11,.96)');shade.addColorStop(.18,'rgba(9,10,11,.72)');shade.addColorStop(.43,'rgba(9,10,11,0.05)');shade.addColorStop(.7,'rgba(9,10,11,.55)');shade.addColorStop(1,C.ink);
  rect(0,0,1080,1920,shade);g.restore();
  smallBrand();maskText('Security.',80,369,920,264,C.white,t/.65);text('Audit. Strengthen. Protect.',84,712,43,C.white,'Medium');
  // Reticle opens around the monitor area; no fabricated status or measurement.
  let a=out((t-.55)/.7), lx=540-400*a,rx=540+400*a,ty=1070-265*a,by=1070+265*a;
  for(const [x,y,dx,dy] of [[lx,ty,1,1],[rx,ty,-1,1],[lx,by,1,-1],[rx,by,-1,-1]]){
   line([[x+70*dx,y],[x,y],[x,y+70*dy]],C.gold,4);
  }
  if(t>3.6)maskWipe(t,3.6,4,C.paper);
 }
 function portfolio(b){
  const t=b-16;bg(false);subtleLight(310,950,1180,true);smallBrand(false);
  // Travel along one continuous, diagonal film ribbon. Each shot has a local depth scale.
  const slide=1*smooth(interval(t,1.28,2.12))+1*smooth(interval(t,3.28,4.12));
  const exit=fast(interval(t,6.65,8));
  const active=Math.max(0,Math.min(2,Math.round(slide)));
  maskText('REAL',80,355,920,255,C.ink,t/.52);
  maskText('WORK.',80,635,920,245,'rgba(128,96,57,.84)',(t-.14)/.62);
  // The screens slide vertically and diagonally, as an angled film reel would.
  g.save();g.beginPath();g.rect(0,850,1080,720);g.clip();
  const order=[0,1,2].sort((a,b)=>Math.abs(b-slide)-Math.abs(a-slide));
  for(const i of order){
   const d=i-slide,ax=Math.abs(d),focus=1-clamp(ax);
   panel(assets[i].key,540+d*510+exit*650-23*Math.sin(t*.9),1190+d*540-350*exit-11*Math.sin(t*.9),lerp(790,1060,focus),
    7+ax*10,-13-16*clamp(d,-1,1),-10-5*d+exit*24,130*ax-115+exit*400,{shadow:ax<1.4});
  }
  g.restore();
  text(assets[active].name,82,1630,61,C.ink,'Inter');
  text(assets[active].kind,84,1685,38,C.subtle,'Medium');
  if(t>7.55)maskWipe(t,7.55,8,C.ink);
 }
 function payoff(b){
  bg(true);subtleLight(920,1150,840);smallBrand();
  let t=b-24;
  if(t<4){
   maskText('FROM',80,532,915,270,C.white,t/.55);
   maskText('CONCEPT',80,834,915,240,C.white,(t-.28)/.65);
   // accelerating diagonal gesture anchors the next cut.
   let p=fast(interval(t,2.75,4));slash(lerp(250,1200,p),lerp(1405,830,p),lerp(450,1500,p),lerp(28,80,p),C.gold,-33);
   if(t>3.62)maskWipe(t,3.62,4,C.ink);
  }else{
   let u=t-4;
   maskText('TO',80,525,630,300,C.white,u/.5);
   maskText('LAUNCH.',80,895,920,310,C.gold,(u-.12)/.65,-1);
   let p=fast(interval(u,1.3,2));
   // logo's diagonal becomes the wipe; don't alter the final mark.
   if(u>1.55)maskWipe(u,1.55,2,C.ink);
  }
 }
 function ending(b){
  bg(true);
  let t=b-30,p=out(t/.86);subtleLight(540,900,950);
  // Authentic logo on black. Its dark background is removed only by a screen blend.
  g.save();g.globalCompositeOperation='screen';const s=lerp(1110,890,p);g.globalAlpha=p;
  g.drawImage(images.logo,540-s/2,755-s/2,s,s);g.restore();
  const r=out((t-.28)/.7);g.save();g.globalAlpha=r;
  text('Hash Decode',540,1110+35*(1-r),100,C.white,'Inter','center');
  text('Software built for your business.',540,1200,44,C.white,'Medium','center');
  line([[395,1288],[685,1288]],C.gold,2);text('hashdecode.com',540,1390,55,C.white,'Inter','center');
  g.restore();
 }
 function draw(f){
  const b=cue(f);
  g.setTransform(scale,0,0,scale,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.shadowBlur=0;g.shadowOffsetY=0;g.shadowColor='transparent';
  if(b<4)opening(b);else if(b<8)service(b,4,'pioneersalt','Websites.','Built around your business.',false);
  else if(b<12)service(b,8,'hashgym','Software.','Tools that fit the way you work.',true);
  else if(b<16)security(b);else if(b<24)portfolio(b);else if(b<30)payoff(b);else ending(b);
  g.save();g.globalCompositeOperation='soft-light';g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,1080,1920);g.restore();
  return cv;
 }
 return {render:draw,width:W,height:H};
}
