/* BRAM engine — één motor, thema's zijn alleen instellingen.
   Gebruik: const eng = BramEngine(canvas, {onMode, onPal, onProgress});
            await eng.set(themaConfig); eng.start();
   Thema-config: {word, font, duration (s), modes: [...], palettes: [[bg, fg, accent, extra], ...]} */
(function(){
const MODE_IDS=['deeltjes','echo','raster','stuiter','glitch','confetti','metamorfose','spatiering','adem','proefblad'];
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
const sparks=[],parts=[];
let audio=null,soundOn=false,BASE=[],remixed=false;
/* Met engine/sound.js geladen: per modus een eigen instrument en toonladder */
const SVOICE={proefblad:['marimba','major',72],adem:['bell','lydian',60],deeltjes:['marimba','major',67],echo:['bell','lydian',67],raster:['pluck','dorian',55],stuiter:['squeak','major',72],glitch:['blip','minor',60],confetti:['tine','bright',60]};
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
/* Adem: een variabele letter (Roboto Flex) die ademt. Twee assen: gewicht (wght 100–1000) en breedte (wdth).
   Rust: langzaam in- en uitademen (5,5 s). Cursor/vinger: letters dichtbij ademen dieper in.
   Ingedrukt houden: adem vasthouden. Tik: een zucht die als golf door het woord gaat.
   Breedte in canvas: font-stretch kiest de dichtstbijzijnde stap van de wdth-as (font-face stretch 25–151%),
   het restje tot de exacte waarde wordt een kleine horizontale schaal. */
adem:{name:'Adem',quiet:true,
 init(){
  this.ready=false;this.lt=t;this.sighs=[];this.hold=0;
  this.v=CH.map(()=>({w:300,d:80,glow:0}));
  Promise.all([loadFont('Roboto Flex'),loadFont('Space Grotesk')]).then(()=>this.build(),()=>this.build());
 },
 STEPS:[[50,'ultra-condensed'],[62.5,'extra-condensed'],[75,'condensed'],[87.5,'semi-condensed'],[100,'normal'],[112.5,'semi-expanded'],[125,'expanded'],[150,'extra-expanded']],
 /* Zet het font op de stap van de wdth-as onder d en geeft de breedte van c bij exact d terug
    (lineair tussen de gemeten breedtes van de twee omringende stappen) plus de schaal daarvoor. */
 set(w,d,S,c){
  x.font=`${Math.round(w)} ${S}px "Roboto Flex", sans-serif`;
  if(!('fontStretch' in x)){const aw=x.measureText(c).width;return {sc:1,aw}}
  const st=this.STEPS;let i=0;while(i<st.length-1&&st[i+1][0]<=d)i++;
  const lo=st[i],hi=st[Math.min(i+1,st.length-1)],f=hi===lo?0:Math.min(1,(d-lo[0])/(hi[0]-lo[0]));
  x.fontStretch=hi[1];const wh=x.measureText(c).width;
  x.fontStretch=lo[1];const wl=x.measureText(c).width;
  const aw=wl+(wh-wl)*f;return {sc:aw/wl,aw};
 },
 build(){
  // grootte: het woord op zijn breedst en zwaarst moet passen
  let S=100;
  const wide=CH.reduce((a,c)=>a+this.set(1000,150,S,c).aw,0);
  const cap=x.measureText('H').actualBoundingBoxAscent||72;
  S=Math.min(S*W*.9/wide,S*H*.36/cap);
  this.S=S;this.base=H*.55;this.ready=true;
 },
 click(px){
  this.sighs.push({x:px,t});if(this.sighs.length>4)this.sighs.shift();
  tone(Math.floor(px/W*6),.5);
 },
 draw(){
  bg();
  if(!this.ready)return;
  const dt=Math.min(.05,Math.max(0,t-this.lt));this.lt=t;
  const P=5.5,ph=(t%P)/P,breath=.5-.5*Math.cos(ph*Math.PI*2);
  this.hold+=((M.down?1:0)-this.hold)*Math.min(1,dt*3);
  const S=this.S,n=CH.length,inside=M.x>0&&M.x<W&&M.y>0&&M.y<H;
  // breedtes meten met de huidige waarden, dan centreren
  const adv=CH.map((c,i)=>{const v=this.v[i];return this.set(v.w,v.d,S,c).aw});
  const tot=adv.reduce((a,b)=>a+b,0);let cx=(W-tot)/2;
  const mids=adv.map(a=>{const m=cx+a/2;cx+=a;return m});
  x.textBaseline='alphabetic';x.textAlign='left';
  CH.forEach((c,i)=>{
   const v=this.v[i],mx=mids[i];
   const near=inside?Math.exp(-(((M.x-mx)/(W*.13))**2)):0;
   let wave=0;for(const sg of this.sighs){const age=t-sg.t,r=age*W*.75;wave+=Math.exp(-(((Math.abs(mx-sg.x)-r)/(W*.07))**2))*Math.exp(-age*1.1)}
   const deep=Math.min(1,Math.max(breath*.75,this.hold)+near*.6);
   const tw=Math.min(1000,110+deep*700+wave*420+near*180);
   const td=Math.min(150,Math.max(50,55+deep*85+wave*25));
   const k=Math.min(1,dt*5);v.w+=(tw-v.w)*k;v.d+=(td-v.d)*k;v.glow+=((near+wave)-v.glow)*k;
   const {sc,aw}=this.set(v.w,v.d,S,c);
   x.fillStyle=v.glow>.35?C[2]:C[1];
   x.setTransform(D*sc,0,0,D,(mx-aw/2)*D,this.base*D);x.fillText(c,0,0);
   x.setTransform(D,0,0,D,0,0);
   // aswaarden onder de letter
   x.font=`500 ${Math.max(11,S*.075)}px "Space Grotesk", sans-serif`;if('fontStretch' in x)x.fontStretch='normal';
   x.textAlign='center';x.globalAlpha=.62;x.fillStyle=C[1];
   x.fillText('wght '+Math.round(v.w),mx,this.base+S*.22);
   x.fillText('wdth '+Math.round(v.d),mx,this.base+S*.22+Math.max(14,S*.1));
   x.globalAlpha=1;x.textAlign='left';
  });
  this.sighs=this.sighs.filter(sg=>t-sg.t<4);
  // ademgids
  const fs=Math.max(13,Math.min(W,H)*.022);
  x.font=`500 ${fs}px "Space Grotesk", sans-serif`;if('fontStretch' in x)x.fontStretch='normal';x.textAlign='center';
  const inh=this.hold>.5||Math.sin(ph*Math.PI*2)>0;
  x.globalAlpha=.35+.45*(this.hold>.5?1:Math.abs(Math.sin(ph*Math.PI*2)));x.fillStyle=C[2];
  x.fillText(this.hold>.5?typoT('adem.hold','adem vasthouden'):inh?typoT('adem.in','adem in'):typoT('adem.out','adem uit'),W/2,this.base-S*.95);
  x.globalAlpha=.55;x.fillStyle=C[1];x.font=`400 ${fs*.8}px "Space Grotesk", sans-serif`;
  x.fillText(typoT('adem.hint','Beweeg langs de letters · houd ingedrukt om in te ademen · tik voor een zucht'),W/2,H-Math.max(70,H*.12));
  x.globalAlpha=1;x.textAlign='left';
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
