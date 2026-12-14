/* BRAM poster — maakt van een moment een ontworpen poster.
   Gebruik:
     const canvas = await BramPoster.render({
       source: artCanvas,                        // het beeld (canvas of img)
       scene: {name:'Riviera', bg:'#102239', ink:'#fff', panel:'#163653'},
       layout: 'affiche' | 'expo' | 'vers' | 'detail',
       format: '4x5' | '9x16' | 'a3',
       lines: ['Boven de daken', ...],           // optioneel: eigen vers (4 regels)
       bank: [[...],[...],[...],[...]],          // optioneel: regels om een vers uit te trekken
       place: 'Sanremo', edition: 427, index: 7, total: 10
     });
   Lettertypes staan in /fonts (zelf gehost, geen externe verzoeken). */
(function(){
const here=(document.currentScript&&document.currentScript.src)||location.href;
const FONT_DIR=new URL('../fonts/',here).href;
const FACES=[
  ['BP Anton','Anton-Regular.woff2',{}],
  ['BP Grotesk','SpaceGrotesk-Variable.woff2',{weight:'300 700'}],
  ['BP Serif','InstrumentSerif-Regular.woff2',{}],
  ['BP Serif','InstrumentSerif-Italic.woff2',{style:'italic'}]
];
/* Huisletter (Altura): Jungka is commercieel en zit dus niet in de repository.
   Zet de webfont-bestanden in /fonts met deze namen en zet enabled op true.
   Tot dan valt alles terug op Space Grotesk. */
const BRAND={enabled:false,family:'BP Brand',files:[['Jungka-Regular.woff2',{weight:'400'}],['Jungka-Medium.woff2',{weight:'500'}],['Jungka-Bold.woff2',{weight:'700'}]]};
if(BRAND.enabled)BRAND.files.forEach(([file,desc])=>FACES.push([BRAND.family,file,desc]));
let ready=null;
function loadFonts(){
  if(ready)return ready;
  ready=Promise.all(FACES.map(([fam,file,desc])=>{
    try{const f=new FontFace(fam,`url(${FONT_DIR}${file}) format("woff2")`,desc);return f.load().then(x=>document.fonts.add(x)).catch(()=>{})}
    catch(_){return Promise.resolve()}
  }));
  return ready;
}

const FORMATS={'4x5':[1080,1350,'Instagram 4:5'],'9x16':[1080,1920,'Story 9:16'],'a3':[2480,3508,'A3 print']};
const LAYOUTS={affiche:'Affiche',expo:'Tentoonstelling',vers:'Vers',detail:'Detail'};
const DEFAULT_BANK=[
  ["Boven de daken","Bij de vuurtoren","Buiten de tijd","Boven Sanremo","Bij laagwater","Binnen in een schelp"],
  ["reist de maan","ruist de stad","rust de stilte","ritselt de nacht","rolt de zee","roept een merel"],
  ["als een brief","als een lied","als een geheim","als een schip","als een herinnering","als een veertje"],
  ["met de wind mee.","midden in juni.","met jouw stem.","mij tegemoet.","met gesloten ogen.","mijlenver weg."]
];

/* ---------- hulpjes ---------- */
/* Teksten: via BramI18n als die geladen is, anders Nederlands */
const NL={'poster.series':'BRAM · In beweging','poster.place':'Plaats','poster.date':'Datum','poster.scene':'Scène','poster.of':'{a} van {b}','poster.edition':'Editie','poster.motion':'in beweging','poster.tagline':'Een experiment in bewegende letters','poster.verseBy':'Een vers van BRAM','poster.detail':'Detail','poster.for':'voor {n}','poster.forLabel':'Voor wie is de poster?','poster.forHint':'naam (optioneel)','poster.layoutLabel':'Layout','poster.layout.affiche':'Affiche','poster.layout.expo':'Tentoonstelling','poster.layout.vers':'Vers','poster.layout.detail':'Detail'};
function tr(k,v){if(window.BramI18n){const x=BramI18n.t(k,v);if(x!==k)return x}let s=NL[k]||k;if(v)s=s.replace(/\{(\w+)\}/g,(_,q)=>v[q]);return s}
const AN='"BP Anton", Anton, Impact, sans-serif',GR='"BP Brand", "BP Grotesk", "Space Grotesk", system-ui, sans-serif',SE='"BP Serif", "Instrument Serif", Georgia, serif';
function hex(c){c=String(c||'#000').replace('#','');if(c.length===3)c=[...c].map(x=>x+x).join('');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16)||0)}
function lum(c){const v=hex(c).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
function contrast(a,b){const A=lum(a),B=lum(b);return (Math.max(A,B)+.05)/(Math.min(A,B)+.05)}
function rgba(c,a){const [r,g,b]=hex(c);return `rgba(${r},${g},${b},${a})`}
function accentFor(s){
  if(s.accent)return s.accent;
  if(s.panel&&contrast(s.panel,s.bg)>3)return s.panel;
  return lum(s.bg)<.35?'#ffd84a':'#ff4726';
}
function today(d=new Date()){return [d.getDate(),d.getMonth()+1,d.getFullYear()].map((n,i)=>i<2?String(n).padStart(2,'0'):n).join('.')}
function font(g,size,fam,weight='',style=''){g.font=`${style} ${weight} ${size}px ${fam}`.trim()}
function cover(g,src,x,y,w,h,zoom=1,fx=.5,fy=.5){
  const sw=src.width,sh=src.height;if(!sw||!sh)return;
  const scale=Math.max(w/sw,h/sh)*zoom,cw=w/scale,ch=h/scale;
  const sx=Math.max(0,Math.min(sw-cw,(sw-cw)*fx)),sy=Math.max(0,Math.min(sh-ch,(sh-ch)*fy));
  g.imageSmoothingQuality='high';g.drawImage(src,sx,sy,cw,ch,x,y,w,h);
}
/* grootste lettergrootte waarbij text binnen maxW past (en niet groter dan maxSize) */
function fit(g,text,fam,maxW,maxSize,weight='',style=''){
  font(g,100,fam,weight,style);const w=g.measureText(text).width||1;
  return Math.min(maxSize,100*maxW/w);
}
function ascent(g,text){const m=g.measureText(text);return m.actualBoundingBoxAscent||parseFloat(g.font)*.75}
function pickVerse(bank,seed){
  bank=bank||DEFAULT_BANK;let s=seed||Math.random()*1e9;
  const r=()=>{s=(s*9301+49297)%233280;return s/233280};
  return bank.map(l=>l[Math.floor(r()*l.length)]);
}

/* Opdracht ("voor Luca"): cursief in de accentkleur, krimpt mee als de naam lang is. Geeft de hoogte terug. */
function dedLine(o){const n=cleanName(o.dedication);return n?tr('poster.for',{n}):''}
function drawDed(g,text,x,y,maxW,size,color,onImage=false,align='left'){
  if(!text)return;g.save();g.textAlign=align;font(g,size,SE,'','italic');
  const w=g.measureText(text).width;if(w>maxW)font(g,size*maxW/w,SE,'','italic');
  if(onImage){g.shadowColor='rgba(0,0,0,.65)';g.shadowBlur=size*.35;g.shadowOffsetY=size*.04}
  g.fillStyle=color;g.fillText(text,x,y);g.restore();
}
function cleanName(n){return String(n||'').replace(/\s+/g,' ').trim().slice(0,32)}

/* ---------- layouts ---------- */
const DRAW={
/* Zwitsers affiche: kader, beeld, scènenaam groot, gegevens in drie kolommen */
affiche(g,W,H,o){
  const s=o.scene,u=W/1080,m=60*u,ink=s.ink,acc=accentFor(s);
  g.fillStyle=s.bg;g.fillRect(0,0,W,H);
  g.fillStyle=ink;g.textBaseline='alphabetic';
  font(g,26*u,GR,600);g.textAlign='left';g.fillText(o.series||tr('poster.series'),m,m+20*u);
  g.textAlign='right';g.fillText('Nº '+o.edition,W-m,m+20*u);
  const footTop=H-m-74*u,boxW=W-2*m,imgY=m+52*u;
  // titel eerst meten: hij bepaalt hoeveel ruimte het beeld krijgt
  const title=String(s.name).toUpperCase();
  let size=fit(g,title,AN,boxW,H*.22);font(g,size,AN);let a=ascent(g,title);
  const titleBase=footTop-50*u;
  // beeld: zo hoog als past, maar hooguit 12% van de breedte wegsnijden (geen afgesneden letters)
  const srcAspect=(o.source.width||16)/(o.source.height||10);
  const ded=dedLine(o),dedH=ded?84*u:0;
  const space=titleBase-a-40*u-imgY-dedH;
  const imgH=Math.max(H*.25,Math.min(space,boxW/(srcAspect*.88)));
  cover(g,o.source,m,imgY,boxW,imgH,1,.5,.5);
  g.fillStyle=acc;g.fillRect(m,footTop-26*u,W-2*m,5*u);
  const cols=[[tr('poster.place'),o.place],[tr('poster.date'),today(o.date)],[tr('poster.scene'),tr('poster.of',{a:String(o.index).padStart(2,'0'),b:String(o.total).padStart(2,'0')})]];
  const cw=(W-2*m)/3;g.textAlign='left';
  cols.forEach(([k,v],i)=>{
    g.fillStyle=rgba(ink,.6);font(g,22*u,GR,500);g.fillText(k,m+i*cw,footTop+18*u);
    g.fillStyle=ink;font(g,34*u,GR,600);g.fillText(v,m+i*cw,footTop+62*u);
  });
  // scènenaam: vast op de lijn boven de gegevens; past hij niet onder het beeld, dan kleiner
  const avail=titleBase-(imgY+imgH+32*u)-dedH;
  font(g,size,AN);
  if(a>avail){size*=avail/a;font(g,size,AN);a=ascent(g,title)}
  g.fillStyle=ink;g.textAlign='left';g.fillText(title,m-size*.02,titleBase);
  drawDed(g,ded,m,titleBase-a-30*u,boxW,58*u,acc);
},

/* Tentoonstelling: beeld over de hele poster, titel onderin, ronde sticker */
expo(g,W,H,o){
  const s=o.scene,u=W/1080,m=64*u,acc=accentFor(s);
  cover(g,o.source,0,0,W,H,1,.5,.45);
  const dark=lum(s.bg)<.3?s.bg:'#000000';
  const gr=g.createLinearGradient(0,H*.38,0,H);
  gr.addColorStop(0,rgba(dark,0));gr.addColorStop(.55,rgba(dark,.72));gr.addColorStop(1,rgba(dark,.94));
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  const tg=g.createLinearGradient(0,0,0,H*.18);tg.addColorStop(0,rgba(dark,.55));tg.addColorStop(1,rgba(dark,0));
  g.fillStyle=tg;g.fillRect(0,0,W,H*.18);
  g.fillStyle='#fff';g.textBaseline='alphabetic';
  font(g,28*u,GR,600);g.textAlign='left';g.fillText((o.place?o.place+' · ':'')+today(o.date),m,m+24*u);
  drawDed(g,dedLine(o),m,m+96*u,W-2*m-240*u,60*u,'#fff',true);
  // titelblok van onder naar boven
  font(g,30*u,GR,500);g.fillStyle=rgba('#ffffff',.85);
  g.fillText(tr('poster.tagline'),m,H-m);
  font(g,40*u,GR,700);g.fillStyle='#fff';g.fillText(s.name,m,H-m-50*u);
  const size=fit(g,o.word,AN,W-2*m,H*.32);font(g,size,AN);
  const base=H-m-118*u;g.fillText(o.word,m-size*.03,base);
  const capH=ascent(g,o.word);
  font(g,76*u,SE,'','italic');g.fillStyle=acc;
  g.fillText(tr('poster.motion'),m,base-capH-22*u);
  // sticker
  const r=104*u,cx=W-m-r,cy=m+r+10*u;
  g.save();g.translate(cx,cy);g.rotate(-.22);
  g.fillStyle=acc;g.beginPath();g.arc(0,0,r,0,7);g.fill();
  const ink2=contrast(acc,'#111')>contrast(acc,'#fff')?'#111':'#fff';g.fillStyle=ink2;g.textAlign='center';
  font(g,24*u,GR,600);g.fillText(tr('poster.edition'),0,-r*.28);
  font(g,70*u,AN);g.fillText(String(o.edition),0,r*.42);
  g.restore();
},

/* Vers: beeld boven, onder een acrostichon op het woord (BRAM 4 regels, RAFAELA 7) — elke poster een eigen gedicht.
   o.bank: per letter een lijst regels (EXP_CONFIG.verses of exp.verses) */
vers(g,W,H,o){
  const s=o.scene,u=W/1080,m=64*u,acc=accentFor(s),ink=s.ink;
  const split=Math.round(H*.5);
  cover(g,o.source,0,0,W,split,1,.5,.5);
  g.fillStyle=s.bg;g.fillRect(0,split,W,H-split);
  // kop over het beeld
  const sh=g.createLinearGradient(0,0,0,split*.3);sh.addColorStop(0,'rgba(0,0,0,.45)');sh.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=sh;g.fillRect(0,0,W,split*.3);
  g.fillStyle='#fff';g.textBaseline='alphabetic';g.textAlign='left';
  font(g,84*u,AN);g.fillText(o.word,m,m+64*u);
  font(g,26*u,GR,600);g.textAlign='right';g.fillText('Nº '+o.edition+' · '+today(o.date),W-m,m+24*u);
  g.fillText(s.name,W-m,m+60*u);
  // gedicht
  const bank=o.bank||(window.BramI18n&&Array.isArray(BramI18n.t('exp.verses'))?BramI18n.t('exp.verses'):null);
  const N=bank?bank.length:4;
  const lines=(o.lines&&o.lines.length===N)?o.lines:pickVerse(bank,o.edition*7919);
  const top=split+m*1.1,foot=60*u,avail=H-top-m-foot,lh=avail/Math.max(4,lines.length);
  let size=lh*.74;
  font(g,size,SE,'','italic');
  const widest=Math.max(...lines.map(l=>g.measureText(l.slice(1)).width));
  const capW=size*.9,maxW=W-2*m-capW-24*u;
  if(widest>maxW)size*=maxW/widest;
  g.textAlign='left';
  lines.forEach((l,i)=>{
    const y=top+lh*i+lh*.72;
    const cap=l[0].toUpperCase();
    font(g,size*1.02,AN);g.fillStyle=acc;g.fillText(cap,m,y);
    const cw=g.measureText(cap).width;
    font(g,size,SE,'','italic');g.fillStyle=ink;g.fillText(l.slice(1),m+cw+10*u,y);
  });
  g.fillStyle=rgba(ink,.6);font(g,22*u,GR,500);g.textAlign='left';
  g.fillText(tr('poster.verseBy').replace('BRAM',o.word)+(o.place?' · '+o.place:''),m,H-m);
  drawDed(g,dedLine(o),W-m,H-m,W*.5,44*u,acc,false,'right');
},

/* Detail: uitsnede als galerieprint met snijtekens */
detail(g,W,H,o){
  const s=o.scene,u=W/1080,m=56*u,fx=o.focus?o.focus[0]:.5,fy=o.focus?o.focus[1]:.5;
  cover(g,o.source,0,0,W,H,o.zoom||1.45,fx,fy);
  const sh=g.createLinearGradient(0,H*.7,0,H);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.6)');
  g.fillStyle=sh;g.fillRect(0,H*.7,W,H*.3);
  g.strokeStyle='#fff';g.lineWidth=3*u;const L=46*u;
  [[m,m,1,1],[W-m,m,-1,1],[m,H-m,1,-1],[W-m,H-m,-1,-1]].forEach(([x,y,dx,dy])=>{
    g.beginPath();g.moveTo(x,y+dy*L);g.lineTo(x,y);g.lineTo(x+dx*L,y);g.stroke();
  });
  g.fillStyle='#fff';g.textBaseline='alphabetic';g.textAlign='left';
  font(g,96*u,AN);g.fillText(s.name.toUpperCase(),m+24*u,H-m-70*u);
  drawDed(g,dedLine(o),m+24*u,H-m-180*u,W-2*m-48*u,58*u,'#fff',true);
  font(g,26*u,GR,500);
  g.fillText(tr('poster.detail')+' · x '+fx.toFixed(2)+' · y '+fy.toFixed(2)+' · Nº '+o.edition+' · '+o.word,m+24*u,H-m-24*u);
}
};

async function render(opts){
  await loadFonts();
  const f=FORMATS[opts.format]||FORMATS['4x5'],[W,H]=f;
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d');
  const o=Object.assign({word:'BRAM',place:'Sanremo',edition:Math.floor(1000+Math.random()*9000),date:new Date(),index:1,total:1},opts);
  if(opts.place==null)o.place='Sanremo';if(!opts.word)o.word='BRAM';
  o.scene=Object.assign({name:o.word,bg:'#111111',ink:'#ffffff'},opts.scene||{});
  (DRAW[opts.layout]||DRAW.affiche)(g,W,H,o);
  return c;
}

/* Oplopend editienummer per bezoeker (Nº 001, 002 …) */
function nextEdition(){
  try{const n=(parseInt(localStorage.getItem('bram-poster-n'),10)||0)+1;localStorage.setItem('bram-poster-n',n);return String(n).padStart(3,'0')}
  catch(_){return String(Math.floor(100+Math.random()*900))}
}
/* Poster maken en downloaden als JPEG (print-klaar, veel kleiner dan PNG) */
async function download(opts,filename){
  const o=Object.assign({layout:layout(),format:'a3',edition:nextEdition()},opts);
  if(o.dedication===undefined)o.dedication=dedication();
  const c=await render(o);
  const n=cleanName(o.dedication);if(n&&filename)filename+='-'+n;
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));
  if(!blob)return false;
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=(filename||'BRAM-poster').replace(/[^\w\-]+/g,'-').replace(/-+/g,'-')+'.jpg';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  return true;
}
/* Invoerveld "Voor wie is de poster?": verschijnt in de fotomodus (show(true)), onthoudt de naam in deze browser.
   Toetsen in het veld gaan niet naar de scène (stopPropagation). */
const NAME_KEY='bram-poster-voor',LAYOUT_KEY='bram-poster-layout';let field=null;
/* Gekozen layout (onthouden per browser); standaard Affiche */
function layout(){try{const l=localStorage.getItem(LAYOUT_KEY);if(DRAW[l])return l}catch(_){}return 'affiche'}
function dedication(){if(field)return cleanName(field.querySelector('input').value);try{return cleanName(localStorage.getItem(NAME_KEY))}catch(_){return ''}}
function nameField(){
  if(field)return field;
  field=document.createElement('div');field.className='bram-for';
  field.style.cssText='position:fixed;left:50%;top:clamp(64px,10vh,96px);transform:translateX(-50%);z-index:30;display:none;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;padding:10px 14px;border-radius:22px;background:rgba(255,255,255,.94);color:#111;font:600 14px/1.2 Arial,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25);max-width:92vw';
  const span=document.createElement('span'),inp=document.createElement('input');
  inp.maxLength=32;inp.autocomplete='off';inp.spellcheck=false;
  inp.style.cssText='border:0;border-bottom:2px solid #111;background:transparent;font:16px Arial,sans-serif;padding:4px 2px;width:min(46vw,190px);outline-offset:4px;color:#111';
  try{inp.value=localStorage.getItem(NAME_KEY)||''}catch(_){}
  const text=()=>{span.textContent=tr('poster.forLabel');inp.placeholder=tr('poster.forHint');inp.setAttribute('aria-label',tr('poster.forLabel'))};
  text();if(window.BramI18n&&BramI18n.onChange)BramI18n.onChange(text);
  inp.addEventListener('input',()=>{try{localStorage.setItem(NAME_KEY,cleanName(inp.value))}catch(_){}});
  inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')inp.blur()});
  ['pointerdown','click'].forEach(t=>field.addEventListener(t,e=>e.stopPropagation()));
  /* layoutkeuze: vier knopjes onder de naam */
  const chips=document.createElement('div');chips.setAttribute('role','group');
  chips.style.cssText='display:flex;gap:4px;flex-wrap:wrap;justify-content:center;flex-basis:100%';
  const btns=Object.keys(LAYOUTS).map(k=>{
    const b=document.createElement('button');b.type='button';b.dataset.l=k;
    b.style.cssText='border:2px solid #111;border-radius:999px;padding:5px 11px;font:600 12px Arial,sans-serif;cursor:pointer';
    b.onclick=()=>{try{localStorage.setItem(LAYOUT_KEY,k)}catch(_){}mark()};
    chips.append(b);return b;
  });
  const mark=()=>{const cur=layout();btns.forEach(b=>{const on=b.dataset.l===cur;b.setAttribute('aria-pressed',on);b.style.background=on?'#111':'transparent';b.style.color=on?'#fff':'#111'})};
  const names=()=>{btns.forEach(b=>b.textContent=tr('poster.layout.'+b.dataset.l));chips.setAttribute('aria-label',tr('poster.layoutLabel'))};
  names();mark();if(window.BramI18n&&BramI18n.onChange)BramI18n.onChange(names);
  const row=document.createElement('label');row.style.cssText='display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center';
  row.append(span,inp);
  field.append(row,chips);document.body.append(field);
  return field;
}
function showName(on){nameField().style.display=on?'flex':'none'}
window.BramPoster={render,download,nextEdition,loadFonts,FORMATS,LAYOUTS,pickVerse,dedication,showName,layout};
})();
