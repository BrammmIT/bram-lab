/* Kopstuk — onze aanvullingen op Brams code (kop.js blijft zo dicht mogelijk bij het origineel; basis: bronnen/kopstuk-4.0).
   1. L(): vertaaltabel met de Nederlandse tekst als sleutel (zoals LT/L() in In beweging). {n}-variabelen worden ingevuld.
   2. Taalkeuze NL/IT/EN in de kop, terug naar de hub via het logo.
   3. Geluid via BramSound (gedeelde AudioContext, ontgrendeld in de tik: werkt op iOS).
   4. Poster: de downloadknop opent de fotomodus met naam en layoutkeuze; tik op het beeld = A3-poster (BramPoster). */
const KOP_LT={
 'Vergezicht':['Panorama','Vista'],
 'Sleep de horizon of tik voor een andere wereld.':["Trascina l'orizzonte o tocca per un altro mondo.",'Drag the horizon or tap for another world.'],
 'Los zand':['Sabbia sciolta','Loose sand'],
 'Tik om te lanceren. Beweeg de balk met je muis of vinger.':['Tocca per lanciare. Muovi la barra con il mouse o il dito.','Tap to launch. Move the paddle with your mouse or finger.'],
 'Kop of munt':['Testa o croce','Heads or tails'],
 'Sleep rijen en kolommen tot de tegels van 1 tot 16 liggen.':['Trascina righe e colonne finché le tessere vanno da 1 a 16.','Drag rows and columns until the tiles run from 1 to 16.'],
 'Kopbal':['Colpo di testa','Header'],
 'Kop B → R → A → M. Fout? Begin weer bij B.':['Colpisci di testa B → R → A → M. Sbagliato? Ricomincia da B.','Head B → R → A → M. Wrong? Start again at B.'],
 'Kopkoor':['Coro di teste','Head choir'],
 'Tik op de zangers of speel met 1 t/m 4.':['Tocca i cantanti o suona con i tasti 1–4.','Tap the singers or play with keys 1–4.'],
 'Beweeg de balk met je muis, vinger of ← →.':['Muovi la barra con mouse, dito o ← →.','Move the paddle with mouse, finger or ← →.'],
 'Helemaal weggekaatst! Tik voor een nieuwe ronde.':['Tutto spazzato via! Tocca per un nuovo giro.','All knocked away! Tap for a new round.'],
 'Tik of druk op spatie voor de volgende bal.':['Tocca o premi spazio per la palla successiva.','Tap or press space for the next ball.'],
 'Tik om opnieuw te beginnen.':['Tocca per ricominciare.','Tap to start again.'],
 'Gelukt in {m} zetten! Tik voor ronde {r}.':['Fatto in {m} mosse! Tocca per il giro {r}.','Solved in {m} moves! Tap for round {r}.'],
 '{c} van 16 goed · {m} zetten':['{c} su 16 giuste · {m} mosse','{c} of 16 right · {m} moves'],
 'Kies met je muis, vinger of ← →. Kop de letters op volgorde.':['Muoviti con mouse, dito o ← →. Colpisci le lettere in ordine.','Steer with mouse, finger or ← →. Head the letters in order.'],
 'Tik voor een nieuwe poging.':['Tocca per un nuovo tentativo.','Tap for another try.'],
 '▶  LANCEER':['▶  LANCIA','▶  LAUNCH'],'KOP ERAF!':['TESTA VIA!','HEAD OFF!'],'GAME OVER':['GAME OVER','GAME OVER'],
 '★  COMPLEET  ★':['★  COMPLETO  ★','★  COMPLETE  ★'],'↔   RONDE 0{n}   ↕':['↔   GIRO 0{n}   ↕','↔   ROUND 0{n}   ↕'],
 '{s} PUNTEN   ·   OPNIEUW':['{s} PUNTI   ·   ANCORA','{s} POINTS   ·   AGAIN'],'TIK OM TE STARTEN':['TOCCA PER INIZIARE','TAP TO START'],
 'BRA  +3     ·     BRAM  10 TOTAAL':['BRA  +3     ·     BRAM  10 TOTALE','BRA  +3     ·     BRAM  10 TOTAL'],
 'BAS':['BASSO','BASS'],'BARITON':['BARITONO','BARITONE'],'TENOR':['TENORE','TENOR'],'FALSET':['FALSETTO','FALSETTO'],
 'KIES JE SPEL':['SCEGLI IL GIOCO','CHOOSE YOUR GAME'],'VRIJ ZINGEN':['CANTO LIBERO','FREE SINGING'],'LUISTER':['ASCOLTA','LISTEN'],
 'JOUW BEURT':['TOCCA A TE','YOUR TURN'],'BRAVO!':['BRAVO!','BRAVO!'],'GEMIST · TIK VOOR HERKANSING':['SBAGLIATO · TOCCA PER RIPROVARE','MISSED · TAP TO RETRY'],
 'STAANDE OVATIE!':['STANDING OVATION!','STANDING OVATION!'],'RONDE  {r} / 7':['GIRO  {r} / 7','ROUND  {r} / 7'],
 'Het was de {v}':['Era il {v}','It was the {v}'],'OPNIEUW':['ANCORA','AGAIN'],'SPEEL NA':['RIPETI','REPEAT'],
 'Alle scènes':['Tutte le scene','All scenes'],'Bewaar als poster':['Salva come poster','Save as poster'],'Laatste zet terug':["Annulla l'ultima mossa",'Undo last move'],
 'Vorige scène':['Scena precedente','Previous scene'],'Volgende scène':['Scena successiva','Next scene'],'Sluiten':['Chiudi','Close'],'Geluid':['Suono','Sound'],
 'Interactief portret van Bram':['Ritratto interattivo di Bram','Interactive portrait of Bram'],'Terug naar BRAM lab':['Torna a BRAM lab','Back to BRAM lab'],
 'Tik op het beeld voor je poster':["Tocca l'immagine per il tuo poster",'Tap the picture for your poster']
};
function L(nl,v){
 const lang=window.BramI18n?BramI18n.lang:'nl',row=KOP_LT[nl];
 let s=lang==='it'&&row?row[0]:lang==='en'&&row?row[1]:nl;
 if(v)for(const k in v)s=s.split('{'+k+'}').join(v[k]);
 return s;
}
/* vaste teksten in de pagina (aria-labels, titels, knoppen) */
function kopTexts(){
 const set=(id,attr,nl)=>{const e=document.getElementById(id);if(e)e.setAttribute(attr,L(nl))};
 set('art','aria-label','Interactief portret van Bram');set('audio','aria-label','Geluid');
 set('save','aria-label','Bewaar als poster');set('save','title','Bewaar als poster');
 set('undo','aria-label','Laatste zet terug');set('undo','title','Laatste zet terug');
 set('prev','aria-label','Vorige scène');set('next','aria-label','Volgende scène');set('close','aria-label','Sluiten');
 set('home','aria-label','Terug naar BRAM lab');
 const m=document.getElementById('menu');if(m)m.lastChild.textContent=L('Alle scènes');
 const st=document.querySelector('#list strong');if(st)st.textContent=L('Alle scènes');
 document.documentElement.lang=window.BramI18n?BramI18n.lang:'nl';
}
/* geluid: één gedeelde, ontgrendelde AudioContext */
function kopAudio(){
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 const a=window.BramSound&&BramSound.shared?BramSound.shared():new C();
 if(window.BramSound){BramSound.session(true);BramSound.unlock(a);BramSound.keep(a,true)}else if(a.state!=='running')a.resume();
 return a;
}
/* fotomodus: de downloadknop zet hem aan, de volgende tik op het beeld maakt de A3-poster */
function kopPhoto(on){
 document.body.classList.toggle('photo',on);
 const b=document.getElementById('save');b.setAttribute('aria-pressed',on);b.style.background=on?'var(--paper)':'';b.style.color=on?'#181411':'';
 if(window.BramPoster&&BramPoster.showName)BramPoster.showName(on);
 if(on)document.getElementById('tip').textContent=L('Tik op het beeld voor je poster');
 else document.getElementById('tip').textContent=L(pages[idx][1]);
}
addEventListener('pointerdown',async e=>{
 if(!document.body.classList.contains('photo')||e.target!==art)return;
 e.stopImmediatePropagation();e.preventDefault();
 const src=document.createElement('canvas');src.width=art.width;src.height=art.height;src.getContext('2d').drawImage(art,0,0);
 kopPhoto(false);
 art.animate([{filter:'brightness(2)'},{filter:'brightness(1)'}],{duration:260});
 const [name,,bg,fg]=pages[idx],btn=document.getElementById('save');if(btn.dataset.busy)return;btn.dataset.busy=1;
 try{
  await BramPoster.download({source:src,scene:{name:L(name),bg,ink:fg},index:idx+1,total:pages.length,word:'BRAM',
   series:'BRAM lab · Kopstuk',focus:[e.clientX/innerWidth,e.clientY/innerHeight]},'BRAM-Kopstuk-'+L(name));
 }finally{delete btn.dataset.busy}
},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('photo'))kopPhoto(false)},true);
/* taal: kiezer in de kop; bij wisselen alle teksten opnieuw */
function kopRelabel(){
 kopTexts();
 Array.from(document.getElementById('items').children).forEach((b,i)=>b.innerHTML='<small>0'+(i+1)+'</small>'+L(pages[i][0]));
 if(typeof idx==='number'){document.getElementById('title').textContent=L(pages[idx][0]);document.getElementById('tip').textContent=L(document.body.classList.contains('photo')?'Tik op het beeld voor je poster':pages[idx][1])}
}
addEventListener('DOMContentLoaded',()=>{
 if(window.BramI18n){BramI18n.switcher(document.getElementById('lang'));BramI18n.onChange(kopRelabel)}
 kopRelabel();
});

/* ===== Geluid voor Vergezicht, Los zand en Kop of munt =====
   Luistert elk frame naar de spelstatus van kop.js (world, horizon, pan, game, board, moves, slide, won, level)
   en speelt daarbij; kop.js zelf blijft onaangeroerd. Volgt soundOn en de geluidsknop van Kopstuk. */
const KS={master:null,noise:null,pad:null,prev:null,wind:0};
function ksReady(){
 if(typeof soundOn==='undefined'||!soundOn||typeof ac==='undefined'||!ac||ac.state!=='running')return false;
 if(!KS.master){
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.connect(ac.destination);
  KS.master=ac.createGain();KS.master.gain.value=.9;KS.master.connect(comp);
  const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;KS.noise=n;
 }
 return true;
}
/* korte toon met envelop; glide = eindfrequentie */
function ksTone(f,len,{type='triangle',vol=.14,at=0,glide=0,attack=.004}={}){
 if(!ksReady())return;const t0=ac.currentTime+at,o=ac.createOscillator(),v=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t0);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t0+len);
 v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(vol,t0+attack);v.gain.exponentialRampToValueAtTime(.0001,t0+len);
 o.connect(v);v.connect(KS.master);o.start(t0);o.stop(t0+len+.02);
}
/* ruisstoot door een filter (zand, klik, woesj); sweep = eindfrequentie van het filter */
function ksNoise(len,freq,{q=1.2,vol=.2,type='bandpass',sweep=0,at=0}={}){
 if(!ksReady())return;const t0=ac.currentTime+at,s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
 s.buffer=KS.noise;s.playbackRate.value=.8+Math.random()*.4;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(freq,t0);if(sweep)f.frequency.exponentialRampToValueAtTime(sweep,t0+len);
 v.gain.setValueAtTime(vol,t0);v.gain.exponentialRampToValueAtTime(.0001,t0+len);
 s.connect(f);f.connect(v);v.connect(KS.master);s.start(t0,Math.random()*1.5);s.stop(t0+len+.02);
}
const ksBell=(f,at=0,vol=.1)=>{ksTone(f,1.1,{type:'sine',vol,at});ksTone(f*2.76,.35,{type:'sine',vol:vol*.25,at})};
const ksMidi=m=>440*2**((m-69)/12);
/* Vergezicht: akkoordenlaag + branding per wereld */
const KS_WORLDS=[[45,52,55,59,60],[50,54,57,61,64],[40,47,53,55,59]];
function ksPadStart(w){
 if(!ksReady()||KS.pad)return;
 const out=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=.7;
 out.gain.setValueAtTime(0,ac.currentTime);out.gain.linearRampToValueAtTime(.16,ac.currentTime+2.2);lp.connect(out);out.connect(KS.master);
 const oscs=KS_WORLDS[w].map((m,i)=>{const o=ac.createOscillator(),g2=ac.createGain();o.type=i%2?'triangle':'sine';o.frequency.value=ksMidi(m);o.detune.value=(i-2)*4;
  g2.gain.value=.22/(1+i*.25);o.connect(g2);g2.connect(lp);o.start();return o});
 const surf=ac.createBufferSource(),sf=ac.createBiquadFilter(),sg=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain();
 surf.buffer=KS.noise;surf.loop=true;sf.type='lowpass';sf.frequency.value=650;sg.gain.value=.05;lfo.frequency.value=.11;lg.gain.value=.04;
 lfo.connect(lg);lg.connect(sg.gain);surf.connect(sf);sf.connect(sg);sg.connect(out);surf.start();lfo.start();
 const wind=ac.createBufferSource(),wf=ac.createBiquadFilter(),wg=ac.createGain();wind.buffer=KS.noise;wind.loop=true;wf.type='bandpass';wf.frequency.value=900;wf.Q.value=.8;wg.gain.value=0;
 wind.connect(wf);wf.connect(wg);wg.connect(KS.master);wind.start();
 KS.pad={out,lp,oscs,w,srcs:[surf,lfo,wind],wg,wf};
}
function ksPadStop(fast){
 const p=KS.pad;if(!p)return;KS.pad=null;const t0=ac.currentTime,end=t0+(fast?.15:1.2);
 p.out.gain.cancelScheduledValues(t0);p.out.gain.setValueAtTime(p.out.gain.value,t0);p.out.gain.linearRampToValueAtTime(0,end);
 p.wg.gain.cancelScheduledValues(t0);p.wg.gain.setValueAtTime(p.wg.gain.value,t0);p.wg.gain.linearRampToValueAtTime(0,end);
 [...p.oscs,...p.srcs].forEach(o=>{try{o.stop(end+.05)}catch(_){}});
}
function ksPadWorld(w){
 const p=KS.pad;if(!p||p.w===w)return;p.w=w;const t0=ac.currentTime;
 p.oscs.forEach((o,i)=>{o.frequency.cancelScheduledValues(t0);o.frequency.setValueAtTime(o.frequency.value,t0);o.frequency.exponentialRampToValueAtTime(ksMidi(KS_WORLDS[w][i]),t0+.6)});
 KS_WORLDS[w].forEach((m,i)=>ksBell(ksMidi(m+12),i*.09,.07));   // klokkenspel bij een nieuwe wereld
}
function ksTick(){
 requestAnimationFrame(ksTick);
 if(typeof idx==='undefined')return;
 const on=ksReady(),off=typeof soundOn!=='undefined'&&!soundOn;
 if(off||idx!==0){if(KS.pad)ksPadStop(off);}   // alleen stoppen bij geluid uit of andere scène, niet bij een korte 'suspended'
 if(!on){KS.prev=null;return}
 const P=KS.prev||{};
 const now={idx,world,horizon,pan,dist};
 // ---- Vergezicht
 if(idx===0){
  if(!KS.pad)ksPadStart(world);
  if(P.idx===0&&P.world!==world)ksPadWorld(world);
  const p=KS.pad;if(p){
   const t0=ac.currentTime;p.lp.frequency.setTargetAtTime(380+(58-horizon)*19,t0,.15);   // horizon omhoog = gedempt, omlaag = open
   const sp=P.idx===0?Math.abs(pan-P.pan):0;KS.wind=KS.wind*.9+Math.min(1,sp*.08)*.1;
   p.wg.gain.setTargetAtTime(KS.wind*.22,t0,.08);p.wf.frequency.setTargetAtTime(500+KS.wind*1600,t0,.1);
  }
 }
 // ---- Los zand
 if(idx===1&&typeof game!=='undefined'&&game){
  const b=game;now.mode=b.mode;now.vx=b.vx;now.vy=b.vy;now.pieces=b.pieces.length;now.life=b.life;now.combo=b.combo;now.x=b.x;now.y=b.y;
  if(P.idx===1){
   if(P.mode==='ready'&&b.mode==='play'){ksNoise(.32,350,{sweep:2600,vol:.16,q:.9});ksTone(220,.3,{glide:520,vol:.07})}
   if((P.mode==='end'||P.mode==='win')&&b.mode==='ready')ksTone(660,.12,{type:'sine',vol:.08});
   if(b.mode==='play'&&P.mode==='play'){
    if(P.vy>0&&b.vy<0&&b.y>650){const k=(b.x-b.bar)/90;ksTone(196*2**(k*.5),.09,{type:'square',vol:.05});ksNoise(.05,1400,{vol:.12,q:3})}   // balk
    else if(P.vy<0&&b.vy>0&&b.y<120)ksTone(1760,.03,{type:'sine',vol:.05});   // plafond
    if(Math.sign(P.vx)!==Math.sign(b.vx)&&Math.abs(b.x)>b.r-40)ksTone(1480,.03,{type:'sine',vol:.05});   // wand
   }
   if(now.pieces<P.pieces){const c=Math.min(8,b.combo);ksNoise(.16,900+c*280,{q:.7,vol:.22+Math.min(.15,(P.pieces-now.pieces)*.004)});ksTone(330*2**(c/6),.06,{type:'triangle',vol:.04})}   // zand
   if(P.mode==='play'&&(b.mode==='ready'||b.mode==='end')&&b.life<P.life){ksTone(440,.6,{type:'sawtooth',glide:98,vol:.06});ksNoise(.4,500,{sweep:150,vol:.12,type:'lowpass'})}
   if(P.mode!=='win'&&b.mode==='win')[60,64,67,72,76,79,84].forEach((m,i)=>ksTone(ksMidi(m),.5,{type:'triangle',vol:.09,at:i*.08}));
  }
 }
 // ---- Kop of munt
 if(idx===2&&typeof board!=='undefined'&&board){
  const a=typeof gridSize==='function'?gridSize():1;
  now.step=held>=0&&axis!==null?Math.round(slide*4/a):0;now.moves=moves;now.trail=trail?trail.length:0;now.won=won;now.level=level;
  now.count=board.filter((v,i)=>v===i).length;
  if(P.idx===2){
   if(now.step!==P.step)ksNoise(.035,2200+Math.abs(now.step)*300,{q:4,vol:.14});   // schuiven: klik per tegel
   if(now.moves>P.moves){
    if(now.trail<P.trail){ksNoise(.22,1800,{sweep:300,vol:.12});ksTone(520,.18,{glide:260,vol:.05})}   // terug
    else{ksNoise(.06,700,{q:2,vol:.22});ksTone(160,.09,{type:'triangle',vol:.1})}   // klak
   }
   if(now.count>P.count&&!now.won)for(let k=0;k<now.count-P.count;k++)ksBell(ksMidi(67+[0,2,4,7,9,12,14,16,19,21,24][Math.min(10,P.count/1.5|0)]),k*.07,.08);
   if(now.won&&!P.won){ksTone(1975,.12,{type:'square',vol:.05});ksTone(2637,.5,{type:'square',vol:.05,at:.09});ksNoise(.5,6000,{vol:.08,type:'highpass',at:.09});
    [72,76,79,84].forEach((m,i)=>ksBell(ksMidi(m),.25+i*.06,.07))}   // ka-tsjing
   if(now.level>P.level)for(let k=0;k<9;k++)ksNoise(.03,3000+Math.random()*3000,{q:6,vol:.1,at:k*.035+Math.random()*.02});   // munten rammelen
  }
 }
 KS.prev=now;
}
addEventListener('DOMContentLoaded',()=>requestAnimationFrame(ksTick));
