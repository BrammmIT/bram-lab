"use strict";
const I18N=window.BramI18n,T=(k,v)=>I18N?I18N.t(k,v):k;
/* Configuratie: een andere naam of selectie scènes via window.EXP_CONFIG (zie config.js).
   Zonder configuratie is dit gewoon BRAM met alle scènes. */
const CFG=window.EXP_CONFIG||{};
const WORD=String(CFG.word||"BRAM").toUpperCase(),NLET=WORD.length;
const GW=37*NLET,GC=GW/2,GU=GW+6;           // letterraster: breedte, midden, schaal (BRAM: 148, 74, 154)
const OWN=new Set(CFG.images||[]);              // beelden die de naamsite zelf levert (met het woord erin)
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
  ["Zwerm","#322537","#fff2df","birds","#f4a982"]
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const assets = {};
const letters = Array.from(WORD, () => ({x:0,y:0,vx:0,vy:0}));
const pointer = {x:-500,y:-500,held:-1};
let w,h,size,cx,cy,ratio;
let scene=10, variant=0, clock=0, elapsed=0, last=0;
let auto=!reduced, audio=null, enabled=false;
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
  if(["day","night","garden","deep"].includes(key)){assets[key]=img;return;}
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
  if(i===10){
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
  {inst:"glint",scale:"major",root:69,amb:"birds"}       // Zwerm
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
const wordHints=a=>a.map((x,i)=>CFG.hints&&CFG.hints[i]?pickL(CFG.hints[i]):String(x).replace("B → R → A → M",[...WORD].join(" → ")));
let hints=wordHints(I18N?I18N.t("exp.hints"):["Sleep de letters uit elkaar","Tik de letters aan","Houd ingedrukt voor turbo","Sleep om de drukpers te draaien","Tik om een golf te maken","Houd vast om de sterren los te laten","Sleep van dag naar nacht","Tik op een regel voor een ander vers","Tik op de ringen voor je eigen ritme","Schilder met licht","Tik voor sonar · Vind vier parels","Sleep tot de stukken samenvallen","Tik op de ramen · Zoek B → R → A → M","Teken met zestien pennen tegelijk","Houd vast en leid de zwerm"]);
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
function sprite(color,alpha){
  const c=surface(64,64),g=c.getContext("2d");
  g.globalAlpha=alpha;g.fillStyle=color;g.beginPath();g.arc(32,32,31,0,tau);g.fill();
  return c;
}
function galaxy(t,dt){
  scatter+=((pointer.held>=0?1:0)-scatter)*min(1,dt*3);
  if(!dots){
    dots=[];
    for(let y=0;y<46;y++)for(let x=0;x<GW;x++){
      const id=y*GW+x;
      if(grid[id*4+3]<120)continue;
      dots.push({gx:x-GC,gy:y-23,ph:x*.08,rr:random(id),ang:id*2.4,col:Math.floor(random(id+120)*4),core:.22+.26*random(id+400)});
    }
    sprites=COSMOS.map(c=>({glow:sprite(c,.11),core:sprite(c,.9)}));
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
    const s=sprites[d.col],cs=u*d.core;
    ctx.drawImage(s.glow,px-gs,py-gs,gs*2,gs*2);
    ctx.drawImage(s.core,px-cs,py-cs,cs*2,cs*2);
  }
  ctx.globalCompositeOperation="source-over";
}
const order=(CFG.scenes&&CFG.scenes.length?CFG.scenes:[10,11,12,13,14,6,7,8,9,0,1,2,3,4,5]).slice();
let dusk=0,manualSky=false,brush,beat=-1,notes=[],rows=[],lastRow=-1;
const versesFor=()=>CFG.verses?pickL(CFG.verses):(I18N?I18N.t("exp.verses"):null);
let lines=versesFor()||[
  ["Boven de daken","Bij de vuurtoren","Buiten de tijd","Boven Sanremo","Bij laagwater","Binnen in een schelp"],
  ["reist de maan","ruist de stad","rust de stilte","ritselt de nacht","rolt de zee","roept een merel"],
  ["als een brief","als een lied","als een geheim","als een schip","als een herinnering","als een veertje"],
  ["met de wind mee.","midden in juni.","met jouw stem.","mij tegemoet.","met gesloten ogen.","mijlenver weg."]
];
function initNew(){
  art.setAttribute("aria-label",hints[scene]);
  if(scene===8&&!enabled)$("hint").lastChild.textContent=T("exp.soundRings");
  manualSky=false;dusk=0;beat=-1;lastRow=-1;
  rows=lines.map((l,i)=>variant?Math.floor(random(variant*5+i)*l.length):0);
  notes=Array.from({length:RINGS},(_,i)=>Array.from({length:16},(_,j)=>
    variant?random(i*20+j+variant*80)>.79:[0,5,10,15][i]===j||j===(i*3+2)%16));
  brush=null;
}
function picture(img){
  const dw=min(w*1.08,max(w,h*img.width/img.height));
  const dh=max(min(h,dw*.79),dw*img.height/img.width);
  const x=-dw/2,y=(h-dh)/2-cy;
  if(dh<h){
    ctx.save();
    ctx.filter="blur(24px)";
    ctx.drawImage(img,-cx-45,-cy-45,w+90,h+90);
    ctx.restore();
  }
  ctx.drawImage(img,x,y,dw,dh);
}
function vignette(){
  const shade=ctx.createLinearGradient(0,-cy,0,h-cy);
  shade.addColorStop(0,"#031020ad");shade.addColorStop(.21,"#03102000");
  shade.addColorStop(.69,"#03102000");shade.addColorStop(1,"#010919db");
  ctx.fillStyle=shade;ctx.fillRect(-cx,-cy,w,h);
}
function riviera(t){
  if(!manualSky&&!reduced)dusk=.5-.5*cos(t*tau/10);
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
function garden(t){
  if(!brush||brush.width!==w||brush.height!==h){
    brush=surface(w,h);
    paintLight(w*.26,cy,min(w,h)*.31);
    paintLight(w*.71,cy-h*.1,min(w,h)*.29);
  }
  picture(assets.garden);
  ctx.save();ctx.globalCompositeOperation="destination-in";
  ctx.drawImage(brush,-cx,-cy);
  ctx.restore();
  ctx.save();ctx.globalCompositeOperation="destination-over";
  ctx.filter="grayscale(1) brightness(.42)";
  picture(assets.garden);ctx.restore();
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

function render(dt){
  const t=reduced?0:localTime;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle=scenes[scene][1];ctx.fillRect(0,0,w,h);
  ctx.translate(cx,cy);ctx.textAlign="left";
  if(S&&enabled){if(scene===2)S.param("engine","speed",min(1,speed));if(scene===6)S.param("riviera","dusk",dusk);}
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
  art.style.filter="hue-rotate("+((variant*79)%360)+"deg)";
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
    else{audio??=new AudioContext();audio.resume();}
    $("sound").textContent=T(enabled?"stage.sound.on":"stage.sound.off");
    $("audio").setAttribute("aria-pressed",enabled);
    if(scene===8)$("hint").lastChild.textContent=enabled?hints[8]:T("exp.soundRings");
    tone(2);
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
    $("save").setAttribute("aria-pressed",on);
    $("hint").lastChild.textContent=on?T("photo.hint"):restHint();$("hint").style.opacity=1;
  };
  const flash=()=>{document.body.classList.remove("flash");void document.body.offsetWidth;document.body.classList.add("flash");};
  const posterFrom=async src=>{
    const btn=$("save");if(btn.dataset.busy)return;
    btn.dataset.busy=1;btn.style.opacity=.4;
    try{
      const s=scenes[scene];
      await BramPoster.download({source:src,scene:{name:sceneName(scene),bg:s[1],ink:s[2],panel:s[4]},
        index:order.indexOf(scene)+1,total:order.length,
        word:WORD,place:CFG.place,series:CFG.series?pickL(CFG.series):undefined,
        lines:scene===7&&NLET===4?lines.map((l,i)=>l[rows[i]]):null},WORD+"-"+sceneName(scene)+"-A3");
    }finally{delete btn.dataset.busy;btn.style.opacity="";}
  };
  const capture=()=>{const src=snapshot();flash();setPhoto(false);posterFrom(src);};
  $("save").onclick=()=>{
    if(!window.BramPoster){const a=document.createElement("a");a.download=WORD+"-"+sceneName(scene)+".png";
      snapshot().toBlob(b=>{if(!b)return;a.href=URL.createObjectURL(b);document.body.append(a);a.click();a.remove();},"image/png");return;}
    setPhoto(!photo);
  };
  document.addEventListener("pointerdown",e=>{
    if(!photo||e.target!==art)return;
    e.stopPropagation();e.preventDefault();capture();
  },true);
  document.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||dialog.open||e.repeat)return;
    if(e.key==="Escape"&&photo){setPhoto(false);return;}
    if((e.key==="p"||e.key==="P")&&window.BramPoster){e.preventDefault();capture();}
  });
  document.addEventListener("keydown",event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||dialog.open||event.repeat)return;
    const k=event.key.toUpperCase(),hits=[...WORD].map((c,j)=>c===k?j:-1).filter(j=>j>=0);
    if(k.length===1&&hits.length){keyTurn=(keyTurn+1)%hits.length;play(hits[keyTurn]);elapsed=0;}
    if(event.key==="ArrowLeft")choose(order[(order.indexOf(scene)+order.length-1)%order.length]);
    if(event.key==="ArrowRight")choose(order[(order.indexOf(scene)+1)%order.length]);
    if(event.target.closest("button"))return;
    if(event.key===" "){event.preventDefault();setAuto(!auto);}
    if(event.key==="Enter")remix();
  });
  art.onpointerdown=e=>{
    if(!e.isPrimary)return;
    art.setPointerCapture(e.pointerId);
    pointer.x=pointer.startX=e.clientX;pointer.y=pointer.startY=e.clientY;
    pointer.held=max(0,min(NLET-1,Math.floor(((pointer.x-cx)/size+.5)*NLET)));
    elapsed=0;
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
    if([6,9,11,13].includes(scene))interact();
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
  const need={0:["air","star","blue","ring","ball"],1:["fur"],2:["metal"],4:["jelly"],6:["day","night"],9:["garden"],10:DEEP_IMG?["deep"]:[]};
  await Promise.all([...new Set(order.flatMap(i=>need[i]||[]))].map(load));
  if(assets.air)assets.parts=cutAir();
  order.forEach(preview);
  resize();setAuto(auto);bind();choose(order[0]);
  if(I18N){
    const relabel=()=>{
      hints=wordHints(I18N.t("exp.hints"));lines=versesFor()||lines;
      const keys=document.querySelector("dialog dt");if(keys)keys.textContent=[...new Set(WORD)].join(" ");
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
