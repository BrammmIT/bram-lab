/* BRAM sound — een kleine klankmotor: instrumenten, toonladders, galm en sfeergeluid.
   Alles wordt live gesynthetiseerd; een opname (bijv. van ElevenLabs) kan elk geluid vervangen.

   Gebruik:
     const S = BramSound.create();
     S.enable();                                   // synchroon in een klik/tik (browserregel, ontgrendelt ook iOS)
     S.play('pluck', {note: 2, scale: 'riviera', x: .7, vel: .9});
     S.ambient('riviera');                         // sfeerlaag, kruislings overvloeien
     S.param('riviera', 'dusk', .8);               // sfeer bijsturen (dag → nacht)
     S.samples({ 'amb:riviera': 'sounds/riviera.mp3', 'pop': 'sounds/pop.mp3' });
   Instrumenten: pluck, bell, marimba, tine, squeak, pop, drip, clack, whoosh, blip, glint, soft, sonar
   Sferen: wind, engine, press, bubbles, space, riviera, crickets, deep, train, birds, chimes
   Opties bij play: note, scale, root, x (0..1 links-rechts), vel, delay (s), pitched (opname volgt de noot) */
(function(){
const SCALES={
  major:[0,2,4,7,9,12,14,16],          // majeur pentatonisch
  minor:[0,3,5,7,10,12,15,17],         // mineur pentatonisch
  lydian:[0,2,4,6,7,9,11,12],
  dorian:[0,2,3,5,7,9,10,12],
  med:[0,1,4,5,7,8,10,12],             // Phrygisch dominant: mediterraan
  bright:[0,4,7,11,12,16,19,23]        // maj7-arpeggio
};
const hz=m=>440*Math.pow(2,(m-69)/12);
const rnd=(a,b)=>a+Math.random()*(b-a);

/* Mobiel (iOS/Safari): geluid moet synchroon in een tik of klik worden ontgrendeld.
   - één gedeelde AudioContext voor de hele pagina (iOS staat er maar een paar toe)
   - unlock(): resume() plus een stille buffer van één sample, binnen de tik
   - session(true): laat Web Audio klinken ondanks de stille modus van iOS
     (Audio Session API in Safari 16.4+, anders een stil <audio>-element als terugval)
   - een context die is onderbroken (telefoontje, app op de achtergrond) wordt bij de volgende tik hervat
   Let op: iOS telt touchend/pointerup/click/keydown als gebruikersgebaar, niet pointerdown/touchstart. */
const SILENT='data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
let shared=null,tag=null;const live=new Set();
function sharedCtx(){const C=window.AudioContext||window.webkitAudioContext;if(!shared&&C)shared=new C();return shared}
function unlock(c){
  c=c||shared;if(!c)return;
  try{c.resume&&c.resume()}catch(_){}
  try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,c.sampleRate);s.connect(c.destination);s.start(0)}catch(_){}
}
function session(on){
  try{if(navigator.audioSession){navigator.audioSession.type=on?'playback':'auto';return}}catch(_){}
  const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&'ontouchend' in document);
  if(!ios)return;
  if(on){
    if(!tag){tag=document.createElement('audio');tag.src=SILENT;tag.loop=true;tag.setAttribute('playsinline','');tag.setAttribute('x-webkit-airplay','deny')}
    const p=tag.play();p&&p.catch&&p.catch(()=>{});
  }else if(tag)tag.pause();
}
/* keep(ctx,true): deze context hoort te klinken; hervat hem bij elke volgende tik als hij stilvalt */
function keep(c,on){if(!c)return;on?live.add(c):live.delete(c)}
const wake=()=>live.forEach(c=>{if(c.state!=='running')unlock(c)});
['touchend','pointerup','click','keydown'].forEach(t=>window.addEventListener(t,wake,true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)live.forEach(c=>{try{c.resume()}catch(_){}})});

function create(){
  let ctx=null,master=null,wet=null,analyser=null,on=false;
  const bufs={},sampleUrls={},gains={},amb={name:null,node:null};

  function init(){
    if(ctx)return;
    ctx=sharedCtx();
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;
    master=ctx.createGain();master.gain.value=.8;
    analyser=ctx.createAnalyser();analyser.fftSize=1024;
    master.connect(comp).connect(analyser).connect(ctx.destination);
    // galm: gegenereerde impulsrespons (2,6 s)
    const len=Math.floor(ctx.sampleRate*2.6),ir=ctx.createBuffer(2,len,ctx.sampleRate);
    for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}
    const conv=ctx.createConvolver();conv.buffer=ir;
    wet=ctx.createGain();wet.gain.value=.32;wet.connect(conv).connect(master);
    Object.entries(sampleUrls).forEach(([k,u])=>loadSample(k,u));
  }
  async function loadSample(key,url){
    try{const r=await fetch(url);if(!r.ok)return;bufs[key]=await ctx.decodeAudioData(await r.arrayBuffer())}catch(_){}
  }
  /* uitgang per noot: links/rechts naar positie x (0..1), plus een deel naar de galm */
  function out(x=.5,rev=.3){
    const g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():null;
    if(p){p.pan.value=Math.max(-1,Math.min(1,(x-.5)*1.6));g.connect(p).connect(master)}else g.connect(master);
    const s=ctx.createGain();s.gain.value=rev;g.connect(s).connect(wet);
    return g;
  }
  function env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  function osc(type,f,t,dur,dest){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(dest);o.start(t);o.stop(t+dur+.05);return o}
  function noise(dur){
    const k='noise'+dur;if(bufs[k])return bufs[k];
    const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*dur),ctx.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return bufs[k]=b;
  }
  function noiseSrc(dur,t,dest,loop=false){const s=ctx.createBufferSource();s.buffer=noise(dur);s.loop=loop;s.connect(dest);s.start(t);if(!loop)s.stop(t+dur);return s}
  /* Karplus-Strong snaar, per toonhoogte één keer berekend */
  function string(f){
    const k='ks'+Math.round(f);if(bufs[k])return bufs[k];
    const sr=ctx.sampleRate,n=Math.floor(sr*1.8),N=Math.max(2,Math.round(sr/f)),b=ctx.createBuffer(1,n,sr),d=b.getChannelData(0),line=new Float32Array(N);
    for(let i=0;i<N;i++)line[i]=Math.random()*2-1;
    for(let i=0,p=0;i<n;i++){const nx=(p+1)%N;const v=(line[p]+line[nx])*.4985;d[i]=line[p];line[p]=v;p=nx}
    return bufs[k]=b;
  }
  function sample(key,o){
    const b=bufs[key];if(!b)return false;
    const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=o.rate||rnd(.94,1.06);
    const g=out(o.x,o.rev??.2);g.gain.value=(o.vel??.9)*(gains[key]||1);s.connect(g);s.start(ctx.currentTime+(o.delay||0));return true;
  }

  const I={
    pluck(f,t,o){const s=ctx.createBufferSource();s.buffer=string(f);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f*6;
      const g=out(o.x,.35);g.gain.value=.55*o.vel;s.connect(lp).connect(g);s.start(t)},
    soft(f,t,o){const s=ctx.createBufferSource();s.buffer=string(f);const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=f*2.2;
      const g=out(o.x,.45);g.gain.value=.7*o.vel;s.connect(lp).connect(g);s.start(t)},
    bell(f,t,o){const g=out(o.x,.55);env(g,t,.005,.22*o.vel,2.6);const c=osc('sine',f,t,2.7,g);
      const mg=ctx.createGain();mg.gain.setValueAtTime(f*2.2,t);mg.gain.exponentialRampToValueAtTime(1,t+1.8);
      const m=osc('sine',f*3.5,t,2.7,mg);mg.connect(c.frequency);m},
    marimba(f,t,o){const g=out(o.x,.25);env(g,t,.003,.4*o.vel,.55);osc('sine',f,t,.6,g);
      const g2=out(o.x,.1);env(g2,t,.002,.12*o.vel,.12);osc('sine',f*4,t,.15,g2)},
    tine(f,t,o){const g=out(o.x,.5);env(g,t,.002,.25*o.vel,1.9);osc('sine',f*2,t,2,g);
      const g2=out(o.x,.4);env(g2,t,.002,.07*o.vel,.6);osc('sine',f*2*2.76,t,.7,g2)},
    glint(f,t,o){const g=out(o.x,.7);env(g,t,.02,.12*o.vel,1.4);osc('sine',f*2,t,1.5,g);osc('sine',f*3.01,t,1.5,g)},
    squeak(f,t,o){const g=out(o.x,.15);env(g,t,.01,.16*o.vel,.22);const v=osc('triangle',f,t,.3,g);
      const up=1+(o.tension||0)*.35;v.frequency.setValueAtTime(f*.8,t);v.frequency.exponentialRampToValueAtTime(f*1.5*up,t+.12);v.frequency.exponentialRampToValueAtTime(f*1.2*up,t+.22);
      const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=rnd(18,26);lg.gain.value=f*.06;lfo.connect(lg).connect(v.frequency);lfo.start(t);lfo.stop(t+.3)},
    pop(f,t,o){const g=out(o.x,.25);env(g,t,.001,.9*o.vel,.16);const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=900;noiseSrc(.2,t,hp);hp.connect(g);
      const th=out(o.x,.1);env(th,t,.002,.6*o.vel,.12);const b=osc('sine',140,t,.15,th);b.frequency.exponentialRampToValueAtTime(45,t+.12)},
    drip(f,t,o){const g=out(o.x,.6);env(g,t,.003,.35*o.vel,.25);const v=osc('sine',f*3,t,.3,g);v.frequency.exponentialRampToValueAtTime(f*.9,t+.09)},
    clack(f,t,o){const g=out(o.x,.2);env(g,t,.001,.7*o.vel,.08);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=rnd(1800,2600);bp.Q.value=3;noiseSrc(.1,t,bp);bp.connect(g);
      const th=out(o.x,.15);env(th,t,.002,.5*o.vel,.18);const b=osc('triangle',f/2,t,.2,th);b.frequency.exponentialRampToValueAtTime(f/4,t+.15);
      const ring=out(o.x,.3);env(ring,t+.01,.002,.05*o.vel,.4);osc('square',f*2,t+.01,.45,ring)},
    whoosh(f,t,o){const g=out(o.x,.4);env(g,t,.12,.25*o.vel,.5);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.4;
      bp.frequency.setValueAtTime(300,t);bp.frequency.exponentialRampToValueAtTime(2400,t+.35);noiseSrc(.7,t,bp);bp.connect(g)},
    sonar(f,t,o){[0,.38].forEach((d,k)=>{const g=out(o.x,.75);env(g,t+d,.004,(k?.05:.2)*o.vel,1.6);const v=osc('sine',f*2,t+d,1.7,g);v.frequency.exponentialRampToValueAtTime(f*1.94,t+d+1.2)})},
    blip(f,t,o){const g=out(o.x,.1);env(g,t,.001,.12*o.vel,.09);const v=osc('square',f*2,t,.1,g);v.frequency.setValueAtTime(f*3,t+.03);v.frequency.setValueAtTime(f*1.5,t+.06)}
  };

  /* ---------- sferen: zachte, doorlopende lagen ---------- */
  function lfo(rate,depth,param,base){const l=ctx.createOscillator(),g=ctx.createGain();l.frequency.value=rate;g.gain.value=depth;l.connect(g).connect(param);if(base!==undefined)param.value=base;l.start();return l}
  const AMB={
    wind(bus){const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=.7;lfo(.07,300,bp.frequency,650);noiseSrc(4,ctx.currentTime,bp,true);const g=ctx.createGain();g.gain.value=.05;bp.connect(g).connect(bus)},
    engine(bus,h){const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=48;const o2=ctx.createOscillator();o2.type='sawtooth';o2.frequency.value=48.7;
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;const g=ctx.createGain();g.gain.value=.05;
      o.connect(lp);o2.connect(lp);lp.connect(g).connect(bus);o.start();o2.start();
      h.speed=v=>{const t=ctx.currentTime;o.frequency.setTargetAtTime(48+v*70,t,.1);o2.frequency.setTargetAtTime(48.7+v*71,t,.1);lp.frequency.setTargetAtTime(180+v*1400,t,.1);g.gain.setTargetAtTime(.05+v*.05,t,.1)}},
    press(bus,h){const g=ctx.createGain();g.gain.value=.4;g.connect(bus);let alive=true;h.stop=()=>{alive=false};
      const tick=()=>{if(!alive)return;I.clack(220,ctx.currentTime,{x:.5,vel:.12});setTimeout(tick,rnd(520,620))};tick()},
    bubbles(bus,h){let alive=true;h.stop=()=>{alive=false};const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=400;noiseSrc(4,ctx.currentTime,lp,true);
      const g=ctx.createGain();g.gain.value=.05;lp.connect(g).connect(bus);
      const b=()=>{if(!alive)return;I.drip(hz(72+Math.floor(rnd(0,12))),ctx.currentTime,{x:rnd(.2,.8),vel:.15});setTimeout(b,rnd(300,1400))};b()},
    space(bus){[55,82.5,110.3].forEach((f,i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;const g=ctx.createGain();g.gain.value=0;lfo(.05+i*.03,.012,g.gain,.015);o.connect(g).connect(bus);o.start()})},
    riviera(bus,h){
      // zee: ruis door een langzaam ademend laagdoorlaatfilter
      const lp=ctx.createBiquadFilter();lp.type='lowpass';lfo(.11,500,lp.frequency,700);noiseSrc(4,ctx.currentTime,lp,true);
      const sea=ctx.createGain();sea.gain.value=0;lfo(.11,.035,sea.gain,.05);lp.connect(sea).connect(bus);
      // cicaden (dag) en krekels (nacht)
      const cic=ctx.createGain(),cri=ctx.createGain();cic.gain.value=.02;cri.gain.value=0;cic.connect(bus);cri.connect(bus);
      const c=ctx.createOscillator();c.frequency.value=5200;const am=ctx.createGain();am.gain.value=0;lfo(38,1,am.gain,0);c.connect(am).connect(cic);c.start();
      let alive=true;h.stop=()=>{alive=false};
      const chirp=()=>{if(!alive)return;const t=ctx.currentTime;for(let k=0;k<3;k++){const g=ctx.createGain();g.connect(cri);env(g,t+k*.06,.005,.08,.04);osc('sine',4400,t+k*.06,.06,g)}setTimeout(chirp,rnd(500,900))};chirp();
      h.dusk=v=>{const t=ctx.currentTime;cic.gain.setTargetAtTime(.02*(1-v),t,.3);cri.gain.setTargetAtTime(v,t,.3)}},
    chimes(bus,h){AMB.wind(bus);let alive=true;h.stop=()=>{alive=false};
      const c=()=>{if(!alive)return;const n=Math.floor(rnd(0,6));I.tine(hz(72+SCALES.lydian[n]),ctx.currentTime,{x:rnd(.25,.75),vel:.18});setTimeout(c,rnd(1200,3400))};setTimeout(c,800)},
    deep(bus,h){const lp=ctx.createBiquadFilter();lp.type='lowpass';lfo(.06,90,lp.frequency,220);noiseSrc(4,ctx.currentTime,lp,true);
      const g=ctx.createGain();g.gain.value=.07;lp.connect(g).connect(bus);AMB.space(bus);
      let alive=true;h.stop=()=>{alive=false};const b=()=>{if(!alive)return;I.drip(hz(60+Math.floor(rnd(0,10))),ctx.currentTime,{x:rnd(.2,.8),vel:.08});setTimeout(b,rnd(900,2600))};b()},
    train(bus,h){const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=160;noiseSrc(4,ctx.currentTime,lp,true);
      const g=ctx.createGain();g.gain.value=.22;lp.connect(g).connect(bus);
      let alive=true;h.stop=()=>{alive=false};
      const clack=()=>{if(!alive)return;const t=ctx.currentTime;[0,.13].forEach(d=>{const gg=ctx.createGain();gg.connect(bus);env(gg,t+d,.002,.24,.09);const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=2;noiseSrc(.1,t+d,bp);bp.connect(gg)});setTimeout(clack,rnd(820,900))};clack()},
    birds(bus,h){AMB.wind(bus);let alive=true;h.stop=()=>{alive=false};
      const chirp=()=>{if(!alive)return;const t=ctx.currentTime,x=rnd(.1,.9),n=1+Math.floor(rnd(0,3));
        for(let k=0;k<n;k++){const g=out(x,.35);env(g,t+k*.09,.005,.05,.07);const v=osc('sine',rnd(2600,3400),t+k*.09,.09,g);v.frequency.exponentialRampToValueAtTime(rnd(3600,4400),t+k*.09+.06)}
        setTimeout(chirp,rnd(400,1500))};chirp()},
    crickets(bus,h){let alive=true;h.stop=()=>{alive=false};
      const chirp=()=>{if(!alive)return;const t=ctx.currentTime,x=rnd(.1,.9);for(let k=0;k<3;k++){const g=out(x,.4);env(g,t+k*.055,.004,.035,.035);osc('sine',rnd(4300,4700),t+k*.055,.05,g)}setTimeout(chirp,rnd(250,700))};chirp();
      AMB.wind(bus)}
  };
  function ambient(name){
    if(!ctx||!on){amb.want=name;return}
    if(amb.name===name)return;
    const old=amb.node;
    if(old){old.bus.gain.setTargetAtTime(0,ctx.currentTime,.4);setTimeout(()=>{try{old.stop&&old.stop();old.bus.disconnect()}catch(_){}},2500)}
    amb.name=name;amb.node=null;if(!name)return;
    const bus=ctx.createGain();bus.gain.value=0;bus.connect(master);bus.gain.setTargetAtTime(1,ctx.currentTime,.6);
    const h={bus};
    if(bufs['amb:'+name]){
      // opname als sfeerlaag; met een '-night'-variant schuiven dag en nacht in elkaar over (param 'dusk')
      const loop=(b,v)=>{const s=ctx.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=.06;s.loopEnd=Math.max(.1,b.duration-.06);const g=ctx.createGain();g.gain.value=v;s.connect(g).connect(bus);s.start(0,.06);return {s,g}};
      const G=.6*(gains['amb:'+name]||1),day=loop(bufs['amb:'+name],G),night=bufs['amb:'+name+'-night']?loop(bufs['amb:'+name+'-night'],0):null;
      h.stop=()=>{day.s.stop();night&&night.s.stop()};
      if(night)h.dusk=v=>{const t=ctx.currentTime;day.g.gain.setTargetAtTime(G*(1-v),t,.3);night.g.gain.setTargetAtTime(.6*v,t,.3)};
    }
    else if(AMB[name])AMB[name](bus,h);
    amb.node=h;
  }

  return {
    SCALES,
    enable(){init();session(true);unlock(ctx);keep(ctx,true);on=true;if(amb.want!==undefined){const w=amb.want;amb.want=undefined;amb.name=null;ambient(w)}return true},
    disable(){on=false;keep(ctx,false);session(false);if(amb.node){const n=amb.node;n.bus.gain.setTargetAtTime(0,ctx.currentTime,.2);setTimeout(()=>{try{n.stop&&n.stop();n.bus.disconnect()}catch(_){}},800)}amb.want=amb.name;amb.name=null;amb.node=null},
    get on(){return on},
    get context(){return ctx},
    /* huidig niveau (0..1, piek): handig voor een visuele meter */
    level(){if(!analyser)return 0;const d=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(d);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));return m},
    /* noot: index in de toonladder (mag groter dan de ladder: gaat een octaaf omhoog) */
    play(inst,o={}){
      if(!on||!ctx)return;
      o=Object.assign({note:0,root:60,scale:'major',x:.5,vel:1},o);
      o.vel*=rnd(.82,1);
      const sc=SCALES[o.scale]||SCALES.major,n=o.note,oct=Math.floor(n/sc.length);
      const semi=sc[((n%sc.length)+sc.length)%sc.length]+12*oct;
      // een opname mag meespelen in de toonladder: afspeelsnelheid volgt de noot
      if(o.pitched&&bufs[o.sample||inst])o.rate=Math.pow(2,semi/12)*rnd(.995,1.005);
      if(sample(o.sample||inst,o))return;
      const f=o.freq||hz(o.root+semi);
      (I[inst]||I.marimba)(f*rnd(.997,1.003),ctx.currentTime+.005+(o.delay||0),o);
    },
    ambient,
    param(name,key,v){if(amb.name===name&&amb.node&&amb.node[key])amb.node[key](v)},
    samples(map){Object.entries(map).forEach(([k,v])=>{const u=typeof v==='string'?v:v.url;gains[k]=typeof v==='string'?1:(v.gain||1);sampleUrls[k]=u;if(ctx)loadSample(k,u)})}
  };
}
window.BramSound={create,SCALES,shared:sharedCtx,unlock,session,keep};
})();
