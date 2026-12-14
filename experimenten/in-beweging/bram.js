"use strict";
const I18N=window.BramI18n,T=(k,v)=>I18N?I18N.t(k,v):k;
/* Configuratie: een andere naam of selectie scènes via window.EXP_CONFIG (zie config.js).
   Zonder configuratie is dit gewoon BRAM met alle scènes. */
const CFG=window.EXP_CONFIG||{};
const WORD=String(CFG.word||"BRAM").toUpperCase(),NLET=WORD.length;
const GW=37*NLET,GC=GW/2,GU=GW+6;
/* Maatvoering van de 9.0-scènes (15–21): exact BRAM 9.0 bij 4 letters, exact RAFAELA 1.0 bij 7 letters, daartussen lineair.
   MID: midden van de letterrij · STRINGS: snaren in Klankgolf en eendjes per rij · KEYOFF: eerste snaar onder toets 1
   FESTA: treffers voor de finale · UNIQ: posities van unieke letters (Sterrenkluis) */
const fit=(a4,a7)=>a4+(a7-a4)*(Math.max(4,Math.min(7,NLET))-4)/3;
const MID=(NLET-1)/2,STRINGS=Math.max(12,2*NLET),KEYOFF=Math.round(fit(4,0)),FESTA=NLET<=4?2*NLET:NLET;
const DUCKS=2*STRINGS,UNIQ=[...WORD].map((c,i)=>WORD.indexOf(c)===i?i:-1).filter(i=>i>=0);
const EXT=WORD.toLowerCase().replace(/[^a-z0-9]/g,"")||"bram";           // letterraster: breedte, midden, schaal (BRAM: 148, 74, 154)
const OWN=new Set(CFG.images||[]);              // beelden die de naamsite zelf levert (met het woord erin)
/* Vertalingen voor teksten van de nieuwe scènes (BRAM 9.0): sleutel is de Nederlandse tekst. */
const LT={
"Alle {n} plat! · Tik voor een nieuwe ronde":["Tutte e {n} giù! · Tocca per un nuovo giro","All {n} down! · Tap for a new round"],
"Zoek de {l}":["Trova la {l}","Find the {l}"],
"Kluis open · Tik voor de volgende kluis":["Cassaforte aperta · Tocca per la prossima","Vault open · Tap for the next vault"],
"Nieuwe editie? Tik op het papier":["Nuova edizione? Tocca la carta","New edition? Tap the paper"],
"Zet {w} bovenaan · Ringen draaien samen":["Metti {w} in alto · Gli anelli girano insieme","Put {w} at the top · Rings turn together"],
"Tijd om · Tik voor een herkansing":["Tempo scaduto · Tocca per riprovare","Time's up · Tap to try again"],
"KLUIS":["CASSAFORTE","VAULT"],
"Tik op de maat als de cirkel sluit":["Tocca a tempo quando il cerchio si chiude","Tap on the beat as the circle closes"],
"Ronde voorbij · Tik voor revanche":["Giro finito · Tocca per la rivincita","Round over · Tap for a rematch"],
"Gemist · Volg de volgende cirkel":["Mancato · Segui il prossimo cerchio","Missed · Follow the next circle"],
"Perfect!":["Perfetto!","Perfect!"],"Raak!":["Colpito!","Hit!"],
"{n} op rij":["{n} di fila","{n} in a row"],
"Finale! · Geniet van het vuurwerk":["Finale! · Goditi i fuochi d'artificio","Finale! · Enjoy the fireworks"],
"EINDSCORE":["PUNTEGGIO FINALE","FINAL SCORE"],
"Tik voor ronde {n} · Sneller!":["Tocca per il giro {n} · Più veloce!","Tap for round {n} · Faster!"],
"RAAK":["COLPITI","HITS"],
"Gitaar":["Chitarra","Guitar"],"Bas":["Basso","Bass"],"Drums":["Batteria","Drums"],"Zang":["Voce","Vocals"],
"Piano":["Pianoforte","Piano"],"Saxofoon":["Sassofono","Saxophone"],"Strijkers":["Archi","Strings"],"Synth":["Synth","Synth"],
"Mixer":["Mixer","Mixer"],"Nieuwe variatie":["Nuova variazione","New variation"],"{w} speelt mee":["{w} suona con te","{w} plays along"],
"Stop":["Stop","Stop"],"Start":["Avvia","Start"],"Opname":["Registra","Record"],"Vrij spelen":["Suona libero","Free play"],
"Aan":["Attiva","Unmute"],"Demp":["Muto","Mute"],"Annuleer":["Annulla","Cancel"],"Microfoon":["Microfono","Microphone"],
"Spoor vol · Kies een ander spoor of wis dit spoor":["Traccia piena · Scegli un'altra traccia o cancellala","Track full · Pick another track or clear this one"],
"loopt · Kies een volgend spoor of speel verder":["in loop · Scegli la traccia successiva o continua a suonare","is looping · Pick the next track or keep playing"],
"Opname geannuleerd":["Registrazione annullata","Recording cancelled"],
"Geef toegang tot je microfoon · Gebruik een koptelefoon":["Consenti l'accesso al microfono · Usa le cuffie","Allow microphone access · Use headphones"],
"Geen geluid gemeten · Controleer je microfoon":["Nessun suono rilevato · Controlla il microfono","No sound detected · Check your microphone"],
"opgenomen · De lus speelt mee":["registrato · Il loop suona con te","recorded · The loop plays along"],
"Microfoon niet beschikbaar · Speel op de snaren":["Microfono non disponibile · Suona sulle corde","Microphone unavailable · Play the strings"],
"Speel op de snaren of gebruik de microfoon":["Suona sulle corde o usa il microfono","Play the strings or use the microphone"],
"Gestopt · Start speelt de lus vanaf het begin":["Fermato · Avvia riparte dall'inizio","Stopped · Start plays the loop from the top"],
"Speel op de snaren of kies Microfoon":["Suona sulle corde o scegli Microfono","Play the strings or choose Microphone"],
"Nieuwe noten blijven meespelen":["Le nuove note restano nel loop","New notes keep playing"],
"Vrij spelen · Nieuwe noten worden niet bewaard":["Suona libero · Le nuove note non vengono salvate","Free play · New notes are not saved"],
"gewist":["cancellato","cleared"],"Laatste wijziging hersteld":["Ultima modifica annullata","Last change undone"],
"{w} op {i} · Zet de begeleiding uit in de mixer":["{w} al {i} · Spegni l'accompagnamento nel mixer","{w} on {i} · Turn the accompaniment off in the mixer"],
"Instrument":["Strumento","Instrument"],"Volume":["Volume","Volume"],
"{w} gestopt · Je eigen sporen spelen verder":["{w} si ferma · Le tue tracce continuano","{w} stopped · Your own tracks keep playing"],
"Huidige sporen vervangen? Bewaar eerst je project als je het wilt houden.":["Sostituire le tracce attuali? Salva prima il progetto se vuoi tenerlo.","Replace the current tracks? Save your project first if you want to keep it."],
"Project geopend · Druk op Start":["Progetto aperto · Premi Avvia","Project opened · Press Start"],
"Open een geldig .{x}-project. Je huidige sporen blijven behouden.":["Apri un progetto .{x} valido. Le tracce attuali restano.","Open a valid .{x} project. Your current tracks are kept."],
"Scherp! · Draai gerust verder":["Nitido! · Continua pure a girare","Sharp! · Feel free to keep turning"],
"Tik links of rechts · Raak {l}":["Tocca a sinistra o a destra · Colpisci la {l}","Tap left or right · Hit {l}"],
"Raak {l}":["Colpisci la {l}","Hit {l}"],
"Tik om opnieuw te lanceren · Score blijft staan":["Tocca per rilanciare · Il punteggio resta","Tap to launch again · Score stays"],
"Opname begint over {s} s":["La registrazione inizia tra {s} s","Recording starts in {s} s"],
"Opname · Nog {s} s":["Registrazione · Ancora {s} s","Recording · {s} s left"],
"Gedempt":["Muto","Muted"],"Mic + noten":["Mic + note","Mic + notes"],"noot":["nota","note"],"noten":["note","notes"],"Leeg":["Vuota","Empty"],
"Stop begeleiding":["Ferma accompagnamento","Stop accompaniment"]
};
const L=(s,v)=>{const lang=I18N?I18N.lang:"nl",e=LT[s];let r=lang==="it"&&e?e[0]:lang==="en"&&e?e[1]:s;
  if(v)r=r.replace(/\{(\w+)\}/g,(_,k)=>v[k]??"");return r};
const pickL=v=>v&&typeof v==="object"&&!Array.isArray(v)?(v[I18N?I18N.lang:"nl"]??v.nl):v;
const sceneName=i=>(I18N?I18N.t("exp.names")[i]:scenes[i][0]);
const $ = id => document.getElementById(id);
const art = $("art"), ctx = art.getContext("2d");
const dialog = document.querySelector("dialog");
const scenes = [
  ["Lucht","#f7f7f4","#121212","air","#e3e7fb"],
  ["Pluis","#b4ed9a","#240b19","fur","#ffc2da"],
  ["Turbo","#090418","#fff","metal","#bfc6d1"],
  ["Drukpers","#d8ff3f","#111210","echo","#d8ff3f"],
  ["Vloed","#ffbb93","#fff","jelly","#ffdaa0"],
  ["Kosmos","#06051c","#fff8fd","dots","#19131e"],
  ["Riviera","#102239","#fff","day","#163653"],
  ["Vers","#efe4cd","#171939","poem","#ed442a"],
  ["Speeldoos","#100e1a","#ffe6bb","music","#221830"],
  ["Nachttuin","#14211c","#fff7ce","garden","#19352b"],
  ["Sonar","#052433","#fff","deep","#064256"],
  ["Mobiel","#f5efe5","#152437","mobile","#f2debb"],
  ["De sneltrein","#171412","#ffe9c2","train","#ac3525"],
  ["Rozet","#faf2d9","#0c3266","print","#e5e4d7"],
  ["Zwerm","#322537","#fff2df","birds","#f4a982"],
  ["Scheurdruk","#172e45","#fff1d2","ribbon","#172e45"],
  ["Kermis","#e49643","#13294a","fair","#ffbf4c"],
  ["Sterrenkluis","#06252d","#ffe1a3","vault","#103b42"],
  ["Festa","#0b1230","#fff5d8","port","#271547"],
  ["Kantel","#100926","#fff3d4","table","#f14627"],
  ["Moiré","#fff9e6","#14165d","moire","#fff9e6"],
  ["Klankgolf","#090c20","#ffe7b0","choir","#15102b"]
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const assets = {};
const letters = Array.from(WORD, () => ({x:0,y:0,vx:0,vy:0}));
const pointer = {x:-500,y:-500,held:-1};
let w,h,size,cx,cy,ratio;
let scene=10, variant=0, clock=0, elapsed=0, last=0;
let auto=!reduced, audio=null, enabled=false;
/* Eén gedeelde AudioContext met de klankmotor (iOS); valt terug op een eigen context als sound.js ontbreekt */
const newAudio=()=>window.BramSound&&BramSound.shared?BramSound.shared():new (window.AudioContext||window.webkitAudioContext)();
const unlockAudio=on=>{if(window.BramSound&&audio){BramSound.unlock(audio);BramSound.keep(audio,on)}else if(audio&&on)audio.resume();};
const tau=Math.PI*2;
const {sin,cos,min,max,abs}=Math;
for(let i=0;i<8;i++){
  const ray=document.createElement("i");
  ray.style.transform="rotate("+i*22.5+"deg)";
  $("mark").append(ray);
}
function surface(width,height){
  const c=document.createElement("canvas");
  c.width=width;c.height=height;
  return c;
}
async function load(key){
  const img=new Image();
  img.src=key+".webp";
  await img.decode();
  if(["day","night","garden","deep","riviera"].includes(key)){assets[key]=img;return;}
  const c=surface(img.width,img.height), g=c.getContext("2d");
  g.drawImage(img,0,0);
  // Remove the studio white so objects can overlap as they move.
  const pixels=g.getImageData(0,0,c.width,c.height), data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    const value=min(data[i],data[i+1],data[i+2]);
    data[i+3]=min(255,max(0,(250-value)*12));
  }
  g.putImageData(pixels,0,0);
  assets[key]=c;
}
function cutAir(){
  if(CFG.airCuts){   // naamsite: rechte sneden tussen de letters
    const W=assets.air.width,H=assets.air.height,c=CFG.airCuts;
    return c.slice(0,-1).map((left,i)=>{
      const right=c[i+1],cv=surface(right-left,H);
      cv.getContext("2d").drawImage(assets.air,-left,0);
      return {image:cv,center:(left+right)/2/W-.5};
    });
  }
  const cuts=[
    [[0,0],[363,0],[363,270],[372,345],[372,530],[0,530]],
    [[363,0],[736,0],[736,232],[713,407],[713,530],[372,530],[372,345],[363,270]],
    [[736,0],[1101,0],[1101,226],[1113,410],[1113,530],[713,530],[713,407],[736,232]],
    [[1101,0],[1536,0],[1536,530],[1113,530],[1113,410],[1101,226]]
  ];
  return cuts.map(points=>{
    const left=min(...points.map(p=>p[0])),right=max(...points.map(p=>p[0]));
    const c=surface(right-left,530),g=c.getContext("2d");
    for(const [x,y] of points)g.lineTo(x-left,y);
    g.clip();g.drawImage(assets.air,-left,0);
    return {image:c,center:(left+right)/2/1536-.5};
  });
}
function glyph(g,char,x,y,width,height,outline=false){
  g.save();
  g.font="1000 200px Arial, sans-serif";
  const m=g.measureText(char);
  g.translate(x,y);
  g.scale(width/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),height/m.actualBoundingBoxAscent);
  if(outline)g.strokeText(char,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
  else g.fillText(char,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
  g.restore();
}
const mask=surface(GW,46),mg=mask.getContext("2d");
for(let i=0;i<NLET;i++)glyph(mg,WORD[i],i*37,0,35,46);
const grid=mg.getImageData(0,0,GW,46).data;
function preview(i){
  const b=document.createElement("button"),c=surface(160,160),g=c.getContext("2d");
  b.style.background=scenes[i][4];
  b.dataset.index=i;b.title=sceneName(i);b.setAttribute("aria-label",b.title);
  b.onclick=()=>choose(i);
  if(i===19){
    for(let j=0;j<3;j++){g.fillStyle=["#251932","#fff4bd","#15908a"][j];g.beginPath();g.arc(80,80,69-11*j,0,tau);g.fill()}
    g.fillStyle="#fff8d2";glyph(g,WORD[0],56,48,48,64);
  }else if(i===20){
    g.drawImage(filmLayer(false),0,0,160,160);g.rotate(.15);g.drawImage(filmLayer(true),0,0,160,160);
  }else if(i===21){
    if(NLET===4)for(let j=0;j<4;j++){g.fillStyle=prism[j];g.fillRect(23+j*37,0,2,160);g.beginPath();g.arc(24+j*37,50+j*20,17,0,tau);g.fill()}
    else for(let j=0;j<NLET;j++){const p=148/NLET;g.fillStyle=prism[j%4];g.fillRect(6+p/2+j*p,0,2,160);g.beginPath();g.arc(7+p/2+j*p,80+30*sin(j),min(17,p*.46),0,tau);g.fill()}
  }else if(i>=15){
    if(i===15)g.drawImage(newspaper(0),25,6,110,148);
    if(i===16){g.fillStyle="#162a43";g.beginPath();g.ellipse(74,97,62,38,0,0,tau);g.arc(104,56,31,0,tau);g.fill();g.fillStyle="#ffcc47";g.fillRect(107,44,8,8);g.fillStyle="#e24925";g.fillRect(130,58,25,11)}
    if(i===17){g.strokeStyle="#ffe1a3";g.lineWidth=5;for(let j=1;j<=NLET;j++){g.beginPath();g.arc(80,80,j*fit(16,10),0,tau);g.stroke()}}
    if(i===18){g.translate(80,80);for(let j=0;j<27;j++){g.rotate(tau/27);g.fillStyle=candy[j%6];g.fillRect(0,12,4,50*random(j)+15)}}
  }else if(i===10){
    if(DEEP_IMG)g.drawImage(assets.deep,100,260,360,360,0,0,160,160);
    else{const gr=g.createLinearGradient(0,0,0,160);gr.addColorStop(0,"#1d6b86");gr.addColorStop(1,"#041326");g.fillStyle=gr;g.fillRect(0,0,160,160);
      g.fillStyle="#2c8d8a";glyph(g,WORD[0],30,26,100,112);g.fillStyle="#eaffff";g.beginPath();g.arc(118,48,9,0,tau);g.fill();}
  }else if(i===12){
    g.fillStyle="#153047";g.fillRect(0,0,160,40);g.fillRect(0,132,160,28);
    g.fillStyle="#ffcb70";g.fillRect(0,40,160,62);
    for(let j=0;j<3;j++){g.fillStyle="#202839";g.fillRect(7+j*52,46,42,50);g.fillStyle="#ffe5a0";g.fillRect(11+j*52,50,34,42);}
  }else if(i>9){
    g.fillStyle=["#e54b27","#142641","#0a4271","#492b4a"][i-11];
    if(i===11){
      for(let j=0;j<9;j++){g.fillStyle=["#e64728","#17336c","#e49921"][j%3];g.fillRect(15+j*15,27+sin(j)*15,12,100);}
    }else if(i===13){
      g.translate(80,80);for(let j=0;j<14;j++){g.rotate(tau/14);g.beginPath();g.ellipse(0,39,7,30,0,0,tau);g.fill();}
    }else{
      g.lineWidth=7;g.beginPath();g.moveTo(15,50);g.quadraticCurveTo(58,46,80,100);g.quadraticCurveTo(100,50,145,35);g.stroke();
    }
  }else if(i===6||i===9){
    const pic=assets[scenes[i][3]],k=pic.width/1672;
    g.drawImage(pic,(i===6?130:85)*k,218*k,460*k,460*k,0,0,160,160);
  }else if(i===7){
    g.fillStyle="#fff7db";g.font="bold 148px Georgia";g.fillText(WORD[0],26,132);
  }else if(i===8){
    for(let n=1;n<5;n++){
      g.strokeStyle=metals[n-1];g.lineWidth=4;g.beginPath();g.arc(80,80,n*17,0,tau);g.stroke();
      g.fillStyle=metals[n-1];g.beginPath();g.arc(80+n*17*cos(n*2),80+n*17*sin(n*2),8,0,tau);g.fill();
    }
  }else if(i===3){
    for(let n=6;n>=0;n--){g.fillStyle=n%2?"#d8ff3f":"#111";glyph(g,WORD[0],20+n*4,15+n*4,95,107);}
  }else if(i===5){
    g.fillStyle="#ff633c";
    for(let y=0;y<46;y+=3)for(let x=0;x<35;x+=3)if(grid[(y*GW+x)*4+3]>100)g.fillRect(26+x*3,13+y*3,6,6);
  }else if(OWN.has(scenes[i][3])){
    const img=assets[scenes[i][3]],cut=i===0&&CFG.airCuts?CFG.airCuts[1]:i===1?img.height:img.width/NLET*1.05;
    const hh=i===1?img.height:img.height,sc=min(144/cut,136/hh);
    g.drawImage(img,0,0,cut,hh,80-cut*sc/2,80-hh*sc/2,cut*sc,hh*sc);
  }else{
    const img=assets[scenes[i][3]];
    g.drawImage(img,0,0,[370,627,478,0,395][i],i===1?627:img.height,i===0?32:8,12,i===0?96:144,136);
  }
  b.append(c);$("choices").append(b);
}
function resize(){
  w=art.clientWidth;h=art.clientHeight;
  ratio=min(2,devicePixelRatio,2400/w);
  art.width=w*ratio;art.height=h*ratio;
  const narrow=w<=940&&h>600||w<=h;
  size=min(w*.865,h*(narrow?1.06:1.55));
  cx=w/2;cy=h*(narrow?.415:.462);
}
/* Geluid: elke scène een eigen instrument, toonladder en sfeerlaag (engine/sound.js). */
const S=window.BramSound?BramSound.create():null;
const VOICES=[
  {inst:"squeak",scale:"major",root:72,amb:"wind"},      // Lucht
  {inst:"marimba",scale:"major",root:65,amb:null},       // Pluis
  {inst:"blip",scale:"minor",root:57,amb:"engine"},      // Turbo
  {inst:"clack",scale:"dorian",root:50,amb:"press"},     // Drukpers
  {inst:"drip",scale:"lydian",root:69,amb:"bubbles"},    // Vloed
  {inst:"bell",scale:"lydian",root:72,amb:"space"},      // Kosmos
  {inst:"pluck",scale:"med",root:57,amb:"riviera"},      // Riviera
  {inst:"soft",scale:"major",root:60,amb:null},          // Vers
  {inst:"tine",scale:"bright",root:60,amb:null},         // Speeldoos
  {inst:"glint",scale:"major",root:63,amb:"crickets"},   // Nachttuin
  {inst:"sonar",scale:"minor",root:57,amb:"deep",pitched:true}, // Sonar
  {inst:"tine",scale:"lydian",root:67,amb:"chimes"},     // Mobiel
  {inst:"marimba",scale:"major",root:60,amb:"train"},    // De sneltrein
  {inst:"pluck",scale:"lydian",root:62,amb:null},        // Rozet
  {inst:"glint",scale:"major",root:69,amb:"birds"},      // Zwerm
  {amb:null},{amb:null},{amb:null},{amb:null},{amb:null},{amb:null},{amb:null}  // 15–21: eigen klank (soundEffect / loopstation)
];
/* Opnames (ElevenLabs) vervangen de synthese zodra ze in sounds/ staan. Ontbreekt een bestand, dan klinkt de synthese. */
const SAMPLES={
  "amb:riviera":"sounds/riviera-dag.mp3", "amb:riviera-night":"sounds/riviera-nacht.mp3",
  "amb:crickets":"sounds/nachttuin.mp3", "amb:press":"sounds/drukpers.mp3", "pop":"sounds/pop.mp3",
  "amb:deep":"sounds/sonar-diep.mp3", "sonar":"sounds/sonar-ping.mp3",
  "amb:train":{url:"sounds/trein.mp3",gain:1.6}, "amb:birds":"sounds/zwerm.mp3", "amb:chimes":{url:"sounds/mobiel.mp3",gain:1.4}
};
if(S)S.samples(SAMPLES);
function tone(i,extra){
  if(scene>=15){soundEffect(scene>=19?["wood","press","glass"][scene-19]:["rip","duck","lock","rise"][scene-15],i);return}
  if(!enabled||!S)return;
  const v=VOICES[scene],x=pointer.x>0?pointer.x/w:(i+.5)/NLET;
  const lift=scene===8||VOICES[scene].pitched?0:(variant%3)*2;
  S.play(v.inst,Object.assign({note:i*(scene===8?2:1)+lift,scale:v.scale,root:v.root,x,pitched:v.pitched,
    tension:scene===0?balloons[i]?.hits||0:0},extra));
}
/* Beloning: een korte reeks noten (akkoord of loopje) in de toonladder van de scène */
function fx(inst,notes,o={}){
  if(!enabled||!S)return;
  const v=VOICES[scene],x=pointer.x>0?pointer.x/w:.5;
  notes.forEach((n,k)=>S.play(inst,Object.assign({note:n,scale:v.scale,root:v.root,x,delay:k*(o.gap??.11)},o)));
}
/* Geluidseffecten van de nieuwe scènes (BRAM 9.0) */
let hiss;
function soundEffect(type,index=0){
  if(!enabled||!audio)return;
  const now=audio.currentTime;
  if(!hiss){
    hiss=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const d=hiss.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  function voice(shape,a,b,len,volume,delay=0){
    const time=now+delay,g=audio.createGain(),noise=shape==="noise";
    const source=noise?audio.createBufferSource():audio.createOscillator();
    let filter=source;
    if(noise){
      source.buffer=hiss;filter=audio.createBiquadFilter();filter.type="bandpass";filter.Q.value=.75;source.connect(filter);
    }else source.type=shape;
    filter.frequency.setValueAtTime(a,time);filter.frequency.exponentialRampToValueAtTime(b,time+len);
    g.gain.setValueAtTime(.00001,time);g.gain.linearRampToValueAtTime(volume,time+.006);
    g.gain.exponentialRampToValueAtTime(.00001,time+len);
    filter.connect(g);g.connect(audio.destination);source.start(time);source.stop(time+len+.01);
  }
  if(type==="wood"){
    voice("noise",700,95,.09,.16);voice("triangle",161,69,.11,.08);
  }else if(type==="bumper"){
    voice("noise",3500,100,.08,.2);voice("square",240+index*85,86,.18,.035);
  }else if(type==="press"){
    voice("noise",2900,750,.105,.055);
  }else if(type==="glass"){
    const f=[196,220,246.94,293.66,329.63,392,440,493.88,587.33,659.26,784,880,987.77,1174.66,1318.51,1568][index];
    for(const m of [1,2.7,4.14])voice("sine",f*m,f*m,2.35/m,.062/m);
  }else if(type==="rail"){
    voice("noise",2600,320,.1,.16);voice("noise",1600,480,.11,.08,.063);
    voice("triangle",380+index*100,383+index*100,.31,.06);
  }else if(type==="sea"){
    voice("noise",420,1350,.72,.08);voice("noise",1720,340,.8,.046,.18);
  }else if(type==="chime"){
    const f=[293.66,369.99,440,587.33][index];
    for(const n of [1,2.01,3.98])voice("sine",f*n,f*n,1.65/n,.065/n);
  }else if(type==="sonar"){
    const f=780+index*110;
    for(let k=0;k<4;k++)voice("sine",f,f,.57,.07/(1+k*2),k*.21);
  }else if(type==="rip"){
    for(let k=0;k<10;k++)voice("noise",900+Math.random()*4100,500,.085,.075,k*.018);
  }else if(type==="duck"){
    voice("noise",2100,280,.45,.21);
    for(let k=0;k<2;k++)voice("sawtooth",420+index*47,192,.14,.037,k*.09);
    for(let k=0;k<4;k++)voice("sine",390+k*122,970+k*170,.12,.028,.1+k*.043);
  }else if(type==="lock"){
    voice("noise",4300,800,.09,.21);voice("triangle",180,58,.15,.13,.048);
    voice("sine",1500+index*180,1490+index*180,.16,.026);
  }else if(type==="boom"){
    voice("sine",156,38,.68,.23);voice("noise",440,71,.94,.33);
    for(let k=0;k<12;k++)voice("noise",3900+200*k,1240,.08,.06,.12+Math.random()*.49);
    for(const m of [1,1.5,2]){const f=(NLET===4?[261.63,329.63,392,523.25][index]:261.63*2**([0,2,4,7,9,11,12,14,16,19,21,23][index%12]/12))*m;voice("sine",f,f,.82,.055/m,.035)}
  }else if(type==="rise"){
    voice("noise",800,5200,.64,.06);voice("sine",390,1440,.75,.034);
  }else if(type==="miss")voice("triangle",198,62,.32,.115);
  else if(type==="win"){
    [261,329,392,523,659,784,1046].forEach((f,k)=>voice("triangle",f,f,1.15,.095,.075*k));
    voice("noise",270,5500,1.4,.15);
  }
}
/* Lucht: drie tikken op een ballon en hij knapt. Daarna blaast hij zichzelf weer op. */
const balloons=Array.from({length:NLET},()=>({hits:0,last:-9,popped:-99,wob:-9}));
let shreds=[];
const POP_GONE=2.4,POP_GROW=.7;
function kick(i){
  if(scene!==0){letters[i].vy=-size*.011;letters[i].vx=size*.004*(i%2?1:-1);tone(i);return;}
  const b=balloons[i];
  if(clock-b.popped<POP_GONE+POP_GROW)return;
  if(clock-b.last>1.6)b.hits=0;
  b.hits++;b.last=clock;b.wob=clock;
  if(b.hits>=3){pop(i);return;}
  letters[i].vy=-size*.011;letters[i].vx=size*.004*(i%2?1:-1);
  tone(i);
}
function pop(i){
  const b=balloons[i];b.hits=0;b.popped=clock;
  const part=assets.parts[i],p=letters[i];
  const x=part.center*size+p.x,y=p.y-size*.02;
  for(let n=0;n<26;n++){
    const a=random(n+i*31+clock)*tau,v=size*(.006+random(n*7+i)*.016);
    shreds.push({x,y,vx:cos(a)*v,vy:sin(a)*v-size*.006,r:random(n)*tau,vr:(random(n+3)-.5)*.5,
      s:size*(.012+random(n+9)*.022),c:["#1626d9","#2f45ff","#0b17a8","#5d6dff"][n%4],life:1});
  }
  shreds.push({ring:true,x,y,life:1});
  popSound();
}
function popSound(){
  if(enabled&&S){S.play("pop",{x:pointer.x>0?pointer.x/w:.5});return;}
  if(!enabled||!audio)return;
  const now=audio.currentTime,len=.18,buf=audio.createBuffer(1,Math.floor(audio.sampleRate*len),audio.sampleRate),d=buf.getChannelData(0);
  for(let k=0;k<d.length;k++)d[k]=(Math.random()*2-1)*Math.pow(1-k/d.length,5);
  const src=audio.createBufferSource(),hp=audio.createBiquadFilter(),gain=audio.createGain();
  src.buffer=buf;hp.type="highpass";hp.frequency.value=900;gain.gain.value=.5;
  src.connect(hp).connect(gain).connect(audio.destination);src.start(now);
}
function drawShreds(dt){
  shreds=shreds.filter(q=>(q.life-=dt*(q.ring?3.2:.7))>0);
  for(const q of shreds){
    if(q.ring){
      ctx.strokeStyle="rgba(22,38,217,"+(q.life*.6)+")";ctx.lineWidth=size*.006*q.life;
      ctx.beginPath();ctx.arc(q.x,q.y,size*(.05+(1-q.life)*.22),0,tau);ctx.stroke();continue;
    }
    q.vy+=size*.0006;q.vx*=.985;q.x+=q.vx;q.y+=q.vy;q.r+=q.vr;
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.r);ctx.globalAlpha=min(1,q.life*1.6);
    ctx.fillStyle=q.c;ctx.beginPath();
    ctx.moveTo(-q.s,-q.s*.25);ctx.quadraticCurveTo(0,-q.s*.9,q.s,-q.s*.2);ctx.quadraticCurveTo(q.s*.2,q.s*.5,-q.s,-q.s*.25);
    ctx.fill();ctx.restore();
  }
  ctx.globalAlpha=1;
}
function choose(index,remixing=false){
  if(scene===21&&index!==21)halt();
  const next=index;
  variant=remixing||next===scene&&last>0?variant+1:0;
  if(next===12){
    train.travel=0;train.panes=[];train.used.clear();train.burst=-10;
    train.progress=0;
    if(remixing)train.points=0;
  }
  scene=next;elapsed=0;resetScene();initNew();restartFive();
  art.style.filter=variant?"hue-rotate("+((variant*79)%360)+"deg)":"none";
  const [title,paper,ink]=scenes[scene];
  document.documentElement.style.setProperty("--paper",paper);
  document.documentElement.style.setProperty("--ink",ink);
  $("counter").textContent=String(order.indexOf(scene)+1).padStart(2,"0")+" / "+order.length;
  $("name").textContent=sceneName(scene);
  $("mark").style.transform="rotate("+(scene*50+variant*75)+"deg)";
  [...$("choices").children].forEach((b,i)=>b.setAttribute("aria-pressed",Number(b.dataset.index)===scene));
  $("choices").children[order.indexOf(scene)].scrollIntoView({block:"nearest",inline:"center"});
  letters.forEach((p,i)=>{p.x=p.y=p.vx=0;p.vy=reduced?0:size*.009*sin(i*2+1);});
  if(enabled&&S){S.play("whoosh",{vel:.35});S.ambient(VOICES[scene].amb);}
  if(!reduced)art.animate([{opacity:.18,scale:".93"},{opacity:1,scale:"1"}],{duration:420,easing:"ease-out"});
}
function prop(key,x,y,s,angle){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.drawImage(assets[key],-s/2,-s/2,s,s);ctx.restore();
}
function ornaments(t){
  const top=min(h*.24,size*.215),base=min(h*.235,size*.218);
  const items=[
    ["ball",-.352,-top,.081],["star",.323,-top*.94,.135],
    ["blue",.44,base*.79,.058],["ring",-.302,base,.105],
    ["ball",.197,base*.97,.046],["blue",-.107,-top*1.05,.036]
  ];
  items.forEach(([key,x,y,s],i)=>{
    const phase=t*.78+i*3.1+variant;
    const px=x*size+sin(phase)*size*.012+sin(i+variant*4)*size*.036;
    const py=y+cos(phase)*size*.012;
    const dx=cx+px-pointer.x,dy=cy+py-pointer.y;
    const repulsion=max(0,1-Math.hypot(dx,dy)/(size*.2));
    prop(key,px+dx*repulsion,py+dy*repulsion,size*s*(1+.1*sin(phase)),sin(phase)*.36+variant*.8);
  });
}
function drawAir(t){
  assets.parts.forEach(({image,center},i)=>{
    const p=letters[i],x=center*size;
    const near=max(0,1-Math.hypot(cx+x-pointer.x,cy-pointer.y)/(size*.23));
    const phase=t*1.35+i*2+variant*3;
    const b=balloons[i],since=clock-b.popped;
    if(since<POP_GONE)return;
    let grow=1;
    if(since<POP_GONE+POP_GROW){const k=(since-POP_GONE)/POP_GROW,c=1.7;grow=1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);}
    const tension=(clock-b.last<1.6?b.hits:0)*.085;
    const wob=clock-b.wob<.5?sin((clock-b.wob)*40)*.05*(1-(clock-b.wob)*2):0;
    ctx.save();
    ctx.translate(x+p.x,p.y+size*(.016*sin(phase)+.019*cos(i*2+variant)-.018*near));
    ctx.rotate(.055*sin(phase)+[-.077,.018,-.042,.059][i%4]+p.vx/size*3);
    ctx.scale(1+tension+wob,1+tension-wob);
    const scale=size/assets.air.width*(1+.048*near)*Math.max(.01,grow);
    ctx.scale(scale,scale);
    ctx.drawImage(image,-image.width/2,-image.height/2);
    ctx.restore();
  });
}
const wordHints=a=>a.map((x,i)=>CFG.hints&&CFG.hints[i]?pickL(CFG.hints[i]):String(x).replace("B → R → A → M",[...WORD].join(" → ")).replace(/BRAM/g,WORD).replace(/^8 /,i===18?FESTA+" ":"8 "));
let hints=wordHints(I18N?I18N.t("exp.hints"):["Sleep de letters uit elkaar","Tik de letters aan","Houd ingedrukt voor turbo","Sleep om de drukpers te draaien","Tik om een golf te maken","Houd vast om de sterren los te laten","Sleep van dag naar nacht","Tik op een regel voor een ander vers","Tik op de ringen voor je eigen ritme","Schilder met licht · Dubbeltik om te wissen","Tik voor sonar · Vind vier parels","Sleep tot de stukken samenvallen","Tik op de ramen · Zoek B → R → A → M","Teken met zestien pennen tegelijk","Houd vast en leid de zwerm"]);
let score=0, speed=0, distance=0, rotation=0, scatter=0, localTime=0;
let holes=[], waves=[], caught=Array(NLET).fill(0);
const random=i=>Math.abs(sin(i*42.73+12.74)*12774)%1;
function disc(x,y,r,color,aspect=1){
  ctx.fillStyle=color;
  ctx.beginPath();ctx.ellipse(x,y,r,r*aspect,0,0,tau);ctx.fill();
}
function resetScene(){
  score=speed=distance=rotation=scatter=localTime=0;
  caught.fill(0);holes=[];waves=[];shreds=[];balloons.forEach(b=>{b.hits=0;b.popped=-99;});
  $("hint").lastChild.textContent=hints[scene];
  $("hint").style.opacity=1;
  document.body.dataset.scene=scene;
}
function play(i){
  if(scene>=19){gameInput(i);return}
  if(scene>=15){if(scene!==16)labTap((i-MID)*min(w*fit(.21,.126),h*.25),-h*.1,i);return}
  if(scene===10){ping(pearls[i].x*w,pearls[i].y*h);return;}
  if(scene===11)alignMobile(NLET===4?[-.7,-.3,0,.7][i]:NLET>1?(i/(NLET-1)-.5)*1.4:0);
  if(scene===12)return;
  if(scene===13){setAuto(false);pen=null;stamp((i+1)*size*.04,size*.075);}
  if(scene===14){pointer.x=w*(i+.5)/NLET;pointer.y=cy;flight=1;}
  if(scene===6){manualSky=true;dusk=i/max(1,NLET-1);}
  if(scene===7){lastRow=i;poemTime=clock;rows[i]=(rows[i]+1)%lines[i].length;}
  if(scene===8)notes[i][(beat+1)%16]=!notes[i][(beat+1)%16];
  if(scene===9&&brush)paintLight(w*(i+.5)/NLET,cy,min(w,h)*.31);
  if(scene===1){
    const target=holes[i];
    if(!target||target.rise<.33||caught[i]>clock)return;
    caught[i]=clock+.85;
    score++;
    $("hint").lastChild.textContent=I18N?I18N.t("exp.caught",{n:score}):score+" gevangen";
  }
  if(scene===4){
    if(pointer.x<0){pointer.x=cx;pointer.y=cy;}
    waves.push({x:pointer.x-cx,y:pointer.y-cy,time:clock});
    waves=waves.slice(-6);
  }
  if(scene===5)scatter=1;
  if(scene===2)speed=1;
  if(scene===3)rotation+=.13;
  kick(i);
}
function arcade(t){
  const topN=Math.ceil(NLET/2);
  const unit=NLET===4?min(w*.4,h*.3):min(w*.92/(topN*1.62),h*.3);
  const gap=min(w*.23,unit*.85);
  holes=[];
  for(let i=0;i<NLET;i++){
    const row=i<topN?0:1,col=row?i-topN:i,n=row?NLET-topN:topN;
    const x=NLET===4?(i%2?1:-1)*gap:(col-(n-1)/2)*unit*1.62, y=(NLET===4?i<2:row===0)?-.07*unit:.88*unit;
    const age=caught[i]-clock;
    const rise=age>0?0:reduced?.87:min(1,max(.02,1.15+sin(t*2.7+i*4.4+variant)*.93+.37*cos(t*4+i)));
    const radius=unit*.57;
    const top=y-unit*.83*rise;
    holes.push({x,y,top,rise,radius});
    disc(x,y+5,radius,"#f8ffac",.19);
    disc(x,y,radius,"#183429",.19);
    disc(x,y,radius*.91,"#112018",.14);
    ctx.save();
    ctx.beginPath();ctx.ellipse(x,y,radius*.93,radius*.145,0,0,Math.PI);
    ctx.lineTo(x-radius,y-unit*1.25);ctx.lineTo(x+radius,y-unit*1.25);ctx.clip();
    ctx.translate(x,top+unit*.435);
    ctx.rotate(.13*sin(t*3+i));
    if(OWN.has("fur")){const side=assets.fur.height;ctx.drawImage(assets.fur,i*side,0,side,side,-unit*.444,-unit*.444,unit*.888,unit*.888);}
    else{const side=assets.fur.width/2;
    ctx.drawImage(assets.fur,i%2*side,Math.floor(i/2)*side,side,side,-unit*.444,-unit*.444,unit*.888,unit*.888);}
    ctx.restore();
    if(age>0){
      ctx.fillStyle="#13261c";ctx.textAlign="center";ctx.font="900 "+unit*.22+"px Arial";
      ctx.fillText("+1",x,y-unit*(1-age*.66));
    }
  }
}
function turbo(t,dt){
  speed+=((pointer.held>=0?1:0)-speed)*min(1,dt*4);
  distance+=reduced?0:dt*(.24+speed*2.6);
  const horizon=-h*.045;
  const glow=ctx.createRadialGradient(0,horizon,0,0,horizon,h*.7);
  glow.addColorStop(0,"#ff3524");glow.addColorStop(.42,"#800820");glow.addColorStop(1,"#070318");
  ctx.fillStyle=glow;ctx.fillRect(-cx,-cy,w,h);
  const r=min(h*.29,w*.38);
  ctx.save();
  ctx.beginPath();ctx.arc(0,horizon,r,0,tau);ctx.clip();
  for(let i=0;i<34;i++){
    ctx.fillStyle="hsl("+(42-i*1.24)+" 100% 60%)";
    ctx.fillRect(-r,horizon-r+i*r/27,r*2,r/27*(1.1-i*.02));
  }
  ctx.restore();
  ctx.fillStyle="#0d061d";ctx.fillRect(-cx,horizon,w,h);
  ctx.lineWidth=1.3;ctx.strokeStyle="#fa214f";ctx.beginPath();
  for(let i=-23;i<=23;i++){ctx.moveTo(0,horizon);ctx.lineTo(i*w*.1,h);}
  for(let i=0;i<22;i++){
    const y=horizon+h*((i+distance*8)%22/22)**3;
    ctx.moveTo(-cx,y);ctx.lineTo(cx,y);
  }
  ctx.stroke();
  for(let i=0;i<150;i++){
    const a=i*2.4,d=(random(i)+distance*.66)%1;
    const x=cos(a)*d*w,y=sin(a)*d*h;
    ctx.strokeStyle=i%3?"#ffb99899":"#ff544d";ctx.beginPath();
    ctx.moveTo(x,horizon+y);ctx.lineTo(x*(1.03+speed*.32),horizon+y*(1.03+speed*.32));ctx.stroke();
  }
  ctx.save();
  ctx.translate(sin(t)*size*.04,cos(t*3)*h*.025);
  ctx.rotate(-.11+.045*sin(t*1.8));
  const span=size*(.81+speed*.24);
  const mar=OWN.has("metal")?assets.metal.height/assets.metal.width:.21;
  ctx.drawImage(assets.metal,-span/2,-span*mar/2,span,span*mar);
  ctx.restore();
  ctx.textAlign="center";ctx.font="italic 900 "+min(32,w*.051)+"px monospace";
  ctx.fillStyle="#fff";ctx.fillText(Math.round(84+speed*268+sin(t*5)*3)+" KM/U",0,h*.22);
}
function press(t){
  ctx.save();
  ctx.rotate(-.22+rotation+.08*sin(t));
  const row=min(w*.21,h*.156),span=row*3.65*NLET/4;
  const reach=Math.hypot(w,h)*.69;
  for(let y=-Math.ceil(reach/row);y<=reach/row;y++){
    const dir=y%2?1:-1;
    const x0=dir*((t*.24+variant*.2)%1)*span;
    for(let n=-Math.ceil(reach/span)-1;n<=reach/span+1;n++){
      const left=x0+n*span-span/2;
      if(abs(left)>reach+span)continue;
      for(let i=0;i<NLET;i++){
        const x=left+span*i/NLET;
        ctx.fillStyle=ctx.strokeStyle=y===0?"#fa4125":"#101400";
        ctx.lineWidth=2;
        glyph(ctx,WORD[i],x,y*row-row*.46,span*.952/NLET,row*.91,y%2!==0);
      }
    }
  }
  ctx.restore();
}
function lagoon(t){
  const surfaceY=-h*.17;
  const sea=ctx.createLinearGradient(0,surfaceY,0,h*.58);
  sea.addColorStop(0,"#2ae4ed");sea.addColorStop(.47,"#0075d7");sea.addColorStop(1,"#141052");
  function swell(x){
    let value=sin(x/w*12+t*2)*.021+cos(x/w*19-t)*.012;
    for(const wave of waves){
      const age=max(0,clock-wave.time);
      value+=.13*Math.exp(-age*1.65)*cos(abs(x-wave.x)*.032-age*12)*Math.exp(-abs(abs(x-wave.x)/w-age*.43)*6);
    }
    return value*h;
  }
  waves=waves.filter(wave=>clock-wave.time<3);
  disc(w*.23,surfaceY-h*.056,min(w*.17,h*.126),"#fff5b4");
  for(let i=0;i<3;i++){
    ctx.fillStyle=["#ff985d","#fff7dc",sea][i];ctx.beginPath();
    ctx.moveTo(-cx,h);
    for(let x=-cx;x<=cx+5;x+=5)ctx.lineTo(x,surfaceY+swell(x+50-i*25)+i*14);
    ctx.lineTo(cx,h);ctx.fill();
  }
  for(let i=0;i<65;i++){
    const x=(random(i)-.5)*w+9*sin(i+t), y=h*(.59-(random(i+80)+t*.06)% .69);
    const r=2+random(i+200)*size*.012;
    disc(x,y,r,"#ffffff28");disc(x-r*.35,y-r*.35,r*.18,"#ffffffbd");
  }
  const span=size*.9;
  const JW=assets.jelly.width,JH=assets.jelly.height,jar=OWN.has("jelly")?JH/JW*1.05:.21,js=JW/1536;
  for(let i=0;i<JW;i+=3){
    const x=(i/JW-.5)*span;
    const offset=swell(x)*.72+sin(i/js*.007+t*2)*size*.03;
    const height=span*(jar+.024*sin(i/js*.011-t));
    ctx.drawImage(assets.jelly,i,0,3,JH,x,offset-height*.5+h*.05,span*3/JW+.7,height);
  }
  for(const wave of waves){
    const age=max(0,clock-wave.time);
    ctx.strokeStyle="rgba(255,255,255,"+max(0,1-age)+")";
    ctx.beginPath();ctx.ellipse(wave.x,wave.y,age*size*.34,age*size*.14,0,0,tau);ctx.stroke();
  }
}
/* Kosmos: sterren en stippen worden één keer voorberekend en als kleine
   sprites getekend, in plaats van elke frame duizenden cirkels te tekenen. */
const COSMOS=["#49bdfa","#8660ff","#ff5be9","#fff6de"];
let dots=null,sky=null,skyKey="",sprites=null;
/* Ster = gloed + kern in één sprite: één tekenopdracht per ster in plaats van twee (Kosmos telt er duizenden).
   Kerngrootte in CORE_LV stappen (kern .22–.48 van een letterpixel, gloed 1.26). */
const CORE_LV=6;
function starSprite(color,core){
  const c=surface(128,128),g=c.getContext("2d");
  g.fillStyle=color;g.globalAlpha=.11;g.beginPath();g.arc(64,64,63,0,tau);g.fill();
  g.globalCompositeOperation="lighter";g.globalAlpha=.9;g.beginPath();g.arc(64,64,63*core/1.26,0,tau);g.fill();
  return c;
}
function galaxy(t,dt){
  scatter+=((pointer.held>=0?1:0)-scatter)*min(1,dt*3);
  if(!dots){
    dots=[];
    for(let y=0;y<46;y++)for(let x=0;x<GW;x++){
      const id=y*GW+x;
      if(grid[id*4+3]<120)continue;
      dots.push({gx:x-GC,gy:y-23,ph:x*.08,rr:random(id),ang:id*2.4,col:Math.floor(random(id+120)*4),lvl:Math.min(CORE_LV-1,Math.floor(random(id+400)*CORE_LV))});
    }
    sprites=COSMOS.map(c=>Array.from({length:CORE_LV},(_,k)=>starSprite(c,.22+.26*(k+.5)/CORE_LV)));
  }
  const key=w+"x"+h+"@"+ratio;
  if(skyKey!==key){
    sky=surface(w*ratio,h*ratio);const g=sky.getContext("2d");g.scale(ratio,ratio);g.fillStyle="#b9d4ff88";
    for(let i=0;i<700;i++){g.beginPath();g.arc((random(i))*w,random(i+172)*h,.6+.4*random(i+900),0,tau);g.fill();}
    skyKey=key;
  }
  ctx.drawImage(sky,-cx,-cy,w,h);
  for(let i=0;i<60;i++){
    const x=(random(i+3000)-.5)*w,y=random(i+3172)*h-cy;
    disc(x,y,.7+.7*abs(sin(t*2+i)),"#e4eeffcc");
  }
  const u=size/GU,R=size*.65,near0=size*.2,pxr=pointer.x-cx,pyr=pointer.y-cy;
  const base=.009,gs=u*1.26;
  ctx.globalCompositeOperation="lighter";
  for(const d of dots){
    const dx=d.gx*u,dy=d.gy*u;
    const near=max(0,1-Math.hypot(dx-pxr,dy-pyr)/near0);
    const q=min(1,scatter+near*.74+base*(1+sin(t*2+d.ph)));
    const r=d.rr*R,a=d.ang+t*.6+r*.012+variant;
    const px=dx*(1-q)+cos(a)*r*q,py=dy*(1-q)+sin(a)*r*.64*q;
    // één sprite per ster (gloed + kern)
    ctx.drawImage(sprites[d.col][d.lvl],px-gs,py-gs,gs*2,gs*2);
  }
  ctx.globalCompositeOperation="source-over";
}
const order=(CFG.scenes&&CFG.scenes.length?CFG.scenes:[21,19,20,15,16,17,18,10,11,12,13,14,6,7,8,9,0,1,2,3,4,5]).slice();
let dusk=0,manualSky=false,brush,beat=-1,notes=[],rows=[],lastRow=-1;
const versesFor=()=>CFG.verses?pickL(CFG.verses):(I18N?I18N.t("exp.verses"):null);
let lines=versesFor()||[
  ["Boven de daken","Bij de vuurtoren","Buiten de tijd","Boven Sanremo","Bij laagwater","Binnen in een schelp"],
  ["reist de maan","ruist de stad","rust de stilte","ritselt de nacht","rolt de zee","roept een merel"],
  ["als een brief","als een lied","als een geheim","als een schip","als een herinnering","als een veertje"],
  ["met de wind mee.","midden in juni.","met jouw stem.","mij tegemoet.","met gesloten ogen.","mijlenver weg."]
];
function initNew(){
  resetSeven();
  startLab();
  if(scene===18){
    for(let i=0;i<NLET;i++){rocket((i-MID)*min(w*fit(.21,.126),h*.25)*1.06,-h*.075,i);lab.sparks[i].born=fit(-1.52,-1.55)+i*fit(.27,.17)}
    lab.launch=clock;
  }
  art.setAttribute("aria-label",hints[scene]);
  if(scene===8&&!enabled)$("hint").lastChild.textContent=T("exp.soundRings");
  manualSky=false;dusk=0;beat=-1;lastRow=-1;
  rows=lines.map((l,i)=>variant?Math.floor(random(variant*5+i)*l.length):0);
  notes=Array.from({length:RINGS},(_,i)=>Array.from({length:16},(_,j)=>
    variant?random(i*20+j+variant*80)>.79:[0,5,10,15][i]===j||j===(i*3+2)%16));
  brush=null;
}
/* Achtergrondbeeld, schermvullend, met vervaagde rand als het beeld niet de hele hoogte vult.
   Prestaties: de samenstelling (blur + beeld + eventueel filter) wordt per formaat één keer gemaakt
   en daarna elk frame met één drawImage getekend. Filters per frame waren de grootste kostenpost. */
const pictures=new Map();let pictureKey="";
function picture(img,filter="none"){
  const size=w+"x"+h+"@"+ratio+"/"+scene;
  if(size!==pictureKey){pictures.clear();pictureKey=size;}
  const key=img.src+"|"+filter;
  let c=pictures.get(key);
  if(!c){
    c=surface(Math.round(w*ratio),Math.round(h*ratio));
    const g=c.getContext("2d");g.setTransform(ratio,0,0,ratio,cx*ratio,cy*ratio);
    const dw=min(w*1.08,max(w,h*img.width/img.height));
    const dh=max(min(h,dw*.79),dw*img.height/img.width);
    if(dh<h){g.filter="blur(24px)";g.drawImage(img,-cx-45,-cy-45,w+90,h+90);}  // rand blijft in kleur, zoals voorheen
    g.filter=filter;g.drawImage(img,-dw/2,(h-dh)/2-cy,dw,dh);
    pictures.set(key,c);
  }
  ctx.drawImage(c,-cx,-cy,w,h);
}
function vignette(){
  const shade=ctx.createLinearGradient(0,-cy,0,h-cy);
  shade.addColorStop(0,"#031020ad");shade.addColorStop(.21,"#03102000");
  shade.addColorStop(.69,"#03102000");shade.addColorStop(1,"#010919db");
  ctx.fillStyle=shade;ctx.fillRect(-cx,-cy,w,h);
}
function riviera(t){
  /* Dag en nacht veranderen alleen door slepen of tikken (manualSky); geen automatische cyclus */
  picture(assets.day);
  ctx.globalAlpha=dusk;picture(assets.night);ctx.globalAlpha=1;
  ctx.save();
  ctx.strokeStyle="rgba(19,31,43,"+(.8*(1-dusk))+")";
  ctx.lineWidth=1.6;
  for(let i=0;i<9;i++){
    const x=((.16+.038*t+i*.031)%1.2-.6)*w;
    const y=h*(-.255+.045*sin(i*.88+t*.57));
    const s=min(w,h)*(.005+random(i)*.009);
    const flap=s*(.4+.5*sin(t*4+i));
    ctx.beginPath();ctx.moveTo(x-s,y-flap);
    ctx.quadraticCurveTo(x-s*.32,y-flap,x,y+s*.3);
    ctx.quadraticCurveTo(x+s*.38,y-flap,x+s,y-flap);ctx.stroke();
  }
  ctx.restore();
  vignette();
}
function poetryStep(){return min(h*.145,w*.135)*min(1,4.6/max(4,NLET))}
function poem(t){
  const step=poetryStep();
  ctx.save();
  ctx.fillStyle="#171b46";
  for(let i=0;i<86;i++){
    const y=h*.055+i*h*.006;
    ctx.beginPath();ctx.moveTo(-cx,y);
    for(let x=-cx;x<=cx+10;x+=10)ctx.lineTo(x,y+step*.055*sin(x*.023+t+i*.08));
    ctx.lineTo(cx,y+2);ctx.strokeStyle="#18184625";ctx.stroke();
  }
  disc(w*.22,-step*1.08,step*1.18,"#ff4726");
  for(let i=0;i<NLET;i++){
    const line=lines[i][rows[i]],x=-step*3.07,y=(i-(NLET-1)/2)*step;
    const active=abs(pointer.y-cy-y)<step*.44&&abs(pointer.x-cx)<3.3*step;
    const phase=i===lastRow?max(0,1-(clock-poemTime)*3):0;
    ctx.save();ctx.translate(x,y);
    ctx.rotate([-.042,.017,-.02,.025][i%4]+sin(t*.72+i)*.008);
    ctx.scale(1,1-.75*sin(phase*Math.PI));
    ctx.font="italic "+step*.57+"px Georgia, serif";
    const rest=line.slice(1),length=ctx.measureText(rest).width;
    ctx.fillStyle=active?"#ffdb41":"#fffaf0";
    ctx.shadowColor="#29160430";ctx.shadowBlur=6;ctx.shadowOffsetY=3;
    ctx.fillRect(.73*step,-step*.35,length+step*.42,step*.73);
    ctx.shadowColor="transparent";
    ctx.fillStyle="#161c42";ctx.fillText(rest,step*.93,step*.2);
    ctx.fillStyle=i%2?"#ed4128":"#131939";
    ctx.fillRect(0,-step*.45,step*.81,step*.9);
    ctx.fillStyle="#fff6dc";glyph(ctx,WORD[i],step*.11,-step*.33,step*.59,step*.66);
    ctx.restore();
  }
  ctx.restore();
}
let poemTime=0;
function radius(){return min(w*.428,h*.275)}
const metals=["#ff966b","#ffe7a0","#83e0d1","#c8adff","#ff8fb8","#a6ea7c","#8cc4ff"];
const RINGS=NLET;
const ringR=i=>RINGS<=4?.4+.19*i:.34+.66*i/(RINGS-1);
function musicBox(t){
  const r=radius();
  ctx.save();
  const pos=localTime*4;
  const current=Math.floor(pos)%16;
  if(current!==beat){
    beat=current;
    notes.forEach((track,i)=>{if(track[beat])tone(i);});
  }
  const glow=ctx.createRadialGradient(0,0,0,0,0,r*1.55);
  glow.addColorStop(0,"#462446");glow.addColorStop(1,"#100e1a");
  ctx.fillStyle=glow;ctx.fillRect(-cx,-cy,w,h);
  for(let j=0;j<96;j++){
    ctx.rotate(tau/96);
    ctx.fillStyle=j%6?"#ffd89c77":"#ffe1a6";
    ctx.fillRect(-.65,r*1.055,1.3,r*(j%6?.024:.065));
  }
  ctx.textAlign="center";ctx.textBaseline="middle";
  notes.forEach((track,i)=>{
    const orbit=r*ringR(i);
    ctx.beginPath();ctx.arc(0,0,orbit,0,tau);
    ctx.strokeStyle=metals[i%7]+"70";ctx.stroke();
    track.forEach((on,j)=>{
      const a=j*tau/16-Math.PI/2,x=cos(a)*orbit,y=sin(a)*orbit;
      const hit=current===j&&on;
      const dz=RINGS<=4?1:.75;
      if(hit){ctx.shadowBlur=26;ctx.shadowColor=metals[i%7];}
      disc(x,y,r*(hit?.092:on?.069:.045)*dz,on?metals[i%7]:"#4c4057");
      ctx.shadowBlur=0;
      if(on){
        ctx.fillStyle="#131022";ctx.font="bold "+r*.081*dz+"px Georgia";
        ctx.fillText(WORD[i],x,y);
      }
    });
  });
  ctx.rotate((reduced?beat:pos)*tau/16);
  ctx.fillStyle="#fff9cd";ctx.fillRect(-1,-r*1.12,2,r*1.12);
  ctx.rotate(-(reduced?beat:pos)*tau/16);
  disc(0,0,r*.26,"#fbd99d");disc(0,0,r*.24,"#171220");
  ctx.fillStyle="#fbd99d";ctx.font="bold "+r*.124*min(1,4.4/NLET)+"px Georgia";
  ctx.fillText(WORD,0,0);ctx.restore();
}
function noteAt(x,y){
  const d=Math.hypot(x,y)/radius();let ring=-1,best=1e9;
  for(let i=0;i<RINGS;i++){const e=abs(d-ringR(i));if(e<best){best=e;ring=i}}
  if(best>(RINGS<=4?.095:.33/(RINGS-1)))return;
  const col=(Math.round(Math.atan2(y,x)*16/tau)+20)%16;
  notes[ring][col]=!notes[ring][col];
  if(notes[ring][col])tone(ring);
}
function paintLight(x,y,r){
  const g=brush.getContext("2d");
  const halo=g.createRadialGradient(x,y,0,x,y,r);
  halo.addColorStop(0,"#fff");halo.addColorStop(.55,"#ffffffec");halo.addColorStop(1,"#fff0");
  g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2);
}
/* Nachttuin wissen: dubbeltik, Backspace/Delete of Remix maakt de tuin weer donker */
function wipeGarden(){
  brush=surface(w,h);brush.wiped=true;
  if(enabled&&S)S.play("whoosh",{vel:.45,x:pointer.x>0?pointer.x/w:.5});
}
let lastTap=0,tapX=0,tapY=0;
function gardenDoubleTap(e){
  const now=performance.now(),hit=now-lastTap<340&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<48;
  lastTap=hit?0:now;tapX=e.clientX;tapY=e.clientY;
  if(hit)wipeGarden();
  return hit;
}
function garden(t){
  if(!brush||brush.width!==w||brush.height!==h){
    const wiped=brush&&brush.wiped;
    brush=surface(w,h);
    if(wiped)brush.wiped=true;
    else{
      paintLight(w*.26,cy,min(w,h)*.31);
      paintLight(w*.71,cy-h*.1,min(w,h)*.29);
    }
  }
  picture(assets.garden);
  ctx.save();ctx.globalCompositeOperation="destination-in";
  ctx.drawImage(brush,-cx,-cy);
  ctx.restore();
  ctx.save();ctx.globalCompositeOperation="destination-over";
  picture(assets.garden,"grayscale(1) brightness(.42)");ctx.restore();
  ctx.fillStyle="#00182733";ctx.fillRect(-cx,-cy,w,h);
  for(let i=0;i<55;i++){
    const x=w*(random(i+17)-.5)+sin(i+t)*13;
    const y=h*(random(i+77)-.5)+cos(i+t*.66)*20;
    ctx.globalAlpha=.5+.48*sin(t*2+i);
    disc(x,y,2+sin(i),"#fff5b0");
  }
  ctx.globalAlpha=1;vignette();
}
function interact(){
  if(scene>=19){gameInput();return}
  if(scene>=15)labTap(pointer.x-cx,pointer.y-cy);
  if(scene===10)ping(pointer.x-cx,pointer.y-cy);
  if(scene===11)alignMobile((pointer.x/w-.5)*2.5);
  if(scene===12)hitWindow();
  if(scene===13){setAuto(false);stamp(pointer.x-cx,pointer.y-cy);tone(Math.floor(Math.hypot(pointer.x-cx,pointer.y-cy)/(size*.12)));}
  const x=pointer.x-cx,y=pointer.y-cy;
  if(scene===6){manualSky=true;dusk=max(0,min(1,(pointer.x/w-.08)/.84));}
  if(scene===7)play(max(0,min(NLET-1,Math.floor(y/poetryStep()+NLET/2))));
  if(scene===8)noteAt(x,y);
  if(scene===9&&brush)paintLight(pointer.x,pointer.y,min(w,h)*.195);
}

let pearls, pulse, angle, locked, ink, pen, flight;

function restartFive(){
  const gap=min(.216,.78/max(1,NLET-1));
  pearls=Array.from({length:NLET},(_,i)=>({
    x:(i-(NLET-1)/2)*gap+gap*.32*(random(i+variant*17)-.5),
    y:(random(i+11+variant*7)-.5)*.34,found:false
  }));
  pulse=null;angle=null;locked=false;ink=null;pen=null;flight=0;
  mobA=null;mobV=0;mobRest=0;mobPrev=null;
}
function ping(x,y){
  pulse={x,y,at:clock};
  const hit=pearls.findIndex(p=>!p.found&&Math.hypot(x-p.x*w,y-p.y*h)<max(29,min(w,h)*.055));
  if(hit!==-1)pearls[hit].found=true;
  const count=pearls.filter(p=>p.found).length;
  $("hint").lastChild.textContent=count===NLET?T("exp.pearls.done",{w:WORD}):T("exp.pearls.count",{n:count,t:NLET});
  tone(hit<0?0:hit);
  if(hit>=0)fx("glint",count===NLET?[0,2,4,7,9]:[hit%4*2+5,hit%4*2+7],{gap:count===NLET?.13:.09,vel:.9});
}
function shoals(t){
  const unit=min(w,h),age=pulse?clock-pulse.at:20;
  for(let k=0;k<3;k++){
    const dir=k===1?-1:1;
    for(let i=0;i<[47,35,12][k];i++){
      const n=k*97+i,a=random(n),b=random(n+431),p=(t*[.092,.13,.175][k]+a*.41+[.15,.59,.78][k])%1;
      let x=(p-.5)*w*1.3*dir;
      const phase=p*8+t*1.25+k*3;
      let y=h*([-.19,.158,.246][k]+.069*sin(phase)+.024*cos(t*2+n)+.17*(b-.5)*sin(a*3.14));
      const dx=x+cx-pointer.x,dy=y+cy-pointer.y;
      const dodge=max(0,1-Math.hypot(dx,dy)/(unit*.26));
      const kick=max(0,1-abs((pulse?Math.hypot(x-pulse.x,y-pulse.y):0)-age*w*.76)/(unit*.22));
      y+=unit*.13*(dodge*(dy>0?1:-1)+kick*sin(n*21));
      x+=unit*.07*(dodge*Math.sign(dx)+kick*cos(n*21));
      ctx.save();ctx.translate(x,y);
      const s=unit*[.013,.018,.034][k]*(.52+random(n+12)*.88);
      ctx.scale(dir*s,s);ctx.rotate(.31*cos(phase)+.14*sin(n+t*3)+.7*kick*sin(n*21));
      ctx.globalAlpha=.55+.44*b;
      const tail=.23*sin(t*12+n);
      ctx.fillStyle=k===0?"#74eee7":k===1?"#ffae43":"#12384a";
      ctx.beginPath();ctx.moveTo(-.64,0);ctx.lineTo(-1.39,.51+tail);ctx.lineTo(-1.18,tail);ctx.lineTo(-1.39,-.56+tail);ctx.fill();
      ctx.beginPath();ctx.moveTo(-.93,0);ctx.quadraticCurveTo(.26,-.91,1,0);ctx.quadraticCurveTo(.26,.86,-.93,0);ctx.fill();
      ctx.fillStyle=k===2?"#63c6c3":"#fff7ca";
      ctx.beginPath();ctx.moveTo(-.76,0);ctx.quadraticCurveTo(.16,-.72,.92,-.05);ctx.quadraticCurveTo(.1,-.43,-.76,0);ctx.fill();
      disc(.58,-.06,.08,"#051d31");ctx.restore();
    }
  }
}
/* Diepzee zonder foto: het beeld deep.webp bevat BRAM, dus voor andere namen tekenen we de zee zelf. */
const DEEP_IMG=WORD==="BRAM"||OWN.has("deep");
let bed=null,bedKey="";
function seabed(t){
  const key=w+"x"+h;
  if(bedKey!==key){
    bed=surface(w*ratio,h*ratio);const g=bed.getContext("2d");g.scale(ratio,ratio);
    const gr=g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,"#1b6f8c");gr.addColorStop(.45,"#0b3554");gr.addColorStop(1,"#020a1a");
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    const u=min(w*.9/GW,h*.55/46),lx=(w-GW*u)/2,ly=h*.5-23*u;
    g.save();g.shadowColor="#3ef2ff";g.shadowBlur=u*5;
    const stone=g.createLinearGradient(0,ly,0,ly+46*u);
    stone.addColorStop(0,"#4fae9c");stone.addColorStop(.6,"#24635f");stone.addColorStop(1,"#0f2c33");
    g.fillStyle=stone;
    for(let i=0;i<NLET;i++)glyph(g,WORD[i],lx+i*37*u,ly,35*u,46*u);
    g.restore();
    g.globalCompositeOperation="source-atop";
    for(let i=0;i<900;i++){g.fillStyle=i%3?"#8fffd622":"#0a1f2a55";g.beginPath();g.arc(random(i+5)*w,ly+random(i+9)*46*u,u*(.3+random(i+3)*1.2),0,tau);g.fill();}
    g.globalCompositeOperation="source-over";
    for(let i=0;i<46;i++){
      const x=random(i+60)*w,hh=h*(.08+random(i+70)*.2);
      g.strokeStyle=i%2?"#1f7a5ccc":"#3a9a6acc";g.lineWidth=2+random(i)*4;g.lineCap="round";
      g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x+30*(random(i+80)-.5),h-hh*.6,x+18*(random(i+90)-.5),h-hh);g.stroke();
    }
    bedKey=key;
  }
  ctx.drawImage(bed,-cx,-cy,w,h);
}
function abyss(t){
  ctx.save();
  const zoom=1.054+.033*sin(t*.71);
  ctx.translate(.016*w*sin(t*.71),.009*h*cos(t*.85));ctx.scale(zoom,zoom);
  if(DEEP_IMG)picture(assets.deep);else seabed(t);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  for(let i=0;i<14;i++){
    const x=(random(i+21)-.5)*w*.6+w*.06*sin(t*.67+i);
    const end=x*1.94+w*.17*cos(i*.2+t*.82);
    const ray=ctx.createLinearGradient(0,-cy,0,h*.32);
    ray.addColorStop(0,"#6defff1a");ray.addColorStop(1,"#5aefff00");ctx.fillStyle=ray;
    ctx.beginPath();ctx.moveTo(x,-cy);ctx.lineTo(x+w*.015,-cy);ctx.lineTo(end+w*.067,h*.32);ctx.lineTo(end,h*.32);ctx.fill();
  }
  ctx.restore();shoals(t);ctx.save();
  for(let i=0;i<78;i++){
    const x=(random(i)-.5)*w+16*sin(i+t*1.8);
    const y=h*(1-(random(i+16)+t*(.053+random(i)*.12))%1)-cy;
    ctx.globalAlpha=.32+.23*sin(t+i);
    const r=1+random(i+3)**4*6;
    ctx.strokeStyle="#bfffff";ctx.lineWidth=.85;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke();
    disc(x-r*.35,y-r*.42,r*.29,"#fff");
  }
  ctx.globalAlpha=1;
  const manual=pulse&&clock-pulse.at<3;
  const age=manual?clock-pulse.at:t%3.6;
  const origin=manual?pulse:{x:0,y:0};
  const radius=age*w*(manual?.76:.36);
  ctx.save();ctx.globalCompositeOperation="lighter";
  ctx.globalAlpha=max(0,1-radius/max(w,h));
  const wave=ctx.createRadialGradient(origin.x,origin.y,max(0,radius-46),origin.x,origin.y,radius+.1);
  wave.addColorStop(0,"#51ffff00");wave.addColorStop(1,"#51ffff33");
  disc(origin.x,origin.y,radius,wave);
  ctx.strokeStyle="#baffff88";ctx.lineWidth=1.3;
  for(let i=0;i<3;i++){
    ctx.beginPath();ctx.arc(origin.x,origin.y,max(0,radius-i*11),0,tau);ctx.stroke();
  }
  ctx.restore();
  pearls.forEach((p,i)=>{
    const x=p.x*w,y=p.y*h;
    const since=(radius-Math.hypot(x-origin.x,y-origin.y))/w;
    const lit=since>0&&since<.47;
    const r=p.found?17:lit?13:6+2*cos(t*3+i);
    ctx.shadowColor="#75ffff";ctx.shadowBlur=lit?30:10;
    const shine=ctx.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r);
    shine.addColorStop(0,"#fff");shine.addColorStop(.7,"#afffff");shine.addColorStop(1,"#369dba");
    disc(x,y,r,shine);
    if(p.found){
      ctx.font="bold 21px Georgia";ctx.textAlign="center";ctx.fillStyle="#092439";
      ctx.fillText(WORD[i],x,y+7);
    }
  });
  ctx.restore();vignette();
}
const shards=[];
for(let col=0;col<GW;col+=2){
  let start=-1;
  for(let row=0;row<=46;row++){
    const inside=row<46&&grid[(row*GW+col)*4+3]>100;
    if(inside&&start<0)start=row;
    if(!inside&&start>=0){
      shards.push({x:col-GC,y:start-23,height:row-start,z:random(col+start*7)*94-47});
      start=-1;
    }
  }
}
function mobileArt(t){
  const turn=mobileSwing(t)??(.56*sin(t*.81+.18));
  const unit=size/GU;
  const pieces=shards.map(p=>({...p,depth:p.z*cos(turn)-p.x*sin(turn)})).sort((a,b)=>a.depth-b.depth);
  ctx.save();
  ctx.fillStyle="#11233112";
  ctx.beginPath();ctx.ellipse(0,size*.216,size*.46,size*.023,0,0,tau);ctx.fill();
  for(const p of pieces){
    const x=(p.x*cos(turn)+p.z*sin(turn))*unit;
    const y=(p.y+sin(turn)*p.z*.27)*unit;
    const height=p.height*unit,thick=unit*(1.9+abs(turn)*.7);
    const hue=locked?195:[9,211,38,172][Math.floor((p.x+GC)/37)%4];
    ctx.strokeStyle="#13223832";ctx.lineWidth=.6;
    ctx.beginPath();ctx.moveTo(x,-cy);ctx.lineTo(x,y);ctx.stroke();
    ctx.fillStyle="hsl("+hue+" 75% "+(47+p.depth*.27)+"%)";
    ctx.fillRect(x,y,thick,height);
    ctx.fillStyle="#0003";ctx.fillRect(x+thick*.7,y,thick*.3,height);
    ctx.fillStyle="#fff6";ctx.fillRect(x,y,thick,2);
  }
  ctx.restore();
}
/* Mobiel: na loslaten zwaait het na rond de plek waar je het liet, en blijft daarna zacht deinen.
   Hangt het precies goed, dan deint het zo licht dat BRAM leesbaar blijft. */
let mobA=null,mobV=0,mobRest=0,mobT=0,mobPrev=null;
function mobileSwing(t){
  const dt=max(0,min(.05,clock-mobT));mobT=clock;
  if(angle==null)return null;
  const held=pointer.held>=0&&scene===11;
  if(mobA==null)mobA=angle;
  const vmax=locked?.5:1.6;
  if(held){mobV=dt>0&&mobPrev!=null?(angle-mobPrev)/dt*.6:mobV;mobA=angle;mobRest=angle;}
  else{
    mobV+=(-(mobA-mobRest)*7-mobV*(locked?2.6:1.1))*dt;mobA+=mobV*dt;
  }
  mobV=max(-vmax,min(vmax,mobV));
  mobPrev=angle;
  const amp=locked?.012:.05;
  return mobA+amp*sin(t*.9+.4)+(locked?0:.02*sin(t*1.7));
}
function alignMobile(value){
  const solved=abs(value)<.038;
  if(solved&&!locked){tone(3);fx("tine",[0,2,4,7],{gap:.09});}
  locked=solved;angle=solved?0:value;
  if(pointer.held<0||scene!==11){mobRest=angle;mobV=max(-1.2,min(1.2,mobV+(angle-(mobA??angle))*2.5));}
  $("hint").lastChild.textContent=solved?T("exp.mobile.solved",{w:WORD}):hints[11];
}
const train={points:0,progress:0,travel:0,panes:[],used:new Map(),burst:-10};
function hitWindow(){
  setAuto(false);
  const x=pointer.x-cx,y=pointer.y-cy;
  const pane=train.panes.find(p=>abs(p.x-x)<=p.r&&abs(p.y-y)<=p.r*1.12);
  if(!pane||train.used.has(pane.id))return;
  // The pane number runs continuously across seven-window carriages.
  const index=((pane.id%NLET)+NLET)%NLET;
  const letter=WORD[index];
  train.used.set(pane.id,letter);
  const good=letter===WORD[train.progress]||letter===WORD[0];
  if(good)tone(index);
  else if(enabled&&S)S.play("clack",{freq:110,vel:.55,x:pointer.x/w});
  train.burst=-10;
  train.progress=letter===WORD[train.progress]?train.progress+1:(letter===WORD[0]?1:0);
  if(train.progress===NLET){
    fx("bell",[4,2],{gap:.32,vel:.8});fx("marimba",[0,2,4,7,9],{gap:.07});
    train.points++;
    train.burst=clock;
    train.progress=0;
  }
  if(reduced)train.travel+=.47;
  $("hint").lastChild.textContent=T("exp.train.hit",{l:letter,n:WORD[train.progress]});
}
function panel(x,y,width,height,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,width,height,r);ctx.fill();
}
function board(){
  const s=min(w/8.5,h*.084,73);
  const win=clock-train.burst<.68;
  ctx.save();ctx.translate(0,h*(h<=600?.287:.249)-cy);ctx.scale(s,s);
  panel(-3.52,-.72,7.04,1.52,.16,"#121927");
  panel(-3.5,-.77,7,1.48,.15,"#ffca73");
  panel(-3.46,-.73,6.92,1.4,.12,"#26303a");
  ctx.textAlign="center";ctx.textBaseline="middle";
  const count=String(train.points).padStart(2,"0");
  const n=win?NLET:train.progress,sp=3.96/NLET,bw=sp*.94;
  for(let i=0;i<NLET;i++){
    const x=-3.3+sp*(i+.5);
    panel(x-bw/2,-.6,bw,1.13,.065,"#0f1822");
    panel(x-bw/2,-.6,bw,.55,.045,"#1b2430");
    ctx.font="900 "+.86*min(1,sp/.99)+"px Arial";
    ctx.fillStyle=i<n?(n===NLET?"#ffca73":"#fff7dd"):"#49515b";
    ctx.fillText(WORD[i],x,.023);
    ctx.fillStyle="#0006";ctx.fillRect(x-bw/2+.005,-.042,bw-.01,.025);
  }
  ctx.fillStyle="#ffd486";ctx.font="bold .59px Arial";ctx.fillText("×",.96,-.02);
  panel(1.38,-.6,1.91,1.13,.07,win?"#fff0c1":"#ffbd55");
  ctx.fillStyle="#172030";ctx.font="900 .89px monospace";ctx.fillText(count,2.335,.016,1.72);
  if(win&&!reduced){
    const p=(clock-train.burst)/.68;
    ctx.globalAlpha=1-p;
    for(let i=0;i<40;i++){
      const a=i*2.4;
      disc(cos(a)*(3.6+1.6*p),sin(a)*(.8+p),.055,"#ffe988");
    }
  }
  ctx.restore();
}
function express(t,dt){
  const u=min(w,h),road=t*.6;
  const sky=ctx.createLinearGradient(0,-cy,0,h*.36);
  ["#12314b","#398aa0","#ffb371","#ed6544"].forEach((c,i)=>sky.addColorStop(i/3,c));
  ctx.fillStyle=sky;ctx.fillRect(-cx,-cy,w,h);
  disc(.255*w,-.127*h,u*.178,"#ffedab");
  for(let i=0;i<20;i++){
    const x=cx+w*.25-((road*.055+random(i)*1.5)%1.5)*w,y=h*(random(i+31)*.39-.35);
    for(let j=0;j<4;j++)disc(x+u*.039*j,y-.01*u*sin(j),u*(.04+random(i+j)*.077),"#fff5d366",.115);
  }
  for(let k=0;k<4;k++){
    ctx.fillStyle=["#aa6a67","#815568","#43435a","#183944"][k];
    ctx.beginPath();ctx.moveTo(-cx,h);
    for(let x=-cx;x<=cx+5;x+=4){
      const a=x/h+road*(.036+.056*k)+k*5;
      const ridge=.084*sin(4*a)+.038*sin(12*a)+.012*cos(32*a)+.005*cos(84*a);
      ctx.lineTo(x,h*(.05+k*.067+ridge));
    }
    ctx.lineTo(cx,h);ctx.fill();
  }
  const rail=h*.166;
  ctx.save();ctx.translate(-cx,rail);ctx.scale(h,h);
  ctx.fillStyle="#352039";ctx.fillRect(0,0,w/h,.037);
  for(let x=-(road*.44%.215);x<w/h;x+=.215){
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,.4);ctx.lineTo(x+.023,.4);ctx.lineTo(x+.023,.135);
    ctx.bezierCurveTo(x+.023,.004,x+.192,.004,x+.192,.135);
    ctx.lineTo(x+.192,.4);ctx.lineTo(x+.216,.4);ctx.lineTo(x+.216,0);ctx.fill();
    ctx.fillStyle="#eb8660";ctx.fillRect(x,0,.215,.005);ctx.fillStyle="#321f31";
  }
  ctx.restore();
  const s=min(h*.245,max(150,w*.18),218);
  const pitch=3.35,span=24*pitch+2.25;
  if(!reduced)train.travel+=dt*(2.45+min(2.35,train.points*.22));
  const lead=min(.42*w/s,3.8)-2.25-train.travel;
  train.panes=[];
  ctx.save();ctx.translate(-cx,rail);ctx.scale(s,s);
  ctx.textAlign="center";ctx.textBaseline="middle";
  for(let run=Math.floor(-lead/span);run*span+lead<w/s;run++){
    const front=lead+run*span;
    if(front>-4){
      ctx.save();ctx.translate(front,0);
      for(let j=0;j<20;j++){
        const p=(t*.78+j/20)%1;
        disc(.3+p*2,-1.13-.56*p+.046*sin(j+t*4),.077+p*.15,"rgba(255,244,207,"+(.76*(1-p))+")");
      }
      panel(.25,-1.1,.16,.53,.02,"#151d2b");panel(.19,-1.14,.28,.09,.02,"#29374a");
      panel(.1,-.77,1.67,.51,.19,"#13202e");panel(.19,-.72,1.5,.06,.02,"#34404c");
      for(let x of [.43,1,1.35])panel(x,-.77,.035,.43,0,"#ca8741");
      panel(1.53,-1.03,.62,.75,.03,"#ab3122");panel(1.46,-1.1,.76,.105,.05,"#151c2d");
      panel(1.64,-.92,.36,.33,.04,"#ffe49a");panel(.02,-.38,2.28,.116,.02,"#c73521");
      disc(.12,-.64,.073,"#fff4aa");
      for(let j=0;j<4;j++){
        const x=.35+j*.51;
        disc(x,-.195,.194,"#101a25");disc(x,-.195,.144,"#a73725");disc(x,-.195,.097,"#212939");
      }
      panel(.31-.098*cos(train.travel*5),-.215-.098*sin(train.travel*5),1.62,.043,.02,"#ffce87");
      ctx.restore();
    }
    for(let j=0;j<24;j++){
      const x=front+2.25+j*pitch;
      if(x+pitch<0||x>w/s)continue;
      ctx.save();ctx.translate(x,0);
      panel(-.1,-.28,3.53,.1,0,"#141d2a");
      for(const wheel of [.29,.64,2.64,2.99]){
        disc(wheel,-.132,.132,"#111723");disc(wheel,-.132,.082,"#47505b");disc(wheel,-.132,.035,"#141a26");
      }
      panel(0,-.965,3.28,.75,.04,"#a02e24");
      panel(0,-.93,3.28,.54,.01,"#f4bd6f");
      panel(-.02,-1.04,3.32,.128,[.11,.11,.015,.015],"#172437");
      panel(.06,-1.02,3.16,.025,.01,"#475466");
      panel(.015,-.32,3.25,.017,0,"#ffbd64");
      panel(.013,-.238,3.25,.047,0,"#601d23");
      for(let k=0;k<7;k++){
        const a=.26+k*.46,y=-.657,id=(run*24+j)*7+k;
        const letter=train.used.get(id);
        const px=(x+a)*s-cx,py=rail+y*s;
        train.panes.push({id,x:px,y:py,r:s*.22});
        const hover=abs(px+cx-pointer.x)<.219*s&&abs(py+cy-pointer.y)<.247*s;
        panel(a-.198,y-.222,.396,.444,.054,"#56272a");
        panel(a-.182,y-.207,.364,.414,.048,letter?"#006467":hover?"#ffffff":"#ffdf94");
        if(letter){
          ctx.font="900 .33px Arial";ctx.fillStyle="#fff6cb";ctx.fillText(letter,a,y+.022);
        }else{
          panel(a-.182,y-.207,.364,.056,.018,"#f99843");
          panel(a-.17,y-.14,.027,.29,.012,"#fff7cb");
          panel(a-.158,y-.165,.295,.018,.01,"#fff7cb");
        }
      }
      ctx.restore();
    }
  }
  ctx.restore();
  for(const id of train.used.keys())if(id<train.travel/pitch*7-200)train.used.delete(id);
  vignette();board();
}
function stamp(x,y){
  if(!ink)return;
  const g=ink.getContext("2d");
  g.save();g.translate(cx,cy);
  for(let n=0;n<8;n++){
    g.rotate(tau/8);
    for(const mirror of [-1,1]){
      g.strokeStyle=["#0c3266","#d33921","#dc9931","#225f55"][variant%4];
      g.lineWidth=max(.7,size*.0014);g.lineCap="round";
      g.beginPath();g.moveTo((pen?.x??x)*mirror,pen?.y??y);g.lineTo(x*mirror,y);g.stroke();
      g.fillStyle=g.strokeStyle;
      g.beginPath();g.arc(x*mirror,y,g.lineWidth*.5,0,tau);g.fill();
    }
  }
  g.restore();pen={x,y};
}
function rosette(t){
  if(!ink||ink.width!==w||ink.height!==h){
    ink=surface(w,h);pen=null;
    const g=ink.getContext("2d"),r=min(w*.38,h*.28);
    g.translate(cx,cy);
    for(let i=0;i<32;i++){
      g.rotate(tau/32);
      g.fillStyle=i%2?"#e04b28":"#153c67";
      glyph(g,WORD[i%NLET],-r*.076,-r,r*.15,r*.22);
      g.strokeStyle="#17427085";g.lineWidth=.85;
      g.beginPath();g.ellipse(0,-r*.36,r*.137,r*.36,0,0,tau);g.stroke();
    }
    g.resetTransform();
  }
  ctx.drawImage(ink,-cx,-cy);
  disc(0,0,min(w,h)*.025,"#de4a28");
  if(pointer.held<0)pen=null;
}
const flock=[];
for(let i=0;i<grid.length/4;i+=5)if(grid[i*4+3]>110)flock.push([i%GW-GC,Math.floor(i/GW)-23]);
function swifts(t,dt){
  const sky=ctx.createLinearGradient(0,-cy,0,h-cy);
  sky.addColorStop(0,"#a3b6cd");sky.addColorStop(.65,"#ffcc9a");sky.addColorStop(1,"#df776d");
  ctx.fillStyle=sky;ctx.fillRect(-cx,-cy,w,h);
  disc(w*(.22+.04*sin(t*.4)),-h*(.12+.032*cos(t*.62)),min(w,h)*.154,"#fff0c1");
  for(let i=0;i<4;i++){
    ctx.fillStyle=["#99587244","#85507055","#683b5777","#3c2b43"][i];
    ctx.beginPath();ctx.moveTo(-cx,h);
    for(let x=-cx;x<=cx+6;x+=5)ctx.lineTo(x,h*(.235+i*.056+.047*sin(x/w*8+i*4-t*(.82+i*.31)-flight*1.8)+.025*cos(x/w*19+i+t*(1+i*.27))+.016*sin(t*2+i+x/w*5)));
    ctx.lineTo(cx,h);ctx.fill();
  }
  flight+=((pointer.held>=0?1:0)-flight)*min(1,dt*3);
  const u=size/(GW+5);
  ctx.strokeStyle="#231c30";ctx.lineWidth=max(.7,u*.19);ctx.beginPath();
  flock.forEach(([a,b],i)=>{
    const phase=i*2.39+t*(1+random(i));
    const radius=size*(.045+random(i+15)*.29);
    const mix=flight;
    const x=a*u*(1-mix)+u*.47*sin(phase)+(pointer.x-cx+radius*cos(phase))*mix;
    const y=b*u*(1-mix)+u*.55*cos(phase)+(pointer.y-cy+radius*.5*sin(phase*2))*mix;
    const span=u*(.32+random(i+2)*.69);
    const flap=span*.6*sin(t*9+i);
    ctx.moveTo(x-span,y-flap);ctx.quadraticCurveTo(x-span*.45,y-flap,x,y);
    ctx.quadraticCurveTo(x+span*.45,y-flap,x+span,y-flap);
  });
  ctx.stroke();
}

let lab;
const candy=["#ff4666","#ff9136","#ffcd38","#30c4b8","#6354ce","#fc93b8"];
function startLab(){
  lab={x:0,y:0,turn:0,swim:0,targets:[],gone:new Map(),step:0,wins:0,
    locks:[1,3,2,1].map((n,i)=>n+(variant?i:0)),spin:[0,0,0,0],solved:false,
    sparks:[],next:0};
  lab.spin=lab.locks.slice();
  Object.assign(lab,{page:0,scraps:new Map(),loot:0,round:1,total:0,shot:0,combo:0,launch:clock,finale:0,playing:false,hits:0});
  if(scene===17)resetVault(1);
}
function instruction(s){$("hint").lastChild.textContent=s}
function labTap(x,y,key=-1){
  setAuto(false);
  if(scene===15){
    tear(x,y,key);
  }
  if(scene===16){
    if(lab.hits===DUCKS){startLab();instruction(hints[16]);return}
    const duck=lab.targets.find(d=>Math.hypot(d.x-x,d.y-y)<d.r);
    if(!duck||lab.gone.has(duck.id))return;
    lab.hits++;if(reduced)lab.swim++;
    const good=WORD[duck.i]===WORD[lab.step];
    lab.gone.set(duck.id,clock);tone(duck.i);
    lab.step=good?lab.step+1:duck.i===0?1:0;
    if(lab.step===NLET){lab.wins++;lab.step=0}
    if(lab.hits===DUCKS){chime();instruction(L("Alle {n} plat! · Tik voor een nieuwe ronde",{n:DUCKS}))}
    else instruction(L("Zoek de {l}",{l:WORD[lab.step]}));
  }
  if(scene===17){
    if(lab.solved||lab.failed){resetVault(lab.level+(lab.solved?1:0));return}
    const i=key>=0?key:Math.round((Math.hypot(x,y)/dialSize()-fit(.31,.23))/fit(.196,.116));
    if(i<0||i>NLET-1)return;
    if(!lab.until)lab.until=clock+max(fit(14,24),fit(32,52)-lab.level*3);
    lab.locks[i]++;
    if(i<NLET-1)lab.locks[i+1]+=lab.level%2?1:-1;
    tone(i);
    lab.solved=lab.locks.every(n=>n%4===0);
    if(lab.solved){
      lab.open=clock;lab.loot+=Math.ceil(lab.until-clock)*lab.level+50;chime();
      instruction(L("Kluis open · Tik voor de volgende kluis"))
    }
  }
  if(scene===18)festivalTap();
}
const news=[];
function newspaper(i,page=0){
  const key=i+page*NLET;
  if(news[key])return news[key];
  const c=surface(620,930),g=c.getContext("2d"),p=assets.riviera;
  const crop=(x,y,b,d,X,Y,W,H)=>g.drawImage(p,x,y,b,d,X,Y,W,H);
  if(!page){
    const cuts=[[12,4,670,1005],[315,84,686,1029],[12,486,690,1035],[374,430,635,955]];
    crop(...cuts[i%4],0,0,620,930);
  }else{
    g.fillStyle="#f8d2ba";g.fillRect(0,0,620,930);
    const top=[346,70,200,432][i%4];
    crop(170,1002,654,161,0,0,620,183);
    crop(25,1245,537,235,0,top,620,302);
    crop(25,1245,537,235,0,top-620,620,302);
    crop(172,1006,688,157,0,top+302,620,185);
    crop(172,1006,688,157,0,top-318,620,185);
    g.fillStyle="#251e1a";
    for(const y of [top-133,top+487]){
      g.fillRect(0,y,620,7);g.fillRect(0,y+124,620,7);
      g.font="900 122px Arial";g.fillText(["SPORT","MILANO","VOLATA","CICLISMO"][i%4],-5,y+108,620);
    }
    g.globalCompositeOperation="multiply";g.fillStyle="#ffc8b4";g.fillRect(0,0,620,930);
  }
  const m=surface(620,930),a=m.getContext("2d");
  a.lineJoin="round";a.lineWidth=12;
  for(const stroke of [true,false])glyph(a,WORD[i],28,45,564,840,stroke);
  g.globalCompositeOperation="destination-in";g.drawImage(m,0,0);
  return news[key]=c;
}
function paperUnit(){return min(w*fit(.227,.13),h*.306)}
function tear(x,y,key){
  if(lab.scraps.size===6*NLET){lab.page=1-lab.page;lab.scraps.clear();instruction(hints[15]);return}
  const u=paperUnit();
  for(let i=0;i<NLET;i++){
    const dx=x/u-(i-MID)*1.055;
    if(key<0&&abs(dx)>.55||key>=0&&i!==key)continue;
    const j=key>=0?[0,1,2,3,4,5].find(k=>!lab.scraps.has(i*6+k)):Math.floor((y/u+.75)*4);
    if(!(j>=0&&j<6)||lab.scraps.has(i*6+j))continue;
    lab.scraps.set(i*6+j,{at:clock,dir:dx>0?1:-1});tone(i);
    if(lab.scraps.size===6*NLET)instruction(L("Nieuwe editie? Tik op het papier"));
  }
}
function paper(t){
  const u=paperUnit();
  ctx.save();
  for(let j=0;j<800;j++){
    ctx.fillStyle="#ffe5bf17";ctx.fillRect((random(j)-.5)*w,random(j+366)-cy+random(j+23)*h,1.5,1.5);
  }
  for(let i=0;i<NLET;i++){
    ctx.save();ctx.translate((i-MID)*1.055*u,0);ctx.scale(u,u);
    ctx.rotate(.045*sin(t*1.3+i*8));
    ctx.drawImage(newspaper(i,1-lab.page),-.5,-.75,1,1.5);
    const edge=(j,k)=>-.75+j*.25+(j===0||j===6?0:.041*(random(j*80+k)-.5)+.055*(k/44-.5)*sin(j*3.7));
    for(let j=0;j<6;j++){
      const cut=lab.scraps.get(i*6+j),a=cut?clock-cut.at:0;
      if(cut&&(a>1.3||reduced))continue;
      ctx.save();
      if(cut){
        ctx.translate(cut.dir*(a*.68+.07*sin(a*12)),a*a*2.7-a*.52);
        ctx.rotate(a*cut.dir*1.78);ctx.globalAlpha=min(1,(1.3-a)*3);
      }
      ctx.beginPath();
      for(let k=0;k<=44;k++)ctx.lineTo(k/44-.5,edge(j,k)-.001);
      for(let k=44;k>=0;k--)ctx.lineTo(k/44-.5,edge(j+1,k)+.001);
      ctx.clip();ctx.drawImage(newspaper(i,lab.page),-.5,-.75,1,1.5);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}
function prize(x,y,p){
  if(p<0||p>3.5)return;
  ctx.save();ctx.translate(x,y);
  const u=min(w,h);ctx.globalAlpha=min(1,3.5-p);
  for(let i=0;i<150;i++){
    const a=2.4*i,r=u*(.18+random(i)*.59)*(1-Math.exp(-p*2.7));
    ctx.save();ctx.translate(r*cos(a),r*sin(a)+u*(p*p*.13-.24*p));
    ctx.rotate(a+p*4);ctx.fillStyle=["#ffbd42","#fff2b0","#ff6876","#4fe6dc"][i%4];
    ctx.fillRect(0,0,u*.012,u*.005);ctx.restore();
  }ctx.restore();
}
function banner(label,y,color="#ffe6aa"){
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  const f=min(23,h*.029,w*.045);
  ctx.font="bold "+f+"px monospace";
  const b=ctx.measureText(label).width+f*1.65;
  panel(-b/2,y-f*.91,b,f*1.82,f*.89,"#071826eb");
  ctx.fillStyle=color;ctx.fillText(label,0,y);ctx.restore();
}
function chime(){
  const fx={4:"sea",6:"sea",8:"chime",9:"chime",10:"sonar",11:"chime",12:"rail",13:"rip"};
  if(fx[scene]){soundEffect(fx[scene],i);return}
  if(scene>=15){soundEffect("win");return}
  const state=lab;
  [0,1,2,3,2,3].forEach((n,j)=>setTimeout(()=>{if(state===lab&&enabled)tone(n)},j*106));
}
function resetVault(level){
  lab.level=level;lab.solved=false;lab.until=0;lab.failed=false;
  lab.locks=Array.from({length:NLET},(_,i)=>1+Math.floor(random(i+level*14+variant*7)*3));
  lab.spin=lab.locks.slice();
  instruction(L("Zet {w} bovenaan · Ringen draaien samen",{w:WORD}));
}
function vaultHUD(){
  const remain=lab.until?max(0,lab.until-clock):max(fit(14,24),fit(32,52)-lab.level*3);
  if(!remain&&!lab.solved&&!lab.failed){lab.failed=true;instruction(L("Tijd om · Tik voor een herkansing"))}
  if(lab.solved){
    const p=clock-lab.open;
    prize(0,0,p);
    const r=dialSize()*min(1,p*3);
    disc(0,0,r*.78,"#041e2a");disc(0,0,r*.735,"#ffd161");disc(0,0,r*.7,"#0a3841");
    ctx.save();ctx.textAlign="center";ctx.fillStyle="#fff2b8";
    ctx.font="bold "+r*fit(.32,.198)+"px Georgia";ctx.fillText(WORD,0,r*.07);
    ctx.font="bold "+r*.108+"px monospace";ctx.fillText("★ "+lab.loot+" GOUD ★",0,r*.29);ctx.restore();
  }
  if(!lab.solved)banner(L("KLUIS")+" "+lab.level+"  •  "+Math.ceil(remain)+" s  •  "+lab.loot+" ★",-dialSize()*1.04,remain<7?"#ff856c":"#ffe6aa");
}
function beatLength(){return max(.62,1.22-lab.round*.085)}
function beginFesta(){
  Object.assign(lab,{playing:true,launch:clock,shot:0,combo:0,streak:0,lives:3,finale:0,done:false,over:false,sparks:[],cue:-1});
  instruction(L("Tik op de maat als de cirkel sluit"));
}
function missFesta(){
  lab.streak=0;lab.lives--;soundEffect("miss");
  if(lab.lives<=0){lab.over=true;instruction(L("Ronde voorbij · Tik voor revanche"))}
  else instruction(L("Gemist · Volg de volgende cirkel"));
}
function festivalTap(){
  if(!lab.playing||lab.over){lab.total=0;lab.round=1;beginFesta();return}
  if(lab.finale){
    if(clock-lab.finale>=3){lab.round++;beginFesta()}
    return
  }
  if(lab.done)return;
  lab.done=true;
  const off=abs((clock-lab.launch)/beatLength()-.73);
  if(off>.157){missFesta();return}
  const i=lab.combo%NLET;
  rocket(lab.tx,lab.ty,i);lab.sparks.at(-1).born-=.38;
  lab.combo++;lab.streak++;soundEffect("boom",i);
  const pts=(off<.066?100:50)*min(4,lab.streak);
  lab.total+=pts;lab.flash=clock;
  instruction(L(off<.066?"Perfect!":"Raak!")+"  +"+pts+" · "+L("{n} op rij",{n:lab.streak}));
  if(lab.combo===FESTA){lab.finale=clock;lab.next=clock;soundEffect("win");instruction(L("Finale! · Geniet van het vuurwerk"))}
}
function festival(){
  const u=min(w*fit(.21,.126),h*.25),r=min(w*fit(.089,.055),h*.059);
  if(!lab.playing){banner("▶  TIK OM TE STARTEN",h*.10);return}
  if(lab.over){banner(L("EINDSCORE")+"  "+lab.total+" PT",0);return}
  if(lab.finale){
    const a=clock-lab.finale;
    if(a<3&&clock>=lab.next){
      const i=lab.shot++%NLET;
      rocket((i-MID)*u*1.07,-h*(.09+.097*sin(i*3+lab.shot*.16)),i);
      if(lab.shot%3===0)soundEffect("boom",i);
      lab.next=clock+.145;
    }
    if(a>=3)instruction(L("Tik voor ronde {n} · Sneller!",{n:lab.round+1}));
    prize(0,-h*.12,a);banner("★ "+WORD+" ★   "+lab.total+" PT",-h*.235);
    return
  }
  let p=(clock-lab.launch)/beatLength();
  if(p>=1){
    if(!lab.done)missFesta();
    lab.launch+=beatLength();lab.shot++;lab.done=false;p-=1;
    if(lab.over)return;
  }
  if(lab.cue!==lab.shot){lab.cue=lab.shot;soundEffect("rise")}
  const i=lab.combo%NLET;
  const x=lab.tx=(i-MID)*u*1.06,y=lab.ty=-h*(.065+.071*random(lab.shot+5));
  const ok=abs(p-.73)<.157;
  ctx.save();
  if(!lab.done){
    ctx.shadowColor=ok?"#64fff1":"#ffbc42";ctx.shadowBlur=15;
    for(const rad of [r,r*(1+(.73-p)*1.95)]){
      ctx.beginPath();ctx.strokeStyle=ok?"#7ffff2":"#fff0c4";ctx.lineWidth=ok?4:2;
      ctx.arc(x,y,rad,0,tau);ctx.stroke();
    }
    ctx.fillStyle="#fff";glyph(ctx,WORD[i],x-r*.3,y-r*.42,.6*r,.84*r);
    const yy=y+(h*.16-y)*max(0,1-p/.73);
    for(let j=25;j>=0;j--){
      ctx.globalAlpha=1-j/26;
      disc(x,yy+j*r*.13,r*(.24-j*.008),ok?"#60ffdf":"#ffad38");
    }
  }
  ctx.restore();
  for(let j=0;j<FESTA;j++)disc((j-(FESTA-1)/2)*r*.58,h*.116,r*.16,j<lab.combo?"#ffdb6c":"#fff6");
  banner("R"+lab.round+"  "+"♥".repeat(lab.lives)+"  •  "+lab.total+" PT  ×"+min(4,lab.streak+1),-h*.273);
}
function fair(t,dt){
  if(!reduced)lab.swim+=dt*min(1,lab.wins*.12);
  const s=max(w/13,min(w/4.7,h*.18)),navy="#12294a",cream="#fff0c7";
  lab.targets=[];
  for(let i=0;i<32;i++){
    ctx.fillStyle=i%2?"#faaa51":"#ffba61";
    ctx.beginPath();ctx.moveTo(0,0);
    for(let k=0;k<2;k++){
      const a=(i+k)*tau/32+t*.065;ctx.lineTo((w+h)*cos(a),(w+h)*sin(a))
    }ctx.fill();
  }
  const aw=w/Math.ceil(w/85);
  for(let x=-cx,j=0;x<cx;x+=aw,j++){
    const c=j%2?cream:"#dd372d";
    panel(x,-cy,aw+1,h*.139,[0,0,aw/2,aw/2],c);
    disc(x+aw*.5,-cy+h*.11,aw*.065,j%2?"#ffbb48":"#fff7b2");
  }
  const r=min(w*fit(.063,.055),h*.043);
  for(let i=0;i<NLET;i++){
    const x=(i-MID)*r*2.35,y=-h*.19;
    disc(x,y,r*1.08,navy);disc(x,y,r,i<lab.step?"#20b798":cream);
    ctx.fillStyle=i<lab.step?"white":navy;
    glyph(ctx,WORD[i],x-r*.45,y-r*.56,.9*r,1.12*r);
  }
  for(let row=0;row<2;row++){
    const pitch=s*1.26,dir=row?-1:1,base=h*(row?.148:-.038);
    const travel=t*(.84+.24*row)+lab.swim;
    for(let n=Math.floor(travel-cx/pitch)-1;n<=travel+cx/pitch+1;n++){
      const x=dir*(n-travel)*pitch,y=base+s*.044*sin(t*3+n*2);
      const id=row+"/"+((n%STRINGS+STRINGS)%STRINGS),i=((n+row*(NLET>>1))%NLET+NLET)%NLET;
      const age=clock-(lab.gone.get(id)??-20);
      if(lab.gone.has(id)){
        const flip=reduced?1:min(1,age*6);
        ctx.save();ctx.translate(x,y+s*.104*flip);ctx.scale(1,1-.79*flip);
        disc(0,0,s*.457,navy,.66);disc(0,0,s*.432,"#ffdc35",.55);
        disc(-dir*s*.37,-s*.2,s*.185,navy);disc(-dir*s*.37,-s*.2,s*.16,"#ffdc35");
        ctx.restore();
        if(age<.55&&!reduced)for(let k=0;k<10;k++)disc(x+s*age*cos(k*8),y+s*(.16+age*age*2.9-age*(1+random(k))),s*.024,cream);
        continue;
      }
      lab.targets.push({id,i,x,y,r:s*.476});
      ctx.save();ctx.translate(x,y);ctx.rotate(.08*sin(t*3+n));
      ctx.scale(-dir,1);
      const gold="#ffdc35";
      disc(-s*.055,0,s*.439,navy,.69);disc(-s*.055,0,s*.41,gold,.67);
      disc(s*.218,-s*.245,s*.22,navy);disc(s*.218,-s*.245,s*.193,gold);
      disc(s*.42,-s*.217,s*.125,"#e84d22",.42);
      disc(s*.272,-s*.302,s*.033,navy);
      disc(-s*.095,-s*.01,s*.208,cream);
      ctx.translate(-s*.095,-s*.01);ctx.scale(-dir,1);
      ctx.fillStyle=navy;glyph(ctx,WORD[i],-s*.107,-s*.138,s*.214,s*.276);
      ctx.restore();
    }
    for(let l=0;l<2;l++){
      const y=base+s*(.204+l*.085);
      ctx.fillStyle=l?"#086795":"#36b8c5";ctx.beginPath();ctx.moveTo(-cx,h);
      for(let x=-cx;x<=cx+4;x+=3)ctx.lineTo(x,y+s*.044*cos(x/s*14+t*(l?3:-3)));
      ctx.lineTo(cx,h);ctx.fill();
    }
  }
  banner(lab.hits+"/"+DUCKS+" "+L("RAAK")+"  •  "+lab.wins+" × "+WORD,h*.245);
  if(lab.hits===DUCKS)prize(0,0,clock-Math.max(...lab.gone.values()));
}
function dialSize(){return min(w*.445,h*.298)}
function stars(t){
  for(let i=0;i<165;i++){
    ctx.globalAlpha=.5+.38*cos(t*1.6+i);
    disc(w*(random(i)-.5),h*random(i+350)-cy,.4+random(i+15)*1.3,"#fff2c5");
  }
  ctx.globalAlpha=1;
}
function vault(t,dt){
  const u=dialSize(),gold="#efc981",dark="#08272f";
  stars(t);
  ctx.save();ctx.scale(u,u);
  ctx.strokeStyle=gold;ctx.lineWidth=.004;
  for(let j=0;j<20;j++){
    ctx.rotate(tau/20);ctx.beginPath();
    ctx.ellipse(0,-.52,.23,.55,0,0,tau);ctx.stroke();
  }
  disc(0,0,1.005,gold);disc(0,0,.996,dark);
  for(let i=NLET-1;i>=0;i--){
    lab.spin[i]+=(lab.locks[i]-lab.spin[i])*min(1,dt*16);
    const r=fit(.31,.23)+i*fit(.196,.116);
    ctx.save();ctx.rotate(lab.spin[i]*tau/4);
    disc(0,0,r+fit(.09,.056),i%2?"#143f45":"#0b323a");
    for(let k=0;k<64;k++){
      ctx.rotate(tau/64);
      if(k%16>1&&k%16<15){
        ctx.fillStyle=gold;ctx.fillRect(-.002,r+fit(.035,.029),.004,k%4?fit(.021,.009):fit(.044,.019));
        if(k%4===0)disc(0,r,.009,gold);
      }
    }
    for(let j=0;j<4;j++){
      /* vier keuzes per ring: de juiste letter plus andere letters van het woord (BRAM: rondgaand, zoals 9.0) */
      const index=NLET===4&&UNIQ.length===4?(i+j)%4:[i,...UNIQ.filter(n=>WORD[n]!==WORD[i]),...UNIQ][j];
      const right=index===i&&lab.locks[i]%4===0;
      if(right)disc(0,-r,fit(.087,.054),gold);
      ctx.fillStyle=right?dark:"#f6daa5";
      ctx.save();ctx.translate(0,-r);ctx.rotate(-lab.spin[i]*tau/4-j*tau/4);
      glyph(ctx,WORD[index],-fit(.042,.031),-fit(.056,.042),fit(.084,.062),fit(.112,.084));ctx.restore();
      ctx.rotate(tau/4);
    }
    ctx.restore();
    ctx.beginPath();ctx.arc(0,0,r+fit(.097,.058),0,tau);ctx.stroke();
  }
  ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(-.04,-1.06);ctx.lineTo(.04,-1.06);ctx.lineTo(0,-.983);ctx.fill();
  ctx.rotate(t*(lab.solved?1.4:.13));
  for(let j=0;j<16;j++){ctx.rotate(tau/16);disc(0,-.145,.009,gold,lab.solved?6:3)}
  disc(0,0,.109,gold);
  if(!lab.solved)disc(.041,-.028,.091,dark);
  ctx.restore();
}
function rocket(x,y,i){
  const s=min(w*fit(.21,.126),h*.25);
  lab.sparks.push({x:max(-cx+s*.48,min(cx-s*.48,x)),y:max(-cy+s*.61,min(h*.07,y)),i,born:localTime});
  lab.sparks=lab.sparks.slice(-9);
}
function port(t){
  const sea=.169*h,u=min(w*fit(.21,.126),h*.25);
  const bg=ctx.createLinearGradient(0,-cy,0,sea);
  bg.addColorStop(0,"#080b28");bg.addColorStop(.71,"#382661");bg.addColorStop(1,"#e47575");
  ctx.fillStyle=bg;ctx.fillRect(-cx,-cy,w,cy+sea);
  stars(t);
  disc(.33*w,-.248*h,u*.25,"#fff1c9");
  for(let i=0;i<64;i++){
    const x=(i/64-.5)*w,b=w/63,a=h*(.016+.107*random(i+3)*abs(x/cx));
    ctx.fillStyle="#101329";ctx.fillRect(x,sea-a,b+1,a+1);
    for(let j=0;j<4;j++)if(random(i*7+j)>.4){
      const y=sea-a*(j+1)/5;
      ctx.fillStyle="#feb87a";ctx.fillRect(x+b*.38,y,b*.19,2);
    }
  }
  ctx.fillStyle="#09112b";ctx.fillRect(-cx,sea,w,h);
  for(let j=0;j<530;j++){
    const p=random(j+80),x=w*(random(j)-.5);
    ctx.fillStyle=j%4?"#77508c55":"#ed848b70";
    ctx.fillRect(x+5*sin(j+t*2),sea+p*h*.37,random(j+4)*20+2,1.3);
  }
  if(!lab.playing&&!reduced&&localTime>=lab.next){
    const i=lab.step;lab.step=(i+1)%NLET;lab.next=localTime+.68;
    rocket((i-MID)*u*1.06,-.103*h+.036*h*cos(i*2),i);
  }
  ctx.save();ctx.globalCompositeOperation="lighter";
  for(const f of lab.sparks){
    const age=reduced?1:localTime-f.born;
    const c=["#ff6638","#37cfff","#ffc041","#ff53ce"][f.i%4];
    if(age<.38){
      for(let j=0;j<30;j++){
        const p=max(0,age/.38-j*.009);
        disc(f.x*p,sea+(f.y-sea)*p,2.7-j*.08,c);
      }continue;
    }
    const a=age-.38;if(a>3.1)continue;
    const spread=min(1,a*2.7),drift=max(0,a-1.44);
    const alpha=min(1,(3.1-a)*.86);
    ctx.globalAlpha=alpha;
    for(let j=0;j<100;j++){
      const l=(1-Math.exp(-a*3))*(.32+.45*random(j))*u;
      ctx.globalAlpha=alpha*max(0,1-a*.79);
      disc(f.x+l*cos(j*2.4),f.y+l*sin(j*2.4)+u*a*a*.15,1.55,c);
    }
    for(let j=0;j<flock.length;j++){
      const [x,y]=flock[j],q=x+GC-37*f.i;
      if(q<0||q>=37)continue;
      const px=f.x+u*((q-17.5)/46*spread+drift*.14*sin(j));
      const py=f.y+u*(y/46*spread+drift*drift*random(j)*.42);
      ctx.globalAlpha=alpha*(.65+.35*sin(t*9+j));
      disc(px,py,max(1.2,u*.011),j%4?c:"#fff2bb");
    }
    ctx.globalAlpha=alpha*.35;ctx.fillStyle=c;
    for(let j=0;j<70;j++)ctx.fillRect(f.x+u*(random(j)-.52)+8*sin(j+t*3),sea+random(j+9)*h*.24,2+random(j+4)*21,1.4);
  }
  ctx.restore();vignette();
}

let exp7;
const neon=["#28ebff","#ff407f","#ffc542","#ad78ff"];
function resetSeven(){
  exp7={active:false,balls:[],next:0,round:0,won:-20,points:0,launch:0,
    bumps:Array(NLET).fill(-5),last:-1,theta:.47,locked:false,angle:null,
    end:[0,0],flip:[0,0],trail:[],notes:[],ticks:-1,lastPick:-1,
    glow:Array(STRINGS).fill(-10),born:0};
}
const loopNamesNL=["Gitaar","Bas","Drums","Zang"],soundsNL=[...loopNamesNL,"Piano","Saxofoon","Strijkers","Synth"];
const loopNames=new Proxy(loopNamesNL,{get:(a,k)=>typeof a[k]==="string"?L(a[k]):a[k]});
const sounds=new Proxy(soundsNL,{get:(a,k)=>typeof a[k]==="string"?L(a[k]):a[k]});
const deck={bpm:120,tracks:[...loopNames,WORD].map((_,i)=>({inst:i,vol:i===4?.65:.85,echo:i===4?.32:0,notes:[],clip:null,muted:false,voices:[]})),sel:0,run:false,write:true,cache:new Map(),take:null,origin:0,pulse:-1};
const currentTrack=()=>deck.tracks[deck.sel];
const say=s=>$("loopmsg").textContent=s;
const cycle=()=>480/deck.bpm;
const phase=()=>deck.run?max(0,audio.currentTime-deck.origin)%cycle():0;
const channel=tr=>{
  if(!tr.gain){
    tr.gain=audio.createGain();tr.gain.connect(deck.bus);
    tr.delay=audio.createDelay(1);tr.wet=audio.createGain();
    tr.gain.connect(tr.delay);tr.delay.connect(tr.wet);tr.wet.connect(deck.bus);
  }
  tr.gain.gain.value=tr.muted?0:tr.vol;tr.wet.gain.value=tr.muted?0:tr.echo;
  tr.delay.delayTime.value=cycle()*3/32;
  return tr.gain;
};
function wake(){
  setAuto(false);
  audio??=newAudio();unlockAudio(true);
  if(!deck.bus){deck.bus=audio.createGain();deck.bus.connect(audio.destination)}
  if(!enabled){enabled=true;$("audio").setAttribute("aria-pressed",true);$("sound").textContent=T("stage.sound.on");if(S){S.enable();S.ambient(VOICES[scene].amb)}}
  deck.bus.gain.value=1;
}
function patch(track,i){
  const key=track*STRINGS+i;
  if(deck.cache.has(key))return deck.cache.get(key);
  const rate=audio.sampleRate,b=audio.createBuffer(1,rate*6,rate),out=b.getChannelData(0);
  const freq=146.83*2**(([0,3,5,7,10][i%5]+12*Math.floor(i/5))/12); // mineur pentatonisch: 0 3 5 7 10 12 … (BRAM 12 snaren, RAFAELA 14)
  const f=track===1?freq/4:freq,period=Math.round(rate/f);
  let seed=key+1,prev=0;
  for(let n=0;n<rate*1.65;n++){
    const t=n/rate,a=tau*f*t,env=Math.exp;
    seed=seed*16807%2147483647;
    const noise=seed/1073741824-1;
    let v;
    if(track===0){
      const pluck=n<period?noise*.13:.496*(out[n-period]+out[n-period+1]);
      v=pluck+(n<period?.057*sin(a):0);
    }else if(track===1){
      v=.19*Math.tanh(1.7*sin(a)+.38*sin(a*2)+.18*sin(a*3)*env(-13*t))*env(-4.4*t)*min(1,t*200);
    }else if(track===2){
      const d=i%4,k=1+.14*Math.floor(i/4);
      if(!d)v=.41*sin(tau*k*(49*t+2.6*(1-env(-56*t))))*env(-10*t);
      if(d===1)v=(.2*noise+.12*sin(185*tau*t*k))*env(-17*t);
      if(d===2)v=.082*(noise-prev)*env(-43*t/k);
      if(d===3)v=.18*noise*(env(-19*t)+.56*env(-150*abs(t-.038))+.33*env(-100*abs(t-.069)));
    }else if(track===4){
      v=(.138*sin(a)+.082*sin(2.003*a)*env(-3*t)+.06*sin(3.008*a)*env(-5*t)+.03*noise*env(-160*t))*min(1,t*400)*env(-2.8*t);
    }else if(track===5){
      const u=a+.22*sin(t*33)*min(1,t*4);
      v=.119*Math.tanh(1.7*sin(u)+.86*sin(2*u)+.43*sin(3*u)+.13*noise)*min(1,t*28)*env(-2.65*t);
    }else if(track===6){
      const u=a+.09*sin(t*31);
      v=(.067*sin(u)+.06*sin(.995*a)+.053*sin(1.006*a)+.035*sin(u*2)+.022*sin(u*3))*min(1,t*5)*env(-1.6*t);
    }else if(track===7){
      v=.148*sin(a+3.4*env(-6*t)*sin(a*2.001))*min(1,t*130)*env(-3.1*t);
    }else{
      const v1=a+.14*sin(t*34),harm=Math.max(1,Math.round(790/f));
      v=.082*(sin(v1)+.72*sin(harm*v1)+.28*sin((harm+1)*v1)+.25*sin(Math.round(1190/f)*v1))*min(1,t*13)*env(-3.3*t);
    }
    out[n]=v*min(1,(rate*1.65-n)/500);prev=noise;
  }
  deck.cache.set(key,b);return b;
}
function voice(tr,b,offset,live=false){
  if(!deck.run||tr.muted)return;
  const src=audio.createBufferSource();src.buffer=b;src.loop=true;src.loopEnd=cycle();src.connect(channel(tr));
  const now=audio.currentTime;
  const delay=deck.origin+offset-now;
  src.start(live?now:now+(delay>=0?delay:((delay%cycle())+cycle())%cycle()));tr.voices.push(src);
}
function silence(tr){tr.voices.forEach(s=>s.stop());tr.voices=[]}
function syncTrack(tr,i){
  silence(tr);if(deck.bus)channel(tr);
  if(!deck.run||tr.muted)return;
  for(const n of tr.notes)voice(tr,patch(tr.inst,n.i),n.slot*cycle()/32);
  if(tr.clip){
    const src=audio.createBufferSource();src.buffer=tr.clip;src.loop=true;src.connect(channel(tr));
    src.playbackRate.value=tr.clip.duration/cycle();src.start(max(audio.currentTime,deck.origin),phase()*src.playbackRate.value);tr.voices.push(src);
  }
}
function transport(){
  wake();deck.run=true;deck.origin=audio.currentTime+.035;deck.pulse=-1;
  deck.tracks.forEach(syncTrack);drawDeck();
}
function halt(){
  cancelTake();deck.run=false;deck.tracks.forEach(silence);drawDeck();
}
function drawDeck(){
  const tr=currentTrack();
  deck.tracks.forEach((v,i)=>{
    if(i===4)return;const b=$("part"+i);b.querySelector("b").textContent=sounds[v.inst];b.setAttribute("aria-pressed",deck.sel===i);
    b.querySelector("small").textContent=v.muted?L("Gedempt"):v.clip?L(v.notes.length?"Mic + noten":"Microfoon"):v.notes.length?v.notes.length+" "+L(v.notes.length===1?"noot":"noten"):L("Leeg");
    const cells=b.querySelectorAll("i");
    cells.forEach((c,j)=>c.style.opacity=v.notes.some(n=>n.slot>>1===j)||v.clip?"1":".17");
  });
  $("studio").textContent=L("Mixer")+" · "+deck.bpm+" BPM";
  $("jam").setAttribute("aria-pressed",!!deck.tracks[4].notes.length);
  $("jam").textContent=deck.tracks[4].notes.length?"✦ "+L("Nieuwe variatie"):"✦ "+L("{w} speelt mee",{w:WORD});
  $("jam").disabled=$("studio").disabled=!!deck.take;
  $("transport").textContent=deck.run?"■ "+L("Stop"):"▶ "+L("Start");
  $("write").textContent=deck.write?"● "+L("Opname"):L("Vrij spelen");
  $("write").setAttribute("aria-pressed",deck.write);
  $("mutePart").textContent=L(tr.muted?"Aan":"Demp");
  $("clearPart").disabled=!tr.clip&&!tr.notes.length;
  $("undoPart").disabled=!tr.old;
  $("micPart").textContent=L(deck.take?"Annuleer":"Microfoon");
  $("mix").disabled=!deck.tracks.some(v=>!v.muted&&(v.notes.length||v.clip));
  $("deck").style.setProperty("--track",prism[deck.sel]);
}
function rememberPart(tr){tr.old={notes:tr.notes.slice(),clip:tr.clip,muted:tr.muted}}
function strike(i){
  if(deck.take)return;
  if(!deck.run)wake();const tr=currentTrack(),b=patch(tr.inst,i);
  exp7.glow[i]=clock;
  if(!deck.run)transport();
  const beat=Math.round((audio.currentTime-deck.origin)*32/cycle()),slot=(beat+32)%32;
  if(!deck.write||tr.notes.some(n=>n.slot===slot&&n.i===i)){
    const s=audio.createBufferSource();s.buffer=b;s.connect(channel(tr));s.start();return;
  }
  if(tr.muted){tr.muted=false;syncTrack(tr,deck.sel)}
  rememberPart(tr);
  if(tr.notes.length>=64){say(L("Spoor vol · Kies een ander spoor of wis dit spoor"));return}
  tr.notes.push({i,slot});
  const one=audio.createBufferSource();one.buffer=b;one.connect(channel(tr));one.start();
  const s=audio.createBufferSource();s.buffer=b;s.loop=true;s.connect(channel(tr));
  s.loopEnd=cycle();s.start(deck.origin+beat*cycle()/32+cycle());tr.voices.push(s);
  say(sounds[currentTrack().inst]+" "+L("loopt · Kies een volgend spoor of speel verder"));drawDeck();
}
function cancelTake(){
  const take=deck.take;if(!take)return;
  deck.take=null;take.stream?.getTracks().forEach(t=>t.stop());
  if(take.proc){take.proc.onaudioprocess=null;take.proc.disconnect()}
  take.input?.disconnect();drawDeck();
}
async function recordMic(){
  if(deck.take){cancelTake();say(L("Opname geannuleerd"));return}
  wake();const take=deck.take={};drawDeck();
  say(L("Geef toegang tot je microfoon · Gebruik een koptelefoon"));
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    if(deck.take!==take){stream.getTracks().forEach(t=>t.stop());return}
    take.stream=stream;
    if(!deck.run)transport();
    const rate=audio.sampleRate,b=audio.createBuffer(1,Math.round(rate*cycle()),rate),data=b.getChannelData(0);
    const input=take.input=audio.createMediaStreamSource(stream),proc=take.proc=audio.createScriptProcessor(1024,1,1);
    const start=take.start=deck.origin+cycle()*Math.ceil((audio.currentTime+.95-deck.origin)/cycle());
    proc.onaudioprocess=ev=>{
      if(deck.take!==take)return;
      const raw=ev.inputBuffer.getChannelData(0);
      const offset=Math.round((ev.playbackTime-start)*rate)-2*raw.length;
      const lo=max(0,-offset),hi=min(raw.length,data.length-offset);
      if(hi>lo)data.set(raw.subarray(lo,hi),offset+lo);
      if(offset+raw.length<data.length)return;
      const tr=currentTrack();cancelTake();
      let peak=0;for(const value of data)peak=max(peak,abs(value));
      if(peak<.0001){say(L("Geen geluid gemeten · Controleer je microfoon"));return}
      for(let j=0;j<data.length;j++)data[j]*=min(5,.54/peak)*min(1,j/150,(data.length-j)/150);
      rememberPart(tr);tr.clip=b;tr.muted=false;syncTrack(tr,deck.sel);drawDeck();
      say(sounds[currentTrack().inst]+" "+L("opgenomen · De lus speelt mee"));
    };
    input.connect(proc);proc.connect(audio.destination);
  }catch(err){
    if(deck.take===take){cancelTake();say(L("Microfoon niet beschikbaar · Speel op de snaren"))}
  }
}
function exportMix(){
  const rate=audio.sampleRate,N=Math.round(rate*cycle()),data=new Float32Array(N);
  deck.tracks.forEach((tr,i)=>{
    if(tr.muted)return;
    const layer=new Float32Array(N);if(tr.clip){const clip=tr.clip.getChannelData(0);for(let j=0;j<N;j++)layer[j]+=clip[Math.floor(j*clip.length/N)]}
    for(const n of tr.notes){
      const v=patch(tr.inst,n.i).getChannelData(0),start=Math.round(n.slot*N/32);
      for(let j=0;j<min(N,v.length);j++)layer[(j+start)%N]+=v[j];
    }
    const lag=Math.round(N*3/32);
    for(let j=0;j<N;j++)data[j]+=tr.vol*(layer[j]+tr.echo*layer[(j+N-lag)%N]);
  });
  const a=new ArrayBuffer(44+N*2),d=new DataView(a);
  for(const [offset,str] of [[0,"RIFF"],[8,"WAVEfmt "],[36,"data"]])
    for(let i=0;i<str.length;i++)d.setUint8(offset+i,str.charCodeAt(i));
  for(const [at,n] of [[4,36+N*2],[16,16],[24,rate],[28,rate*2],[40,N*2]])d.setUint32(at,n,true);
  for(const [at,n] of [[20,1],[22,1],[32,2],[34,16]])d.setUint16(at,n,true);
  let peak=.1;for(const v of data)peak=max(peak,abs(v));
  data.forEach((v,j)=>d.setInt16(44+j*2,v*31000/peak,true));
  const link=document.createElement("a");link.download=WORD+"-loop.wav";
  link.href=URL.createObjectURL(new Blob([a],{type:"audio/wav"}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
function bindDeck(){
  bindStudio();
  loopNames.forEach((name,i)=>{
    const b=document.createElement("button");b.id="part"+i;b.style.setProperty("--c",prism[i]);
    b.innerHTML="<b>"+name+"</b><small></small><span>"+"<i></i>".repeat(16)+"</span>";
    b.onclick=()=>{setAuto(false);cancelTake();deck.sel=i;drawDeck();say(sounds[currentTrack().inst]+" · "+(currentTrack().inst===2?WORD[0]+" kick · "+WORD[1%NLET]+" snare · "+WORD[2%NLET]+" hi-hat · "+WORD[3%NLET]+" clap":L("Speel op de snaren of gebruik de microfoon")))};
    $("parts").append(b);
  });
  $("transport").onclick=()=>{if(deck.run){halt();say(L("Gestopt · Start speelt de lus vanaf het begin"))}else{transport();say(L("Speel op de snaren of kies Microfoon"))}};
  $("write").onclick=()=>{setAuto(false);deck.write=!deck.write;drawDeck();say(L(deck.write?"Nieuwe noten blijven meespelen":"Vrij spelen · Nieuwe noten worden niet bewaard"))};
  $("mutePart").onclick=()=>{setAuto(false);const tr=currentTrack();tr.muted=!tr.muted;syncTrack(tr,deck.sel);drawDeck()};
  $("clearPart").onclick=()=>{cancelTake();const tr=currentTrack();rememberPart(tr);silence(tr);tr.notes=[];tr.clip=null;tr.muted=false;drawDeck();say(sounds[currentTrack().inst]+" "+L("gewist"))};
  $("undoPart").onclick=()=>{cancelTake();const tr=currentTrack();Object.assign(tr,tr.old);tr.old=null;syncTrack(tr,deck.sel);drawDeck();say(L("Laatste wijziging hersteld"))};
  $("mix").onclick=exportMix;$("micPart").onclick=recordMic;
  window.addEventListener("pagehide",halt);
  drawDeck();
}
function improvise(){
  wake();
  const jam=deck.tracks[4], pool=deck.tracks.slice(0,4).filter(t=>!t.muted&&t.inst!==2).flatMap(t=>t.notes).sort((a,b)=>a.slot-b.slot);
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const riff=pool.length?pool:[{i:0,slot:0},{i:2,slot:4},{i:4,slot:8},{i:3,slot:14}];
  const set=[4,5,6,7,0].filter(x=>x!==jam.inst);
  jam.inst=pick(set);jam.notes=[];jam.muted=false;if(!jam.vol)jam.vol=.65;
  const delta=pick([3,5,6,8]),interval=pick([2,3,5]);
  for(let k=0;k<min(8,riff.length);k++){
    const n=riff[k],slot=(n.slot+delta)%32;
    if(jam.notes.some(m=>m.slot===slot))continue;
    jam.notes.push({slot,i:(n.i+(k%3?interval:0))%10});
  }
  if(jam.notes.length<5)for(const n of jam.notes.slice()){
    const slot=(n.slot+16)%32;
    if(!jam.notes.some(m=>m.slot===slot))jam.notes.push({slot,i:(n.i+pick([0,2,3]))%10});
  }
  if(!deck.run)transport();else syncTrack(jam,4);
  drawDeck();say(L("{w} op {i} · Zet de begeleiding uit in de mixer",{w:WORD,i:sounds[jam.inst].toLowerCase()}));
}
function saveSong(){
  const tracks=deck.tracks.map(({inst,vol,echo,notes,muted,clip})=>{
    let pcm=null;
    if(clip){
      const samples=Int16Array.from(clip.getChannelData(0),x=>Math.round(x*32767));
      const bytes=new Uint8Array(samples.buffer);let str="";
      for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192));
      pcm={rate:clip.sampleRate,data:btoa(str)};
    }
    return {inst,vol,echo,notes,muted,pcm};
  });
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify({version:9,bpm:deck.bpm,tracks})],{type:"application/json"}));
  a.download=sceneName(21)+"-"+Date.now()+"."+EXT;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
function decodeSong(song){
  const valid=x=>{if(!x)throw Error("project")};
  const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  valid(song.version===9&&int(song.bpm,161)&&song.bpm>=80&&Array.isArray(song.tracks)&&song.tracks.length===5);
  return song.tracks.map(({inst,vol,echo,notes,muted,pcm},idx)=>{
    valid(int(inst,8)&&typeof muted==="boolean"&&Number.isFinite(vol)&&vol>=0&&vol<=1&&Number.isFinite(echo)&&echo>=0&&echo<=.8);
    valid(Array.isArray(notes)&&notes.length<=64&&notes.every(n=>int(n.i,STRINGS)&&int(n.slot,32)));
    let clip=null;
    if(pcm){
      valid(idx<4&&int(pcm.rate,192001)&&pcm.rate>=8000);
      const str=atob(pcm.data);valid(str.length%2===0&&str.length>=pcm.rate*5&&str.length<=pcm.rate*13);
      const samples=new Int16Array(Uint8Array.from(str,x=>x.charCodeAt(0)).buffer);
      clip=audio.createBuffer(1,samples.length,pcm.rate);
      clip.getChannelData(0).set(Float32Array.from(samples,x=>x/32767));
    }
    return {inst,vol,echo,notes,muted,clip,old:null};
  });
}
function displayStudio(){
  $("speed").value=deck.bpm;$("bpm").textContent=deck.bpm+" BPM";
  deck.tracks.forEach((tr,i)=>{
    const row=$("row"+i);
    row.querySelector("select").value=tr.inst;
    row.querySelector(".level").value=tr.vol*100;
    row.querySelector(".echo").value=tr.echo*100;
    row.hidden=i===4&&!tr.notes.length;
  });
}
function bindStudio(){
  $("jam").onclick=improvise;
  $("studio").onclick=()=>{setAuto(false);displayStudio();$("desk").showModal()};
  $("done9").onclick=()=>$("desk").close();
  $("speed").oninput=e=>$("bpm").textContent=e.target.value+" BPM";
  $("speed").onchange=e=>{deck.bpm=+e.target.value;if(deck.run)transport();drawDeck()};
  deck.tracks.forEach((tr,i)=>{
    const row=document.createElement("div");row.id="row"+i;row.className="strip";
    row.style.setProperty("--tone",prism[i]||"#ffdb78");
    const name=i===4?WORD:"0"+(i+1);
    row.innerHTML='<label>'+name+'<select aria-label="'+L("Instrument")+' '+name+'">'+sounds.map((s,k)=>'<option value="'+k+'">'+s+'</option>').join("")+'</select></label><label>'+L("Volume")+'<input class="level" type="range" min="0" max="100"></label><label>Echo<input class="echo" type="range" min="0" max="80"></label>';
    row.querySelector("select").onchange=e=>{tr.inst=+e.target.value;syncTrack(tr,i);drawDeck();say(sounds[tr.inst]+" · Speel op de snaren")};
    row.querySelector(".level").oninput=e=>{tr.vol=e.target.value/100;if(deck.bus)channel(tr)};
    row.querySelector(".echo").oninput=e=>{tr.echo=e.target.value/100;if(deck.bus)channel(tr)};
    if(i===4){
      const stop=document.createElement("button");stop.textContent=L("Stop begeleiding");
      stop.onclick=()=>{silence(tr);tr.notes=[];displayStudio();drawDeck();say(L("{w} gestopt · Je eigen sporen spelen verder",{w:WORD}))};
      row.append(stop);
    }
    $("channels").append(row);
  });
  $("save9").onclick=saveSong;
  $("open9").onclick=()=>$("file9").click();
  $("file9").accept="."+EXT+(EXT==="bram"?"":",.bram")+",application/json";
  $("file9").onchange=async e=>{
    const f=e.target.files[0];if(!f)return;e.target.value="";
    try{
      if(f.size>15000000)throw Error();
      const song=JSON.parse(await f.text());
      if(!$("desk").open)return;
      audio??=newAudio();
      const tracks=decodeSong(song);
      if(deck.tracks.some(t=>t.clip||t.notes.length)&&!confirm(L("Huidige sporen vervangen? Bewaar eerst je project als je het wilt houden.")))return;
      halt();deck.bpm=song.bpm;deck.sel=0;deck.write=true;
      tracks.forEach((tr,i)=>Object.assign(deck.tracks[i],tr));displayStudio();drawDeck();
      $("desk").close();say(L("Project geopend · Druk op Start"));
    }catch{ $("info9").textContent=L("Open een geldig .{x}-project. Je huidige sporen blijven behouden.",{x:EXT}) }
  };
}
function gameInput(key=-1,drag=false){
  const e=exp7,x=pointer.x-cx,y=pointer.y-cy;
  setAuto(false);
  if(scene===19){
    const side=key>=0?key<2?0:1:x<0?0:1;
    e.end[side]=clock+.145;
    if(!e.balls.length)launchBall(side);
    else{
      soundEffect("wood");
      const b=e.balls[0];
      b.vx+=side?-.077:.077;
    }
    e.active=true;return;
  }
  if(scene===20){
    const a=Math.atan2(y,x);
    if(key>=0)e.theta+=[-.1,-.01,.01,.1][key%4];
    else if(!drag||e.angle===null)e.angle=a;
    else if(Math.hypot(x,y)>12){
      const diff=a-e.angle;
      e.theta+=Math.atan2(sin(diff),cos(diff));e.angle=a;
    }
    e.theta=Math.atan2(sin(e.theta),cos(e.theta));
    const lock=abs(e.theta)<.024;
    if(lock&&!e.locked){soundEffect("win");instruction(L("Scherp! · Draai gerust verder"))}
    if(!lock&&e.locked)instruction(hints[20]);
    e.locked=lock;e.active=true;
    if(!lock&&clock-e.last>.12&&drag){soundEffect("press");e.last=clock}
    return;
  }
  const i=key<0?max(0,min(STRINGS-1,Math.floor(x/waveWidth()*STRINGS+STRINGS/2))):key+KEYOFF;
  if(drag&&i===e.lastPick)return;
  const dir=i<e.lastPick?-1:1;
  for(let n=drag&&e.lastPick>=0?e.lastPick+dir:i;dir*(i-n)>=0;n+=dir)strike(n);
  e.lastPick=i;
}
function metalBall(x,y,r,color){
  const fill=ctx.createRadialGradient(x-.32*r,y-.5*r,.02*r,x,y,r);
  const shades=color?["#fff",color,color,"#13112b",color]:["#fff","#d5eff6","#627885","#142732","#effcff"];
  [0,.24,.47,.74,1].forEach((n,i)=>fill.addColorStop(n,shades[i]));
  disc(x,y,r,fill);disc(x-.3*r,y-.51*r,.13*r,"#fff");
}
function launchBall(side){
  exp7.balls.push({x:side?.322:-.322,y:.112,vx:side?-.08:.08,vy:-2.02,trail:[]});
  exp7.launch=clock; soundEffect("rail",2);
  instruction(L("Tik links of rechts · Raak {l}",{l:WORD[exp7.next]})+" · Z / M");
}
function tube(x,y,X,Y,r,c){
  ctx.strokeStyle=c;ctx.lineWidth=r;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke();
}
function table(t,dt){
  const e=exp7,U=min(w*.91,h*.888),H=.333,r=.021;
  ctx.save();
  const halo=ctx.createRadialGradient(0,0,0,0,0,max(w,h)*.61);
  halo.addColorStop(0,"#561453");halo.addColorStop(1,"#070722");ctx.fillStyle=halo;ctx.fillRect(-cx,-cy,w,h);
  stars(t);
  ctx.scale(U,U);
  const post=NLET===4?[[-.319,-.078],[-.109,-.15],[.109,-.15],[.319,-.078]]:Array.from({length:NLET},(_,i)=>[(i-MID)*.696/(NLET-1),i%2?-.038:-.151]),R=fit(.078,.052);
  const rails=[[-.483,.075,-.232,.196],[.483,.075,.232,.196],[-.484,-.215,-.355,-.325],[.484,-.215,.355,-.325]];
  const blades=[];
  const sides=[-1,1];
  sides.forEach((s,i)=>{
    const engage=e.end[i]>clock||pointer.held>=0&&((pointer.x<cx)===!i);
    const old=e.flip[i];
    e.flip[i]+=((engage?1:0)-old)*min(1,dt*(engage?35:18));
    blades.push([s*.228,.201,s*.054,.269-e.flip[i]*.152,(e.flip[i]-old)/max(dt,.001)]);
  });
  const bounce=(b,x,y,X,Y,thick,dv=0)=>{
    const dx=X-x,dy=Y-y;
    const q=max(0,min(1,((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy||1)));
    const ox=b.x-x-q*dx,oy=b.y-y-q*dy,d=Math.hypot(ox,oy);
    if(d>r+thick||d===0)return false;
    const nx=ox/d,ny=oy/d,imp=b.vx*nx+b.vy*ny;
    b.x+=nx*(r+thick-d+.0001);b.y+=ny*(r+thick-d+.0001);
    if(imp<0){b.vx-=1.84*imp*nx;b.vy-=1.84*imp*ny}
    if(dv>0&&ny<0){
      b.vy=-min(1.95,1.34+.85*q);b.vx=-Math.sign(x)*(.17+.71*q);
    }
    return imp<0;
  };
  if(e.active)for(let k=0;k<8;k++){
    const step=dt/8;
    for(const b of e.balls.slice()){
      b.vy+=2.05*step;
      if(pointer.held>=0)b.vx+=step*max(-1.35,min(1.35,(pointer.x-cx-U*b.x)*.006));
      b.x+=b.vx*step;b.y+=b.vy*step;
      if(abs(b.x)>.485-r){b.x=Math.sign(b.x)*(.485-r);b.vx*=-.87}
      if(b.y< -H+r){b.y=-H+r;b.vy=abs(b.vy)*.8}
      for(const rail of rails)bounce(b,...rail,.012);
      for(const [x,y,X,Y,dv] of blades)bounce(b,x,y,X,Y,.021,dv);
      post.forEach(([x,y],i)=>{
        if(!bounce(b,x,y,x,y,R)||clock-e.bumps[i]<.095)return;
        const a=Math.atan2(b.y-y,b.x-x);
        b.vx+=.41*cos(a);b.vy+=.41*sin(a);
        e.bumps[i]=clock;e.points+=i===e.next?100:10;soundEffect("bumper",i);
        if(i!==e.next)return;
        if(++e.next===NLET){
          e.next=0;e.won=clock;e.round++;e.points+=500;
          if(e.balls.length<4)launchBall(e.round%2);soundEffect("win");
        }
        instruction(L("Raak {l}",{l:WORD[e.next]})+" · "+e.round+" × "+WORD+" · Z / M");
      });
      const speed=Math.hypot(b.vx,b.vy);
      if(speed>2.25){b.vx*=2.25/speed;b.vy*=2.25/speed}
    }
    for(let i=1;i<e.balls.length;i++)for(let j=0;j<i;j++){
      const b=e.balls[i],o=e.balls[j],d=Math.hypot(b.x-o.x,b.y-o.y)||1e-6;
      if(d>=2*r)continue;
      const nx=(b.x-o.x)/d,ny=(b.y-o.y)/d,delta=r-d/2;
      const dv=min(0,(b.vx-o.vx)*nx+(b.vy-o.vy)*ny)*.95;
      b.x+=delta*nx;b.y+=delta*ny;o.x-=delta*nx;o.y-=delta*ny;
      b.vx-=dv*nx;b.vy-=dv*ny;o.vx+=dv*nx;o.vy+=dv*ny;
    }
    e.balls=e.balls.filter(b=>b.y<H+.01);
    if(!e.balls.length){e.active=false;instruction(L("Tik om opnieuw te lanceren · Score blijft staan"));break}
  }
  const sky=ctx.createLinearGradient(0,-H,0,H);
  ["#170e41","#432178","#d42c83","#241047","#0c1234"].forEach((c,j)=>sky.addColorStop(j*.25,c));
  ctx.shadowBlur=23;ctx.shadowColor="#ee2981";
  panel(-.51,-H-.018,1.02,2*H+.036,.074,"#e85a97");ctx.shadowBlur=0;
  panel(-.504,-H-.012,1.008,2*H+.024,.07,"#101228");
  panel(-.494,-H-.002,.988,2*H+.004,.061,"#56ecff");
  panel(-.49,-H+.002,.98,2*H-.004,.058,sky);
  ctx.save();ctx.clip();
  const sunset=ctx.createLinearGradient(0,-.17,0,.03);sunset.addColorStop(0,"#fff05e");sunset.addColorStop(1,"#ff3259");
  disc(0,-.075,.111,sunset);
  for(let j=0;j<11;j++)tube(-.115,-.091+j*.013,.115,-.091+j*.013,.001+j*.0006,"#672273");
  for(let j=0;j<68;j++){
    const x=j/68-.5,y=.052-(.02+.1*random(j))*min(1,abs(x)*6+.13);
    ctx.fillStyle="#151437";ctx.fillRect(x,y,.017,.065-y);
    ctx.fillStyle="#ec8bb2";
    for(let z=0;z<6;z++)if(random(z+j*7)<.4)ctx.fillRect(x+.003,y+.006+z*.009,.004,.003);
  }
  ctx.fillStyle="#121238";ctx.fillRect(-.5,.06,1,.29);
  for(let j=-15;j<=15;j++)tube(j*.017,.06,j*.145,.36,.0011,"#564499");
  for(let j=0;j<16;j++){let y=.06+.29*((j+t*.65)%16/16)**2;tube(-.5,y,.5,y,.0013,"#6345a7")}
  ctx.restore();
  for(const [x,y,X,Y] of rails){
    tube(x,y,X,Y,.031,"#130f35");tube(x,y,X,Y,.019,"#fe3688");tube(x,y,X,Y,.005,"#fffcd7");
  }
  post.forEach(([x,y],i)=>{
    const c=neon[i%4],hot=e.next===i,a=clock-e.bumps[i];
    ctx.shadowColor=c;ctx.shadowBlur=hot?23:9;
    disc(x,y,R*1.11,c);ctx.shadowBlur=0;
    disc(x,y,R*1.055,"#0a1028");
    for(let j=0;j<22;j++){const v=tau*j/22;disc(x+R*.93*cos(v),y+R*.93*sin(v),.0032,hot&&sin(t*9+j)>0?"white":c)}
    disc(x,y,R*.805,c);disc(x,y,R*.755,a<.14?"white":"#181333");
    ctx.fillStyle=a<.14?"#14112b":hot?"white":c;
    glyph(ctx,WORD[i],x-fit(.029,.019),y-fit(.038,.026),fit(.058,.038),fit(.076,.052));
    if(a<.38){ctx.globalAlpha=1-a/.38;ctx.strokeStyle=c;ctx.lineWidth=.004;ctx.beginPath();ctx.arc(x,y,R+.18*a,0,tau);ctx.stroke();ctx.globalAlpha=1}
    if(hot){ctx.fillStyle="#fff";ctx.beginPath();ctx.moveTo(x-.012,y-fit(.115,.086));ctx.lineTo(x+.012,y-fit(.115,.086));ctx.lineTo(x,y-fit(.098,.07)+.004*sin(7*t));ctx.fill()}
  });
  ctx.save();ctx.scale(.001,.001);ctx.textAlign="center";ctx.font="bold 33px monospace";ctx.fillStyle="#ffe19c";
  ctx.fillText(String(e.points).padStart(6,"0"),0,-276);ctx.restore();
  blades.forEach(([x,y,X,Y],i)=>{
    const c=i?"#ff407f":"#28ebff";ctx.shadowColor=c;ctx.shadowBlur=14;
    tube(x,y,X,Y,.048,c);ctx.shadowBlur=0;tube(x,y,X,Y,.023,"#fff7dd");metalBall(x,y,.016);
    ctx.save();ctx.scale(.001,.001);ctx.textAlign="center";ctx.font="bold 29px Arial";ctx.fillStyle=c;
    ctx.fillText(i?"M":"Z",i?338:-338,249);ctx.restore();
  });
  if(!e.balls.length){
    metalBall(.322,.112,r);
    ctx.save();ctx.scale(.001,.001);ctx.textAlign="center";ctx.font="900 31px Arial";ctx.fillStyle="#ffefa5";
    ctx.fillText("LANCEER",0,147+3*sin(t*4));ctx.restore();
  }
  for(const b of e.balls){
    b.trail.push([b.x,b.y]);if(b.trail.length>12)b.trail.shift();
    b.trail.forEach(([x,y],j)=>disc(x,y,r*(j+1)/14,"#feffa23b"));
    metalBall(b.x,b.y,r);
  }
  ctx.restore();prize(0,0,clock-e.won);
}
function filmLayer(top){
  const c=surface(1800,1800),g=c.getContext("2d");
  g.fillStyle=top?"#ec283f":"#1845de";
  for(let x=0;x<1800;x+=14){
    g.beginPath();
    for(let y=0;y<=1800;y+=5)g.lineTo(x+42*sin(y*.02+x*.004),y);
    for(let y=1800;y>=0;y-=5)g.lineTo(x+7+42*sin(y*.02+x*.004),y);
    g.fill();
  }
  if(top){
    const type=surface(1800,1800),d=type.getContext("2d");
    for(let i=0;i<NLET;i++)glyph(d,WORD[i],180+i*fit(367.2,208),fit(650,704),fit(339.3,192),fit(500,392));
    const copy=surface(1800,1800),b=copy.getContext("2d");
    b.drawImage(c,7,0);b.globalCompositeOperation="destination-in";b.drawImage(type,0,0);
    g.globalCompositeOperation="destination-out";g.drawImage(type,0,0);
    g.globalCompositeOperation="source-over";g.drawImage(copy,0,0);
  }
  return c;
}
let filmOne,filmTwo;
function moire(t){
  const e=exp7,r=min(w*.431,h*.277);
  filmOne??=filmLayer(false);filmTwo??=filmLayer(true);
  if(!e.active)e.theta=.49+.17*sin(.8*t);
  const a=e.theta;
  ctx.save();
  ctx.shadowColor="#47231738";ctx.shadowBlur=22;ctx.shadowOffsetY=9;disc(0,0,r*1.106,"#fff9e6");ctx.restore();
  ctx.save();ctx.globalCompositeOperation="multiply";
  for(let j=0;j<2;j++){
    ctx.save();ctx.rotate(j?a:0);
    ctx.save();ctx.beginPath();ctx.arc(0,0,r*.96,0,tau);ctx.clip();
    ctx.drawImage(j?filmTwo:filmOne,-r,-r,2*r,2*r);ctx.restore();
    const c=j?"#ed263d":"#1c44da";
    ctx.strokeStyle=c;ctx.lineWidth=1.3;
    ctx.beginPath();ctx.arc(0,0,r*(j?1.005:1.074),0,tau);ctx.stroke();
    if(!j)for(let k=0;k<120;k++){
      ctx.rotate(tau/120);tube(0,-r*1.068,0,-r*(k%5?1.047:1.015),k%5?1:2,c)
    }
    ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-r*.036,-r*1.095);ctx.lineTo(r*.036,-r*1.095);ctx.lineTo(0,-r*.976);ctx.fill();
    if(j){disc(0,-r*.997,r*.046,c);disc(0,-r*.997,r*.018,"#fff9e6")}
    ctx.restore();
  }
  ctx.restore();
  const focus=max(0,1-abs(a)/.026);
  if(focus){
    ctx.save();ctx.globalAlpha=focus;ctx.fillStyle="#15154e";
    for(let i=0;i<NLET;i++)glyph(ctx,WORD[i],r*(-.8+i*fit(367.2,208)/900),r*(fit(650,704)/900-1),r*fit(339.3,192)/900,r*fit(500,392)/900);
    ctx.restore();
  }
  ctx.save();ctx.font="bold "+min(18,w*.04)+"px monospace";ctx.textAlign="center";
  ctx.fillStyle="#131b64";ctx.fillText((a*180/Math.PI).toFixed(1)+"°",0,-r*1.153);ctx.restore();
}
function waveWidth(){return min(w*.91,h*1.57)}
const prism=["#56ffcf","#67b8ff","#e772ff","#ff9c78"];
function choir(t,dt){
  const e=exp7,U=waveWidth(),height=min(h*.326,U*.74),y0=-height*.57;
  const bg=ctx.createRadialGradient(0,0,0,0,0,w*.71);
  bg.addColorStop(0,"#331749");bg.addColorStop(.65,"#101032");bg.addColorStop(1,"#040616");
  ctx.fillStyle=bg;ctx.fillRect(-cx,-cy,w,h);stars(t);
  const pos=phase()*32/cycle();
  if(deck.run&&Math.floor(pos)!==deck.pulse){
    deck.pulse=Math.floor(pos);
    for(const tr of deck.tracks)if(!tr.muted)for(const n of tr.notes)if(n.slot===deck.pulse)e.glow[n.i]=clock;
  }
  if(deck.take?.start){
    const sec=deck.take.start-audio.currentTime;
    say(sec>0?L("Opname begint over {s} s",{s:sec.toFixed(1)}):"● "+L("Opname · Nog {s} s",{s:max(0,cycle()+sec).toFixed(1)}));
  }
  $("cursor").style.left=max(0,pos/32*100)+"%";
  ctx.save();ctx.translate(0,h*.014);
  ctx.save();ctx.globalCompositeOperation="lighter";
  deck.tracks.forEach((tr,i)=>{
    if(!deck.run||tr.muted||!tr.vol||(!tr.notes.length&&!tr.clip))return;
    const color=prism[i]||"#ffdb78";
    const energy=tr.notes.reduce((v,n)=>max(v,Math.exp(-((pos-n.slot+32)%32)*.65)),tr.clip?.5+.4*cos(pos*tau/4):0);
    ctx.strokeStyle=color;ctx.fillStyle=color;
    for(let j=0;j<7;j++){
      ctx.beginPath();
      for(let k=0;k<=110;k++){
        const f=k/110,x=w*(f-.5);
        const y=height*(.13*sin(f*9+t+i)+(.18+.19*energy)*sin(f*(10+i*3)+i*2+t*(i%2?1:-1)+j*.073)*sin(f*3.14));
        ctx.lineTo(x,y);
        if(k%7===0&&j===3){ctx.globalAlpha=.72*tr.vol;const r=1+3*energy;ctx.fillRect(x-r,y-r,2*r,2*r)}
      }
      ctx.globalAlpha=(.15+energy*.32)*tr.vol;ctx.lineWidth=j===3?2:1;ctx.stroke();
    }
  });
  for(let j=0;j<54;j++){
    ctx.beginPath();ctx.strokeStyle=prism[Math.floor(j/14)];ctx.lineWidth=1.15;ctx.globalAlpha=.13;
    for(let k=0;k<=125;k++){
      const n=k/125,x=(n-.5)*w;
      let y=.15*sin(n*6.28+t*1.37+j*.054)+.07*cos(n*14-t*1.22+j*.062);
      for(let i=0;i<STRINGS;i++){
        const d=abs(x/U*STRINGS+(STRINGS-1)/2-i),a=clock-e.glow[i];
        if(a<1.6&&d<3)y+=.18*Math.exp(-a*2-d)*sin(a*14-j*.073-d);
      }
      ctx.lineTo(x,height*(y+.17*sin(j*.1+n*2)));
    }ctx.stroke();
  }
  ctx.restore();
  for(let i=0;i<STRINGS;i++){
    const x=(i-(STRINGS-1)/2)*U/STRINGS,c=prism[i%4],a=clock-e.glow[i];
    const amp=Math.exp(-a*2.15),r=U*.032;
    const y=height*(.046+.15*sin(t*1.65+i*.62)+amp*.18*sin(a*13));
    const grad=ctx.createLinearGradient(x,y0,x,y0+height);
    grad.addColorStop(0,c+"00");grad.addColorStop(.57,c);grad.addColorStop(1,c+"00");
    ctx.save();ctx.strokeStyle=grad;ctx.lineWidth=1.6;
    ctx.shadowColor=c;ctx.shadowBlur=9;
    for(let j=-2;j<=2;j++){
      ctx.beginPath();ctx.moveTo(x,y0);
      ctx.quadraticCurveTo(x+j*U*.012*(amp+.18),y,x,y0+height);ctx.stroke();
    }
    ctx.shadowBlur=12+amp*25;disc(x,y,r,c);ctx.shadowBlur=0;disc(x,y,r*.92,"#100e2a");
    ctx.fillStyle="#fff";glyph(ctx,WORD[i%NLET],x-r*.36,y-r*.46,r*.72,r*.92);
    ctx.globalAlpha=amp;ctx.lineWidth=1.5;ctx.strokeStyle=c;
    ctx.beginPath();ctx.arc(x,y,r*(1+3*(1-amp)),0,tau);ctx.stroke();
    if(a<1.3)for(let j=0;j<25;j++){
      const v=tau*random(i*34+j),D=r*(1+4*a*random(j));
      disc(x+D*cos(v),y+D*sin(v)-a*r*2,1.8,c);
    }
    ctx.restore();
  }
  ctx.restore();
}
function render(dt){
  const t=reduced?0:localTime;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle=scenes[scene][1];ctx.fillRect(0,0,w,h);
  ctx.translate(cx,cy);ctx.textAlign="left";
  if(S&&enabled){if(scene===2)S.param("engine","speed",min(1,speed));if(scene===6)S.param("riviera","dusk",dusk);}
  if(scene>=15){
    ctx.save();
    if(scene===19)table(t,dt);
    if(scene===20)moire(t);
    if(scene===21)choir(t,dt);
    if(scene===15)paper(t);
    if(scene===16)fair(t,dt);
    if(scene===17){vault(t,dt);vaultHUD()}
    if(scene===18){port(t);festival()}
    ctx.restore();
  }
  if(scene===10)abyss(t);
  if(scene===11)mobileArt(t);
  if(scene===12)express(t,dt);
  if(scene===13)rosette(t);
  if(scene===14)swifts(t,dt);
  if(scene===6)riviera(t);
  if(scene===7)poem(t);
  if(scene===8)musicBox(t);
  if(scene===9)garden(t);
  if(scene===0){ornaments(t);drawAir(t);drawShreds(dt);}
  if(scene===1)arcade(t);
  if(scene===2)turbo(t,dt);
  if(scene===3)press(t);
  if(scene===4)lagoon(t);
  if(scene===5)galaxy(t,dt);
  if([2,3,4].includes(scene)){
    const fade=ctx.createLinearGradient(0,-cy,0,h-cy);
    const color=scene===3?"216,255,63":scene===4?"11,13,72":"8,3,21";
    fade.addColorStop(0,"rgba("+color+","+(scene===4?0:.99)+")");
    fade.addColorStop(.19,"transparent");fade.addColorStop(.68,"transparent");
    fade.addColorStop(.89,"rgba("+color+",.97)");
    ctx.fillStyle=fade;ctx.fillRect(-cx,-cy,w,h);
  }
}
function frame(now){
  const dt=min(.04,(now-last)/1000);last=now;
  if(!dialog.open){
    clock+=dt;localTime+=dt;
    if(auto&&pointer.held<0)elapsed+=dt;
    if(elapsed>(scene===8?20:10))choose(order[(order.indexOf(scene)+1)%order.length]);
    letters.forEach((p,i)=>{
      if(pointer.held===i)return;
      const d=dt*60;
      for(const axis of ["x","y"]){
        const v="v"+axis;
        p[v]=(p[v]-p[axis]*.036*d)*Math.pow(.885,d);
        p[axis]+=p[v]*d;
      }
    });
    render(dt);
  }
  requestAnimationFrame(frame);
}
function setAuto(value){
  auto=value;elapsed=0;
  $("auto").setAttribute("aria-pressed",value);
}
function remix(){
  choose(scene,true);
  if(scene===9)wipeGarden();
  art.style.filter="hue-rotate("+((variant*79)%360)+"deg)";
}
/* Geheim (alleen naamsites met CFG.secret): wie het zonnetje taps× snel achter elkaar aantikt, krijgt een boodschap.
   Elke tik draait het zonnetje een stukje mee, zodat je merkt dat er iets telt. CFG.secret={taps:14,msg:{nl,it,en}} */
function secret(){
  const S2=CFG.secret,mark=$("mark");if(!S2||!mark)return;
  let n=0,lastTap=0;
  (mark.closest("h1")||mark).addEventListener("click",()=>{
    const now=performance.now();n=now-lastTap<1600?n+1:1;lastTap=now;
    mark.style.transform="rotate("+(scene*50+variant*75+n*360/S2.taps)+"deg)";
    if(n<S2.taps)return;
    n=0;
    const card=document.createElement("div");
    card.setAttribute("role","status");
    card.style.cssText="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(.9);z-index:50;max-width:min(86vw,420px);padding:22px 24px;border-radius:18px;background:#fff8ec;color:#1b1b1b;font:600 17px/1.45 Arial,sans-serif;text-align:center;box-shadow:0 18px 60px #0006;opacity:0;transition:opacity .35s,transform .35s;cursor:pointer";
    card.textContent="✦ "+pickL(S2.msg)+" ✦";
    document.body.append(card);
    requestAnimationFrame(()=>{card.style.opacity=1;card.style.transform="translate(-50%,-50%) scale(1)"});
    if(enabled&&S)fx("bell",[0,2,4,7],{gap:.12,vel:.6});
    const close=()=>{card.style.opacity=0;setTimeout(()=>card.remove(),400)};
    card.onclick=close;setTimeout(close,30000);
  });
}
let keyTurn=-1;
function bind(){
  $("prev").onclick=()=>choose(order[(order.indexOf(scene)+order.length-1)%order.length]);
  $("next").onclick=()=>choose(order[(order.indexOf(scene)+1)%order.length]);
  $("auto").onclick=()=>setAuto(!auto);
  $("remix").onclick=remix;
  $("help").onclick=()=>dialog.showModal();
  $("audio").onclick=()=>{
    enabled=!enabled;
    if(S){if(enabled){S.enable();S.ambient(VOICES[scene].amb);}else S.disable();}
    audio??=newAudio();unlockAudio(enabled);
    if(deck.bus)deck.bus.gain.value=enabled?1:0;
    $("sound").textContent=T(enabled?"stage.sound.on":"stage.sound.off");
    $("audio").setAttribute("aria-pressed",enabled);
    if(scene===8)$("hint").lastChild.textContent=enabled?hints[8]:T("exp.soundRings");
    if(scene!==21)tone(2);else setAuto(false);
  };
  if(!document.fullscreenEnabled)$("full").hidden=true;
  $("full").onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  /* Poster: de knop zet de fotomodus aan. Je speelt door, stelt het beeld samen met je cursor,
     en een klik op het beeld legt precies dat moment vast. Toets P doet het direct. Esc annuleert. */
  let photo=false;
  const snapshot=()=>{const src=surface(art.width,art.height),sg=src.getContext("2d");sg.filter=art.style.filter||"none";sg.drawImage(art,0,0);return src;};
  const restHint=()=>scene===8&&!enabled?T("exp.soundRings"):hints[scene];
  let wasAuto=false;
  const setPhoto=on=>{
    if(on===photo)return;
    if(on){wasAuto=auto;if(auto)setAuto(false);}else if(wasAuto)setAuto(true);
    photo=on;document.body.classList.toggle("photo",on);
    if(window.BramPoster&&BramPoster.showName)BramPoster.showName(on);
    $("save").setAttribute("aria-pressed",on);
    $("hint").lastChild.textContent=on?T("photo.hint"):restHint();$("hint").style.opacity=1;
  };
  const flash=()=>{document.body.classList.remove("flash");void document.body.offsetWidth;document.body.classList.add("flash");};
  const posterFrom=async(src,focus)=>{
    const btn=$("save");if(btn.dataset.busy)return;
    btn.dataset.busy=1;btn.style.opacity=.4;
    try{
      const s=scenes[scene];
      await BramPoster.download({source:src,scene:{name:sceneName(scene),bg:s[1],ink:s[2],panel:s[4]},
        index:order.indexOf(scene)+1,total:order.length,
        word:WORD,place:CFG.place,series:CFG.series?pickL(CFG.series):undefined,focus,bank:versesFor()||undefined,
        lines:scene===7&&lines.length===NLET?lines.map((l,i)=>l[rows[i]]):null},WORD+"-"+sceneName(scene)+"-A3");
    }finally{delete btn.dataset.busy;btn.style.opacity="";}
  };
  /* focus: het tikpunt (0–1) wordt het middelpunt van de Detail-uitsnede */
  const capture=e=>{const src=snapshot();flash();setPhoto(false);posterFrom(src,e&&e.clientX!=null?[e.clientX/innerWidth,e.clientY/innerHeight]:undefined);};
  $("save").onclick=()=>{
    if(!window.BramPoster){const a=document.createElement("a");a.download=WORD+"-"+sceneName(scene)+".png";
      snapshot().toBlob(b=>{if(!b)return;a.href=URL.createObjectURL(b);document.body.append(a);a.click();a.remove();},"image/png");return;}
    setPhoto(!photo);
  };
  document.addEventListener("pointerdown",e=>{
    if(!photo||e.target!==art)return;
    e.stopPropagation();e.preventDefault();capture(e);
  },true);
  document.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||dialog.open||e.repeat)return;
    if(e.key==="Escape"&&photo){setPhoto(false);return;}
    if((e.key==="p"||e.key==="P")&&window.BramPoster){e.preventDefault();capture();}
  });
  document.addEventListener("keydown",event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||dialog.open||$("desk").open||event.repeat)return;
    if(scene===19&&event.key.toLowerCase()==="z"){gameInput(0);return}
    const k=event.key.toUpperCase(),hits=[...WORD].map((c,j)=>c===k?j:-1).filter(j=>j>=0);
    if(scene===19&&k==="M"){gameInput(3);return}
    /* cijfers 1…n spelen de n-de letter (handig bij dubbele letters, zoals de drie A's in RAFAELA) */
    if(/^[1-9]$/.test(k)&&Number(k)<=NLET){play(Number(k)-1);elapsed=0;}
    else if(k.length===1&&hits.length){
      /* Scheurdruk: kies de eerste letter met die naam die nog niet helemaal is afgescheurd */
      if(scene===15&&hits.length>1)play(hits.find(n=>!lab.scraps.has(n*6+5))??hits[0]);
      else{keyTurn=(keyTurn+1)%hits.length;play(hits[keyTurn]);}
      elapsed=0;
    }
    if(event.key==="ArrowLeft")choose(order[(order.indexOf(scene)+order.length-1)%order.length]);
    if(event.key==="ArrowRight")choose(order[(order.indexOf(scene)+1)%order.length]);
    if(event.target.closest("button"))return;
    if(event.key===" "){event.preventDefault();setAuto(!auto);}
    if(event.key==="Enter")remix();
    if(scene===9&&(event.key==="Backspace"||event.key==="Delete")){event.preventDefault();wipeGarden();}
  });
  art.onpointerdown=e=>{
    if(!e.isPrimary)return;
    art.setPointerCapture(e.pointerId);
    pointer.x=pointer.startX=e.clientX;pointer.y=pointer.startY=e.clientY;
    pointer.held=max(0,min(NLET-1,Math.floor(((pointer.x-cx)/size+.5)*NLET)));
    elapsed=0;
    if(scene===9&&gardenDoubleTap(e)){pointer.held=-1;return;}
    if(scene>=6)interact();
    if(scene===14&&enabled&&S)S.play("whoosh",{vel:.6,x:pointer.x/w});
    else if(scene===1){
      pointer.held=holes.findIndex(p=>abs(pointer.x-cx-p.x)<p.radius&&pointer.y-cy>p.top&&pointer.y-cy<p.y);
      if(pointer.held>=0)play(pointer.held);
      else if(enabled&&S)S.play("marimba",{note:-3,root:53,vel:.35,x:pointer.x/w});
    }else if(scene===4)play(pointer.held);
    else tone(pointer.held);
    if(scene===0)$("hint").style.opacity=0;
    pointer.angle=rotation;
  };
  art.onpointermove=e=>{
    if(!e.isPrimary)return;
    pointer.x=e.clientX;pointer.y=e.clientY;
    if(pointer.held<0)return;
    if(scene===19&&(pointer.x<cx)!==(pointer.startX<cx)){gameInput();pointer.startX=pointer.x}
    if(scene>=20)gameInput(-1,true);
    if([6,9,11,13].includes(scene)||scene===15&&lab.scraps.size<6*NLET)interact();
    if(scene===3)rotation=pointer.angle+(pointer.x-pointer.startX)/w*3+(pointer.y-pointer.startY)/h*2;
    if(scene!==0)return;
    const p=letters[pointer.held];
    p.x=size*.22*Math.tanh((pointer.x-pointer.startX)/(size*.22));
    p.y=size*.19*Math.tanh((pointer.y-pointer.startY)/(size*.19));
    p.vx=p.vy=0;
  };
  art.onlostpointercapture=()=>{
    const i=pointer.held;
    if(scene===3&&abs(pointer.x-pointer.startX)<5)rotation+=.2;
    pen=null;
    if(scene===0&&i>=0&&Math.hypot(pointer.x-pointer.startX,pointer.y-pointer.startY)<8)kick(i);
    pointer.held=-1;
  };
  art.onpointerleave=()=>{pointer.x=pointer.y=-500;};
  window.addEventListener("resize",resize);
}
async function start(){
  const need={0:["air","star","blue","ring","ball"],1:["fur"],2:["metal"],4:["jelly"],6:["day","night"],9:["garden"],10:DEEP_IMG?["deep"]:[],15:["riviera"]};
  await Promise.all([...new Set(order.flatMap(i=>need[i]||[]))].map(load));
  if(assets.air)assets.parts=cutAir();
  order.forEach(preview);
  resize();setAuto(auto);bind();bindDeck();secret();choose(order[0]);
  if(I18N){
    const relabel=()=>{
      hints=wordHints(I18N.t("exp.hints"));lines=versesFor()||lines;
      document.querySelectorAll("#channels select").forEach(sel=>[...sel.options].forEach((o,k)=>o.textContent=sounds[k]));
      document.querySelectorAll("#channels label").forEach(l=>{const t=l.firstChild;if(t&&t.nodeType===3&&/^(Volume|Echo)$/.test(t.textContent.trim()))t.textContent=L(t.textContent.trim())});
      if(typeof drawDeck==="function")drawDeck();
      const keys=document.querySelector("dialog dt");if(keys)keys.textContent=[...new Set(WORD)].join(" ")+" · 1–"+NLET;
      [...$("choices").children].forEach(b=>{const i=Number(b.dataset.index);b.title=sceneName(i);b.setAttribute("aria-label",b.title);});
      $("name").textContent=sceneName(scene);
      $("hint").lastChild.textContent=scene===8&&!enabled?T("exp.soundRings"):hints[scene];
      art.setAttribute("aria-label",hints[scene]);
      $("sound").textContent=T(enabled?"stage.sound.on":"stage.sound.off");
      document.title=WORD+" — "+T("exp.title").replace(new RegExp("^"+WORD+"\\s*"),"");
    };
    I18N.switcher($("lang"));I18N.apply();relabel();I18N.onChange(relabel);
  }
  $("choices").firstChild.setAttribute("aria-pressed",true);
  requestAnimationFrame(frame);
}
start();
