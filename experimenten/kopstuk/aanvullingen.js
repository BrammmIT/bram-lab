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
