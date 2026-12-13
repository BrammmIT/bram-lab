/* BRAM engine — één motor, thema's zijn alleen instellingen.
   Gebruik: const eng = BramEngine(canvas, {onMode, onPal, onProgress});
            await eng.set(themaConfig); eng.start();
   Thema-config: {word, font, duration (s), modes: [...], palettes: [[bg, fg, accent, extra], ...]} */
(function(){
const MODE_IDS=['deeltjes','echo','raster','stuiter','glitch','confetti'];
const fontCache={};
function loadFont(family){
  if(fontCache[family])return fontCache[family];
  fontCache[family]=new Promise(res=>{
    const l=document.createElement('link');l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(family).replace(/%20/g,'+')+'&display=swap';
    const done=()=>{(document.fonts?document.fonts.load(`200px "${family}"`):Promise.resolve()).then(res,res)};
    l.onload=done;l.onerror=res;setTimeout(res,4000);document.head.appendChild(l);
  });
  return fontCache[family];
}

/* Kleur-hulpjes: een willekeurig maar leesbaar palet [achtergrond, tekst, accent, extra] */
function hsl(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));
  return '#'+[f(0),f(8),f(4)].map(v=>Math.round(v*255).toString(16).padStart(2,'0')).join('')}
function randomPalette(){
  const h=Math.random()*360,type=Math.floor(Math.random()*3);
  const bgc=type===0?hsl(h,15,7):type===1?hsl(h,90,55):'#ffffff';
  const fg=type===2?hsl(h,80,45):type===0?'#ffffff':hsl(h,40,8);
  return [bgc,fg,hsl((h+150)%360,95,58),hsl((h+60+Math.random()*90)%360,95,60)];
}

/* Geluid per modus: golfvorm en toonhoogte. Letters spelen een pentatonische reeks. */
const VOICE={deeltjes:['sine',1],echo:['triangle',1.5],raster:['square',.75],stuiter:['sine',1.25],glitch:['sawtooth',.5],confetti:['triangle',2]};
const NOTES=[196,220,261.63,293.66,329.63,392,440,523.25];

function BramEngine(cv,ui={}){
const x=cv.getContext('2d');
let F='Impact, sans-serif',WORD='BRAM',CH=['B','R','A','M'],PAL=[["#000","#fff","#f00","#ff0"]],C=PAL[0];
let pi=0,mi=0,W=0,H=0,D=1,t=0,last=performance.now(),modeStart=performance.now(),tr=null,running=false,raf=0,auto=true,DUR=8000,token=0;
let modes=[];
const M={x:-999,y:-999,px:0,py:0,down:false,speed:0};
const sparks=[],parts=[];
let audio=null,soundOn=false,BASE=[],remixed=false;
/* Met engine/sound.js geladen: per modus een eigen instrument en toonladder */
const SVOICE={deeltjes:['marimba','major',67],echo:['bell','lydian',67],raster:['pluck','dorian',55],stuiter:['squeak','major',72],glitch:['blip','minor',60],confetti:['tine','bright',60]};
let SND=null;
function tone(i=0,mul=1){
  if(SND&&soundOn&&modes.length){const [inst,scale,root]=SVOICE[modes[mi].id]||SVOICE.deeltjes;
    SND.play(inst,{note:i+Math.round(Math.log2(mul)*5),scale,root,x:M.x>0&&W?M.x/W:.5});return}
  if(!soundOn||!audio||!modes.length)return;
  try{
    const [type,m]=VOICE[modes[mi].id]||['sine',1];
    const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    const f=NOTES[((i%NOTES.length)+NOTES.length)%NOTES.length]*m*mul;
    osc.type=type;osc.frequency.setValueAtTime(f*1.6,now);osc.frequency.exponentialRampToValueAtTime(f,now+.12);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(type==='square'||type==='sawtooth'?.035:.07,now+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.55);
    osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+.6);
  }catch(_){}
}
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const cols=()=>[C[1],C[2],C[3]];

function applyPal(){C=PAL[pi];ui.onPal&&ui.onPal(C)}
function font(s){return `${s}px ${F}`}
function fit(k=.82){x.font=font(200);const w=x.measureText(WORD).width||1;return Math.min(200*W*k/w,H*.62)}
function bg(a=1){x.globalAlpha=a;x.fillStyle=C[0];x.fillRect(0,0,W,H);x.globalAlpha=1}
function word(s,cx,cy,fill,stroke,lw){
  x.font=font(s);x.textAlign='center';x.textBaseline='middle';
  if(fill){x.fillStyle=fill;x.fillText(WORD,cx,cy)}
  if(stroke){x.lineWidth=lw||2;x.strokeStyle=stroke;x.strokeText(WORD,cx,cy)}
}
function burst(px,py,n=40,ch){
  for(let i=0;i<n;i++){const a=rnd(0,Math.PI*2),v=rnd(3,14);
    sparks.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-4,r:rnd(0,6),vr:rnd(-.3,.3),s:rnd(14,46),c:pick(cols()),ch:ch||pick(CH),l:1})}
  if(sparks.length>700)sparks.splice(0,sparks.length-700);
}
function drawSparks(){
  x.textAlign='center';x.textBaseline='middle';x.font=font(40);
  for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];
    p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l-=.008;
    if(p.l<=0||p.y>H+80){sparks.splice(i,1);continue}
    const k=p.s/40*D,co=Math.cos(p.r)*k,si=Math.sin(p.r)*k;
    x.setTransform(co,si,-si,co,p.x*D,p.y*D);x.globalAlpha=Math.min(1,p.l*2);x.fillStyle=p.c;x.fillText(p.ch,0,0)}
  x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;
}

/* ---------- modi ---------- */
const ALL={
deeltjes:{name:'Deeltjes',
 init(){
  parts.length=0;const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d');
  g.font=font(fit());g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';g.fillText(WORD,W/2,H/2);
  const d=g.getImageData(0,0,W,H).data;let st=Math.max(4,Math.round(Math.sqrt(W*H/9000)));
  this.st=st;
  for(let yy=0;yy<H;yy+=st)for(let xx=0;xx<W;xx+=st)if(d[(yy*W+xx)*4+3]>128)
   parts.push({tx:xx,ty:yy,x:rnd(0,W),y:rnd(0,H),vx:0,vy:0,c:pick(cols())});
 },
 draw(){
  bg(.35);const st=this.st;
  for(const p of parts){
   p.vx+=(p.tx-p.x)*.04;p.vy+=(p.ty-p.y)*.04;
   const dx=p.x-M.x,dy=p.y-M.y,d2=dx*dx+dy*dy,R=M.down?220:130;
   if(d2<R*R){const d=Math.sqrt(d2)||1,f=(R-d)/R*(M.down?9:4);p.vx+=dx/d*f;p.vy+=dy/d*f}
   p.vx*=.84;p.vy*=.84;p.x+=p.vx;p.y+=p.vy;
   x.fillStyle=p.c;x.fillRect(p.x,p.y,st*.8,st*.8);
  }
 },
 click(){for(const p of parts){const a=rnd(0,7),v=rnd(10,40);p.vx+=Math.cos(a)*v;p.vy+=Math.sin(a)*v}}
},
echo:{name:'Echo',
 init(){},
 draw(){
  bg();const s=fit(.7),n=11,mx=(M.x<0?W/2:M.x)-W/2,my=(M.y<0?H/2:M.y)-H/2;
  for(let i=n;i>=0;i--){
   const k=i/n,sc=1-k*.7+Math.sin(t*2+i*.5)*.03;
   x.save();x.translate(W/2+mx*k*.9,H/2+my*k*.9);x.rotate(Math.sin(t*.8+k*3)*.25*k);x.scale(sc,sc);
   if(i===0)word(s,0,0,C[1],C[2],4);else word(s,0,0,null,[C[1],C[2],C[3]][i%3],3/sc);
   x.restore();
  }
 },
 click(px,py){burst(px,py,60)}
},
raster:{name:'Raster',
 init(){},
 draw(){
  bg();const cell=Math.max(30,Math.min(W,H)/12),cx=M.x<0?W/2+Math.cos(t)*W/3:M.x,cy=M.y<0?H/2+Math.sin(t*1.3)*H/3:M.y;
  x.textAlign='center';x.textBaseline='middle';x.font=font(cell);
  let j=0;for(let yy=cell/2;yy<H+cell;yy+=cell,j++){let i=0;for(let xx=cell/2;xx<W+cell;xx+=cell,i++){
   const dx=xx-cx,dy=yy-cy,d=Math.sqrt(dx*dx+dy*dy);
   const k=Math.max(.08,.25+1.3*Math.exp(-d/(M.down?320:190))+.18*Math.sin(t*3-d*.02));
   const a=Math.atan2(dy,dx)+Math.PI/2,co=Math.cos(a)*k*D,si=Math.sin(a)*k*D;
   x.setTransform(co,si,-si,co,xx*D,yy*D);
   x.fillStyle=k>.9?C[3]:k>.5?C[2]:C[1];
   x.fillText(CH[(i+j)%CH.length],0,0);
  }}
  x.setTransform(D,0,0,D,0,0);
 },
 click(px,py){burst(px,py,50)}
},
stuiter:{name:'Stuiter',
 init(){
  const n=CH.length,L=Math.min(H*.34,W/(n*.62));this.L=L;
  this.b=CH.map((ch,i)=>({ch,x:W*((i+1)/(n+1)),y:rnd(L,H*.4),vx:rnd(-6,6),vy:rnd(-4,2),r:0,vr:rnd(-.05,.05),c:cols()[i%3]}));
 },
 draw(){
  bg();const L=this.L,h=L*.42;
  word(Math.min(W,H)*.9,W/2,H/2,null,C[1]+'33',2);
  x.font=font(L);x.textAlign='center';x.textBaseline='middle';
  for(const b of this.b){
   if(M.down&&Math.hypot(b.x-M.x,b.y-M.y)<L*.6){b.vx=(M.x-b.x)*.3+(M.x-M.px);b.vy=(M.y-b.y)*.3+(M.y-M.py)}
   b.vy+=.6;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr;
   if(b.y>H-h){b.y=H-h;b.vy*=-.82;b.vx*=.96;b.vr=b.vx*.01}
   if(b.y<h){b.y=h;b.vy*=-.8}
   if(b.x<h*.7){b.x=h*.7;b.vx*=-.9}if(b.x>W-h*.7){b.x=W-h*.7;b.vx*=-.9}
   x.save();x.translate(b.x,b.y);x.rotate(b.r);
   x.fillStyle=b.c===C[1]?C[2]:C[1];x.fillText(b.ch,8,10);x.fillStyle=b.c;x.fillText(b.ch,0,0);
   x.strokeStyle=C[1];x.lineWidth=3;x.strokeText(b.ch,0,0);x.restore();
  }
 },
 click(px,py){for(const b of this.b){const dx=b.x-px,dy=b.y-py,d=Math.hypot(dx,dy)||1,f=Math.max(6,40-d/20);b.vx+=dx/d*f;b.vy+=dy/d*f-8;b.vr=rnd(-.3,.3)}}
},
glitch:{name:'Glitch',
 init(){
  const s=fit(.86);x.font=font(s);const w=Math.ceil(x.measureText(WORD).width+40),h=Math.ceil(s*1.1);
  this.w=w;this.h=h;
  this.L=[C[2],C[3],C[1]].map(c=>{const o=document.createElement('canvas');o.width=w*D;o.height=h*D;const g=o.getContext('2d');
   g.scale(D,D);g.font=font(s);g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(WORD,w/2,h/2);return o});
 },
 draw(){
  bg();const o=Math.min(60,6+M.speed*.6+Math.sin(t*7)*4),w=this.w,h=this.h,X=W/2-w/2,Y=H/2-h/2,[a,b,f]=this.L;
  x.drawImage(a,X-o,Y,w,h);x.drawImage(b,X+o,Y+o*.4,w,h);x.drawImage(f,X,Y,w,h);
  const n=4+Math.floor(Math.random()*(6+Math.min(30,M.speed/3)));
  for(let i=0;i<n;i++){const y=rnd(0,h),sh=rnd(4,h/8),dx=rnd(-1,1)*(20+Math.min(200,M.speed*3));
   x.fillStyle=C[0];x.fillRect(X-o-10,Y+y,w+2*o+20,sh);
   x.drawImage(pick(this.L),0,y*D,w*D,sh*D,X+dx,Y+y,w,sh)}
  if(Math.random()<.08){x.fillStyle=pick(cols());x.fillRect(0,rnd(0,H),W,rnd(2,10))}
  for(let i=0;i<40;i++){x.fillStyle=pick(cols());x.fillRect(rnd(0,W),rnd(0,H),rnd(1,3),rnd(1,3))}
 },
 click(px,py){M.speed+=80;burst(px,py,30)}
},
confetti:{name:'Confetti',
 init(){},
 draw(){
  bg();const s=fit(.8);word(s,W/2,H/2+Math.sin(t*2)*10,null,C[1],3);
  x.globalAlpha=.18;word(s*(.96+Math.sin(t*4)*.04),W/2,H/2,C[2]);x.globalAlpha=1;
  if(M.x>0&&M.speed>2)burst(M.x,M.y,2);
  if(Math.random()<.15)burst(rnd(0,W),H+20,3);
 },
 click(px,py){burst(px,py,120)}
}};

for(const k in ALL)ALL[k].id=k;

/* ---------- wisselen ---------- */
function go(n,px,py,newPal=true){
  if(tr||!modes.length)return;
  let np=pi;if(newPal&&PAL.length>1){do np=Math.floor(Math.random()*PAL.length);while(np===pi)}
  tr={t0:performance.now(),x:px??W/2,y:py??H/2,np,nm:(n+modes.length)%modes.length};
}
function finish(){
  pi=tr.np;applyPal();mi=tr.nm;tr=null;initMode();modeStart=performance.now();tone(mi,.5);
}
function initMode(){if(!W||!H||!modes.length)return;modes[mi].init();ui.onMode&&ui.onMode(modes[mi].name,modes[mi].id)}
function resize(){
  D=Math.min(devicePixelRatio||1,1.5);W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;
  if(!W||!H)return;
  cv.width=W*D;cv.height=H*D;x.setTransform(D,0,0,D,0,0);initMode();
}

function loop(now){
  if(!running)return;
  raf=requestAnimationFrame(loop);
  try{frame(now)}catch(err){console.error(err);x.setTransform(D,0,0,D,0,0);x.globalAlpha=1;if(tr){tr=null;modeStart=performance.now()}}
}
function frame(now){
  if(!W||!H||!modes.length)return;
  const dt=Math.max(0,Math.min(50,now-last));last=now;t+=dt/1000;
  M.speed=M.speed*.9+Math.hypot(M.x-M.px,M.y-M.py)*.1;
  modes[mi].draw();drawSparks();
  M.px=M.x;M.py=M.y;
  if(tr){const k=Math.max(0,Math.min(1,(now-tr.t0)/650)),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2;
    x.fillStyle=PAL[tr.np][0];x.beginPath();x.arc(tr.x,tr.y,Math.max(0,e*Math.hypot(W,H)*1.05),0,7);x.fill();
    if(k>=1)finish()}
  if(auto&&!tr){const p=(now-modeStart)/DUR;ui.onProgress&&ui.onProgress(Math.min(1,p));if(p>=1)go(mi+1)}
  else if(!auto)ui.onProgress&&ui.onProgress(0);
}

/* ---------- invoer ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
let downAt=0,dX=0,dY=0;
cv.addEventListener('pointerdown',e=>{[M.x,M.y]=pos(e);M.px=M.x;M.py=M.y;M.down=true;downAt=performance.now();dX=M.x;dY=M.y;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{[M.x,M.y]=pos(e)});
cv.addEventListener('pointerup',e=>{M.down=false;
  if(modes.length&&performance.now()-downAt<250&&Math.hypot(M.x-dX,M.y-dY)<10){modes[mi].click(M.x,M.y);burst(M.x,M.y,24);tone(Math.floor(M.x/W*NOTES.length))}
  if(e.pointerType!=='mouse'){M.x=M.y=-999}});
cv.addEventListener('pointerleave',()=>{if(!M.down)M.x=M.y=-999});
cv.addEventListener('dblclick',e=>{const[a,b]=pos(e);go(mi+1,a,b)});
addEventListener('resize',()=>{if(running)resize()});

return {
  modeIds:MODE_IDS,
  async set(cfg){
    const my=++token;
    WORD=String(cfg.word||'BRAM').toUpperCase().slice(0,14)||'BRAM';
    CH=[...WORD].filter(c=>c.trim());if(!CH.length)CH=['B'];
    const fam=cfg.font||'Anton';
    await loadFont(fam);if(my!==token)return;
    F=`"${fam}", Impact, sans-serif`;
    BASE=(cfg.palettes&&cfg.palettes.length)?cfg.palettes.map(p=>p.slice()):[["#000","#fff","#f00","#ff0"]];
    PAL=BASE.slice();remixed=false;
    DUR=Math.max(2,+cfg.duration||8)*1000;
    modes=(cfg.modes||MODE_IDS).map(k=>ALL[k]).filter(Boolean);if(!modes.length)modes=MODE_IDS.map(k=>ALL[k]);
    pi=Math.min(pi,PAL.length-1);if(cfg.resetPalette!==false)pi=0;
    mi=Math.min(mi,modes.length-1);if(cfg.resetMode!==false)mi=0;
    tr=null;applyPal();resize();modeStart=performance.now();
  },
  start(){if(running)return;running=true;last=performance.now();resize();raf=requestAnimationFrame(loop)},
  stop(){running=false;cancelAnimationFrame(raf)},
  next(){go(mi+1)},prev(){go(mi-1)},
  setAuto(v){auto=v;modeStart=performance.now()},
  get auto(){return auto},
  shuffle(){if(PAL.length<2)return;let n;do n=Math.floor(Math.random()*PAL.length);while(n===pi);pi=n;applyPal();initMode()},
  key(k){k=k.toUpperCase();if(k.length===1&&CH.includes(k)){burst(rnd(W*.15,W*.85),rnd(H*.2,H*.7),50,k);tone(CH.indexOf(k)+2);return true}return false},
  /* Geluid: aanzetten moet vanuit een klik (browserregel). Geeft terug of het aan staat. */
  sound(on){
    if(on){
      if(window.BramSound){SND=SND||BramSound.create();SND.enable();soundOn=true;tone(4);return soundOn}
      try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume&&audio.resume();soundOn=true;tone(4)}catch(_){soundOn=false}}
    else{soundOn=false;SND&&SND.disable()}
    return soundOn;
  },
  get soundOn(){return soundOn},
  /* Remix: één nieuw, willekeurig palet naast die van het thema, meteen toegepast */
  remix(){
    if(remixed)PAL.pop();PAL.push(randomPalette());remixed=true;
    pi=PAL.length-1;applyPal();initMode();modeStart=performance.now();tone(mi,1.5);
    return PAL[pi].slice();
  },
  /* Poster: het huidige beeld als PNG. Geeft een Blob terug (of null). */
  poster(){return new Promise(res=>{try{cv.toBlob(b=>res(b),'image/png')}catch(_){res(null)}})},
  get palette(){return C.slice()},
  get modeName(){return modes.length?modes[mi].name:''},
  get modeIndex(){return mi},
  get modeCount(){return modes.length},
  get canvas(){return cv}
};
}
BramEngine.loadFont=loadFont;
BramEngine.randomPalette=randomPalette;
BramEngine.MODES=MODE_IDS;
window.BramEngine=BramEngine;
})();
