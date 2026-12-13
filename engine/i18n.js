/* BRAM i18n — alle teksten op één plek, in het Nederlands, Italiaans en Engels.
   Gebruik:
     BramI18n.t('hub.exps')            → tekst in de huidige taal
     BramI18n.t('toast.saved')         → idem; {n} in de tekst wordt vervangen via t(key,{n:3})
     BramI18n.pick({nl,it,en} | 'tekst') → voor teksten die in data staan (thema's)
     BramI18n.apply()                   → vult elk element met data-i18n="sleutel"
                                          en data-i18n-attr="aria-label=sleutel,title=sleutel"
     BramI18n.switcher(element)          → zet NL · IT · EN-knoppen in het element
     BramI18n.onChange(fn)               → fn(lang) bij elke taalwissel
   Nieuwe tekst? Voeg een sleutel toe met nl, it en en. */
(function(){
const LANGS=['nl','it','en'];
const KEY='bram-lang';
function detect(){
  try{const s=localStorage.getItem(KEY);if(LANGS.includes(s))return s}catch(_){}
  const n=(navigator.languages||[navigator.language||'en']).map(x=>String(x).slice(0,2).toLowerCase());
  return n.find(x=>LANGS.includes(x))||'en';
}
let lang=detect();
const subs=[];

const D={
/* ---------- overzicht ---------- */
'hub.intro':{nl:"Een speeltuin voor bewegende typografie. Experimenten zijn losse werken; thema's zijn één motor met andere instellingen. In het Lab maak je zelf een nieuw thema.",
  it:"Un parco giochi per la tipografia in movimento. Gli esperimenti sono opere a sé; i temi sono un unico motore con impostazioni diverse. Nel Lab crei il tuo tema.",
  en:"A playground for moving type. Experiments are standalone works; themes are one engine with different settings. In the Lab you make your own theme."},
'hub.exps':{nl:'Experimenten',it:'Esperimenti',en:'Experiments'},
'hub.themes':{nl:"Thema's",it:'Temi',en:'Themes'},
'hub.themes.sub':{nl:'dezelfde motor, andere instellingen',it:'stesso motore, impostazioni diverse',en:'same engine, different settings'},
'hub.foot':{nl:'Klik, sleep en typ op elke pagina. Pijltjes wisselen van modus, spatie pauzeert.',
  it:'Clicca, trascina e digita su ogni pagina. Le frecce cambiano modalità, lo spazio mette in pausa.',
  en:'Click, drag and type on every page. Arrows switch mode, space pauses.'},
'hub.lab.title':{nl:'Maak je eigen thema',it:'Crea il tuo tema',en:'Make your own theme'},
'hub.lab.desc':{nl:'Woord, lettertype, kleuren, modi en tempo. Live bewerken, code kopiëren.',
  it:'Parola, carattere, colori, modalità e ritmo. Modifica dal vivo, copia il codice.',
  en:'Word, typeface, colours, modes and tempo. Edit live, copy the code.'},
'lang.label':{nl:'Taal',it:'Lingua',en:'Language'},

/* ---------- podium ---------- */
'stage.auto':{nl:'Auto',it:'Auto',en:'Auto'},
'stage.paused':{nl:'Pauze',it:'Pausa',en:'Paused'},
'stage.prev':{nl:'Vorige modus',it:'Modalità precedente',en:'Previous mode'},
'stage.next':{nl:'Volgende modus',it:'Modalità successiva',en:'Next mode'},
'stage.remix':{nl:'Remix',it:'Remix',en:'Remix'},
'stage.remix.title':{nl:'Nieuw kleurpalet (Enter)',it:'Nuova palette (Invio)',en:'New colour palette (Enter)'},
'stage.settings':{nl:'Instellingen',it:'Impostazioni',en:'Settings'},
'stage.sound.on':{nl:'Geluid aan',it:'Audio attivo',en:'Sound on'},
'stage.sound.off':{nl:'Geluid uit',it:'Audio spento',en:'Sound off'},
'stage.poster':{nl:'Poster',it:'Poster',en:'Poster'},
'stage.poster.title':{nl:'Maak een poster van dit moment',it:'Crea un poster di questo momento',en:'Make a poster of this moment'},
'stage.hint':{nl:'Klik of tik voor een spetter · sleep om te spelen · typ de letters · spatie pauzeert · Enter remixt · P maakt een poster',
  it:'Clicca o tocca per uno spruzzo · trascina per giocare · digita le lettere · spazio per la pausa · Invio per il remix · P crea un poster',
  en:'Click or tap for a splash · drag to play · type the letters · space pauses · Enter remixes · P makes a poster'},
'stage.canvas':{nl:'Interactief typografie-canvas',it:'Tela tipografica interattiva',en:'Interactive type canvas'},
'toast.making':{nl:'Poster wordt gemaakt…',it:'Creazione del poster…',en:'Making your poster…'},
'photo.hint':{nl:'Kies je moment: klik of tik op het beeld · Esc annuleert',it:"Scegli il momento: clicca o tocca l'immagine · Esc per annullare",en:'Pick your moment: click or tap the image · Esc cancels'},
'photo.key':{nl:'Poster van dit moment',it:'Poster di questo momento',en:'Poster of this moment'},
'toast.saved':{nl:'Poster opgeslagen',it:'Poster salvato',en:'Poster saved'},
'toast.failed':{nl:'Opslaan lukte niet',it:'Salvataggio non riuscito',en:"Couldn't save"},
'mode.deeltjes':{nl:'Deeltjes',it:'Particelle',en:'Particles'},
'mode.echo':{nl:'Echo',it:'Eco',en:'Echo'},
'mode.raster':{nl:'Raster',it:'Griglia',en:'Grid'},
'mode.stuiter':{nl:'Stuiter',it:'Rimbalzo',en:'Bounce'},
'mode.glitch':{nl:'Glitch',it:'Glitch',en:'Glitch'},
'mode.confetti':{nl:'Confetti',it:'Coriandoli',en:'Confetti'},
'mode.metamorfose':{nl:'Metamorfose',it:'Metamorfosi',en:'Metamorphosis'},
'mode.spatiering':{nl:'Spatiëring',it:'Spaziatura',en:'Spacing'},
'era.fraktur':{nl:'Fraktur',it:'Fraktur',en:'Blackletter'},
'era.garalde':{nl:'Garalde',it:'Garalda',en:'Garalde'},
'era.didone':{nl:'Didone',it:'Didone',en:'Didone'},
'era.script':{nl:'Script',it:'Corsivo',en:'Script'},
'era.grotesk':{nl:'Grotesk',it:'Grottesco',en:'Grotesque'},
'meta.hint':{nl:'Sleep door de tijd · klik voor het volgende tijdperk',it:"Trascina nel tempo · clicca per l'epoca successiva",en:'Drag through time · click for the next era'},
'kern.balanced':{nl:'in balans',it:'in equilibrio',en:'balanced'},
'kern.balance':{nl:'optische balans',it:'equilibrio ottico',en:'optical balance'},
'kern.hint':{nl:'Sleep een letter · klik ernaast: optisch spatiëren',it:'Trascina una lettera · clicca accanto: spaziatura ottica',en:'Drag a letter · click beside it: optical spacing'},

/* ---------- lab ---------- */
'lab.intro':{nl:'Alles wat je hier verandert zie je meteen. Bevalt het? Kopieer de thema-code.',
  it:'Ogni modifica si vede subito. Ti piace? Copia il codice del tema.',
  en:'Every change shows instantly. Like it? Copy the theme code.'},
'lab.word':{nl:'Woord',it:'Parola',en:'Word'},
'lab.font':{nl:'Lettertype',it:'Carattere',en:'Typeface'},
'lab.palettes':{nl:'Paletten',it:'Palette',en:'Palettes'},
'lab.palettes.sub':{nl:'achtergrond · tekst · accent · extra',it:'sfondo · testo · accento · extra',en:'background · text · accent · extra'},
'lab.addpal':{nl:'+ Palet',it:'+ Palette',en:'+ Palette'},
'lab.rndpal':{nl:'Willekeurig palet',it:'Palette casuale',en:'Random palette'},
'lab.modes':{nl:'Modi',it:'Modalità',en:'Modes'},
'lab.tempo':{nl:'Tempo: {n} s per modus',it:'Ritmo: {n} s per modalità',en:'Tempo: {n} s per mode'},
'lab.code':{nl:'Thema-code',it:'Codice del tema',en:'Theme code'},
'lab.copy':{nl:'Kopieer code',it:'Copia codice',en:'Copy code'},
'lab.reset':{nl:'Opnieuw',it:'Ricomincia',en:'Start over'},
'lab.copied':{nl:'Gekopieerd',it:'Copiato',en:'Copied'},
'lab.selected':{nl:'Geselecteerd, druk Ctrl/Cmd+C',it:'Selezionato, premi Ctrl/Cmd+C',en:'Selected, press Ctrl/Cmd+C'},
'lab.delpal':{nl:'Palet {n} verwijderen',it:'Elimina palette {n}',en:'Remove palette {n}'},

/* ---------- experiment: In beweging ---------- */
'exp.title':{nl:'BRAM in beweging',it:'BRAM in movimento',en:'BRAM in motion'},
'exp.back':{nl:'Terug naar BRAM lab',it:'Torna a BRAM lab',en:'Back to BRAM lab'},
'exp.sound':{nl:'Geluid',it:'Audio',en:'Sound'},
'exp.full':{nl:'Volledig scherm',it:'Schermo intero',en:'Full screen'},
'exp.info':{nl:'Informatie',it:'Informazioni',en:'About'},
'exp.auto':{nl:'Automatisch wisselen',it:'Cambio automatico',en:'Auto-advance'},
'exp.scenes':{nl:'Scènes',it:'Scene',en:'Scenes'},
'exp.prev':{nl:'Vorige',it:'Precedente',en:'Previous'},
'exp.next':{nl:'Volgende',it:'Successiva',en:'Next'},
'exp.close':{nl:'Sluiten',it:'Chiudi',en:'Close'},
'exp.canvas':{nl:'BRAM. Sleep over de letters om met het materiaal te spelen.',it:'BRAM. Trascina sulle lettere per giocare con il materiale.',en:'BRAM. Drag across the letters to play with the material.'},
'exp.about':{nl:"Vind de vier parels met sonar, draai het mobiel tot je BRAM leest of tik op de ramen van de sneltrein: raak B, R, A en M in die volgorde voor een punt. Een verkeerde letter breekt de reeks, een B begint meteen een nieuwe, en met Remix zet je de teller op nul. Teken in Rozet met zestien pennen en leid in Zwerm de vogels met je hand. Laat de avond vallen boven de Riviera, dicht vier regels of componeer een melodie in de speeldoos (zet daarvoor het geluid aan). Schilder met licht in de nachttuin, prik de ballonnen lek, vang de pluizige letters, versnel door de nacht, kantel de drukpers, maak golven of laat BRAM uiteenspatten in sterren.",
  it:"Trova le quattro perle con il sonar, gira il mobile finché leggi BRAM o tocca i finestrini del rapido: colpisci B, R, A e M in quest'ordine per un punto. Una lettera sbagliata spezza la serie, una B ne inizia subito una nuova e con Remix azzeri il contatore. In Rosetta disegni con sedici penne e in Stormo guidi gli uccelli con la mano. Fai calare la sera sulla Riviera, scrivi quattro versi o componi una melodia nel carillon (attiva prima l'audio). Dipingi con la luce nel giardino notturno, fai scoppiare i palloncini, acchiappa le lettere pelose, accelera nella notte, inclina la tipografia, crea onde o fai esplodere BRAM in stelle.",
  en:"Find the four pearls with sonar, turn the mobile until you read BRAM, or tap the windows of the express: hit B, R, A and M in that order to score a point. A wrong letter breaks the run, a B starts a new one straight away, and Remix resets the counter. Draw with sixteen pens in Rosette and lead the birds with your hand in Flock. Let the evening fall over the Riviera, write four lines or compose a melody in the music box (turn the sound on first). Paint with light in the night garden, pop the balloons, catch the fluffy letters, speed through the night, tilt the press, make waves or burst BRAM into stars."},
'exp.keys.letters':{nl:'Speel met de letters',it:'Gioca con le lettere',en:'Play with the letters'},
'exp.keys.arrows':{nl:'Kies een scène',it:'Scegli una scena',en:'Choose a scene'},
'exp.keys.space':{nl:'Spatie',it:'Spazio',en:'Space'},
'exp.keys.spaceDo':{nl:'Start of stop de reeks',it:'Avvia o ferma la sequenza',en:'Start or stop the sequence'},
'exp.keys.enterDo':{nl:'Remix de compositie',it:'Remixa la composizione',en:'Remix the composition'},
'exp.about2':{nl:'Met de downloadknop maak je een poster: klik daarna op het beeld op het moment dat je wilt bewaren.',it:"Con il pulsante di download crei un poster: poi clicca sull'immagine nel momento che vuoi conservare.",en:'The download button makes a poster: then click the image at the moment you want to keep.'},
'exp.pearls.done':{nl:'BRAM · Vier parels gevonden',it:'BRAM · Quattro perle trovate',en:'BRAM · Four pearls found'},
'exp.pearls.count':{nl:'{n} / 4 · Tik op de oplichtende parels',it:'{n} / 4 · Tocca le perle che si illuminano',en:'{n} / 4 · Tap the glowing pearls'},
'exp.mobile.solved':{nl:'Precies goed · BRAM',it:'Perfetto · BRAM',en:'Spot on · BRAM'},
'exp.train.hit':{nl:'{l} geraakt · Zoek nu de {n}',it:'{l} colpita · Ora cerca la {n}',en:'{l} hit · Now find the {n}'},
'exp.caught':{nl:'{n} gevangen',it:'{n} presi',en:'{n} caught'},
'exp.soundRings':{nl:'Zet geluid aan en tik op de ringen',it:"Attiva l'audio e tocca gli anelli",en:'Turn on sound and tap the rings'},
'exp.names':{
  nl:['Lucht','Pluis','Turbo','Drukpers','Vloed','Kosmos','Riviera','Vers','Speeldoos','Nachttuin','Sonar','Mobiel','De sneltrein','Rozet','Zwerm'],
  it:['Aria','Peluche','Turbo','Tipografia','Marea','Cosmo','Riviera','Versi','Carillon','Giardino notturno','Sonar','Mobile','Il rapido','Rosetta','Stormo'],
  en:['Air','Fluff','Turbo','Press','Tide','Cosmos','Riviera','Verse','Music box','Night garden','Sonar','Mobile','The express','Rosette','Flock']},
'exp.hints':{
  nl:['Sleep de letters, of prik ze lek met drie tikken','Tik de letters aan','Houd ingedrukt voor turbo','Sleep om de drukpers te draaien','Tik om een golf te maken','Houd vast om de sterren los te laten','Sleep van dag naar nacht','Tik op een regel voor een ander vers','Tik op de ringen voor je eigen ritme','Schilder met licht','Tik voor sonar · Vind vier parels','Sleep tot de stukken samenvallen','Tik op de ramen · Zoek B → R → A → M','Teken met zestien pennen tegelijk','Houd vast en leid de zwerm'],
  it:['Trascina le lettere o bucale con tre tocchi','Tocca le lettere','Tieni premuto per il turbo','Trascina per far girare la tipografia','Tocca per creare un’onda','Tieni premuto per liberare le stelle','Trascina dal giorno alla notte','Tocca un verso per cambiarlo','Tocca gli anelli per il tuo ritmo','Dipingi con la luce','Tocca per il sonar · Trova quattro perle','Trascina finché i pezzi coincidono','Tocca i finestrini · Cerca B → R → A → M','Disegna con sedici penne insieme','Tieni premuto e guida lo stormo'],
  en:['Drag the letters, or pop them with three taps','Tap the letters','Hold for turbo','Drag to turn the press','Tap to make a wave','Hold to set the stars free','Drag from day to night','Tap a line for a new verse','Tap the rings for your own rhythm','Paint with light','Tap for sonar · Find four pearls','Drag until the pieces line up','Tap the windows · Find B → R → A → M','Draw with sixteen pens at once','Hold and lead the flock']},
/* Vers: elke regel begint met B, R, A of M. Zes keuzes per regel; elke combinatie moet lezen. */
'exp.verses':{
  nl:[["Boven de daken","Bij de vuurtoren","Buiten de tijd","Boven Sanremo","Bij laagwater","Binnen in een schelp"],
      ["reist de maan","ruist de stad","rust de stilte","ritselt de nacht","rolt de zee","roept een merel"],
      ["als een brief","als een lied","als een geheim","als een schip","als een herinnering","als een veertje"],
      ["met de wind mee.","midden in juni.","met jouw stem.","mij tegemoet.","met gesloten ogen.","mijlenver weg."]],
  it:[["Bianca sui tetti","Brilla il faro","Buio sul porto","Bella Sanremo","Bassa la marea","Bagnata di sole"],
      ["ride la città","respira il mare","risuona il vento","riposa la notte","rotola l’onda","resta il silenzio"],
      ["allegra come un canto","azzurra come un segreto","attesa come una lettera","antica come una nave","accesa come un ricordo","aerea come una piuma"],
      ["mentre passa il vento.","morbida e lieve.","mano nella mano.","mai più lontana.","mentre chiudo gli occhi.","mille miglia lontano."]],
  en:[["Beyond the rooftops","By the lighthouse","Beyond all time","Below Sanremo","By low tide","Bright in a seashell"],
      ["rises the moon","roars the city","rests the silence","rustles the night","rolls the sea","rings a blackbird"],
      ["as a letter","as a song","as a secret","as a ship","as a memory","as a feather"],
      ["moving with the wind.","midway through June.","made of your voice.","meeting me halfway.","my eyes closed.","miles and miles away."]]},

/* ---------- poster ---------- */
'poster.series':{nl:'BRAM · In beweging',it:'BRAM · In movimento',en:'BRAM · In motion'},
'poster.place':{nl:'Plaats',it:'Luogo',en:'Place'},
'poster.date':{nl:'Datum',it:'Data',en:'Date'},
'poster.scene':{nl:'Scène',it:'Scena',en:'Scene'},
'poster.of':{nl:'{a} van {b}',it:'{a} di {b}',en:'{a} of {b}'},
'poster.edition':{nl:'Editie',it:'Edizione',en:'Edition'},
'poster.motion':{nl:'in beweging',it:'in movimento',en:'in motion'},
'poster.tagline':{nl:'Een experiment in bewegende letters',it:'Un esperimento di lettere in movimento',en:'An experiment in moving letters'},
'poster.verseBy':{nl:'Een vers van BRAM',it:'Una poesia di BRAM',en:'A verse by BRAM'},
'poster.detail':{nl:'Detail',it:'Dettaglio',en:'Detail'}
};

function t(key,vars){
  const e=D[key];if(!e)return key;
  let v=e[lang]!==undefined?e[lang]:e.nl;
  if(typeof v==='string'&&vars)v=v.replace(/\{(\w+)\}/g,(_,k)=>vars[k]!==undefined?vars[k]:'');
  return v;
}
function pick(v){if(v&&typeof v==='object')return v[lang]!==undefined?v[lang]:(v.nl||v.en||'');return v==null?'':String(v)}
function apply(root=document){
  document.documentElement.lang=lang;
  root.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n)});
  root.querySelectorAll('[data-i18n-attr]').forEach(el=>{
    el.dataset.i18nAttr.split(',').forEach(p=>{const [a,k]=p.split('=').map(s=>s.trim());if(a&&k)el.setAttribute(a,t(k))});
  });
  root.querySelectorAll('.bram-lang button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
}
function set(l){
  if(!LANGS.includes(l)||l===lang)return;
  lang=l;try{localStorage.setItem(KEY,l)}catch(_){}
  apply();subs.forEach(fn=>{try{fn(lang)}catch(e){console.error(e)}});
}
function switcher(el){
  if(!el)return;
  el.classList.add('bram-lang');el.setAttribute('role','group');el.setAttribute('aria-label',t('lang.label'));
  el.innerHTML=LANGS.map(l=>`<button type="button" data-lang="${l}" aria-pressed="${l===lang}">${l.toUpperCase()}</button>`).join('');
  el.addEventListener('click',e=>{const b=e.target.closest('button[data-lang]');if(b)set(b.dataset.lang)});
}
window.BramI18n={langs:LANGS,get lang(){return lang},set,t,pick,apply,switcher,onChange:fn=>subs.push(fn),add:d=>Object.assign(D,d)};
})();
