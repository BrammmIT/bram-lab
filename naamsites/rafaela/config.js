/* Naamsite: RAFAELA.
   Dit bestand bepaalt woord, scènes, dichtregels en teksten. De code zelf is dezelfde als op bramvandenboom.com.
   Scènenummers: 3 Drukpers · 5 Kosmos · 7 Vers · 8 Speeldoos · 10 Sonar · 11 Mobiel · 12 Sneltrein · 13 Rozet · 14 Zwerm
   Beeldscènes: 0 Lucht · 1 Pluis · 2 Turbo · 4 Vloed · 6 Riviera · 9 Nachttuin */
window.EXP_CONFIG={
  word:"RAFAELA",
  scenes:[21,19,20,15,16,17,18,10,11,12,13,14,6,7,8,9,0,1,2,3,4,5],
  /* Eigen beelden met RAFAELA erin (naamsites/rafaela/beelden, gemaakt met Magnific) */
  images:["air","fur","metal","jelly","day","night","garden","deep"],
  airCuts:[0,206,455,651,898,1088,1284,1536],
  place:"",
  /* Speurtocht, stap 1: 14× snel op het zonnetje tikken. Stap 2 zit in tijdlijn/ (2012), stap 3 in quattordici/. */
  secret:{taps:14,msg:{
    nl:"Veertien! Ga naar de Tijdlijn en zoek het jaar waarin jij begon. Kijk daar heel goed naar het jaartal.",
    it:"Quattordici! Vai alla Linea del tempo e cerca l'anno in cui sei cominciata tu. Lì guarda molto bene il numero dell'anno.",
    en:"Fourteen! Go to the Timeline and find the year you began. Look very closely at the year number there."}},
  series:{nl:"RAFAELA · In beweging",it:"RAFAELA · In movimento",en:"RAFAELA · In motion"},
  hints:{
    0:{nl:"Sleep de letters, of prik ze lek met drie tikken",it:"Trascina le lettere o falle scoppiare con tre tocchi",en:"Drag the letters, or pop them with three taps"},
    10:{nl:"Tik voor sonar · Vind zeven parels",it:"Tocca per il sonar · Trova sette perle",en:"Tap for sonar · Find seven pearls"},
    11:{nl:"Sleep tot je RAFAELA leest",it:"Trascina finché leggi RAFAELA",en:"Drag until you read RAFAELA"}
  },
  /* Acrostichon: elke regel begint met de letter van de naam. Iedere klik op een regel kiest een andere variant. */
  verses:{
    nl:[
      ["Rond middernacht","Rustig aan de kust","Ruim boven de stad","Rondom de vuurtoren","Recht onder de sterren","Rijdend door de regen"],
      ["ademt de zee","antwoordt de wind","aarzelt de maan","alle golven","al het licht","alles wordt stil"],
      ["fluisterend","fonkelend","fladderend","feestelijk","fijntjes","flonkerend zacht"],
      ["als een lied","als een vlieger","als een vuurvlieg","als een belofte","als een zeilboot","als een droom"],
      ["en een glimlach","en jouw naam","eindeloos ver","even dichtbij","elke dag opnieuw","en zachte muziek"],
      ["langs de golven","licht als een veer","lachend","luid en helder","langzaam dansend","langs alle sterren"],
      ["achter de horizon.","aan zee.","altijd bij jou.","alsof het zomer is.","al jouw dagen.","aan het eind van de dag."]
    ],
    it:[
      ["Ridendo nel vento","Ricordi di mare","Raggi di luna","Respira la sera","Rondini in volo","Riva di Liguria"],
      ["accanto alle onde","al tramonto","alta sul mare","anche stanotte","appena sveglia","attorno al faro"],
      ["fiorisce piano","fa luce il cielo","fra mille stelle","fugge una nuvola","fa festa il porto","fischia una barca"],
      ["accende una stella","aspetta l'estate","apre le ali","abbraccia la luce","ascolta il mare","alza la vela"],
      ["e canta piano","e il tuo nome","eccola qui","e tutto brilla","è già domani","e poi ancora"],
      ["leggera come piuma","lungo la costa","lenta e felice","libera nel blu","luce di giugno","là dove sei"],
      ["a casa.","al mare.","adesso.","all'alba.","ancora e ancora.","a te."]
    ],
    en:[
      ["Riding the wind","Right by the sea","Rain on the roof","Rising with the sun","Rowing past the lighthouse","Roaming the hills"],
      ["a swallow","a paper kite","a little boat","a quiet star","a firefly","a melody"],
      ["flies","floats","flickers","follows you","finds its way","flutters"],
      ["across the bay","above the town","along the coast","all night long","among the clouds","around the moon"],
      ["each day","ever so softly","easy and free","even in winter","every evening","each summer"],
      ["laughing","light as a feather","lit by the moon","like a dream","loud and bright","lifting the sails"],
      ["all the way home.","always with you.","at the end of the day.","as the sun goes down.","and on and on.","across the sea."]
    ]
  }
};
/* Teksten die specifiek over deze naam gaan. */
window.BramI18n&&BramI18n.add({
  'exp.title':{nl:'RAFAELA in beweging',it:'RAFAELA in movimento',en:'RAFAELA in motion'},
  'exp.canvas':{nl:'RAFAELA. Sleep over de letters om ermee te spelen.',it:'RAFAELA. Trascina sulle lettere per giocarci.',en:'RAFAELA. Drag across the letters to play with them.'},
  'exp.about':{
    nl:"Zeven letters, tweeëntwintig werelden. Zoek met sonar de zeven parels in de diepzee, draai het mobiel tot je RAFAELA leest of tik op de ramen van de sneltrein: raak R, A, F, A, E, L en A in die volgorde voor een punt. Een verkeerde letter breekt de reeks, een R begint meteen een nieuwe. Teken in Rozet met zestien pennen tegelijk en leid in Zwerm de vogels met je hand. Dicht in Vers je eigen gedicht van zeven regels, componeer een melodie in de speeldoos (zet daarvoor het geluid aan), laat de avond vallen boven de Riviera of schilder met licht in de nachttuin (een dubbeltik of Remix maakt hem weer donker). Prik de ballonnen lek, vang de pluizige letters, versnel door de nacht, kantel de drukpers, maak golven of laat je naam uiteenspatten in sterren.",
    it:"Sette lettere, ventidue mondi. Trova con il sonar le sette perle negli abissi, gira il mobile finché leggi RAFAELA o tocca i finestrini del rapido: colpisci R, A, F, A, E, L e A in quest'ordine per un punto. Una lettera sbagliata spezza la serie, una R ne inizia subito una nuova. Disegna nella Rosetta con sedici penne insieme e guida gli uccelli dello Stormo con la mano. Scrivi in Versi la tua poesia di sette righe, componi una melodia nel carillon (prima accendi l'audio), fai calare la sera sulla Riviera o dipingi con la luce nel giardino notturno (un doppio tocco o Remix lo fa tornare buio). Fai scoppiare i palloncini, acchiappa le lettere pelose, accelera nella notte, inclina la stampa, crea onde o fai esplodere il tuo nome in stelle.",
    en:"Seven letters, twenty-two worlds. Use sonar to find the seven pearls in the deep sea, turn the mobile until you read RAFAELA, or tap the windows of the express: hit R, A, F, A, E, L and A in that order to score a point. A wrong letter breaks the run, an R starts a new one straight away. Draw with sixteen pens at once in Rosette and lead the birds in Flock with your hand. Write your own seven-line poem in Verse, compose a melody in the music box (turn the sound on first), let the evening fall over the Riviera or paint with light in the night garden (a double-tap or Remix makes it dark again). Pop the balloons, catch the fluffy letters, speed through the night, tilt the press, make waves or burst your name into stars."
  },
  'exp.aboutNew':{
    nl:"Scheur in Scheurdruk de krantenletters in stroken. Bij de Kermis komen dezelfde 28 eendjes steeds terug: tik R, A, F, A, E, L en A in die volgorde voor een complete naam. In de Sterrenkluis draait de volgende buitenring mee; begin in het midden en zet RAFAELA op twaalf uur, hoe sneller hoe meer goud. Bij Festa tik je op de maat zodra de twee cirkels samenvallen: zeven treffers ontgrendelen de finale, je hebt drie levens. In Kantel tik je om te lanceren en flipper je links en rechts (ook met Z en M); raak RAFAELA op volgorde voor een bonusknikker. Draai bij Moiré de rode schijf tot de pijlen samenvallen.",
    it:"In Strappo strappi le lettere di giornale a strisce. Al Luna park tornano sempre le stesse 28 paperelle: tocca R, A, F, A, E, L e A in quest'ordine per un nome completo. Nella Cassaforte stellare l'anello esterno successivo gira insieme; parti dal centro e metti RAFAELA a ore dodici, più sei veloce più oro ottieni. A Festa tocchi a tempo quando i due cerchi coincidono: sette colpi sbloccano il finale, hai tre vite. In Flipper tocchi per lanciare e azioni le palette a sinistra e a destra (anche con Z e M); colpisci RAFAELA in ordine per una biglia bonus. In Moiré ruota il disco rosso finché le frecce coincidono.",
    en:"In Tear print you rip the newspaper letters into strips. At the Funfair the same 28 ducks keep coming back: tap R, A, F, A, E, L and A in that order for a complete name. In the Star vault the next outer ring turns along; start in the middle and put RAFAELA at twelve o'clock, the faster you are the more gold you get. In Festa you tap on the beat as the two circles meet: seven hits unlock the finale, and you have three lives. In Tilt you tap to launch and flip left and right (also with Z and M); hit RAFAELA in order for a bonus ball. In Moiré, turn the red disc until the arrows line up."
  },
  'exp.aboutLoop':{
    nl:"Klankgolf is een loopstation van acht tellen. Speel op de veertien lichtsnaren of gebruik de toetsen 1 tot en met 7, en kies een ander spoor om verder te bouwen. Met Microfoon tel je af en neem je één lus op (gebruik een koptelefoon). In de mixer kies je tempo en instrumenten; RAFAELA speelt mee op basis van je noten. Bewaar een bewerkbaar .rafaela-project of download de hoorbare mix als WAV. De sporen blijven in dit tabblad tot je herlaadt.",
    it:"Onda sonora è una loop station di otto battute. Suona sulle quattordici corde di luce o usa i tasti da 1 a 7, e scegli un'altra traccia per costruire oltre. Con Microfono parte il conto alla rovescia e registri un loop (usa le cuffie). Nel mixer scegli tempo e strumenti; RAFAELA suona con te in base alle tue note. Salva un progetto .rafaela modificabile o scarica il mix in WAV. Le tracce restano in questa scheda finché non ricarichi.",
    en:"Soundwave is an eight-beat loop station. Play the fourteen light strings or use keys 1 to 7, and pick another track to keep building. Microphone counts down and records one loop (use headphones). In the mixer you choose tempo and instruments; RAFAELA plays along based on your notes. Save an editable .rafaela project or download the audible mix as WAV. Tracks stay in this tab until you reload."
  },
  'exp.timeline':{nl:'Tijdlijn',it:'Linea del tempo',en:'Timeline'},
  'exp.kopstuk':{nl:'Kopstuk',it:'Kopstuk',en:'Kopstuk'},
  'exp.about2':{nl:'Met de downloadknop maak je van dit moment een poster.',it:'Con il pulsante di download trasformi questo momento in un poster.',en:'Use the download button to turn this moment into a poster.'}
});
