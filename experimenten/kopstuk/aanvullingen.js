/* Kopstuk — onze aanvullingen op Brams code (kop.js blijft zo dicht mogelijk bij het origineel; basis: bronnen/kopstuk-12).
   1. L(): vertaaltabel met de Nederlandse tekst als sleutel (zoals LT/L() in In beweging). {n}-variabelen worden ingevuld.
   2. Taalkeuze NL/IT/EN in de kop, terug naar de hub via het logo.
   3. Geluid via BramSound (gedeelde AudioContext, ontgrendeld in de tik: werkt op iOS).
   4. Poster: de downloadknop opent de fotomodus met naam en layoutkeuze; tik op het beeld = A3-poster (BramPoster). */
/* Per site (BRAM lab of een naamsite): woord, terug-link, portretnaam en welke scènes onze geluidslaag krijgen */
const KOP=Object.assign({word:'BRAM',home:'Terug naar BRAM lab',portrait:'Interactief portret van Bram',series:null,ks:[true,true,true]},window.KOP_SITE||{});
KOP.series=KOP.series||(KOP.word==='BRAM'?'BRAM lab · Kopstuk':KOP.word+' · Kopstuk');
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
 'Tik op het beeld voor je poster':["Tocca l'immagine per il tuo poster",'Tap the picture for your poster'],
 /* — Kopstuk 12: scènes 6–11 — */
 'Hoofdzaken':['Cose di testa','Head office'],
 'Tik driemaal op het rode wiel om stoom te maken.':['Tocca tre volte la ruota rossa per fare vapore.','Tap the red wheel three times to build steam.'],
 'Koppig':['Testardo','Headstrong'],
 'Vang alle 31 Brammen. Elke misser kost één seconde.':['Cattura tutti i 31 Bram. Ogni errore costa un secondo.','Catch all 31 Brams. Every miss costs one second.'],
 'Gezichtsbedrog':['Illusione ottica','Optical illusion'],
 'Kies een brilglas of scroll om in te zoomen.':['Scegli una lente o scorri per ingrandire.','Pick a lens or scroll to zoom in.'],
 'De kunstroof':["Il furto d'arte",'The art heist'],
 'Houd het scherm of de spatiebalk ingedrukt om te sluipen. Laat los bij geel.':['Tieni premuto lo schermo o la barra spaziatrice per avanzare di nascosto. Lascia al giallo.','Hold the screen or the space bar to sneak. Let go at yellow.'],
 'Bramzilla':['Bramzilla','Bramzilla'],
 'Tik om te slaan. Houd vast en laat los voor de brilstraal. Spaar B, R, A en M.':['Tocca per colpire. Tieni premuto e lascia per il raggio degli occhiali. Risparmia B, R, A e M.','Tap to strike. Hold and release for the glasses beam. Spare B, R, A and M.'],
 'De plastisch chirurg':['Il chirurgo plastico','The plastic surgeon'],
 'Knip langs de rode lijnen en sleep de stukken naar de krant.':['Taglia lungo le linee rosse e trascina i pezzi sul giornale.','Cut along the red lines and drag the pieces onto the newspaper.'],
 'Uitzoomen':['Riduci','Zoom out'],
 // Hoofdzaken
 'Een lift voor':['Un ascensore','A lift'],'de zeespiegel.':['per il livello del mare.','for sea level.'],
 'Een paraplu':['Un ombrello','An umbrella'],'voor vallende sterren.':['per le stelle cadenti.','for falling stars.'],
 'Een brug tussen':['Un ponte tra','A bridge between'],'maandag en vrijdag.':['lunedì e venerdì.','Monday and Friday.'],
 'Een wekker die':['Una sveglia che','An alarm clock that'],'zelf opstaat.':['si alza da sola.','gets up by itself.'],
 'Een vuurtoren':['Un faro','A lighthouse'],'voor losse gedachten.':['per pensieri sparsi.','for stray thoughts.'],
 'Een kurkentrekker':['Un cavatappi','A corkscrew'],'voor een volle agenda.':['per unʼagenda piena.','for a full diary.'],
 'Trek aan de hendel als de wijzer in het groen staat.':['Tira la leva quando la lancetta è sul verde.','Pull the lever when the needle is in the green.'],
 'Tik op de lamp om je gedachte af te drukken.':['Tocca la lampada per stampare il tuo pensiero.','Tap the lamp to print your thought.'],
 'Tik op de bon voor een nieuwe gedachte.':['Tocca lo scontrino per un nuovo pensiero.','Tap the slip for a new thought.'],
 'Net mis! Probeer opnieuw in het groen.':['Per poco! Riprova sul verde.','Just missed! Try again in the green.'],
 '✦    TIK VOOR DE VOLGENDE    ✦':['✦    TOCCA PER IL PROSSIMO    ✦','✦    TAP FOR THE NEXT ONE    ✦'],
 // Koppig
 'MIS!':['MANCATO!','MISSED!'],'Mis!':['Mancato!','Missed!'],'Joehoe!':['Ehilà!','Yoo-hoo!'],'Pak me dan!':['Prendimi!','Catch me!'],
 'Tik voor een nieuwe jacht.':['Tocca per una nuova caccia.','Tap for a new hunt.'],
 '31 GEVANGEN!':['31 PRESI!','31 CAUGHT!'],'NOG EENS':['ANCORA','AGAIN'],
 'Slaapkoppen! Tik er snel eentje aan.':['Dormiglioni! Toccane uno, presto.','Sleepyheads! Tap one, quick.'],
 'Houd je vinger stil om ze in slaap te sussen.':['Tieni fermo il dito per farli addormentare.','Keep your finger still to lull them to sleep.'],
 'Houd je muis stil om ze in slaap te sussen.':['Tieni fermo il mouse per farli addormentare.','Keep your mouse still to lull them to sleep.'],
 // Gezichtsbedrog
 'Ondersteboven':['Sottosopra','Upside down'],'De stille diepte':['Il profondo silenzio','The silent deep'],
 'Rivièra bij avond':['Riviera di sera','Riviera by night'],'De maanparade':['La parata della luna','The moon parade'],
 'Tik op de achtergrond of duik door een brilglas.':['Tocca lo sfondo o tuffati attraverso una lente.','Tap the background or dive through a lens.'],
 'Alle twaalf gevonden! Tik op een koppie voor een toegift.':['Trovate tutte e dodici! Tocca una testolina per il bis.','All twelve found! Tap a little head for an encore.'],
 'Alle drie gevonden! Reis verder via een Bram met een ster.':['Trovate tutte e tre! Prosegui con un Bram con la stella.','All three found! Travel on via a Bram with a star.'],
 'Zoek drie koppies achter de deuren. Tik op een ster om verder te reizen.':['Cerca tre testoline dietro le porte. Tocca una stella per proseguire.','Find three little heads behind the doors. Tap a star to travel on.'],
 'Zoek drie koppies in de kwallen. Tik op een ster om verder te reizen.':['Cerca tre testoline nelle meduse. Tocca una stella per proseguire.','Find three little heads in the jellyfish. Tap a star to travel on.'],
 'Zoek drie koppies in de luchtballonnen. Tik op een ster om verder te reizen.':['Cerca tre testoline nelle mongolfiere. Tocca una stella per proseguire.','Find three little heads in the hot-air balloons. Tap a star to travel on.'],
 'Zoek drie koppies op de planeten. Tik op een ster om verder te reizen.':['Cerca tre testoline sui pianeti. Tocca una stella per proseguire.','Find three little heads on the planets. Tap a star to travel on.'],
 'ALLE 12 GEVONDEN!':['TUTTE E 12 TROVATE!','ALL 12 FOUND!'],'DRIE OP EEN RIJ!':['TRE IN FILA!','THREE IN A ROW!'],
 // De kunstroof
 'BAROK':['BAROCCO','BAROQUE'],'Barok':['Barocco','Baroque'],'Japonisme':['Giapponismo','Japonisme'],'Kubisme':['Cubismo','Cubism'],'Popart':['Pop art','Pop art'],'Surrealisme':['Surrealismo','Surrealism'],'JAPONISME':['GIAPPONISMO','JAPONISME'],'KUBISME':['CUBISMO','CUBISM'],'POPART':['POP ART','POP ART'],'SURREALISME':['SURREALISMO','SURREALISM'],
 'VRIJ!':['LIBERO!','FREE!'],'BETRAPT!':['BECCATO!','CAUGHT!'],'STA STIL':['FERMO','FREEZE'],'LAAT LOS!':['LASCIA!','LET GO!'],'SLUIP →':['AVANZA →','SNEAK →'],
 'ONTSNAPT!':['FUGGITO!','ESCAPED!'],'OP HETERDAAD':['COLTO SUL FATTO','RED-HANDED'],
 'De suppoost heeft je drie keer betrapt.':['Il custode ti ha beccato tre volte.','The guard caught you three times.'],
 'Tik om opnieuw te spelen.':['Tocca per giocare ancora.','Tap to play again.'],
 'Terug naar je laatste lijst. Wacht tot hij wegkijkt.':['Torna alla tua ultima cornice. Aspetta che guardi altrove.','Back to your last frame. Wait until he looks away.'],
 'Nieuwe vermomming! Laat los voor de volgende sprong.':['Nuovo travestimento! Lascia per il prossimo salto.','New disguise! Let go for the next leap.'],
 // Bramzilla
 '▶︎  SPEEL   /   60 SEC':['▶︎  GIOCA   /   60 SEC','▶︎  PLAY   /   60 SEC'],'VERDOOFD!':['STORDITO!','STUNNED!'],
 'Tik voor een nieuwe ronde. Bewaar de voorpagina met de downloadknop.':['Tocca per un nuovo giro. Salva la prima pagina con il pulsante di download.','Tap for a new round. Save the front page with the download button.'],
 'BRAMZILLA SLAAT TOE':['BRAMZILLA COLPISCE','BRAMZILLA STRIKES'],'BRAM BLIJFT STAAN!':['BRAM RESTA IN PIEDI!','BRAM STILL STANDS!'],
 // De plastisch chirurg
 'Operatie geslaagd! Bewaar je voorpagina of tik voor een nieuwe editie.':['Operazione riuscita! Salva la tua prima pagina o tocca per una nuova edizione.','Operation successful! Save your front page or tap for a new edition.'],
 'Sleep vanaf de gele pijlen dwars over de naden om te plakken.':['Trascina dalle frecce gialle attraverso le cuciture per incollare.','Drag from the yellow arrows across the seams to tape them.'],
 'Dat stukje hoort ergens anders. Kijk naar de bril en de scheurranden.':['Quel pezzo va altrove. Guarda gli occhiali e i bordi strappati.','That piece belongs elsewhere. Look at the glasses and the torn edges.'],
 'Sleep het losse stuk naar de juiste plek op de voorpagina.':['Trascina il pezzo staccato al posto giusto sulla prima pagina.','Drag the loose piece to the right spot on the front page.'],
 'Knip over een rode stippellijn of tik op de schaar.':['Taglia lungo una linea rossa tratteggiata o tocca le forbici.','Cut along a red dotted line or tap the scissors.'],
 'De ochtend begon met een vreemd bericht uit Sanremo.':['La mattina è cominciata con una strana notizia da Sanremo.','The morning began with a strange report from Sanremo.'],
 'Wie herkent het gezicht van de man achter de bril?':["Chi riconosce il volto dell'uomo dietro gli occhiali?",'Who recognises the face of the man behind the glasses?'],
 'Van onze correspondent aan de Italiaanse kust.':['Dal nostro corrispondente sulla costa italiana.','From our correspondent on the Italian coast.'],
 'De redactie zoekt nog naar de ontbrekende helft.':['La redazione cerca ancora la metà mancante.','The newsroom is still looking for the missing half.'],
 'Twee ogen en een neus, zorgvuldig verpakt in papier.':['Due occhi e un naso, accuratamente avvolti nella carta.','Two eyes and a nose, carefully wrapped in paper.'],
 'SANREMO    •    OCHTENDEDITIE    •    N° 11':['SANREMO    •    EDIZIONE DEL MATTINO    •    N° 11','SANREMO    •    MORNING EDITION    •    N° 11'],
 'De Koppost':['Il Corriere della Testa','The Head Post'],
 /* — Kopstuk voor Rafaela — */
 'Interactief portret van Rafaela':['Ritratto interattivo di Rafaela','Interactive portrait of Rafaela'],'Terug naar RAFAELA':['Torna a RAFAELA','Back to RAFAELA'],
 'Sleep voor geluid en beweging. Tik voor een andere wereld.':['Trascina per suono e movimento. Tocca per un altro mondo.','Drag for sound and motion. Tap for another world.'],
 'Kop R → A → F → A → E → L → A. Begin bij een fout weer met R.':['Colpisci di testa R → A → F → A → E → L → A. Se sbagli, ricomincia da R.','Head R → A → F → A → E → L → A. Make a mistake? Start again at R.'],
 'Vang alle 31 portretjes. Elke misser kost één seconde.':['Cattura tutti i 31 ritrattini. Ogni errore costa un secondo.','Catch all 31 little portraits. Every miss costs one second.'],
 'Rafaelazilla':['Rafaelazilla','Rafaelazilla'],
 'Tik om te slaan. Houd vast en laat los voor de oogstraal. Spaar de zeven letters van RAFAELA.':['Tocca per colpire. Tieni premuto e lascia per il raggio degli occhi. Risparmia le sette lettere di RAFAELA.','Tap to strike. Hold and release for the eye beam. Spare the seven letters of RAFAELA.'],
 'RAFA +4   ·   RAFAELA 14 TOTAAL':['RAFA +4   ·   RAFAELA 14 TOTALE','RAFA +4   ·   RAFAELA 14 TOTAL'],
 'Alle drie gevonden! Reis verder via een portret met een ster.':['Trovati tutti e tre! Prosegui con un ritratto con la stella.','All three found! Travel on via a portrait with a star.'],
 'RAFAELAZILLA SLAAT TOE':['RAFAELAZILLA COLPISCE','RAFAELAZILLA STRIKES'],'RAFAELA BLIJFT STAAN!':['RAFAELA RESTA IN PIEDI!','RAFAELA STILL STANDS!'],
 'Dat stukje hoort ergens anders. Kijk naar de pony en de scheurranden.':['Quel pezzo va altrove. Guarda la frangia e i bordi strappati.','That piece belongs elsewhere. Look at the fringe and the torn edges.'],
 'Wie herkent het gezicht van het meisje op de foto?':['Chi riconosce il volto della ragazza nella foto?','Who recognises the face of the girl in the photo?'],
 'EEN GEZICHT IN ZES STUKKEN':['UN VOLTO IN SEI PEZZI','A FACE IN SIX PIECES'],'GESLAAGD':['RIUSCITO','SUCCESS']
};
/* teksten met getallen of letters erin: [patroon, IT, EN] ($1, $2 … = de ingevulde stukken) */
const KOP_RX=[
 [/^Tik op de lamp als de (.+) in het groene vak komt\. (\d+ \/ \d+)$/,'Tocca la lampada quando la $1 arriva nel riquadro verde. $2','Tap the lamp when the $1 reaches the green box. $2'],
 [/^Nog (\d+) × aan het rode wiel\.$/,'Ancora $1 × alla ruota rossa.','$1 more × on the red wheel.'],
 [/^Te vroeg of te laat\. Wacht op de (.+) in het groene vak\.$/,'Troppo presto o troppo tardi. Aspetta la $1 nel riquadro verde.','Too early or too late. Wait for the $1 in the green box.'],
 [/^GEDACHTE  Nº (\d+)$/,'PENSIERO  Nº $1','THOUGHT  Nº $1'],
 [/^RECORD   (.+)$/,'RECORD   $1','RECORD   $1'],
 [/^TIJD   (.+)$/,'TEMPO   $1','TIME   $1'],
 [/^(\d+) missers   ·   Beste (.+)$/,'$1 errori   ·   Migliore $2','$1 misses   ·   Best $2'],
 [/^RONDE (\d+) \/ 5(.*)$/,'GIRO $1 / 5$2','ROUND $1 / 5$2'],
 [/^(\d+ \/ \d+   ·   )LAAG (\d+)$/,'$1LIVELLO $2','$1LAYER $2'],
 [/^(\d+) \/ 3  HIER     ·     (\d+) \/ 12  TOTAAL$/,'$1 / 3  QUI     ·     $2 / 12  TOTALE','$1 / 3  HERE     ·     $2 / 12  TOTAL'],
 [/^Vier sprongen in (.+) seconden$/,'Quattro salti in $1 secondi','Four leaps in $1 seconds'],
 [/^WIJK (\d+)$/,'QUARTIERE $1','DISTRICT $1'],
 [/^(\d+) PUNTEN   ×   (.+)$/,'$1 PUNTI   ×   $2','$1 POINTS   ×   $2'],
 [/^Wijk (\d+)   •   (\d+) van (\d+) letters gered$/,'Quartiere $1   •   $2 lettere su $3 salvate','District $1   •   $2 of $3 letters saved'],
 [/^(\d+) PUNTEN   ·   OPNIEUW$/,'$1 PUNTI   ·   ANCORA','$1 POINTS   ·   AGAIN'],
 [/^(\d+ \/ \d+   ·   )(\d+) VAN 6 STUKKEN$/,'$1$2 DI 6 PEZZI','$1$2 OF 6 PIECES'],
 [/^(\d+ \/ \d+   ·   )(\d+) VAN 5 NADEN$/,'$1$2 DI 5 CUCITURE','$1$2 OF 5 SEAMS']
];
/* vertaal een getoonde tekst (exact of via patroon); onbekend blijft zoals het is */
const KX_CACHE=new Map();
function KX(s){
 const lang=window.BramI18n?BramI18n.lang:'nl';if(lang==='nl'||typeof s!=='string'||!s)return s;
 const key=lang+'|'+s;let v=KX_CACHE.get(key);if(v!==undefined)return v;
 const row=KOP_LT[s];if(row)v=lang==='it'?row[0]:row[1];
 else{v=s;for(const [rx,it,en] of KOP_RX)if(rx.test(s)){v=s.replace(rx,lang==='it'?it:en);break}}
 if(KX_CACHE.size>800)KX_CACHE.clear();KX_CACHE.set(key,v);return v;
}
/* Brams nieuwe scènes schrijven hun teksten rechtstreeks: vertalen bij het tekenen (alleen op het hoofdcanvas)
   en wanneer titel, tip of teller veranderen. Zo blijft kop.js gelijk aan Brams code (makkelijke volgende merge). */
(function(){
 const art=document.getElementById('art'),ctx=art&&art.getContext('2d');
 if(ctx)for(const m of ['fillText','strokeText','measureText']){const f=ctx[m];ctx[m]=function(s,...a){return f.call(this,KX(s),...a)}}
 const els=['title','tip','number'].map(id=>document.getElementById(id)).filter(Boolean);
 const fix=el=>{const cur=el.textContent;if(cur===el._out)return;el._nl=cur;const tr=KX(cur);el._out=tr;if(tr!==cur)el.textContent=tr};
 const mo=new MutationObserver(recs=>{for(const r of recs){const el=els.find(e=>e===r.target||e.contains(r.target));if(el)fix(el)}});
 for(const el of els)mo.observe(el,{childList:true,characterData:true,subtree:true});
 window.kopRetranslate=()=>{for(const el of els)if(el._nl&&el.textContent===el._out){const tr=KX(el._nl);el._out=tr;el.textContent=tr}};
})();
function L(nl,v){
 if(!v&&!KOP_LT[nl])return KX(nl);
 const lang=window.BramI18n?BramI18n.lang:'nl',row=KOP_LT[nl];
 let s=lang==='it'&&row?row[0]:lang==='en'&&row?row[1]:nl;
 if(v)for(const k in v)s=s.split('{'+k+'}').join(v[k]);
 return s;
}
/* vaste teksten in de pagina (aria-labels, titels, knoppen) */
function kopTexts(){
 const set=(id,attr,nl)=>{const e=document.getElementById(id);if(e)e.setAttribute(attr,L(nl))};
 set('art','aria-label',KOP.portrait);set('audio','aria-label','Geluid');
 set('save','aria-label','Bewaar als poster');set('save','title','Bewaar als poster');
 set('undo','aria-label','Laatste zet terug');set('undo','title','Laatste zet terug');
 set('prev','aria-label','Vorige scène');set('next','aria-label','Volgende scène');set('close','aria-label','Sluiten');
 set('home','aria-label',KOP.home);set('returnTrip','aria-label','Uitzoomen');set('returnTrip','title','Uitzoomen');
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
  await BramPoster.download({source:src,scene:{name:L(name),bg,ink:fg},index:idx+1,total:pages.length,word:KOP.word,
   series:KOP.series,focus:[e.clientX/innerWidth,e.clientY/innerHeight]},KOP.word+'-Kopstuk-'+L(name));
 }finally{delete btn.dataset.busy}
},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('photo'))kopPhoto(false)},true);
/* taal: kiezer in de kop; bij wisselen alle teksten opnieuw */
function kopRelabel(){
 kopTexts();if(window.kopRetranslate)kopRetranslate();
 Array.from(document.getElementById('items').children).forEach((b,i)=>b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small>'+L(pages[i][0]));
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
 if(idx<3&&!KOP.ks[idx]){if(KS.pad)ksPadStop(true);KS.prev=null;return}   // deze scène heeft al eigen geluid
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
