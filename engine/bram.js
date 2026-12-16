/* BRAM engine — één motor, thema's zijn alleen instellingen.
   Gebruik: const eng = BramEngine(canvas, {onMode, onPal, onProgress});
            await eng.set(themaConfig); eng.start();
   Thema-config: {word, font, duration (s), modes: [...], palettes: [[bg, fg, accent, extra], ...]} */
(function(){
const MODE_IDS=['deeltjes','echo','raster','stuiter','glitch','confetti','metamorfose','spatiering','adem','proefblad','zwitsers','kalligram','kantelen'];
const fontCache={};
/* Zelf gehoste lettertypes (map /fonts): geen verzoek naar Google, en ze werken overal. */
const HERE=(document.currentScript&&document.currentScript.src)||location.href;
const LOCAL={
  'Anton':[['Anton-Regular.woff2',{}]],
  'Space Grotesk':[['SpaceGrotesk-Variable.woff2',{weight:'300 700'}]],
  'Instrument Serif':[['InstrumentSerif-Regular.woff2',{}],['InstrumentSerif-Italic.woff2',{style:'italic'}]],
  'UnifrakturMaguntia':[['UnifrakturMaguntia-Book.woff2',{}]],
  'EB Garamond':[['EBGaramond-Variable.woff2',{weight:'400 800'}]],
  'Playfair Display':[['PlayfairDisplay-Variable.woff2',{weight:'400 900'}]],
  'Pacifico':[['Pacifico-Regular.woff2',{}]],
  'Inter':[['Inter-Variable.woff2',{weight:'100 900'}]],
  'EB Garamond Italic':[['EBGaramond-Italic-Variable.woff2',{weight:'400 800',style:'italic'}]],
  'Cinzel':[['Cinzel-Variable.woff2',{weight:'400 900'}]],
  'Uncial Antiqua':[['UncialAntiqua-Regular.woff2',{}]],
  'Libre Baskerville':[['LibreBaskerville-Variable.woff2',{weight:'400 700'}]],
  'Alfa Slab One':[['AlfaSlabOne-Regular.woff2',{}]],
  'Rye':[['Rye-Regular.woff2',{}]],
  'Poiret One':[['PoiretOne-Regular.woff2',{}]],
  'Jost':[['Jost-Variable.woff2',{weight:'100 900'}]],
  'Silkscreen':[['Silkscreen-Regular.woff2',{}]],
  'Roboto Flex':[['RobotoFlex-Variable.woff2',{weight:'100 1000',stretch:'25% 151%'}]]
};
function loadFont(family){
  if(fontCache[family])return fontCache[family];
  if(LOCAL[family]&&window.FontFace){
    fontCache[family]=Promise.all(LOCAL[family].map(([file,desc])=>{
      try{const f=new FontFace(family,`url(${new URL('../fonts/'+file,HERE).href}) format("woff2")`,desc);return f.load().then(x=>document.fonts.add(x)).catch(()=>{})}catch(_){return Promise.resolve()}
    }));
    return fontCache[family];
  }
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

/* ---------- typografie: hulpfuncties ---------- */
const TYPO_ERAS=[
  {key:'roman',year:113,fam:'Cinzel',w:700,label:'Romeinse kapitaal'},
  {key:'uncial',year:600,fam:'Uncial Antiqua',w:400,label:'Unciaal'},
  {key:'gothic',year:1455,fam:'UnifrakturMaguntia',w:400,label:'Gotisch'},
  {key:'italic',year:1501,fam:'EB Garamond Italic',w:600,style:'italic',label:'Cursief'},
  {key:'garalde',year:1530,fam:'EB Garamond',w:700,label:'Garalde'},
  {key:'transitional',year:1757,fam:'Libre Baskerville',w:700,label:'Overgangsletter'},
  {key:'didone',year:1784,fam:'Playfair Display',w:900,label:'Didone'},
  {key:'slab',year:1815,fam:'Alfa Slab One',w:400,label:'Egyptienne'},
  {key:'woodtype',year:1850,fam:'Rye',w:400,label:'Houtletter'},
  {key:'deco',year:1925,fam:'Poiret One',w:400,label:'Art deco'},
  {key:'geometric',year:1927,fam:'Jost',w:600,label:'Geometrisch'},
  {key:'script',year:1942,fam:'Pacifico',w:400,label:'Penseelschrift'},
  {key:'grotesk',year:1957,fam:'Inter',w:900,label:'Neo-grotesk'},
  {key:'pixel',year:1984,fam:'Silkscreen',w:400,label:'Pixel'},
  {key:'variable',year:2016,fam:'Roboto Flex',w:1000,label:'Variabel'}
];
const SDF_N=240;
const TYPO_CACHE={};
const typoT=(k,f)=>{if(window.BramI18n){const v=BramI18n.t(k);if(v!==k)return v}return f};
function wrapText(g,text,maxW){const out=[];let line='';for(const w of String(text).split(' ')){const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t}if(line)out.push(line);return out}
const smooth01=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
function hexRGB(c){c=String(c||'#000').replace('#','');if(c.length===3)c=[...c].map(q=>q+q).join('');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16)||0)}
/* afstandstransformatie (Felzenszwalb & Huttenlocher), in één dimensie en dan in twee */
function edt1d(f,d,v,z,n){
  let k=0;v[0]=0;z[0]=-Infinity;z[1]=Infinity;
  for(let q=1;q<n;q++){
    let s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);
    while(s<=z[k]){k--;s=((f[q]+q*q)-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}
    k++;v[k]=q;z[k]=s;z[k+1]=Infinity;
  }
  k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const p=v[k];d[q]=(q-p)*(q-p)+f[p]}
}
function edt2d(g,N){
  const f=new Float64Array(N),d=new Float64Array(N),v=new Int32Array(N),z=new Float64Array(N+1);
  for(let x=0;x<N;x++){for(let y=0;y<N;y++)f[y]=g[y*N+x];edt1d(f,d,v,z,N);for(let y=0;y<N;y++)g[y*N+x]=d[y]}
  for(let y=0;y<N;y++){for(let x=0;x<N;x++)f[x]=g[y*N+x];edt1d(f,d,v,z,N);for(let x=0;x<N;x++)g[y*N+x]=d[x]}
}
/* afstandsveld van één letter: negatief binnen, positief buiten (in pixels van het N×N-raster) */
function glyphSDF(ch,fam,weight,N,style){
  const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});
  const F=s=>`${style||''} ${weight} ${s}px "${fam}", serif`.trim();
  g.font=F(100);const h=g.measureText('H').actualBoundingBoxAscent||70;let size=N*.5*100/h;
  g.font=F(size);let m=g.measureText(ch);let wd=(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)||size*.6;
  const ht=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)||size*.7;
  const fitS=Math.min(1,N*.84/wd,N*.84/ht);if(fitS<1){size*=fitS;g.font=F(size);m=g.measureText(ch)}
  const left=m.actualBoundingBoxLeft,right=m.actualBoundingBoxRight,asc=m.actualBoundingBoxAscent,desc=m.actualBoundingBoxDescent;
  g.fillStyle='#000';g.textBaseline='alphabetic';
  g.fillText(ch,N/2-(right-left)/2,N/2+(asc-desc)/2);
  const a=g.getImageData(0,0,N,N).data,INF=1e20,gi=new Float64Array(N*N),go=new Float64Array(N*N);
  // randpixels krijgen een gedeeltelijke afstand (uit de anti-aliasing): gladdere contouren
  for(let i=0;i<N*N;i++){const al=a[i*4+3]/255;gi[i]=al>=1?0:al>0?(1-al)*(1-al)*.5:INF;go[i]=al<=0?0:al<1?al*al*.5:INF}
  edt2d(gi,N);edt2d(go,N);
  const out=new Float32Array(N*N);for(let i=0;i<N*N;i++)out[i]=Math.sqrt(gi[i])-Math.sqrt(go[i]);
  return out;
}
/* twee afstandsvelden mengen en scherp tekenen op R×R pixels */
function renderBlend(cvs,A,B,f,R,rgb){
  const N=SDF_N;if(cvs.width!==R){cvs.width=cvs.height=R}
  const g=cvs.getContext('2d'),img=g.createImageData(R,R),buf=new Uint32Array(img.data.buffer);
  const sc=(N-1)/(R-1),aa=R/N,col=(rgb[2]<<16)|(rgb[1]<<8)|rgb[0],f1=1-f;
  for(let y=0;y<R;y++){const fy=y*sc,y0=fy|0,y1=Math.min(N-1,y0+1),wy=fy-y0;
    for(let x=0;x<R;x++){const fx=x*sc,x0=fx|0,x1=Math.min(N-1,x0+1),wx=fx-x0;
      const i00=y0*N+x0,i01=y0*N+x1,i10=y1*N+x0,i11=y1*N+x1;
      const d00=A[i00]*f1+B[i00]*f,d01=A[i01]*f1+B[i01]*f,d10=A[i10]*f1+B[i10]*f,d11=A[i11]*f1+B[i11]*f;
      const d=(d00*(1-wx)+d01*wx)*(1-wy)+(d10*(1-wx)+d11*wx)*wy;
      let al=.5-d*aa;if(al<=0)continue;if(al>1)al=1;
      buf[y*R+x]=((al*255|0)<<24)|col;
    }}
  g.putImageData(img,0,0);
}
/* profiel van een letter voor spatiëring: per rij de afstand van de inktrand naar binnen,
   begrensd (zodat open vormen als A of L niet als gat tellen) */
function glyphProfile(ch,fontStr,cap){
  const m=document.createElement('canvas').getContext('2d');m.font=fontStr;const me=m.measureText(ch);
  const inkL=-me.actualBoundingBoxLeft,inkR=me.actualBoundingBoxRight,pad=4,w=Math.ceil(inkR-inkL)+pad*2,h=Math.ceil(cap)+pad*2;
  const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);const g=c.getContext('2d',{willReadFrequently:true});
  g.font=fontStr;g.textBaseline='alphabetic';g.fillText(ch,pad-inkL,pad+cap);
  const data=g.getImageData(0,0,c.width,c.height).data,step=2,rows=Math.max(1,Math.floor(cap/step)),dmax=cap*.14;
  const Lp=new Float32Array(rows),Rp=new Float32Array(rows);
  for(let r=0;r<rows;r++){const y=Math.min(c.height-1,Math.round(pad+r*step+step/2));let l=-1,rr=-1;
    for(let xx=0;xx<c.width;xx++){if(data[(y*c.width+xx)*4+3]>100){if(l<0)l=xx;rr=xx}}
    Lp[r]=l<0?dmax:Math.min(dmax,Math.max(0,l-pad));
    Rp[r]=rr<0?dmax:Math.min(dmax,Math.max(0,(c.width-1-pad)-rr));
  }
  return {inkL,inkR,Lp,Rp,rows,step};
}

function BramEngine(cv,ui={}){
const x=cv.getContext('2d');
let F='Impact, sans-serif',WORD='BRAM',CH=['B','R','A','M'],PAL=[["#000","#fff","#f00","#ff0"]],C=PAL[0];
let pi=0,mi=0,W=0,H=0,D=1,t=0,last=performance.now(),modeStart=performance.now(),tr=null,running=false,raf=0,auto=true,DUR=8000,token=0;
let modes=[];
const M={x:-999,y:-999,px:0,py:0,down:false,speed:0};
/* Kantelsensor (gedeeld): zwaartekracht in schermrichting, -1..1. iOS vraagt toestemming vanuit een tik. */
const TILT={gx:0,gy:1,on:false,asked:false,
  need:typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function',
  coarse:!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)};
function onOri(e){
  if(e.beta==null||e.gamma==null)return;const r=Math.PI/180,cl=v=>Math.max(-90,Math.min(90,v));
  const gx=Math.sin(cl(e.gamma)*r),gy=Math.sin(cl(e.beta)*r);
  const a=((screen.orientation&&screen.orientation.angle)||window.orientation||0)*r;
  const sx=gx*Math.cos(a)+gy*Math.sin(a),sy=-gx*Math.sin(a)+gy*Math.cos(a);
  if(!TILT.on){TILT.gx=sx;TILT.gy=sy}else{TILT.gx+=(sx-TILT.gx)*.35;TILT.gy+=(sy-TILT.gy)*.35}TILT.on=true;
}
TILT.ask=function(){
  if(!TILT.need||TILT.asked)return;TILT.asked=true;
  try{DeviceOrientationEvent.requestPermission().then(s=>{if(s==='granted')addEventListener('deviceorientation',onOri)},()=>{})}catch(_){}
};
addEventListener('deviceorientation',onOri);   // Android: meteen; iOS: pas na toestemming komen er waarden
const sparks=[],parts=[];
let audio=null,soundOn=false,BASE=[],remixed=false;
/* Met engine/sound.js geladen: per modus een eigen instrument en toonladder */
const SVOICE={kantelen:['marimba','major',60],kalligram:['bell','pentatonic',64],zwitsers:['marimba','major',60],proefblad:['marimba','major',72],adem:['bell','lydian',60],deeltjes:['marimba','major',67],echo:['bell','lydian',67],raster:['pluck','dorian',55],stuiter:['squeak','major',72],glitch:['blip','minor',60],confetti:['tine','bright',60]};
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
let WEIGHT='',FAMILY='Anton';
function font(s){return `${WEIGHT} ${s}px ${F}`.trim()}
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
    if(TILT.on){p.vx+=.35*TILT.gx;p.vy+=.35*TILT.gy}else p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l-=.008;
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
   if(TILT.on){b.vx+=.6*TILT.gx;b.vy+=.6*TILT.gy}else b.vy+=.6;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr;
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
},
/* ================= Typografische modi ================= */

/* Metamorfose: elke letter vloeit door vijf tijdperken. Per letter en tijdperk wordt één keer
   een afstandsveld (signed distance field) berekend; mengen van twee velden geeft een vloeiende
   overgang, ook als de vormen andere gaten of uitlopers hebben. */
metamorfose:{name:'Metamorfose',quiet:true,
 init(){
  const E=TYPO_ERAS;this.T=this.T??0;this.idle=0;this.lt=0;this.jump=null;this.stop=-1;this.hold=0;
  this.word=WORD;const word=WORD,key=WORD;
  TYPO_CACHE[key]=TYPO_CACHE[key]||CH.map(()=>E.map(()=>null));
  this.fields=TYPO_CACHE[key];this.imgs=CH.map(()=>({c:document.createElement('canvas'),t:''}));
  loadFont('Space Grotesk');loadFont('Instrument Serif');
  // velden stap voor stap opbouwen, het tijdperk waar je bent eerst
  const start=Math.round(this.T*(E.length-1)),order=E.map((_,k)=>k).sort((a,b)=>Math.abs(a-start)-Math.abs(b-start));
  const next=()=>{
    if(this.word!==word||!order.length)return;
    const k=order.shift();
    if(this.fields[0][k]){next();return}
    loadFont(E[k].fam).then(()=>{
      if(this.word!==word)return;
      CH.forEach((ch,i)=>{this.fields[i][k]=glyphSDF(ch,E[k].fam,E[k].w,SDF_N,E[k].style)});
      setTimeout(next,0);
    },()=>setTimeout(next,0));
  };
  next();
 },
 draw(){
  bg();
  const now=t,dt=Math.min(.05,Math.max(0,now-this.lt));this.lt=now;
  const E=TYPO_ERAS,S=E.length-1,n=CH.length,narrow=W<700;
  const x0=W*(narrow?.07:.1),x1=W*(narrow?.93:.9),ty=H*(narrow?.76:.8);
  const toT=k=>k/S;
  // tijd: slepen = scrubben, klik = volgend tijdperk, lang stil = rondleiding langs de tijdperken
  if(M.down){const tg=Math.max(0,Math.min(1,(M.x-x0)/(x1-x0)));this.T+=(tg-this.T)*Math.min(1,dt*10);this.idle=0;this.jump=null}
  else if(this.jump!=null){this.T+=(this.jump-this.T)*Math.min(1,dt*3);if(Math.abs(this.jump-this.T)<.001){this.T=this.jump;this.jump=null;this.hold=0}}
  else{this.idle+=dt;this.hold+=dt;
    if(this.idle>15&&this.hold>9){const k=Math.round(this.T*S)+1;this.jump=toT(k>S?0:k)}}
  const u=this.T*S,near=Math.round(u);
  if(Math.abs(u-near)<.08&&near!==this.stop){this.stop=near;tone(near%8)}
  // letters
  const L=Math.min(H*(narrow?.36:.44),W*.94/(n*.6+.42)),cellW=L*.6,cy=H*(narrow?.5:.47),startX=W/2-cellW*n/2;
  const ink=hexRGB(C[1]);
  for(let i=0;i<n;i++){
    // tussen twee tijdperken golven de letters na elkaar; op een tijdperk staan ze alle vier zuiver
    const fr=u-Math.floor(u),v=Math.max(0,Math.min(S,u+(i-(n-1)/2)*.32*Math.sin(Math.PI*fr)));let k=Math.min(S-1,Math.floor(v)),f=smooth01((v-k-.15)/.7);
    let A=this.fields[i][k],B=this.fields[i][k+1];
    if(!A&&!B)continue;if(!A){A=B;f=1}if(!B){B=A;f=0}
    const im=this.imgs[i],R=Math.max(64,Math.min(360,Math.round(L*D))),key=k+':'+f.toFixed(3)+'|'+R+'|'+C[1]+(A===B?'s':'');
    if(im.t!==key){renderBlend(im.c,A,B,f,R,ink);im.t=key}
    x.drawImage(im.c,startX+i*cellW+cellW/2-L/2,cy-L/2,L,L);
  }
  // tijdlijn: alle jaren, de naam alleen bij het actieve tijdperk (die staat in de kaart)
  const fs=Math.max(12,Math.min(16,W*.0115));
  x.strokeStyle=C[1];x.globalAlpha=.8;x.lineWidth=1.5;x.beginPath();x.moveTo(x0,ty);x.lineTo(x1,ty);x.stroke();
  x.textAlign='center';x.textBaseline='top';
  E.forEach((e,k)=>{const px=x0+(x1-x0)*k/S,on=k===near;
    x.globalAlpha=on?1:.75;x.fillStyle=C[1];x.beginPath();x.arc(px,ty,on?6:4,0,7);x.fill();
    if(!narrow||on||k%2===0){x.globalAlpha=on?1:.55;x.font=`italic ${fs*(on?1.25:1.05)}px "Instrument Serif", serif`;x.fillText(String(e.year),px,ty+12)}});
  x.globalAlpha=1;
  const kx=x0+(x1-x0)*this.T;
  x.fillStyle=C[2];x.globalAlpha=.25;x.beginPath();x.arc(kx,ty,20,0,7);x.fill();x.globalAlpha=1;x.beginPath();x.arc(kx,ty,11,0,7);x.fill();
  // kaart met weetje, zichtbaar rond een tijdperk
  const e=E[near],al=smooth01(1-Math.abs(u-near)*2.6);
  const top=narrow?Math.max(H*.2,168):H*.13,lx=W*(narrow?.07:.06),maxW=narrow?W*.86:Math.min(W*.5,620);
  const yr=Math.round(E[Math.min(S-1,Math.floor(u))].year+(E[Math.min(S,Math.floor(u)+1)].year-E[Math.min(S-1,Math.floor(u))].year)*(u-Math.min(S-1,Math.floor(u))));
  x.textBaseline='alphabetic';x.fillStyle=C[1];
  x.textAlign='right';x.font=`italic ${Math.min(H*.1,W*(narrow?.12:.075))}px "Instrument Serif", serif`;x.fillText(String(yr),W*(narrow?.93:.94),top+Math.min(H*.06,W*.05));
  x.textAlign='left';
  if(al>.02){
    x.globalAlpha=al;
    const big=Math.max(20,Math.min(34,W*.024));
    x.font=`600 ${big}px "Space Grotesk", sans-serif`;x.fillText(typoT('era.'+e.key,e.label),lx,top+big*.9);
    const bs=Math.max(14,Math.min(18,W*.0125));x.font=`400 ${bs}px "Space Grotesk", sans-serif`;
    const lines=wrapText(x,typoT('fact.'+e.key,''),maxW).slice(0,narrow?5:4);
    lines.forEach((ln,q)=>x.fillText(ln,lx,top+big*.9+bs*1.7+q*bs*1.45));
    x.globalAlpha=al*.6;x.font=`500 ${bs*.85}px "Space Grotesk", sans-serif`;
    x.fillText(typoT('meta.shown','Getoond in')+' '+e.fam.replace(' Italic',' (cursief)'),lx,top+big*.9+bs*1.7+lines.length*bs*1.45+bs*.6);
    x.globalAlpha=1;
  }
  x.globalAlpha=.6;x.font=`500 ${fs}px "Space Grotesk", sans-serif`;x.textBaseline='top';
  x.fillText(typoT('meta.hint','Sleep door de tijd · klik voor het volgende tijdperk'),x0,ty+fs*2.9);x.globalAlpha=1;x.textBaseline='alphabetic';
 },
 click(){const S=TYPO_ERAS.length-1,k=Math.round(this.T*S)+1;this.jump=(k>S?0:k)/S;this.idle=0}
},

/* Spatiëring: de motor meet de witruimte tussen elk letterpaar (profielen op kapitaalhoogte, met
   begrensde diepte). Gelijke oppervlakte = optisch gelijke afstand. Sleep letters; klik ernaast en
   het woord spatieert zichzelf. */
/* Proefblad: een levend letterproefblad dat door de 15 tijdperken van TYPO_ERAS bladert.
   Hulplijnen (stokhoogte, kapitaalhoogte, x-hoogte, basislijn, staart) met maten in em, per letter het
   breedtekader, tekenset en een waterval met een pangram in de taal van de bezoeker.
   Tik: volgend tijdperk · horizontaal bewegen: gewicht (variabele fonts) · boven een letter: witruimte links/rechts.
   Zonder interactie bladert het na 9 s zelf verder. */
/* Zwitsers raster: een levende affiche in de Internationale Typografische Stijl.
   Modulair raster (staand 4×8, liggend 8×5), onzichtbaar tot de cursor het oproept (met nummers en maten).
   Elementen: het woord (Inter 900), stroken die op de maat module voor module meespringen, concentrische ringen
   (musica viva), een metaregel en drie tekstkolommen NL/IT/EN naast elkaar (Zwitserse affiches zijn meertalig).
   Slepen: element klikt vast in het raster. Tik op een lege plek: volgende compositie. */
/* Kalligram (naar Apollinaire): het woord bestaat uit honderden kleine woorden van een doorlopend prozagedicht
   (kalli.nl/it/en). Regels tekst vullen de lettervormen; leesbaar binnen elke letter.
   Start: zwerm die in leesvolgorde landt. Bewegen: woorden wijken uit. Vasthouden: zwerm rond de vinger.
   Tik: gedicht in een andere taal; de zwerm bouwt de naam opnieuw. Let op: geen variabele 'C' (palet). */
kalligram:{name:'Kalligram',quiet:true,
 init(){this.ready=false;this.sz='';this.lt=t;this.words=[];this.lang=null;this.hold=0;
  Promise.all([loadFont('EB Garamond'),loadFont('Anton')]).then(()=>{this.ready=true},()=>{this.ready=true})},
 text(l){return (window.BramI18n?BramI18n.t('kalli.'+l):'')||'BRAM'},
 /* lettervorm → horizontale stroken per tekstregel → doelposities voor woorden */
 build(lang){
  const top=W<700?100:80,bot=Math.max(120,H*.15),aw=W*.9,ah=H-top-bot;
  const mk=document.createElement('canvas');mk.width=Math.ceil(W);mk.height=Math.ceil(H);const g=mk.getContext('2d',{willReadFrequently:true});
  // staand: het woord op twee regels (BR / AM) zodat de letters groot genoeg zijn om tekst te dragen
  const full=CH.join(''),port=H>W*1.15&&full.length>=4,lines=port?[full.slice(0,Math.ceil(full.length/2)),full.slice(Math.ceil(full.length/2))]:[full];
  g.font='400 100px Anton, sans-serif';g.textBaseline='alphabetic';if('letterSpacing' in g)g.letterSpacing='3px';
  const cap=g.measureText('H').actualBoundingBoxAscent||72,widest=Math.max(...lines.map(l=>g.measureText(l).width)),gapL=.12;
  let S=Math.min(100*aw/widest,100*ah/(cap*(lines.length+gapL*(lines.length-1))));
  g.font=`400 ${S}px Anton, sans-serif`;if('letterSpacing' in g)g.letterSpacing=(S*.03)+'px';
  const capS=cap*S/100,blockH=capS*lines.length+capS*gapL*(lines.length-1);let base=top+(ah-blockH)/2+capS;
  const tops=[],bases=[];g.fillStyle='#000';
  for(const l of lines){const tw=g.measureText(l).width;g.fillText(l,(W-tw)/2,base);tops.push(base-capS);bases.push(base);base+=capS*(1+gapL)}
  this.mask=mk;
  const d=g.getImageData(0,0,mk.width,mk.height).data,mw=mk.width;
  // woordgrootte: genoeg woorden voor leesbaarheid, niet te veel voor de snelheid
  const fs=Math.max(8.5,Math.min(15,S*.062)),lh=fs*1.02;
  const meas=document.createElement('canvas').getContext('2d');meas.font=`500 ${fs}px "EB Garamond", serif`;
  const src=this.text(lang).split(/\s+/).filter(Boolean),sp=meas.measureText(' ').width;
  let wi=0;const out=[];
  const pend=[],wcache=new Map();
  const queue=j=>{while(pend.length<=j)pend.push(src[(wi++)%src.length]);return pend[j]};
  const take=j=>pend.splice(j,1)[0];
  const wid=s=>{let w=wcache.get(s);if(w===undefined){w=meas.measureText(s).width;wcache.set(s,w)}return w};
  for(let li=0;li<tops.length;li++)for(let y=tops[li]+lh*.82;y<bases[li]+2;y+=lh){
   // stroken waar de letter 'inkt' heeft op deze regel (gemeten over de hoogte van de regel)
   let x=0,spans=[];const r1=Math.round(y-fs*.62)*mw,r2=Math.round(y-fs*.05)*mw;
   const ink=xx=>d[(r1+xx)*4+3]>=128&&d[(r2+xx)*4+3]>=128;
   while(x<mw){while(x<mw&&!ink(x))x++;const a=x;while(x<mw&&ink(x))x++;if(x-a>fs*1.1)spans.push([a,x])}
   for(const [a,b] of spans){
    // woorden die passen, daarna uitvullen: strakke randen maken de lettervorm leesbaar
    // smalle stroken (staand scherm): kijk een paar woorden vooruit naar een woord dat wél past
    const row=[];let used=0;
    while(true){let k=-1;
     for(let j=0;j<6;j++){const w=wid(queue(j));if(used+(row.length?sp:0)+w<=b-a){k=j;break}}
     if(k<0)break;const s=take(k),w=wid(s);used+=(row.length?sp:0)+w;row.push({s,w})}
    if(!row.length)continue;
    let extra=row.length>1?(b-a-used)/(row.length-1):0;if(extra>fs*1.6)extra=0;   // niet uitvullen tot gaten
    let cx=a;
    for(const o of row){out.push({s:o.s,w:o.w,tx:cx,ty:y,first:/^[A-ZÀ-Ý]/.test(o.s)});cx+=o.w+sp+extra}
   }
  }
  this.fs=fs;this.lang=lang;
  // nieuwe zwerm: start buiten beeld/boven, landt in leesvolgorde
  const old=this.words;this.leaving=old.map(o=>Object.assign(o,{leave:true,vx:(Math.random()-.5)*600,vy:-200-Math.random()*400}));
  const n=out.length;
  this.words=out.map((o,i)=>Object.assign(o,{x:Math.random()*W,y:-40-Math.random()*H*.6,vx:(Math.random()-.5)*80,vy:40+Math.random()*80,ang:(Math.random()-.5)*2,
   due:t+.4+i/n*3.2,landed:false,dx:0,dy:0}));
  this.chimeAt=t+.4;this.chimes=0;
 },
 click(){const L=['nl','it','en'];this.build(L[(L.indexOf(this.lang)+1)%3]);tone(2,.5)},
 draw(){
  x.globalAlpha=1;x.globalCompositeOperation='source-over';bg();
  if(!this.ready)return;
  const lang0=window.BramI18n?BramI18n.lang:'nl';
  if(this.sz!==W+'x'+H){this.sz=W+'x'+H;this.words=[];this.build(this.lang||lang0)}
  const dt=Math.min(.05,Math.max(0,t-this.lt));this.lt=t;
  const inside=M.x>0&&M.x<W&&M.y>0&&M.y<H;
  this.hold+=((M.down&&inside?1:0)-this.hold)*Math.min(1,dt*4);
  // schim van de lettervorm zolang de zwerm nog landt
  const landedN=this.words.reduce((a,w)=>a+(w.landed?1:0),0),prog=this.words.length?landedN/this.words.length:1;
  x.globalAlpha=.07+.05*(1-prog);x.drawImage(this.mask,0,0,W,H);x.globalAlpha=1;   // zachte schim van de letters
  const fs=this.fs;x.font=`500 ${fs}px "EB Garamond", serif`;x.textBaseline='alphabetic';x.textAlign='left';
  const RR=Math.min(W,H)*.11,HR=Math.min(W,H)*.28;
  // vertrekkende woorden van de vorige taal
  for(const w of this.leaving){w.vy+=260*dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.ang+=w.vx*dt*.004}
  this.leaving=this.leaving.filter(w=>w.y<H+40&&w.y>-H&&w.x>-200&&w.x<W+200);
  x.fillStyle=C[1];x.globalAlpha=.35;
  for(const w of this.leaving){x.save();x.translate(w.x,w.y);x.rotate(w.ang);x.fillText(w.s,0,0);x.restore()}
  x.globalAlpha=1;
  for(const w of this.words){
   if(t<w.due){ // zwermen: stroming met zachte wervelingen
    const fx=Math.sin(w.y*.012+t*.9)+Math.cos(w.x*.009-t*.6),fy=Math.cos(w.x*.011+t*.7)-Math.sin(w.y*.008+t*.5);
    w.vx+=fx*60*dt;w.vy+=fy*60*dt+12*dt;w.vx*=.985;w.vy*=.985;
    w.x+=w.vx*dt;w.y+=w.vy*dt;if(w.y>H*.85)w.vy-=40*dt;w.ang+=(Math.atan2(w.vy,w.vx)*.15-w.ang)*dt*2;
   }else{
    // naar de plek (kritisch gedempte veer), uitwijken voor de cursor, zwermen bij vasthouden
    let gx=w.tx,gy=w.ty;
    if(inside){const ddx=w.tx-M.x,ddy=w.ty-M.y,dist=Math.hypot(ddx,ddy);
     if(this.hold>.05&&dist<HR){const a=Math.atan2(ddy,ddx)+t*(1.8+((w.tx*7)%1))*this.hold,rad=(RR*.6+dist*.55)*(1-.25*this.hold);
      gx=w.tx+(M.x+Math.cos(a)*rad-w.tx)*this.hold;gy=w.ty+(M.y+Math.sin(a)*rad-w.ty)*this.hold}
     else if(dist<RR){const k=(1-dist/RR)**2*RR*.9;gx+=ddx/(dist||1)*k;gy+=ddy/(dist||1)*k}}
    const kk=w.landed?18:9;w.vx+=((gx-w.x)*kk-w.vx*2*Math.sqrt(kk))*dt;w.vy+=((gy-w.y)*kk-w.vy*2*Math.sqrt(kk))*dt;
    w.x+=w.vx*dt;w.y+=w.vy*dt;w.ang+=(0-w.ang)*Math.min(1,dt*6);
    if(!w.landed&&Math.hypot(w.x-w.tx,w.y-w.ty)<2){w.landed=true}
   }
   const moving=Math.abs(w.vx)+Math.abs(w.vy)>3||Math.abs(w.ang)>.02;
   x.fillStyle=w.first?C[2]:C[1];
   if(moving){x.save();x.translate(w.x,w.y);x.rotate(w.ang);x.fillText(w.s,0,0);x.restore()}else x.fillText(w.s,w.x,w.y);
  }
  // zachte bellen terwijl de naam zich vult
  if(prog<1&&t>this.chimeAt){this.chimeAt=t+.35;tone((this.chimes++)%6,.22)}
  // taal en aanwijzing
  const sf=Math.max(11,Math.min(W,H)*.017);x.font=`500 ${sf}px "EB Garamond", serif`;x.textAlign='center';x.fillStyle=C[1];x.globalAlpha=.6;
  let hy=H-Math.max(118,H*.15)+sf*2.2;
  for(const ln of wrapText(x,typoT('kalli.hint','Beweeg: de woorden wijken uit · houd vast: ze zwermen om je vinger · tik: het gedicht in een andere taal')+'  ('+String(this.lang).toUpperCase()+')',W*.84)){x.fillText(ln,W/2,hy);hy+=sf*1.35}
  x.globalAlpha=1;x.textAlign='left';
 }
},
/* Kantelen: de letters zijn knikkers op een tafel. Kantel de telefoon (of beweeg de muis) en rol
   elke letter in zijn eigen kuiltje. Alles op zijn plek = de naam staat, met je tijd. */
kantelen:{name:'Kantelen',quiet:true,tilt:true,
 init(){this.sz='';this.lt=t;this.best=this.best||0},
 bounds(){const top=W<700?112:84,bot=H-Math.max(W<700?162:100,H*.15);return [14,top,W-14,bot]},
 layout(){
  const n=CH.length,[L,T,R,B]=this.bounds();
  const r=Math.max(15,Math.min((R-L)/(n*2.45+.6),(B-T)*.09,64));this.r=r;
  const gap=r*2.4,x0=W/2-(n-1)*gap/2,sy=T+(B-T)*.5;
  this.slots=CH.map((ch,i)=>({ch,x:x0+i*gap,y:sy,ball:-1}));
  const tint=[C[2],C[3],C[1]];
  this.balls=[];
  for(let i=0;i<n;i++){let bx,by,tries=0;
   do{bx=rnd(L+r*1.2,R-r*1.2);by=Math.random()<.5?rnd(T+r*1.2,sy-r*2.6):rnd(sy+r*2.6,B-r*1.2);tries++}
   while(tries<60&&this.balls.some(o=>Math.hypot(o.x-bx,o.y-by)<r*2.3));
   this.balls.push({ch:CH[i],x:bx,y:by,vx:0,vy:0,a:rnd(-2.5,2.5),slot:-1,c:tint[i%3],hit:0})}
  this.t0=t;this.done=0;this.flash=0;this.sz=W+'x'+H;if(window.__BRAM_TEST)window.__kant=this;
 },
 grav(){
  if(TILT.on)return [TILT.gx,TILT.gy,'sensor'];
  if(M.x>-900&&(M.down||!TILT.coarse)){let gx=(M.x-W/2)/(W*.42),gy=(M.y-H/2)/(H*.42);const l=Math.hypot(gx,gy);if(l>1){gx/=l;gy/=l}return [gx,gy,'pointer']}
  return [Math.sin(t*.37)*.3,Math.cos(t*.29)*.3,'auto'];
 },
 clack(v,px){if(SND&&soundOn&&v>1.3)SND.play('clack',{note:Math.floor(rnd(0,5)),root:72,x:px/W,vel:Math.min(1,v/9)*.8})},
 capture(b,s,bi){s.ball=bi;b.slot=this.slots.indexOf(s);b.vx=b.vy=0;
  const k=this.slots.filter(o=>o.ball>=0).length;tone(k+1,1);
  if(k===this.slots.length){this.done=t;this.time=t-this.t0;if(!this.best||this.time<this.best)this.best=this.time;this.newBest=this.best===this.time;
   for(const o of this.slots)burst(o.x,o.y,26,o.ch);setTimeout(()=>{tone(this.slots.length+3,1);tone(this.slots.length+5,1)},180)}},
 step(f,gx,gy){
  const r=this.r,[L,T,R,B]=this.bounds(),A=.5*f,bs=this.balls;
  for(let bi=0;bi<bs.length;bi++){const b=bs[bi];if(b.slot>=0)continue;
   b.vx+=gx*A;b.vy+=gy*A;
   // kuiltjes: alleen het eigen kuiltje trekt (dezelfde letter mag elk passend kuiltje nemen)
   if(t>(b.cool||0))for(const s of this.slots){if(s.ball>=0||s.ch!==b.ch)continue;const dx=s.x-b.x,dy=s.y-b.y,d=Math.hypot(dx,dy);
    if(d<r*1.05){b.vx+=dx*.05*f;b.vy+=dy*.05*f;const dmp=Math.pow(.86,f);b.vx*=dmp;b.vy*=dmp;
     if(d<r*.2&&Math.hypot(b.vx,b.vy)<1.4){this.capture(b,s,bi);break}}}
   if(b.slot>=0)continue;
   const fr=Math.pow(.993,f);b.vx*=fr;b.vy*=fr;b.x+=b.vx*f;b.y+=b.vy*f;
   if(b.x<L+r){b.x=L+r;this.clack(Math.abs(b.vx),b.x);b.vx=Math.abs(b.vx)*.5}
   if(b.x>R-r){b.x=R-r;this.clack(Math.abs(b.vx),b.x);b.vx=-Math.abs(b.vx)*.5}
   if(b.y<T+r){b.y=T+r;this.clack(Math.abs(b.vy),b.x);b.vy=Math.abs(b.vy)*.5}
   if(b.y>B-r){b.y=B-r;this.clack(Math.abs(b.vy),b.x);b.vy=-Math.abs(b.vy)*.5}
  }
  // botsen: vrije knikkers onderling, en tegen knikkers die al vastliggen
  for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],c=bs[j];
   const dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy)||.001;if(d>=r*2)continue;
   const nx=dx/d,ny=dy/d,ov=r*2-d,fa=a.slot<0,fc=c.slot<0;if(!fa&&!fc)continue;
   const wa=fa&&fc?.5:fa?1:0,wc=1-wa;a.x-=nx*ov*wa;a.y-=ny*ov*wa;c.x+=nx*ov*wc;c.y+=ny*ov*wc;
   const rv=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;if(rv>=0)continue;
   const jmp=-(1.6)*rv/((fa?1:0)+(fc?1:0));this.clack(-rv,a.x);
   if(fa){a.vx-=jmp*nx;a.vy-=jmp*ny}if(fc){c.vx+=jmp*nx;c.vy+=jmp*ny}}
 },
 draw(){
  x.globalAlpha=1;if(this.sz!==W+'x'+H)this.layout();
  const dt=Math.min(.05,Math.max(0,t-this.lt));this.lt=t;const f=dt*60;
  const [gx,gy,src]=this.grav();this.g=[gx,gy];
  // rollen: hoek volgt de baan van de knikker
  const gl=Math.hypot(gx,gy);
  this.step(f/2,gx,gy);this.step(f/2,gx,gy);
  for(const b of this.balls){if(b.slot>=0){b.a*=Math.pow(.84,f);continue}
   const sp=Math.hypot(b.vx,b.vy);if(sp>.02){const dir=gl>.05?Math.sign(b.vx*gy-b.vy*gx||1):Math.sign(b.vx||1);b.a+=-dir*sp/this.r*f}}
  // klaar: even laten staan, dan weer losschudden
  if(this.done&&t-this.done>3.4){
   for(const s of this.slots)s.ball=-1;
   for(const b of this.balls){b.slot=-1;b.cool=t+1.6;const an=rnd(0,7),v=rnd(8,14);b.vx=Math.cos(an)*v;b.vy=Math.sin(an)*v}
   this.done=0;this.t0=t;tone(0,.5)}
  bg();const r=this.r;
  // tafel: kuiltjes met spooklettertje
  x.textAlign='center';x.textBaseline='middle';
  for(const s of this.slots){
   x.fillStyle=C[1];x.globalAlpha=.07;x.beginPath();x.arc(s.x,s.y,r*1.02,0,7);x.fill();
   x.globalAlpha=.28;x.setLineDash([3,5]);x.lineWidth=1.5;x.strokeStyle=C[1];x.beginPath();x.arc(s.x,s.y,r*1.08,0,7);x.stroke();x.setLineDash([]);
   x.globalAlpha=.2;x.font=font(r*1.15);x.fillStyle=C[1];x.fillText(s.ch,s.x,s.y+r*.04);x.globalAlpha=1}
  // knikkers
  const done=this.done?Math.min(1,(t-this.done)/.4):0;
  for(const b of this.balls){
   const lift=b.slot>=0?0:1;
   x.fillStyle='#000';x.globalAlpha=.16*lift+.06;x.beginPath();x.arc(b.x+r*.1-gx*r*.12,b.y+r*.16-gy*r*.12,r,0,7);x.fill();
   x.globalAlpha=1;x.fillStyle=b.c;x.beginPath();x.arc(b.x,b.y,r,0,7);x.fill();
   if(done&&b.slot>=0){x.strokeStyle=C[1];x.lineWidth=2+2*done;x.beginPath();x.arc(b.x,b.y,r+3+done*3,0,7);x.stroke()}
   x.save();x.translate(b.x,b.y);x.rotate(b.a);x.font=font(r*1.15);x.fillStyle=b.c===C[0]?C[1]:C[0];x.fillText(b.ch,0,r*.04);x.restore();
   x.fillStyle='#fff';x.globalAlpha=.28;x.beginPath();x.ellipse(b.x-r*.36,b.y-r*.42,r*.3,r*.16,-.6,0,7);x.fill();x.globalAlpha=1}
  // waterpas: de bel loopt naar de hoge kant
  const [Lb,Tb,Rb,Bb]=this.bounds(),sy=this.slots[0].y,lx=W/2,ly=Math.min(Bb-26,sy+r*2.9),lr=17;
  x.strokeStyle=C[1];x.globalAlpha=.35;x.lineWidth=1.5;x.beginPath();x.arc(lx,ly,lr,0,7);x.stroke();
  x.beginPath();x.moveTo(lx-5,ly);x.lineTo(lx+5,ly);x.moveTo(lx,ly-5);x.lineTo(lx,ly+5);x.stroke();
  x.globalAlpha=.85;x.fillStyle=C[2];x.beginPath();x.arc(lx-gx*lr*.62,ly-gy*lr*.62,6,0,7);x.fill();x.globalAlpha=1;
  // tijd en aanwijzing
  const sf=Math.max(12,Math.min(W,H)*.018);x.font=`500 ${sf}px "Space Grotesk", sans-serif`;x.fillStyle=C[1];
  const el=this.done?this.time:t-this.t0,secs=el.toFixed(1).replace('.',(window.BramI18n&&BramI18n.lang==='en')?'.':',');
  x.globalAlpha=this.done?1:.55;x.font=`${this.done?600:500} ${this.done?sf*1.6:sf}px "Space Grotesk", sans-serif`;
  const head=this.done?(CH.join('')+' · '+secs+' s'+(this.newBest&&this.best?'  ★':'')):secs+' s';
  x.fillText(head,W/2,sy-r*2.6);x.globalAlpha=1;
  let msg;
  if(TILT.coarse&&TILT.need&&!TILT.on&&!TILT.asked)msg=typoT('tilt.ask','Tik om kantelen aan te zetten');
  else if(src==='sensor')msg=typoT('tilt.hint','Kantel je telefoon: rol elke letter in zijn eigen kuiltje · tik: knikkers wegschieten');
  else if(TILT.coarse)msg=typoT('tilt.hintTouch','Houd je vinger op het scherm: de tafel helt naar je vinger · tik: wegschieten');
  else msg=typoT('tilt.hintMouse','Beweeg de muis: de tafel helt mee · rol elke letter in zijn kuiltje · klik: wegschieten');
  x.font=`500 ${sf}px "Space Grotesk", sans-serif`;x.globalAlpha=TILT.need&&!TILT.on&&!TILT.asked&&TILT.coarse?.95:.6;
  let hy=Bb+sf*1.3;for(const ln of wrapText(x,msg,W*.86)){x.fillText(ln,W/2,hy);hy+=sf*1.35}
  x.globalAlpha=1;x.textAlign='left';
 },
 click(px,py){
  TILT.ask();const r=this.r;
  for(let bi=0;bi<this.balls.length;bi++){const b=this.balls[bi],dx=b.x-px,dy=b.y-py,d=Math.hypot(dx,dy)||1;if(d>r*4.5)continue;
   if(b.slot>=0){if(d>r*1.2&&!this.done)continue;this.slots[b.slot].ball=-1;b.slot=-1;b.cool=t+.8;if(this.done){this.done=0;this.t0=t}}
   const k=3+9*(1-d/(r*4.5));b.vx+=dx/d*k;b.vy+=dy/d*k}
  this.clack(6,px);
 }
},
zwitsers:{name:'Zwitsers raster',quiet:true,
 init(){this.ready=false;this.comp=0;this.lt=t;this.beat=t;this.drag=null;this.grid=0;this.els=null;this.sz='';
  Promise.all([loadFont('Inter')]).then(()=>{this.ready=true},()=>{this.ready=true})},
 /* raster en rekenhulp: moduleposities (c,r,w,h) → pixels */
 layout(){
  const port=H>W*1.05,C=port?4:8,R=port?8:6,m=Math.max(18,Math.min(W,H)*.055),top=W<700?96:72,bot=Math.max(118,H*.15);
  const gx0=m,gy0=top,gx1=W-m,gy1=H-bot,gut=Math.min(W,H)*.014;
  const mw=(gx1-gx0-gut*(C-1))/C,mh=(gy1-gy0-gut*(R-1))/R;
  this.G={C,R,gx0,gy0,gx1,gy1,gut,mw,mh,port};
 },
 px(e){const G=this.G;return {x:G.gx0+e.c*(G.mw+G.gut),y:G.gy0+e.r*(G.mh+G.gut),w:e.w*G.mw+Math.max(0,e.w-1)*G.gut,h:e.h*G.mh+Math.max(0,e.h-1)*G.gut}},
 /* composities: doelposities in modules */
 targets(k){
  const {C,R}=this.G,q=(f,N)=>Math.round(f*N),T={};
  const body=(r,c0,w)=>{const cw=Math.max(1,Math.floor(w/3));[0,1,2].forEach(i=>T['b'+i]={c:c0+i*cw,r,w:cw,h:1})};
  if(k===0){ // Stroken: trap van stroken rechts, woord onderaan
   T.meta={c:0,r:0,w:C,h:1};
   for(let i=0;i<5;i++){const w=Math.max(1,Math.min(C,q(.3+.14*i,C)));T['s'+i]={c:C-w,r:1.25+i*(R-4.5)/5,w,h:.3,vert:false}}
   T.arc={c:q(.22,C),r:q(.5,R)-.5,w:Math.max(1,q(.3,C)),h:Math.max(1,q(.3,C)),rings:5};
   body(R-3,0,C);T.head={c:0,r:R-2,w:C,h:2,rot:0};
  }else if(k===1){ // Musica viva: grote ringen rechts, woord verticaal links
   T.head={c:0,r:0,w:1,h:R,rot:1};T.meta={c:1,r:0,w:C-1,h:1};
   T.arc={c:C,r:q(.42,R),w:Math.max(2,q(.75,C)),h:Math.max(2,q(.75,C)),rings:8};
   for(let i=0;i<5;i++)T['s'+i]={c:1+(i%2),r:R-.7-i*.42,w:Math.max(1,C-1-i%3),h:.2,vert:false};
   body(1,1,C-1);
  }else if(k===2){ // Diagonaal: woord boven, stroken als trap naar rechtsonder
   T.head={c:0,r:0,w:C,h:2,rot:0};T.meta={c:0,r:R-1,w:C,h:1};
   for(let i=0;i<5;i++)T['s'+i]={c:Math.min(C-2,q(i/5,C)),r:2.2+i*(R-4.4)/5,w:2,h:.42,vert:false};
   T.arc={c:C-1,r:R-2,w:Math.max(1,q(.25,C)),h:Math.max(1,q(.25,C)),rings:4};
   body(2+Math.round((R-4)/2),0,Math.max(3,q(.6,C)));
  }else{ // Kolommen: verticale balken, woord in het midden
   T.meta={c:0,r:0,w:C,h:1};
   for(let i=0;i<5;i++){const r=1+(i%3)*.5;T['s'+i]={c:i*(C-1)/5,r,w:.32,h:Math.max(1,Math.min(R-4-r,1+i*.6)),vert:true}}
   T.head={c:0,r:R-2,w:C,h:2,rot:0};
   T.arc={c:C-1,r:1,w:1,h:1,rings:3};body(R-4,0,C);
  }
  return T;
 },
 setComp(k){
  this.comp=k;const T=this.targets(k);
  if(!this.els){this.els={};for(const id in T)this.els[id]=Object.assign({},T[id],{rotA:T[id].rot||0,from:null})}
  let n=0;for(const id in T){const e=this.els[id];e.to=Object.assign({},T[id],{rmax:T[id].r});e.from={c:e.c,r:e.r,w:e.w,h:e.h,rotA:e.rotA};e.t0=t+(n++)*.045;e.rings=T[id].rings||e.rings;e.vert=T[id].vert}
 },
 click(px,py){if(this.dragged){this.dragged=false;return}this.setComp((this.comp+1)%4);tone(this.comp*2%6,.5)},
 hit(px,py){
  const order=['s0','s1','s2','s3','s4','head','meta','arc'];   // ringen als laatste: ze liggen onderop en zijn groot
  for(const id of order){const e=this.els[id],b=this.px(e);const pad=10;
   if(id==='arc'){if(Math.hypot(px-b.x,py-b.y)<b.w*.95)return id;continue}
   const rot=id==='head'&&e.rotA>.5;const bw=rot?b.h:b.w,bh=rot?b.w:b.h;
   if(px>b.x-pad&&px<b.x+bw+pad&&py>b.y-pad&&py<b.y+bh+pad)return id}
  return null;
 },
 draw(){
  x.globalAlpha=1;x.globalCompositeOperation='source-over';   // de vonkjeslaag van de motor laat de alpha soms op 0 staan
  bg();if(!this.ready)return;
  const sz=W+'x'+H;if(sz!==this.sz){this.sz=sz;this.layout();this.els=null;this.setComp(this.comp)}
  const dt=Math.min(.05,Math.max(0,t-this.lt));this.lt=t;const G=this.G,NC=G.C,NR=G.R;   // NC/NR: niet NC, dat is het palet
  // animatie naar doelposities (snel, met een klein overschot: 'klik')
  for(const id in this.els){const e=this.els[id];if(e===this.drag?.e||!e.to)continue;
   const k=Math.min(1,Math.max(0,(t-e.t0)/.42)),ez=k<1?1-Math.pow(1-k,3)*(1-2.2*k*(1-k)):1;
   for(const p of ['c','r','w','h'])e[p]=e.from[p]+(e.to[p]-e.from[p])*ez;e.rotA=e.from.rotA+((e.to.rot||0)-e.from.rotA)*ez}
  // slepen
  const inside=M.x>0&&M.x<W&&M.y>0&&M.y<H;
  if(M.down&&!this.drag&&inside){const id=this.hit(M.x,M.y);if(id){const e=this.els[id];this.drag={id,e,sx:M.x,sy:M.y,c:e.c,r:e.r,moved:false}}}
  if(this.drag){const d=this.drag,e=d.e,dc=(M.x-d.sx)/(G.mw+G.gut),dr=(M.y-d.sy)/(G.mh+G.gut);
   if(Math.hypot(M.x-d.sx,M.y-d.sy)>6)d.moved=true;e.c=d.c+dc;e.r=d.r+dr;
   if(!M.down){ // loslaten: vastklikken in het raster
    const to={c:Math.round(e.c),r:Math.round(e.r*2)/2,w:e.w,h:e.h,rot:e.to?e.to.rot:0};
    to.c=Math.max(d.id==='arc'?0:-0,Math.min(d.id==='arc'?NC:NC-Math.max(1,Math.round(e.w)),to.c));to.r=Math.max(0,Math.min(NR-.3,to.r));
    e.from={c:e.c,r:e.r,w:e.w,h:e.h,rotA:e.rotA};e.to=to;e.t0=t;e.hold=t+5;
    if(d.moved){this.dragged=true;tone(3,.45)}this.drag=null}}
  // meespringen op de maat
  if(t-this.beat>.62){this.beat=t;const i=Math.floor(Math.random()*5),e=this.els['s'+i];
   if(e&&e.to&&!(e.hold>t)&&!this.drag){const dir=Math.random()<.5?-1:1;
    if(e.vert){e.from={c:e.c,r:e.r,w:e.w,h:e.h,rotA:e.rotA};e.to=Object.assign({},e.to,{r:Math.max(0,Math.min(e.to.rmax??NR-e.h,Math.round(e.to.r)+dir))})}   // niet de tekst in
    else{e.from={c:e.c,r:e.r,w:e.w,h:e.h,rotA:e.rotA};e.to=Object.assign({},e.to,{c:Math.max(0,Math.min(NC-e.to.w,Math.round(e.to.c)+dir))})}
    e.t0=t;tone((i+Math.round(e.to.c||0))%6,.32)}}
  // raster: verschijnt rond de cursor en tijdens slepen
  this.grid+=((this.drag?1:inside&&!M.down?.55:0)-this.grid)*Math.min(1,dt*5);
  if(this.grid>.02){
   x.save();x.lineWidth=1;
   for(let c=0;c<NC;c++)for(let r=0;r<NR;r++){const b=this.px({c,r,w:1,h:1});
    const near=this.drag?1:Math.max(0,1-Math.hypot(b.x+b.w/2-M.x,b.y+b.h/2-M.y)/(Math.max(G.mw,G.mh)*2.4));
    if(near<=0)continue;x.globalAlpha=this.grid*near*.55;x.strokeStyle=C[3];x.fillStyle=C[3];
    x.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1);x.globalAlpha=this.grid*near*.06;x.fillRect(b.x,b.y,b.w,b.h)}
   const fs=Math.max(9,Math.min(12,G.mw*.12));x.font=`500 ${fs}px Inter, sans-serif`;x.fillStyle=C[3];x.globalAlpha=this.grid*.8;x.textAlign='center';
   for(let c=0;c<NC;c++){const b=this.px({c,r:0,w:1,h:1});x.fillText(String(c+1),b.x+b.w/2,G.gy0-6)}
   x.textAlign='right';for(let r=0;r<NR;r++){const b=this.px({c:0,r,w:1,h:1});x.fillText('ABCDEFGH'[r],G.gx0-5,b.y+fs)}
   x.textAlign='right';x.fillText(`${typoT('swiss.grid','raster')} ${NC} × ${NR} · ${typoT('swiss.col','kolom')} ${Math.round(G.mw)} px · ${typoT('swiss.gut','goot')} ${Math.round(G.gut)} px`,G.gx1,G.gy1+fs*1.8);
   x.restore();x.textAlign='left';
  }
  const E=this.els;
  // ringen (musica viva)
  {const e=E.arc,b=this.px(e),cx=b.x,cy=b.y,maxR=b.w,n=e.rings||5;
   x.save();x.beginPath();x.rect(G.gx0,G.gy0,G.gx1-G.gx0,G.gy1-G.gy0);x.clip();
   for(let i=n;i>=1;i--){const rr=maxR*i/n;x.beginPath();x.arc(cx,cy,rr,0,Math.PI*2);x.fillStyle=i%2?C[2]:C[0];x.fill()}
   x.restore()}
  // stroken
  for(let i=0;i<5;i++){const e=E['s'+i],b=this.px(e);x.fillStyle=i===2?C[2]:C[1];
   if(e.vert){const bw=Math.max(4,G.mw*.32);x.fillRect(b.x,b.y,bw,b.h)}else{const bh=Math.max(4,G.mh*e.h);x.fillRect(b.x,b.y,b.w,bh)}}
  // metaregel
  {const e=E.meta,b=this.px(e),fs=Math.max(10,Math.min(15,G.mw*.13));x.fillStyle=C[1];x.fillRect(b.x,b.y,b.w,Math.max(2,fs*.22));
   x.font=`600 ${fs}px Inter, sans-serif`;const names=[typoT('swiss.c0','Stroken'),'Musica viva',typoT('swiss.c1','Diagonaal'),typoT('swiss.c2','Kolommen')];
   const d=new Date(),date=d.getDate()+'.'+(d.getMonth()+1)+'.'+d.getFullYear();
   x.fillText(('BRAM lab   ·   Sanremo   ·   '+date+'   ·   '+(this.comp+1)+'/4  '+names[this.comp]).slice(0,200),b.x,b.y+fs*1.9)}
  // drie tekstkolommen: NL, IT, EN tegelijk
  {const fs=Math.max(9,Math.min(14,G.mw*.115)),lh=fs*1.32;x.font=`400 ${fs}px Inter, sans-serif`;
   ['nl','it','en'].forEach((l,i)=>{const e=E['b'+i],b=this.px(e);
    const txt=(window.BramI18n?BramI18n.t('swiss.body.'+l):'')||'';
    x.fillStyle=C[1];x.font=`700 ${fs}px Inter, sans-serif`;x.fillText(l.toUpperCase(),b.x,b.y+fs);
    x.font=`400 ${fs}px Inter, sans-serif`;let yy=b.y+fs+lh;
    for(const ln of wrapText(x,txt,b.w-4)){if(yy>b.y+b.h*1.9)break;x.fillText(ln,b.x,yy);yy+=lh}})}
  // het woord: horizontaal past het in zijn vak; verticaal (rot 1) loopt het langs de kolom, leesrichting omlaag
  {const e=E.head,b=this.px(e),word=CH.join('');x.save();x.fillStyle=C[1];
   x.font=`900 100px Inter, sans-serif`;if('letterSpacing' in x)x.letterSpacing='-4px';x.textBaseline='alphabetic';   // eerst de basislijn: anders meet de ascent vanaf 'middle'
   const m=x.measureText(word),tw=m.width,cap=m.actualBoundingBoxAscent||72;
   const Sh=Math.min(100*b.w/tw,100*b.h*.94/cap),Sv=Math.min(100*b.h/tw,100*b.w*.94/cap);
   const k=Math.max(0,Math.min(1,e.rotA)),S=Sh+(Sv-Sh)*k;
   x.font=`900 ${S}px Inter, sans-serif`;if('letterSpacing' in x)x.letterSpacing=(-S*.04)+'px';
   x.translate(b.x-S*.04*(1-k),b.y+b.h*(1-k));x.rotate(k*Math.PI/2);x.textBaseline='alphabetic';x.fillText(word,0,0);
   if('letterSpacing' in x)x.letterSpacing='0px';x.restore()}
  // aanwijzing
  const fs=Math.max(11,Math.min(W,H)*.017);x.font=`400 ${fs}px Inter, sans-serif`;x.textAlign='center';x.globalAlpha=.55;x.fillStyle=C[1];
  let hy=G.gy1+fs*3.4;for(const ln of wrapText(x,typoT('swiss.hint','Sleep een element: het klikt in het raster · tik op een lege plek voor een nieuwe compositie'),W*.8)){x.fillText(ln,W/2,hy);hy+=fs*1.35}
  x.globalAlpha=1;x.textAlign='left';
 }
},
proefblad:{name:'Proefblad',quiet:true,
 init(){
  this.i=Math.floor(Math.random()*TYPO_ERAS.length);this.lt=t;this.seen=t;this.ready=false;this.fade=0;this.draw0=t;
  this.wt=null;this.loupe=0;this.ghost=0;loadFont('Space Grotesk');loadFont('Instrument Serif');this.go(this.i);
 },
 range(fam){
  const d=(LOCAL[fam]||[[0,{}]])[0][1].weight;if(!d)return null;
  const [a,b]=d.split(' ').map(Number);return [a,b];
 },
 go(i){
  i=(i+TYPO_ERAS.length)%TYPO_ERAS.length;if(i===this.i&&this.ready)return;
  this.prev=this.i;this.i=i;const e=TYPO_ERAS[this.i];
  this.ready=false;this.seen=t;
  loadFont(e.fam).then(()=>{if(TYPO_ERAS[this.i]!==e)return;this.ready=true;this.draw0=t;this.fade=0;this.wt=e.w},()=>{this.ready=true;this.draw0=t});
  const n=TYPO_ERAS.length;loadFont(TYPO_ERAS[(this.i+1)%n].fam);loadFont(TYPO_ERAS[(this.i-1+n)%n].fam);
 },
 click(px,py){
  if(this.ruler&&py>this.ruler.y-18&&py<this.ruler.y+26){this.go(this.rulerIndex(px));tone(this.i%6,.4);return}
  this.go(this.i+1);tone(this.i%6,.5);
 },
 rulerIndex(px){const r=this.ruler;return Math.max(0,Math.min(TYPO_ERAS.length-1,Math.round((px-r.x0)/(r.x1-r.x0)*(TYPO_ERAS.length-1))))},
 f(w,S,e){e=e||TYPO_ERAS[this.i];return `${e.style||''} ${Math.round(w)} ${S}px "${e.fam}", serif`},
 metrics(w){
  x.font=this.f(w,100);
  const q=c=>x.measureText(c),H=q('H'),X=q('x'),A=q('d'),Dd=q('p');
  return {cap:H.actualBoundingBoxAscent/100,xh:X.actualBoundingBoxAscent/100,asc:A.actualBoundingBoxAscent/100,desc:Dd.actualBoundingBoxDescent/100};
 },
 /* drukproefdetails: snijtekens, paskruisen en kleurstrook */
 marks(m){
  const k=m*.55,L=Math.min(22,m*.5);x.strokeStyle=C[1];x.lineWidth=1;x.globalAlpha=.45;
  for(const [cx,cy,sx,sy] of [[k,k,1,1],[W-k,k,-1,1],[k,H-k,1,-1],[W-k,H-k,-1,-1]]){
   x.beginPath();x.moveTo(cx-sx*L*.2,cy);x.lineTo(cx-sx*L*1.1,cy);x.moveTo(cx,cy-sy*L*.2);x.lineTo(cx,cy-sy*L*1.1);x.stroke();
  }
  const reg=(cx,cy,r)=>{x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.moveTo(cx-r*1.6,cy);x.lineTo(cx+r*1.6,cy);x.moveTo(cx,cy-r*1.6);x.lineTo(cx,cy+r*1.6);x.stroke();x.beginPath();x.arc(cx,cy,r*.45,0,Math.PI*2);x.stroke()};
  reg(k*.75,H*.5,Math.min(7,m*.18));reg(W-k*.75,H*.5,Math.min(7,m*.18));
  const sw=Math.min(12,m*.28),cols=['#00a3e0','#e6007e','#ffe600','#1a1a1a',C[2],C[3]];
  x.globalAlpha=.75;cols.forEach((c,i)=>{x.fillStyle=c;x.fillRect(W-k*.75-sw/2,H*.5+sw*2.2+i*sw*1.1,sw,sw)});
  x.globalAlpha=1;
 },
 draw(){
  bg();
  const e=TYPO_ERAS[this.i],m=Math.max(18,Math.min(W,H)*.05),ui='"Space Grotesk", sans-serif';
  const port=H>W*1.1,small=Math.max(11,Math.min(W,H)*.017);
  const head=W<700?92:66;
  this.marks(m);
  // kop
  x.textBaseline='alphabetic';x.textAlign='left';x.fillStyle=C[1];
  x.font=`600 ${small}px ${ui}`;x.globalAlpha=.6;
  x.fillText(typoT('proef.title','PROEFBLAD').toUpperCase()+'  ·  '+(this.i+1)+'/'+TYPO_ERAS.length,m,head+small);
  x.globalAlpha=1;x.font=`600 ${small*1.9}px ${ui}`;
  x.fillText(typoT('era.'+e.key,e.label)+' · '+e.year,m,head+small*3.4);
  // tijdlijnliniaal (ook tijdens laden zichtbaar)
  const lim0=H-Math.max(port?96:128,H*(port?.13:.17)),ry=lim0-small*.6;   // boven de voetbalk van de pagina
  this.ruler={x0:m+small*1.5,x1:W-m-small*1.5,y:ry};
  const R=this.ruler,nE=TYPO_ERAS.length;
  x.strokeStyle=C[1];x.globalAlpha=.35;x.lineWidth=1;x.beginPath();x.moveTo(R.x0,ry);x.lineTo(R.x1,ry);x.stroke();
  x.font=`500 ${small*.78}px ${ui}`;x.textAlign='center';
  TYPO_ERAS.forEach((q,j)=>{const px=R.x0+(R.x1-R.x0)*j/(nE-1),on=j===this.i;
   x.globalAlpha=on?1:.4;x.fillStyle=on?C[2]:C[1];x.beginPath();x.arc(px,ry,on?5:2.5,0,Math.PI*2);x.fill();
   if(on||!port||j%2===0)x.fillText(q.year,px,ry+small*1.5);});
  x.textAlign='left';x.globalAlpha=1;
  if(M.down&&M.y>ry-18&&M.y<ry+26&&M.x>R.x0-20&&M.x<R.x1+20){const j=this.rulerIndex(M.x);if(j!==this.i)this.go(j);}
  if(!this.ready){x.globalAlpha=.4;x.font=`400 ${small}px ${ui}`;x.fillText('…',m,H/2);x.globalAlpha=1;return}
  if(t-this.seen>9&&!M.down)this.go(this.i+1);
  const dt=Math.min(.05,t-this.lt);this.lt=t;this.fade=Math.min(1,this.fade+dt*2.5);
  const prog=Math.min(1,(t-this.draw0)/1.1),ease=1-Math.pow(1-prog,3);
  const rg=this.range(e.fam),inside=M.x>0&&M.x<W&&M.y>0&&M.y<H&&M.y<ry-24;
  if(rg&&inside){const tw=rg[0]+(rg[1]-rg[0])*Math.min(1,Math.max(0,(M.x-m)/(W-2*m)));this.wt+=(tw-this.wt)*Math.min(1,dt*6);if(Math.abs(tw-this.wt)>2)this.seen=t}
  const w=rg?this.wt:e.w;
  x.font=`500 ${small}px ${ui}`;x.textAlign='right';x.globalAlpha=.6;
  x.fillText(e.fam.replace(' Italic','')+'  ·  '+(rg?typoT('proef.weight','gewicht')+' '+Math.round(w)+' ('+rg[0]+'–'+rg[1]+')':typoT('proef.single','één gewicht')),W-m,port?head+small*5.2:head+small);
  x.globalAlpha=1;x.textAlign='left';
  const met=this.metrics(w);
  const word=CH.join('');x.font=this.f(w,100);const w100=x.measureText(word).width;
  const top=head+small*(port?7.6:6),bottom=port?H*.5:H*.6;
  const gutter=port?small*4.2:0;
  let S=Math.min((W-2*m-gutter)*.9/(w100/100),(bottom-top)/(met.asc+met.desc+.15));
  const base=top+S*(met.asc+.05),left=gutter+(W-gutter-w100*S/100)/2;
  const yT=base-met.asc*S,yB=base+met.desc*S;
  x.font=this.f(w,S);let cx0=left;
  const boxes=CH.map(c=>{const mm=x.measureText(c),aw=mm.width;const b={c,x0:cx0,aw,l:mm.actualBoundingBoxLeft,r:mm.actualBoundingBoxRight};cx0+=aw;return b});
  let hov=-1;boxes.forEach((b,i)=>{if(inside&&M.x>=b.x0&&M.x<b.x0+b.aw&&M.y>yT&&M.y<yB)hov=i});
  // hulplijnen
  const L=(k,f)=>typoT(port?k+'.s':k,f);
  const lines=[['asc',met.asc,L('proef.asc','stokhoogte')],['cap',met.cap,L('proef.cap','kapitaalhoogte')],['xh',met.xh,L('proef.xh','x-hoogte')],['base',0,L('proef.base','basislijn')],['desc',-met.desc,L('proef.desc','staart')]];
  const lastY=[-1e9,-1e9],lw=(W-2*m)*ease;
  const guides=(labels)=>{
   x.font=`500 ${small*.92}px ${ui}`;
   for(const [k,v,lab] of lines){
    const y=base-v*S;x.strokeStyle=k==='base'?C[2]:C[1];x.globalAlpha=this.fade*(k==='base'?.9:.35);x.lineWidth=k==='base'?1.5:1;
    x.setLineDash(k==='base'?[]:[4,5]);x.beginPath();x.moveTo(m,y);x.lineTo(m+lw,y);x.stroke();
    if(!labels)continue;
    x.globalAlpha=this.fade*.75*ease;x.fillStyle=k==='base'?C[2]:C[1];
    const gap=small*1.3,side=Math.abs(y-lastY[0])>=gap?0:Math.abs(y-lastY[1])>=gap?1:(Math.abs(y-lastY[0])>Math.abs(y-lastY[1])?0:1);lastY[side]=y;
    const val=k==='base'?'0':Math.abs(v).toFixed(2).replace('.',',');
    x.textAlign=side?'right':'left';x.fillText(port?lab+' '+val:lab+'  '+val+' em',side?W-m:m,y-4);x.textAlign='left';
   }
   x.setLineDash([]);
  };
  const letters=(labels)=>{
   boxes.forEach((b,i)=>{
    const hv=labels&&i===hov;   // in de loep: pure inkt, geen markering
    x.globalAlpha=this.fade*(hv?.9:.28)*ease;x.strokeStyle=hv?C[2]:C[1];x.lineWidth=labels?1:1/3.2;
    x.strokeRect(b.x0,yT,b.aw,yB-yT);
    if(hv){x.fillStyle=C[3];x.globalAlpha=this.fade*.22;const ink0=b.x0-b.l,ink1=b.x0+b.r;
     x.fillRect(b.x0,yT,Math.max(0,ink0-b.x0),yB-yT);x.fillRect(ink1,yT,Math.max(0,b.x0+b.aw-ink1),yB-yT)}
    x.globalAlpha=this.fade;x.fillStyle=hv?C[2]:C[1];x.font=this.f(w,S);x.fillText(b.c,b.x0,base);
    if(!labels)return;
    x.font=`500 ${small*.92}px ${ui}`;x.textAlign='center';x.globalAlpha=this.fade*.7*ease;x.fillStyle=C[1];
    x.fillText((b.aw/S).toFixed(2).replace('.',',')+' em',b.x0+b.aw/2,yB+small*1.6);
    if(i===hov){x.fillStyle=C[2];x.fillText(typoT('proef.side','witruimte')+' '+(Math.max(0,b.l<0?-b.l:0)/S).toFixed(2).replace('.',',')+' · '+(Math.max(0,b.aw-b.r)/S).toFixed(2).replace('.',','),b.x0+b.aw/2,yB+small*3.1)}
    x.textAlign='left';
   });
  };
  // spookletter: ingedrukt houden toont het vorige tijdperk als omtrek
  const holding=M.down&&inside;this.ghost+=((holding?1:0)-this.ghost)*Math.min(1,dt*6);
  if(this.ghost>.02&&this.prev!=null){
   const pe=TYPO_ERAS[this.prev];x.font=this.f(pe.w,100,pe);const pw=x.measureText(word).width*S/100;
   x.font=this.f(pe.w,S,pe);x.strokeStyle=C[3];x.lineWidth=Math.max(1,S*.012);x.globalAlpha=this.ghost*.85;
   x.strokeText(word,(W+gutter-pw)/2,base);
   x.font=`500 ${small*.9}px ${ui}`;x.fillStyle=C[3];x.textAlign='center';
   x.fillText(typoT('proef.ghost','vorig tijdperk')+': '+typoT('era.'+pe.key,pe.label)+' · '+pe.year,W/2,yT-small*.8);x.textAlign='left';
   x.globalAlpha=1;
  }
  guides(true);letters(true);
  // loep: vergroot het woord rond de cursor (bij aanraken boven de vinger)
  const overWord=inside&&M.y>yT-S*.1&&M.y<yB+S*.1&&M.x>left-S*.1&&M.x<cx0+S*.1;
  this.loupe+=((overWord?1:0)-this.loupe)*Math.min(1,dt*8);
  if(this.loupe>.03){
   const z=3.2,r=Math.min(W,H)*.13*this.loupe,lx=M.x,ly=M.down?M.y-r*1.35:M.y;
   x.save();x.beginPath();x.arc(lx,ly,r,0,Math.PI*2);x.fillStyle=C[0];x.fill();x.clip();
   x.translate(lx,ly);x.scale(z,z);x.translate(-M.x,-M.y);
   guides(false);letters(false);
   x.restore();
   x.strokeStyle=C[1];x.lineWidth=2;x.globalAlpha=this.loupe;x.beginPath();x.arc(lx,ly,r,0,Math.PI*2);x.stroke();
   x.lineWidth=1;x.globalAlpha=this.loupe*.5;x.beginPath();x.moveTo(lx-r*.25,ly);x.lineTo(lx+r*.25,ly);x.moveTo(lx,ly-r*.25);x.lineTo(lx,ly+r*.25);x.stroke();
   x.font=`600 ${small*.85}px ${ui}`;x.fillStyle=C[1];x.globalAlpha=this.loupe*.8;x.textAlign='center';x.fillText('×3,2',lx,ly+r+small*1.3);x.textAlign='left';x.globalAlpha=1;
  }
  // tekenset, weetje en waterval
  const y0=yB+small*5.2,lim=ry-small*2.2;
  const colW=port?W-2*m:(W-2*m)*.44,wx=port?m:m+(W-2*m)*.5,ww=port?W-2*m:(W-2*m)*.5;
  let y=y0;
  const setS=Math.max(12,Math.min(port?W*.042:colW*.06,H*.034));x.globalAlpha=this.fade;x.fillStyle=C[1];
  x.font=this.f(w,setS);
  for(const ln of wrapText(x,'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 & ? ! « »',colW)){if(y>lim)break;x.fillText(ln,m,y);y+=setS*1.35}
  const fact=typoT('fact.'+e.key,'');
  if(fact){
   x.font=`italic 400 ${small*1.02}px "Instrument Serif", Georgia, serif`;
   const fl=wrapText(x,fact,colW).slice(0,port?3:4);let fy=y+small*.6;
   if(fy+fl.length*small*1.35<lim){x.fillStyle=C[1];x.globalAlpha=this.fade*.75;
    x.fillStyle=C[2];x.fillRect(m,fy-small*.9,2,fl.length*small*1.35);x.fillStyle=C[1];
    fl.forEach((l,j)=>x.fillText(l,m+small*.8,fy+j*small*1.35));y=fy+fl.length*small*1.35+small*.4}
   x.globalAlpha=this.fade;
  }
  let wy=port?y+setS*.8:y0-setS*.2;
  const pg=typoT('proef.pangram',"Pa's wijze lynx bezag vroom het fikse aquaduct");
  const rows=[40,30,24,19,15,12,10],space=lim-wy,need=rows.reduce((a,v)=>a+v*1.45,0);
  const k=Math.max(.45,Math.min(port?1.3:1.1,space/need));
  for(const sz of rows.map(v=>v*k)){
   if(wy+sz*.8>lim||sz<7)break;
   x.font=`500 ${small*.85}px ${ui}`;x.globalAlpha=this.fade*.5;x.fillStyle=C[1];x.fillText(Math.round(sz)+'',wx,wy+sz*.8);
   x.save();x.beginPath();x.rect(wx+small*2.6,wy-sz*.4,ww-small*2.6,sz*1.6);x.clip();
   x.globalAlpha=this.fade;x.font=this.f(w,sz);x.fillText(pg,wx+small*2.6,wy+sz*.8);x.restore();
   wy+=sz*1.45;
  }
  x.globalAlpha=1;
  x.font=`400 ${small*.85}px ${ui}`;x.textAlign='center';x.globalAlpha=.5;x.fillStyle=C[1];
  x.fillText(typoT('proef.hint','Tik voor het volgende tijdperk · beweeg horizontaal voor het gewicht · wijs een letter aan'),W/2,H-Math.max(70,H*.1));
  x.globalAlpha=1;x.textAlign='left';
 }
},
/* Adem op glas. Achter het glas een wazige avondwereld. Ademen (ingedrukt houden of blazen in de microfoon)
   laat het glas beslaan; een eerder met de vinger geschreven BRAM verschijnt dan in de wasem: op 'vet' glas
   condenseert geen damp (een echt verschijnsel). Slepen schrijft in de wasem én laat vet achter, dus ook jouw
   tekst komt terug bij de volgende adem. Het glas trekt langzaam op; bij dikke wasem lopen druppels naar beneden.
   Lagen op lage resolutie (SC): fog = dichtheid van de wasem, grease = waar geen wasem kan ontstaan. */
adem:{name:'Adem',quiet:true,
 SC:.5,
 init(){
  this.lt=t;this.sz='';this.drops=[];this.mic=null;this.level=0;this.lastP=null;this.revealed=false;this.btn=null;
  loadFont('Pacifico').then(()=>{this.sz=''},()=>{});loadFont('Space Grotesk');
 },
 cv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c},
 /* één druppel als lensje: donkere rand, lichte kern, glimlicht linksboven, lichtvlekje rechtsonder */
 bead(g,px,py,r,ry){
  ry=ry||r;g.save();g.translate(px,py);g.scale(1,ry/r);
  const gr=g.createRadialGradient(-r*.15,-r*.2,r*.1,0,0,r);
  gr.addColorStop(0,'rgba(255,255,255,.16)');gr.addColorStop(.62,'rgba(205,220,232,.16)');gr.addColorStop(.9,'rgba(15,25,35,.55)');gr.addColorStop(1,'rgba(15,25,35,0)');
  g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(-r*.36,-r*.38,Math.max(.5,r*.2),0,Math.PI*2);g.fill();
  g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.arc(r*.3,r*.42,Math.max(.4,r*.28),0,Math.PI*.9);g.fill();
  g.restore();
 },
 build(){
  const sc=this.SC,fw=W*sc,fh=H*sc;this.sz=W+'x'+H;
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  // de wereld achter het glas
  const world=this.cv(W,H),g=world.getContext('2d');
  g.fillStyle=C[0];g.fillRect(0,0,W,H);
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,255,255,.06)');gr.addColorStop(1,'rgba(0,0,0,.35)');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let i=0;i<70;i++){const r=6+rnd()*Math.min(W,H)*.06,px=rnd()*W,py=H*.25+rnd()*H*.7;
   g.globalAlpha=.12+rnd()*.35;g.fillStyle=[C[2],C[3],C[1]][i%3];g.beginPath();g.arc(px,py,r,0,Math.PI*2);g.fill()}
  g.globalAlpha=1;this.world=world;
  // beslagen: vervaagd en lichter
  const blur=this.cv(fw,fh),bg2=blur.getContext('2d');bg2.filter='blur(7px)';bg2.drawImage(world,0,0,fw,fh);bg2.filter='none';
  bg2.globalAlpha=.6;bg2.fillStyle='#e4ecf1';bg2.fillRect(0,0,fw,fh);bg2.globalAlpha=1;this.blur=blur;
  // fijne nevel: tienduizenden microdruppeltjes op volle resolutie
  const mist=this.cv(W,H),mg=mist.getContext('2d');
  const n1=Math.round(W*H/9);
  for(let i=0;i<n1;i++){const px=rnd()*W,py=rnd()*H,r=.35+rnd()*rnd()*1.3;
   mg.globalAlpha=.25+rnd()*.45;mg.fillStyle=rnd()<.82?'#ffffff':'#53636e';mg.beginPath();mg.arc(px,py,r,0,Math.PI*2);mg.fill()}
  mg.globalAlpha=1;this.mist=mist;
  // bolletjes: ontstaan waar de wasem lang dik is
  const beads=this.cv(W,H),bgc=beads.getContext('2d');
  const n2=Math.round(W*H/170);
  for(let i=0;i<n2;i++){const r=1.2+Math.pow(rnd(),2.4)*7;this.bead(bgc,rnd()*W,rnd()*H,r,r*(1+rnd()*.15))}
  this.beads=beads;
  this.fog=this.cv(fw,fh);this.wet=this.cv(fw,fh);this.tmp=this.cv(fw,fh);this.full=this.cv(W,H);
  // vet: het verborgen woord, in handschrift
  this.grease=this.cv(fw,fh);const gg=this.grease.getContext('2d');
  const word=CH.join('');let S=fh*.3;gg.font=`400 ${S}px Pacifico, cursive`;const ww=gg.measureText(word).width;
  S=Math.min(S,S*fw*.78/ww);gg.font=`400 ${S}px Pacifico, cursive`;gg.textAlign='center';gg.textBaseline='middle';
  gg.fillStyle='#000';gg.filter='blur(1.3px)';gg.save();gg.translate(fw/2,fh*.44);gg.rotate(-.06);gg.fillText(word,0,0);gg.restore();gg.filter='none';   // zachte rand, zoals een vingerstreep
  this.revealed=false;this.drops=[];
 },
 micButton(){
  const fs=Math.max(12,Math.min(W,H)*.02),label=this.mic?typoT('adem.micOn','microfoon aan · blaas op het glas'):typoT('adem.mic','Microfoon gebruiken');
  x.font=`600 ${fs}px "Space Grotesk", sans-serif`;const tw=x.measureText(label).width+fs*2,bh=fs*2.4;
  const bx=(W-tw)/2,by=H-Math.max(150,H*.2);this.btn={x:bx,y:by,w:tw,h:bh};
  x.globalAlpha=.85;x.fillStyle=this.mic?C[2]:'rgba(0,0,0,.35)';x.beginPath();x.roundRect?x.roundRect(bx,by,tw,bh,bh/2):x.rect(bx,by,tw,bh);x.fill();
  x.globalAlpha=1;x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(label,W/2,by+bh/2);x.textAlign='left';x.textBaseline='alphabetic';
  if(this.mic){ // ademmeter: laat zien dat je adem wordt opgevangen
   const mw=tw*.8,mx=(W-mw)/2,my=by+bh+fs*.7;x.globalAlpha=.35;x.fillStyle='#fff';x.fillRect(mx,my,mw,3);
   x.globalAlpha=.95;x.fillStyle=C[2];x.fillRect(mx,my,mw*Math.min(1,this.meter||0),3);x.globalAlpha=1}
 },
 async startMic(){
  try{
   const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false}});
   const ac=window.BramSound&&BramSound.shared?BramSound.shared():new (window.AudioContext||window.webkitAudioContext)();
   if(ac.state!=='running')ac.resume();
   const an=ac.createAnalyser();an.fftSize=1024;ac.createMediaStreamSource(st).connect(an);
   this.mic={an,buf:new Float32Array(an.fftSize),st};
  }catch(_){this.micDenied=true}
 },
 click(px,py){
  const b=this.btn;
  if(b&&px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h){
   if(this.mic){this.mic.st.getTracks().forEach(tr=>tr.stop());this.mic=null}else this.startMic();
  }
 },
 breathe(px,py,amount,size=1){
  const sc=this.SC,r=Math.max(W,H)*sc*(.28+amount*.4)*size;
  for(const [c,k] of [[this.fog,1],[this.wet,.62]]){   // bolletjes groeien trager dan de nevel
   const g=c.getContext('2d'),gr=g.createRadialGradient(px*sc,py*sc,0,px*sc,py*sc,r);
   gr.addColorStop(0,`rgba(0,0,0,${Math.min(1,amount*k)})`);gr.addColorStop(1,'rgba(0,0,0,0)');
   g.globalCompositeOperation='source-over';g.fillStyle=gr;g.fillRect(0,0,c.width,c.height);
  }
 },
 /* masker m (lage resolutie) toepassen op een textuur op volle resolutie en tekenen */
 masked(tex,m,alpha){
  const fg=this.full.getContext('2d');fg.globalCompositeOperation='source-over';fg.clearRect(0,0,W,H);
  fg.drawImage(tex,0,0);fg.globalCompositeOperation='destination-in';fg.drawImage(m,0,0,W,H);fg.globalCompositeOperation='source-over';
  x.globalAlpha=alpha;x.drawImage(this.full,0,0,W,H);x.globalAlpha=1;
 },
 draw(){
  if(this.sz!==W+'x'+H)this.build();
  const rdt=Math.min(.25,Math.max(0,t-this.lt)),dt=Math.min(.05,rdt);this.lt=t;const sc=this.SC,fg=this.fog.getContext('2d'),wg=this.wet.getContext('2d');
  let breath=0;
  if(this.mic){const a=this.mic.an,bf=this.mic.buf;a.getFloatTimeDomainData(bf);let e=0;for(const v of bf)e+=v*v;
   const rms=Math.sqrt(e/bf.length);this.level+=(rms-this.level)*.35;
   this.floor=this.floor==null?rms:(rms<this.floor?this.floor+(rms-this.floor)*.2:this.floor+(rms-this.floor)*.002);
   const thr=this.floor*1.8+.0025;breath=Math.max(0,Math.min(1,(this.level-thr)/(thr*2.5+.01)));this.meter=breath}
  const still=M.down&&this.lastP&&Math.hypot(M.x-this.lastP[0],M.y-this.lastP[1])<2;
  const onBtn=this.btn&&M.x>=this.btn.x&&M.x<=this.btn.x+this.btn.w&&M.y>=this.btn.y&&M.y<=this.btn.y+this.btn.h;
  if(M.down&&!onBtn){
   if(still)this.breathe(M.x,M.y,dt*5);
   else if(this.lastP){ // schrijven: wasem en bolletjes weg, vet erbij
    const lw=Math.max(10,Math.min(W,H)*.035)*sc;
    for(const [c,op] of [[fg,'destination-out'],[wg,'destination-out'],[this.grease.getContext('2d'),'source-over']]){
     c.globalCompositeOperation=op;c.strokeStyle='#000';c.shadowColor='#000';c.shadowBlur=2;c.lineWidth=lw;c.lineCap='round';c.lineJoin='round';
     c.beginPath();c.moveTo(this.lastP[0]*sc,this.lastP[1]*sc);c.lineTo(M.x*sc,M.y*sc);c.stroke();c.globalCompositeOperation='source-over';c.shadowBlur=0;
    }
   }
  }
  if(breath>0){this.breathe(W/2,H*.62,breath*dt*7,1.35);this.breathe(W*.3,H*.8,breath*dt*4,.9);this.breathe(W*.7,H*.8,breath*dt*4,.9)}
  this.lastP=M.down?[M.x,M.y]:null;
  // vet houdt het glas helder; optrekken in stappen (8-bit-afronding)
  for(const c of [fg,wg]){c.globalCompositeOperation='destination-out';c.drawImage(this.grease,0,0)}
  this.evap=(this.evap||0)+rdt;
  if(this.evap>=.15){const k=1-Math.exp(-.55*this.evap);
   fg.fillStyle=`rgba(0,0,0,${Math.min(.6,k)})`;fg.fillRect(0,0,this.fog.width,this.fog.height);
   wg.fillStyle=`rgba(0,0,0,${Math.min(.6,k*1.25)})`;wg.fillRect(0,0,this.wet.width,this.wet.height);this.evap=0}
  // lopers: een bolletje in dikke wasem groeit, wordt te zwaar en glijdt met horten en stoten naar beneden
  if(Math.random()<rdt*7&&this.drops.length<22){
   const px=Math.random()*W,py=Math.random()*H*.75;
   const a=wg.getImageData(px*sc|0,py*sc|0,1,1).data[3];if(a>110)this.drops.push({x:px,y:py,r:2.5,run:false,v:0,pause:0,wob:Math.random()*9})}
  for(const d of this.drops){
   if(!d.run){d.r+=rdt*(1.2+Math.random()*1.5);if(d.r>5+Math.random()*2.5)d.run=true;continue}
   if(d.pause>0){d.pause-=rdt;continue}
   d.v=Math.min(90,d.v+rdt*220);if(Math.random()<rdt*1.6){d.pause=.1+Math.random()*.5;d.v*=.2}
   const ny=d.y+d.v*rdt,nx=d.x+Math.sin(t*3+d.wob)*rdt*6;
   for(const c of [fg,wg]){c.globalCompositeOperation='destination-out';c.lineCap='round';c.lineWidth=d.r*1.5*sc;c.strokeStyle='#000';
    c.beginPath();c.moveTo(d.x*sc,d.y*sc);c.lineTo(nx*sc,ny*sc);c.stroke()}
   d.x=nx;d.y=ny;d.r=Math.max(2.2,d.r-rdt*.25);
  }
  this.drops=this.drops.filter(d=>d.y<H+10);
  fg.globalCompositeOperation='source-over';wg.globalCompositeOperation='source-over';
  // samenstellen: scherpe wereld, vervaagde beslagen laag, nevel, bolletjes, lopers
  x.drawImage(this.world,0,0,W,H);
  const tg=this.tmp.getContext('2d');tg.globalCompositeOperation='source-over';tg.clearRect(0,0,this.tmp.width,this.tmp.height);
  tg.drawImage(this.blur,0,0);tg.globalCompositeOperation='destination-in';tg.drawImage(this.fog,0,0);tg.globalCompositeOperation='source-over';
  x.imageSmoothingEnabled=true;x.drawImage(this.tmp,0,0,W,H);
  this.masked(this.mist,this.fog,.9);
  this.masked(this.beads,this.wet,1);
  for(const d of this.drops)this.bead(x,d.x,d.y,d.r,d.run?d.r*(1.15+Math.min(.35,d.v/200)):d.r);
  if(!this.revealed){const a=fg.getImageData(this.fog.width/2|0,this.fog.height*.2|0,1,1).data[3];if(a>120){this.revealed=true;tone(2,.45)}}
  const fs=Math.max(12,Math.min(W,H)*.02);x.font=`500 ${fs}px "Space Grotesk", sans-serif`;x.textAlign='center';x.fillStyle='#fff';x.globalAlpha=.75;
  let hy=Math.max(96,H*.13);
  for(const ln of wrapText(x,typoT('adem.hint','Adem op het glas: houd ingedrukt of blaas · schrijf met je vinger in de wasem'),W*.86)){x.fillText(ln,W/2,hy);hy+=fs*1.4}
  if(this.micDenied){x.globalAlpha=.6;for(const ln of wrapText(x,typoT('adem.micNo','Geen microfoon: houd het scherm ingedrukt om te ademen'),W*.86)){x.fillText(ln,W/2,hy);hy+=fs*1.4}}
  x.globalAlpha=1;x.textAlign='left';
  if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)this.micButton();
 }
},
spatiering:{name:'Spatiëring',quiet:true,
 init(){
  this.ready=false;this.lt=0;this.idle=0;this.drag=-1;this.wasDown=false;this.ok=[];this.phase='scramble';this.phaseT=0;
  Promise.all([loadFont(FAMILY),loadFont('Space Grotesk')]).then(()=>this.build(),()=>this.build());
 },
 build(){
  const n=CH.length;
  x.textBaseline='alphabetic';x.font=font(100);const capRef=x.measureText('H').actualBoundingBoxAscent||72;
  let S=H*.3*100/capRef;
  x.font=font(S);let adv=CH.map(c=>x.measureText(c).width);
  const tot=adv.reduce((a,b)=>a+b,0);if(tot>W*.78){S*=W*.78/tot;x.font=font(S);adv=CH.map(c=>x.measureText(c).width)}
  const cap=x.measureText('H').actualBoundingBoxAscent;
  this.S=S;this.cap=cap;this.adv=adv;
  this.g=CH.map(c=>glyphProfile(c,font(S),cap));
  // doel: gemiddelde witruimte bij de eigen spatiëring van de letter
  const rowsH=this.g[0].step*this.g[0].rows;
  this.k=[];const A0=[];
  for(let i=0;i<n-1;i++){const a=this.g[i],b=this.g[i+1];let c=0;
    for(let r=0;r<a.rows;r++)c+=(b.inkL+b.Lp[r])-(a.inkR-a.Rp[r]);c*=a.step;
    this.k.push(c);A0.push(rowsH*adv[i]+c)}
  const A=A0.length?A0.reduce((p,q)=>p+q,0)/A0.length:0;
  this.best=this.k.map(c=>(A-c)/rowsH);
  this.base=H*.56;
  this.x=this.layout(adv.map((a,i)=>i<n-1?a:0));this.tx=this.x.slice();
  this.scramble();this.ready=true;
 },
 layout(d){const n=CH.length;let w=0;for(let i=0;i<n-1;i++)w+=d[i];
  const g0=this.g[0],gl=this.g[n-1],inkW=w+gl.inkR-g0.inkL;let px=W/2-inkW/2-g0.inkL;const out=[];
  for(let i=0;i<n;i++){out.push(px);if(i<n-1)px+=d[i]}return out},
 scramble(){const d=this.best.map(b=>b+this.S*(Math.random()*.5-.18));this.tx=this.layout(d);this.phase='scramble';this.phaseT=0},
 autokern(){this.tx=this.layout(this.best);this.phase='kern';this.phaseT=0;tone(2)},
 dev(i){return Math.round(((this.x[i+1]-this.x[i])-this.best[i])/this.S*1000)},
 draw(){
  bg();
  const now=t,dt=Math.min(.05,Math.max(0,now-this.lt));this.lt=now;
  if(!this.ready)return;
  const n=CH.length,S=this.S,base=this.base,cap=this.cap,fs=Math.max(12,Math.min(17,W*.012));
  // slepen
  if(M.down&&!this.wasDown){
    this.drag=-1;
    for(let i=0;i<n;i++){const g=this.g[i];if(M.x>this.x[i]+g.inkL-6&&M.x<this.x[i]+g.inkR+6&&M.y>base-cap*1.2&&M.y<base+cap*.3){this.drag=i;this.grab=M.x-this.x[i];this.tx=this.x.slice();tone(i);break}}
  }
  this.wasDown=M.down;
  if(M.down&&this.drag>=0){
    const i=this.drag;let nx=M.x-this.grab;
    if(i>0)nx=Math.max(nx,this.x[i-1]+this.adv[i-1]*.35);
    if(i<n-1)nx=Math.min(nx,this.x[i+1]-this.adv[i]*.35);
    this.x[i]=nx;this.tx[i]=nx;this.idle=0;this.phase='user';
  }else{
    if(!M.down)this.drag=-1;
    for(let i=0;i<n;i++)this.x[i]+=(this.tx[i]-this.x[i])*Math.min(1,dt*(this.phase==='kern'?3.2:5));
    this.idle+=dt;this.phaseT+=dt;
    if(this.phase==='scramble'&&this.phaseT>2.2)this.autokern();
    else if(this.phase!=='scramble'&&this.idle>7&&this.phaseT>5){this.scramble();this.idle=0}
  }
  // hulplijnen
  const L0=W*.06,L1=W*.94;
  x.strokeStyle=C[3];x.globalAlpha=.75;x.lineWidth=1.2;x.beginPath();x.moveTo(L0,base);x.lineTo(L1,base);x.stroke();
  x.setLineDash([3,4]);x.globalAlpha=.35;x.beginPath();x.moveTo(L0,base-cap);x.lineTo(L1,base-cap);x.stroke();
  x.globalAlpha=.75;
  for(let i=0;i<n;i++){const g=this.g[i];[g.inkL,g.inkR].forEach(e=>{x.beginPath();x.moveTo(this.x[i]+e,base-cap*1.35);x.lineTo(this.x[i]+e,base+cap*.22);x.stroke()})}
  x.setLineDash([]);x.globalAlpha=1;
  // letters
  x.font=font(S);x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=C[1];
  CH.forEach((c,i)=>x.fillText(c,this.x[i],base));
  // waarden per paar
  let okN=0,sum=0;
  for(let i=0;i<n-1;i++){
    const v=this.dev(i),ok=Math.abs(v)<=12;if(ok)okN++;sum+=Math.abs(v);
    if(ok&&!this.ok[i]&&this.phase==='user')tone(i+3);this.ok[i]=ok;
    const a=this.g[i],b=this.g[i+1],mx=(this.x[i]+a.inkR+this.x[i+1]+b.inkL)/2,my=base+cap*.42;
    const live=this.drag===i||this.drag===i+1;
    const label=CH[i]+CH[i+1]+' '+(v>0?'+':v<0?'−':'')+Math.abs(v)+(ok?' ✓':'');
    x.font=`600 ${fs*1.15}px "Space Grotesk", sans-serif`;const tw=x.measureText(label).width,ph=fs*2.1,pw=tw+fs*1.6;
    x.beginPath();x.roundRect(mx-pw/2,my-ph/2,pw,ph,ph/2);
    if(live){x.fillStyle=C[2];x.fill()}else{x.fillStyle=C[0];x.fill();x.lineWidth=2;x.strokeStyle=ok?'#16a35a':C[1];x.stroke()}
    x.fillStyle=live?C[0]:(ok?'#16a35a':C[1]);x.textAlign='center';x.textBaseline='middle';x.fillText(label,mx,my);
  }
  // kop
  x.textBaseline='alphabetic';x.font=`500 ${fs}px "Space Grotesk", sans-serif`;x.fillStyle=C[1];x.globalAlpha=.75;
  const hy=W<700?Math.max(H*.12,180):H*.12;
  x.textAlign='left';x.fillText(typoT('mode.spatiering','Spatiëring')+' · '+FAMILY,L0,hy);
  x.textAlign='right';x.fillText(okN+' / '+(n-1)+' '+typoT('kern.balanced','in balans'),L1,hy);x.globalAlpha=1;
  // balansbalk
  const by=H*.78,score=Math.max(0,Math.min(1,1-(sum/Math.max(1,n-1))/140));
  const narrow=W<700,lw=x.measureText(typoT('kern.balance','optische balans')).width+fs,bx0=narrow?L0:L0+lw,bx1=narrow?L1:L1-W*.3;
  const gr=x.createLinearGradient(bx0,0,bx1,0);gr.addColorStop(0,C[2]);gr.addColorStop(.5,'#f2c400');gr.addColorStop(1,'#16a35a');
  x.fillStyle=gr;x.beginPath();x.roundRect(bx0,by-4,bx1-bx0,8,4);x.fill();
  x.fillStyle=C[1];x.beginPath();x.arc(bx0+(bx1-bx0)*score,by,9,0,7);x.fill();
  x.textAlign='left';x.textBaseline='middle';x.fillText(typoT('kern.balance','optische balans'),L0,narrow?by-fs*1.6:by);
  x.textAlign=narrow?'left':'right';x.globalAlpha=.75;x.fillText(typoT('kern.hint','Sleep een letter · klik ernaast: optisch spatiëren'),narrow?L0:L1,narrow?by+fs*1.8:by);x.globalAlpha=1;
 },
 click(px,py){if(this.ready&&this.drag<0)this.autokern()}
}
};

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
  if(auto&&!tr&&modes.length>1){const p=(now-modeStart)/DUR;ui.onProgress&&ui.onProgress(Math.min(1,p));if(p>=1)go(mi+1)}
  else if(!auto)ui.onProgress&&ui.onProgress(0);
}

/* ---------- invoer ---------- */
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
let downAt=0,dX=0,dY=0;
cv.addEventListener('pointerdown',e=>{[M.x,M.y]=pos(e);M.px=M.x;M.py=M.y;M.down=true;downAt=performance.now();dX=M.x;dY=M.y;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{[M.x,M.y]=pos(e)});
cv.addEventListener('pointerup',e=>{M.down=false;
  if(modes.length&&performance.now()-downAt<250&&Math.hypot(M.x-dX,M.y-dY)<10){modes[mi].click(M.x,M.y);if(!modes[mi].quiet){burst(M.x,M.y,24);tone(Math.floor(M.x/W*NOTES.length))}}
  if(e.pointerType!=='mouse'){M.x=M.y=-999}});
cv.addEventListener('pointerleave',()=>{if(!M.down)M.x=M.y=-999});
cv.addEventListener('click',()=>{if(modes.length&&modes[mi].tilt)TILT.ask()});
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
    F=`"${fam}", Impact, sans-serif`;FAMILY=fam;WEIGHT=cfg.weight?String(cfg.weight):'';
    BASE=(cfg.palettes&&cfg.palettes.length)?cfg.palettes.map(p=>p.slice()):[["#000","#fff","#f00","#ff0"]];
    PAL=BASE.slice();remixed=false;
    DUR=Math.max(2,+cfg.duration||8)*1000;
    modes=(cfg.modes||MODE_IDS).map(k=>ALL[k]).filter(Boolean);if(!modes.length)modes=MODE_IDS.map(k=>ALL[k]);
    pi=Math.min(pi,PAL.length-1);if(cfg.resetPalette!==false)pi=0;
    mi=Math.min(mi,modes.length-1);if(cfg.resetMode!==false)mi=0;
    tr=null;applyPal();resize();modeStart=performance.now();
  },
  /* Typemachine: een eigen woord in het lopende thema; modus en palet blijven staan */
  setWord(w){
    WORD=String(w||'BRAM').toUpperCase().slice(0,14)||'BRAM';
    CH=[...WORD].filter(c=>c.trim());if(!CH.length)CH=['B'];
    tr=null;initMode();modeStart=performance.now();return WORD;
  },
  get word(){return WORD},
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
