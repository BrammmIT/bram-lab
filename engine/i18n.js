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
'stage.word':{nl:'Jouw woord',it:'La tua parola',en:'Your word'},
'stage.word.ph':{nl:'Typ een naam of woord',it:'Scrivi un nome o una parola',en:'Type a name or word'},
'stage.word.done':{nl:'Klaar',it:'Fatto',en:'Done'},
'stage.word.reset':{nl:'Terug naar {w}',it:'Torna a {w}',en:'Back to {w}'},
'stage.word.link':{nl:'De link toont nu {w}: deel hem gerust',it:'Il link ora mostra {w}: condividilo pure',en:'The link now shows {w}: feel free to share it'},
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
'mode.adem':{nl:'Adem',it:'Respiro',en:'Breath'},
'adem.hint':{nl:'Adem op het glas: houd ingedrukt of blaas · schrijf met je vinger in de wasem',it:'Respira sul vetro: tieni premuto o soffia · scrivi col dito nella condensa',en:'Breathe on the glass: hold down or blow · write in the mist with your finger'},
'adem.mic':{nl:'Microfoon gebruiken',it:'Usa il microfono',en:'Use microphone'},
'adem.micOn':{nl:'microfoon aan · blaas op het glas',it:'microfono attivo · soffia sul vetro',en:'microphone on · blow on the glass'},
'adem.micNo':{nl:'Geen microfoon: houd het scherm ingedrukt om te ademen',it:'Niente microfono: tieni premuto lo schermo per respirare',en:'No microphone: hold the screen to breathe'},
'mode.kalligram':{nl:'Kalligram',it:'Calligramma',en:'Calligram'},
'mode.kantelen':{nl:'Kantelen',it:'Inclina',en:'Tilt'},
'tilt.ask':{nl:'Tik om kantelen aan te zetten',it:"Tocca per attivare l'inclinazione",en:'Tap to turn on tilting'},
'tilt.hint':{nl:'Kantel je telefoon: rol elke letter in zijn eigen kuiltje · tik: knikkers wegschieten',it:'Inclina il telefono: fai rotolare ogni lettera nella sua buca · tocca: lancia le biglie',en:'Tilt your phone: roll each letter into its own hollow · tap: flick the marbles away'},
'tilt.hintTouch':{nl:'Houd je vinger op het scherm: de tafel helt naar je vinger · tik: wegschieten',it:'Tieni il dito sullo schermo: il tavolo si inclina verso il dito · tocca: lancia',en:'Hold your finger on the screen: the table leans towards it · tap: flick away'},
'tilt.hintMouse':{nl:'Beweeg de muis: de tafel helt mee · rol elke letter in zijn kuiltje · klik: wegschieten',it:'Muovi il mouse: il tavolo si inclina · fai rotolare ogni lettera nella sua buca · clic: lancia',en:'Move the mouse: the table tilts with it · roll each letter into its hollow · click: flick away'},
'kalli.nl':{nl:'Een letter is een huis voor een klank. Ik bouw mijn naam uit woorden zoals de zee een strand bouwt uit zand: korrel voor korrel, golf na golf. De B is de berg achter de stad, de R de rots in de branding, de A het dak waaronder we schuilen als het regent, de M de meeuwen die opstijgen boven de haven. Lees langzaam. Elke regel draagt de volgende, zoals een trap die je pas ziet als je hem beklimt. Wat je van ver ziet is een naam; wat je van dichtbij leest is een landschap. Raak het aan en de woorden vliegen op als spreeuwen boven de Riviera, en vallen terug, precies waar ze horen. Zo is het ook met mensen: je kunt ze uit elkaar halen, maar ze weten de weg naar huis.',it:'Een letter is een huis voor een klank. Ik bouw mijn naam uit woorden zoals de zee een strand bouwt uit zand: korrel voor korrel, golf na golf. De B is de berg achter de stad, de R de rots in de branding, de A het dak waaronder we schuilen als het regent, de M de meeuwen die opstijgen boven de haven. Lees langzaam. Elke regel draagt de volgende, zoals een trap die je pas ziet als je hem beklimt. Wat je van ver ziet is een naam; wat je van dichtbij leest is een landschap. Raak het aan en de woorden vliegen op als spreeuwen boven de Riviera, en vallen terug, precies waar ze horen. Zo is het ook met mensen: je kunt ze uit elkaar halen, maar ze weten de weg naar huis.',en:'Een letter is een huis voor een klank. Ik bouw mijn naam uit woorden zoals de zee een strand bouwt uit zand: korrel voor korrel, golf na golf. De B is de berg achter de stad, de R de rots in de branding, de A het dak waaronder we schuilen als het regent, de M de meeuwen die opstijgen boven de haven. Lees langzaam. Elke regel draagt de volgende, zoals een trap die je pas ziet als je hem beklimt. Wat je van ver ziet is een naam; wat je van dichtbij leest is een landschap. Raak het aan en de woorden vliegen op als spreeuwen boven de Riviera, en vallen terug, precies waar ze horen. Zo is het ook met mensen: je kunt ze uit elkaar halen, maar ze weten de weg naar huis.'},
'kalli.it':{nl:'Una lettera è una casa per un suono. Costruisco il mio nome con le parole come il mare costruisce una spiaggia con la sabbia: granello dopo granello, onda dopo onda. La B è la montagna dietro la città, la R lo scoglio tra le onde, la A il tetto sotto cui ci ripariamo quando piove, la M i gabbiani che si alzano sopra il porto. Leggi piano. Ogni riga regge la successiva, come una scala che vedi solo salendo. Ciò che vedi da lontano è un nome; ciò che leggi da vicino è un paesaggio. Toccalo e le parole volano via come storni sopra la Riviera, e ricadono esattamente dove devono stare. Succede anche con le persone: puoi separarle, ma conoscono la strada di casa.',it:'Una lettera è una casa per un suono. Costruisco il mio nome con le parole come il mare costruisce una spiaggia con la sabbia: granello dopo granello, onda dopo onda. La B è la montagna dietro la città, la R lo scoglio tra le onde, la A il tetto sotto cui ci ripariamo quando piove, la M i gabbiani che si alzano sopra il porto. Leggi piano. Ogni riga regge la successiva, come una scala che vedi solo salendo. Ciò che vedi da lontano è un nome; ciò che leggi da vicino è un paesaggio. Toccalo e le parole volano via come storni sopra la Riviera, e ricadono esattamente dove devono stare. Succede anche con le persone: puoi separarle, ma conoscono la strada di casa.',en:'Una lettera è una casa per un suono. Costruisco il mio nome con le parole come il mare costruisce una spiaggia con la sabbia: granello dopo granello, onda dopo onda. La B è la montagna dietro la città, la R lo scoglio tra le onde, la A il tetto sotto cui ci ripariamo quando piove, la M i gabbiani che si alzano sopra il porto. Leggi piano. Ogni riga regge la successiva, come una scala che vedi solo salendo. Ciò che vedi da lontano è un nome; ciò che leggi da vicino è un paesaggio. Toccalo e le parole volano via come storni sopra la Riviera, e ricadono esattamente dove devono stare. Succede anche con le persone: puoi separarle, ma conoscono la strada di casa.'},
'kalli.en':{nl:'A letter is a house for a sound. I build my name from words the way the sea builds a beach from sand: grain by grain, wave after wave. The B is the mountain behind the town, the R the rock in the surf, the A the roof we shelter under when it rains, the M the gulls rising above the harbour. Read slowly. Each line carries the next, like a staircase you only see as you climb it. What you see from afar is a name; what you read up close is a landscape. Touch it and the words fly up like starlings over the Riviera, and fall back exactly where they belong. It is the same with people: you can take them apart, but they know the way home.',it:'A letter is a house for a sound. I build my name from words the way the sea builds a beach from sand: grain by grain, wave after wave. The B is the mountain behind the town, the R the rock in the surf, the A the roof we shelter under when it rains, the M the gulls rising above the harbour. Read slowly. Each line carries the next, like a staircase you only see as you climb it. What you see from afar is a name; what you read up close is a landscape. Touch it and the words fly up like starlings over the Riviera, and fall back exactly where they belong. It is the same with people: you can take them apart, but they know the way home.',en:'A letter is a house for a sound. I build my name from words the way the sea builds a beach from sand: grain by grain, wave after wave. The B is the mountain behind the town, the R the rock in the surf, the A the roof we shelter under when it rains, the M the gulls rising above the harbour. Read slowly. Each line carries the next, like a staircase you only see as you climb it. What you see from afar is a name; what you read up close is a landscape. Touch it and the words fly up like starlings over the Riviera, and fall back exactly where they belong. It is the same with people: you can take them apart, but they know the way home.'},
'kalli.hint':{nl:'Beweeg: de woorden wijken uit · houd vast: ze zwermen om je vinger · tik: het gedicht in een andere taal',it:"Muoviti: le parole si scostano · tieni premuto: sciamano intorno al dito · tocca: la poesia in un'altra lingua",en:'Move: the words step aside · hold: they swarm around your finger · tap: the poem in another language'},
'mode.zwitsers':{nl:'Zwitsers raster',it:'Griglia svizzera',en:'Swiss grid'},
'swiss.grid':{nl:'raster',it:'griglia',en:'grid'},'swiss.col':{nl:'kolom',it:'colonna',en:'column'},'swiss.gut':{nl:'goot',it:'canalino',en:'gutter'},
'swiss.c0':{nl:'Stroken',it:'Strisce',en:'Strips'},'swiss.c1':{nl:'Diagonaal',it:'Diagonale',en:'Diagonal'},'swiss.c2':{nl:'Kolommen',it:'Colonne',en:'Columns'},
'swiss.body.nl':{nl:'De Internationale Typografische Stijl ontstond in de jaren vijftig in Zwitserland: een modulair raster, een schreefloze letter, links uitgelijnd en asymmetrisch in evenwicht. Alles op deze affiche staat ergens op.',it:'De Internationale Typografische Stijl ontstond in de jaren vijftig in Zwitserland: een modulair raster, een schreefloze letter, links uitgelijnd en asymmetrisch in evenwicht. Alles op deze affiche staat ergens op.',en:'De Internationale Typografische Stijl ontstond in de jaren vijftig in Zwitserland: een modulair raster, een schreefloze letter, links uitgelijnd en asymmetrisch in evenwicht. Alles op deze affiche staat ergens op.'},
'swiss.body.it':{nl:"Lo Stile Tipografico Internazionale nasce in Svizzera negli anni Cinquanta: una griglia modulare, un carattere senza grazie, allineamento a sinistra ed equilibrio asimmetrico. Tutto su questo manifesto poggia su qualcosa.",it:"Lo Stile Tipografico Internazionale nasce in Svizzera negli anni Cinquanta: una griglia modulare, un carattere senza grazie, allineamento a sinistra ed equilibrio asimmetrico. Tutto su questo manifesto poggia su qualcosa.",en:"Lo Stile Tipografico Internazionale nasce in Svizzera negli anni Cinquanta: una griglia modulare, un carattere senza grazie, allineamento a sinistra ed equilibrio asimmetrico. Tutto su questo manifesto poggia su qualcosa."},
'swiss.body.en':{nl:'The International Typographic Style was born in Switzerland in the 1950s: a modular grid, a sans-serif typeface, flush left and asymmetrically balanced. Everything on this poster rests on something.',it:'The International Typographic Style was born in Switzerland in the 1950s: a modular grid, a sans-serif typeface, flush left and asymmetrically balanced. Everything on this poster rests on something.',en:'The International Typographic Style was born in Switzerland in the 1950s: a modular grid, a sans-serif typeface, flush left and asymmetrically balanced. Everything on this poster rests on something.'},
'swiss.hint':{nl:'Sleep een element: het klikt in het raster · tik op een lege plek voor een nieuwe compositie',it:'Trascina un elemento: si aggancia alla griglia · tocca uno spazio vuoto per una nuova composizione',en:'Drag an element: it snaps to the grid · tap an empty spot for a new composition'},
'mode.proefblad':{nl:'Proefblad',it:'Provino',en:'Specimen'},
'proef.title':{nl:'Proefblad',it:'Provino',en:'Specimen'},
'proef.weight':{nl:'gewicht',it:'peso',en:'weight'},
'proef.single':{nl:'één gewicht',it:'un solo peso',en:'single weight'},
'proef.asc':{nl:'stokhoogte',it:'ascendente',en:'ascender'},
'proef.cap':{nl:'kapitaalhoogte',it:'altezza maiuscole',en:'cap height'},
'proef.xh':{nl:'x-hoogte',it:'altezza x',en:'x-height'},
'proef.base':{nl:'basislijn',it:'linea di base',en:'baseline'},
'proef.desc':{nl:'staart',it:'discendente',en:'descender'},
'proef.asc.s':{nl:'stok',it:'asc',en:'asc'},
'proef.cap.s':{nl:'kap',it:'maiusc',en:'cap'},
'proef.xh.s':{nl:'x',it:'x',en:'x'},
'proef.base.s':{nl:'basis',it:'base',en:'base'},
'proef.desc.s':{nl:'staart',it:'disc',en:'desc'},
'proef.ghost':{nl:'vorig tijdperk',it:'epoca precedente',en:'previous era'},
'proef.side':{nl:'witruimte',it:'spazio laterale',en:'sidebearings'},
'proef.pangram':{nl:"Pa's wijze lynx bezag vroom het fikse aquaduct",it:'Quel vituperabile xenofobo zelante assaggia il whisky ed esclama alleluja',en:'The quick brown fox jumps over the lazy dog'},
'proef.hint':{nl:'Tik: volgend tijdperk · houd vast: vergelijk met het vorige · sleep over de liniaal door de tijd',it:"Tocca: epoca successiva · tieni premuto: confronta con la precedente · trascina sul righello nel tempo",en:'Tap: next era · hold: compare with the previous one · drag the ruler through time'},
'era.roman':{nl:"Romeinse kapitaal",it:"Capitale romana",en:"Roman capitals"},
'fact.roman':{nl:"De inscriptie op de Zuil van Trajanus in Rome (113 n.Chr.) is het klassieke voorbeeld van de Romeinse kapitaal. Onze hoofdletters stammen er rechtstreeks van af.",it:"L'iscrizione alla base della Colonna Traiana a Roma (113 d.C.) è il modello classico della capitale romana. Le nostre maiuscole discendono direttamente da lì.",en:"The inscription on Trajan's Column in Rome (AD 113) is the classic model of Roman capitals. Our capital letters descend directly from it."},
'era.uncial':{nl:"Unciaal",it:"Onciale",en:"Uncial"},
'fact.uncial':{nl:"Tussen de 4e en 8e eeuw schreven kopiisten hun boeken in unciaal: ronde, brede letters, met de pen geschreven. Een apart stel kleine letters bestond nog niet.",it:"Tra il IV e l'VIII secolo i copisti scrivevano i libri in onciale: lettere rotonde e larghe, tracciate con la penna. Le minuscole separate non esistevano ancora.",en:"Between the 4th and 8th centuries, scribes wrote books in uncial: round, broad, pen-made letters. A separate set of small letters did not exist yet."},
'era.gothic':{nl:"Gotisch",it:"Gotico",en:"Blackletter"},
'fact.gothic':{nl:"Rond 1455 drukte Johannes Gutenberg in Mainz zijn Bijbel met losse metalen letters, in een gotische letter naar voorbeeld van het handschrift. Wat je ziet is Fraktur, een latere Duitse vorm uit dezelfde familie.",it:"Intorno al 1455 Johannes Gutenberg stampò a Magonza la sua Bibbia con caratteri mobili in metallo, in una gotica modellata sulla scrittura a mano. Quella che vedi è la Fraktur, una forma tedesca più tarda della stessa famiglia.",en:"Around 1455 Johannes Gutenberg printed his Bible in Mainz with movable metal type, in a blackletter modelled on handwriting. What you see is Fraktur, a later German form of the same family."},
'era.italic':{nl:"Cursief",it:"Corsivo",en:"Italic"},
'fact.italic':{nl:"In 1501 bracht Aldus Manutius in Venetië boeken in zakformaat uit, gezet in de eerste cursief, gesneden door Francesco Griffo. Smalle letters betekenden meer tekst per bladzijde.",it:"Nel 1501 Aldo Manuzio pubblicò a Venezia libri in formato tascabile, composti nel primo corsivo, inciso da Francesco Griffo. Lettere strette significavano più testo per pagina.",en:"In 1501 Aldus Manutius in Venice published pocket-sized books set in the first italic, cut by Francesco Griffo. Narrow letters meant more text per page."},
'era.garalde':{nl:"Garalde",it:"Garalda",en:"Garalde"},
'fact.garalde':{nl:"Claude Garamond sneed in het Parijs van de jaren 1530 en 1540 romeinletters die eeuwenlang de maat voor boeken bleven. EB Garamond is gebaseerd op een letterproef uit 1592.",it:"Negli anni 1530 e 1540 a Parigi Claude Garamond incise caratteri romani che per secoli restarono il riferimento per i libri. EB Garamond si basa su un campionario del 1592.",en:"In 1530s and 1540s Paris, Claude Garamond cut roman types that remained the standard for books for centuries. EB Garamond is based on a specimen sheet from 1592."},
'era.transitional':{nl:"Overgangsletter",it:"Transizionale",en:"Transitional"},
'fact.transitional':{nl:"John Baskerville drukte in 1757 in Birmingham een Vergilius met scherpere contrasten, gladder papier en zwartere inkt dan iemand vóór hem. Zijn letters vormen de brug tussen oud en modern.",it:"Nel 1757 a Birmingham John Baskerville stampò un Virgilio con contrasti più netti, carta più liscia e inchiostro più nero di chiunque prima. I suoi caratteri fanno da ponte tra antico e moderno.",en:"In 1757 in Birmingham, John Baskerville printed a Virgil with sharper contrast, smoother paper and blacker ink than anyone before. His types bridge old style and modern."},
'era.didone':{nl:"Didone",it:"Didone",en:"Didone"},
'fact.didone':{nl:"Didot in Parijs en Bodoni in Parma dreven het contrast tot het uiterste: haarfijne schreven naast zware stammen. De naam Didone voegt hun beider namen samen.",it:"Didot a Parigi e Bodoni a Parma portarono il contrasto all'estremo: grazie sottilissime accanto ad aste pesanti. Il nome Didone unisce i loro due nomi.",en:"Didot in Paris and Bodoni in Parma pushed contrast to the limit: hairline serifs beside heavy stems. The name Didone combines both their names."},
'era.slab':{nl:"Egyptienne",it:"Egiziano",en:"Slab serif"},
'fact.slab':{nl:"Rond 1815 toonde Vincent Figgins in Londen letters met zware, blokvormige schreven, gemaakt om op te vallen in reclame. Ze heetten 'Egyptian', in de mode van de Egyptomanie van die tijd.",it:"Intorno al 1815 Vincent Figgins mostrò a Londra caratteri con grazie pesanti e squadrate, pensati per farsi notare nella pubblicità. Si chiamavano 'Egyptian', sull'onda dell'egittomania dell'epoca.",en:"Around 1815 Vincent Figgins in London showed types with heavy, block-like serifs, made to stand out in advertising. They were called 'Egyptian', riding the Egyptomania of the day."},
'era.woodtype':{nl:"Houtletter",it:"Caratteri in legno",en:"Wood type"},
'fact.woodtype':{nl:"Voor affiches waren loden letters te zwaar en te duur. Vanaf 1834 werden grote letters in de VS machinaal uit hout gefreesd, vaak met sierlijke, gespleten schreven.",it:"Per i manifesti i caratteri in piombo erano troppo pesanti e costosi. Dal 1834 negli Stati Uniti le lettere grandi vennero fresate a macchina nel legno, spesso con grazie decorative e biforcute.",en:"Lead type was too heavy and expensive for posters. From 1834, large letters in the US were machine-routed from wood, often with ornate, split serifs."},
'era.deco':{nl:"Art deco",it:"Art déco",en:"Art Deco"},
'fact.deco':{nl:"De grote tentoonstelling van decoratieve kunsten in Parijs in 1925 gaf art deco zijn naam. Letters werden dun, geometrisch en elegant, net als de architectuur eromheen.",it:"La grande esposizione di arti decorative di Parigi del 1925 diede il nome all'art déco. Le lettere diventarono sottili, geometriche ed eleganti, come l'architettura intorno.",en:"The great exhibition of decorative arts in Paris in 1925 gave Art Deco its name. Letters became thin, geometric and elegant, like the architecture around them."},
'era.geometric':{nl:"Geometrisch",it:"Geometrico",en:"Geometric"},
'fact.geometric':{nl:"Paul Renner bouwde Futura (1927) op uit cirkels, driehoeken en rechte lijnen: de letter van het Bauhaus-tijdperk. Jost is een vrije letter in die geest.",it:"Paul Renner costruì il Futura (1927) con cerchi, triangoli e linee rette: il carattere dell'era del Bauhaus. Jost è un carattere libero in quello spirito.",en:"Paul Renner built Futura (1927) from circles, triangles and straight lines: the typeface of the Bauhaus era. Jost is a free typeface in that spirit."},
'era.script':{nl:"Penseelschrift",it:"Pennello",en:"Brush script"},
'fact.script':{nl:"Robert E. Smith tekende in 1942 Brush Script voor American Type Founders: de handgeschilderde reclameletter werd een lettertype. Pacifico (2011) haalt die losse sfeer terug.",it:"Nel 1942 Robert E. Smith disegnò il Brush Script per l'American Type Founders: la scritta pubblicitaria dipinta a mano diventò un carattere. Pacifico (2011) ne riporta lo spirito disinvolto.",en:"In 1942 Robert E. Smith drew Brush Script for American Type Founders: the hand-painted sign letter became a typeface. Pacifico (2011) brings back that loose feel."},
'era.grotesk':{nl:"Neo-grotesk",it:"Neo-grottesco",en:"Neo-grotesque"},
'fact.grotesk':{nl:"In 1957 verschenen Univers van Adrian Frutiger en Neue Haas Grotesk, de latere Helvetica, van Max Miedinger. Neutrale schreefloze letters die de Zwitserse stijl wereldwijd maakten.",it:"Nel 1957 uscirono l'Univers di Adrian Frutiger e la Neue Haas Grotesk di Max Miedinger, poi chiamata Helvetica. Caratteri senza grazie e neutrali che resero mondiale lo stile svizzero.",en:"1957 brought Adrian Frutiger's Univers and Max Miedinger's Neue Haas Grotesk, later renamed Helvetica. Neutral sans serifs that took the Swiss style worldwide."},
'era.pixel':{nl:"Pixel",it:"Pixel",en:"Pixel"},
'fact.pixel':{nl:"De eerste Macintosh (1984) toonde letters opgebouwd uit losse pixels, ontworpen door Susan Kare. Voor het eerst kon iedereen zelf lettertypes kiezen.",it:"Il primo Macintosh (1984) mostrava lettere fatte di singoli pixel, disegnate da Susan Kare. Per la prima volta chiunque poteva scegliere i propri caratteri.",en:"The first Macintosh (1984) displayed letters built from single pixels, designed by Susan Kare. For the first time, anyone could choose their own typefaces."},
'era.variable':{nl:"Variabel",it:"Variabile",en:"Variable"},
'fact.variable':{nl:"In 2016 maakten Apple, Google, Microsoft en Adobe samen variabele lettertypes mogelijk: één bestand met vloeiend instelbare dikte, breedte en meer. Precies wat deze tijdlijn doet, maar dan binnen één letter.",it:"Nel 2016 Apple, Google, Microsoft e Adobe introdussero insieme i font variabili: un solo file con peso, larghezza e altro regolabili in modo continuo. Proprio ciò che fa questa linea del tempo, ma dentro un solo carattere.",en:"In 2016 Apple, Google, Microsoft and Adobe jointly introduced variable fonts: one file with smoothly adjustable weight, width and more. Just what this timeline does, but within a single typeface."},
'meta.shown':{nl:'Getoond in',it:'Mostrato in',en:'Shown in'},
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
'exp.about':{nl:"Vind de vier parels met sonar, draai het mobiel tot je BRAM leest of tik op de ramen van de sneltrein: raak B, R, A en M in die volgorde voor een punt. Een verkeerde letter breekt de reeks, een B begint meteen een nieuwe, en met Remix zet je de teller op nul. Teken in Rozet met zestien pennen en leid in Zwerm de vogels met je hand. Laat de avond vallen boven de Riviera, dicht vier regels of componeer een melodie in de speeldoos (zet daarvoor het geluid aan). Schilder met licht in de nachttuin (een dubbeltik of Remix maakt hem weer donker), prik de ballonnen lek, vang de pluizige letters, versnel door de nacht, kantel de drukpers, maak golven of laat BRAM uiteenspatten in sterren.",
  it:"Trova le quattro perle con il sonar, gira il mobile finché leggi BRAM o tocca i finestrini del rapido: colpisci B, R, A e M in quest'ordine per un punto. Una lettera sbagliata spezza la serie, una B ne inizia subito una nuova e con Remix azzeri il contatore. In Rosetta disegni con sedici penne e in Stormo guidi gli uccelli con la mano. Fai calare la sera sulla Riviera, scrivi quattro versi o componi una melodia nel carillon (attiva prima l'audio). Dipingi con la luce nel giardino notturno (un doppio tocco o Remix lo fa tornare buio), fai scoppiare i palloncini, acchiappa le lettere pelose, accelera nella notte, inclina la tipografia, crea onde o fai esplodere BRAM in stelle.",
  en:"Find the four pearls with sonar, turn the mobile until you read BRAM, or tap the windows of the express: hit B, R, A and M in that order to score a point. A wrong letter breaks the run, a B starts a new one straight away, and Remix resets the counter. Draw with sixteen pens in Rosette and lead the birds with your hand in Flock. Let the evening fall over the Riviera, write four lines or compose a melody in the music box (turn the sound on first). Paint with light in the night garden (a double-tap or Remix makes it dark again), pop the balloons, catch the fluffy letters, speed through the night, tilt the press, make waves or burst BRAM into stars."},
'exp.keys.letters':{nl:'Speel met de letters',it:'Gioca con le lettere',en:'Play with the letters'},
'exp.keys.arrows':{nl:'Kies een scène',it:'Scegli una scena',en:'Choose a scene'},
'exp.keys.space':{nl:'Spatie',it:'Spazio',en:'Space'},
'exp.keys.spaceDo':{nl:'Start of stop de reeks',it:'Avvia o ferma la sequenza',en:'Start or stop the sequence'},
'exp.keys.enterDo':{nl:'Remix de compositie',it:'Remixa la composizione',en:'Remix the composition'},
'exp.about2':{nl:'Met de downloadknop maak je een poster: klik daarna op het beeld op het moment dat je wilt bewaren.',it:"Con il pulsante di download crei un poster: poi clicca sull'immagine nel momento che vuoi conservare.",en:'The download button makes a poster: then click the image at the moment you want to keep.'},
'exp.pearls.done':{nl:'{w} · Alle parels gevonden',it:'{w} · Tutte le perle trovate',en:'{w} · All pearls found'},
'exp.pearls.count':{nl:'{n} / {t} · Tik op de oplichtende parels',it:'{n} / {t} · Tocca le perle che si illuminano',en:'{n} / {t} · Tap the glowing pearls'},
'exp.mobile.solved':{nl:'Precies goed · {w}',it:'Perfetto · {w}',en:'Spot on · {w}'},
'exp.train.hit':{nl:'{l} geraakt · Zoek nu de {n}',it:'{l} colpita · Ora cerca la {n}',en:'{l} hit · Now find the {n}'},
'exp.caught':{nl:'{n} gevangen',it:'{n} presi',en:'{n} caught'},
'exp.soundRings':{nl:'Zet geluid aan en tik op de ringen',it:"Attiva l'audio e tocca gli anelli",en:'Turn on sound and tap the rings'},
'exp.aboutNew':{
  nl:"Scheur in Scheurdruk de krantenletters in stroken. Bij de Kermis komen dezelfde 24 eendjes steeds terug: tik B, R, A en M in die volgorde voor een complete naam. In de Sterrenkluis draait de volgende buitenring mee; begin in het midden en zet BRAM op twaalf uur, hoe sneller hoe meer goud. Bij Festa tik je op de maat zodra de twee cirkels samenvallen: acht treffers ontgrendelen de finale, je hebt drie levens. In Kantel tik je om te lanceren en flipper je links en rechts (ook met Z en M); raak BRAM op volgorde voor een bonusknikker. Draai bij Moiré de rode schijf tot de pijlen samenvallen.",
  it:"In Strappo strappi le lettere di giornale a strisce. Al Luna park tornano sempre le stesse 24 paperelle: tocca B, R, A e M in quest'ordine per un nome completo. Nella Cassaforte stellare l'anello esterno successivo gira insieme; parti dal centro e metti BRAM a ore dodici, più sei veloce più oro ottieni. A Festa tocchi a tempo quando i due cerchi coincidono: otto colpi sbloccano il finale, hai tre vite. In Flipper tocchi per lanciare e azioni le palette a sinistra e a destra (anche con Z e M); colpisci BRAM in ordine per una biglia bonus. In Moiré ruota il disco rosso finché le frecce coincidono.",
  en:"In Tear print you rip the newspaper letters into strips. At the Funfair the same 24 ducks keep coming back: tap B, R, A and M in that order for a complete name. In the Star vault the next outer ring turns along; start in the middle and put BRAM at twelve o'clock, the faster you are the more gold you get. In Festa you tap on the beat as the two circles meet: eight hits unlock the finale, and you have three lives. In Tilt you tap to launch and flip left and right (also with Z and M); hit BRAM in order for a bonus ball. In Moiré, turn the red disc until the arrows line up."},
'exp.aboutLoop':{
  nl:"Klankgolf is een loopstation van acht tellen. Speel op de lichtsnaren of gebruik B R A M, en kies een ander spoor om verder te bouwen. Met Microfoon tel je af en neem je één lus op (gebruik een koptelefoon). In de mixer kies je tempo en instrumenten; BRAM speelt mee op basis van je noten. Bewaar een bewerkbaar .bram-project of download de hoorbare mix als WAV. De sporen blijven in dit tabblad tot je herlaadt.",
  it:"Onda sonora è una loop station di otto battute. Suona sulle corde di luce o usa B R A M, e scegli un'altra traccia per costruire oltre. Con Microfono parte il conto alla rovescia e registri un loop (usa le cuffie). Nel mixer scegli tempo e strumenti; BRAM suona con te in base alle tue note. Salva un progetto .bram modificabile o scarica il mix in WAV. Le tracce restano in questa scheda finché non ricarichi.",
  en:"Soundwave is an eight-beat loop station. Play the light strings or use B R A M, and pick another track to keep building. Microphone counts down and records one loop (use headphones). In the mixer you choose tempo and instruments; BRAM plays along based on your notes. Save an editable .bram project or download the audible mix as WAV. Tracks stay in this tab until you reload."},
'deck.label':{nl:'Loopstation',it:'Loop station',en:'Loop station'},
'deck.msg':{nl:'Speel op de snaren · Kies daarna een ander spoor',it:'Suona sulle corde · Poi scegli un’altra traccia',en:'Play the strings · Then pick another track'},
'deck.clear':{nl:'Wis spoor',it:'Cancella traccia',en:'Clear track'},
'deck.undo':{nl:'Ongedaan maken',it:'Annulla',en:'Undo'},
'deck.wav':{nl:'Download één lus als WAV',it:'Scarica un loop in WAV',en:'Download one loop as WAV'},
'deck.tempo':{nl:'Tempo',it:'Tempo',en:'Tempo'},
'deck.info':{nl:'De snaren spelen je gekozen instrument. Microfoonopnames veranderen van toonhoogte als je het tempo wijzigt.',it:'Le corde suonano lo strumento scelto. Le registrazioni al microfono cambiano intonazione se modifichi il tempo.',en:'The strings play your chosen instrument. Microphone recordings change pitch when you change the tempo.'},
'deck.save':{nl:'Project bewaren',it:'Salva progetto',en:'Save project'},
'deck.open':{nl:'Project openen',it:'Apri progetto',en:'Open project'},
'exp.names':{
  nl:['Lucht','Pluis','Turbo','Drukpers','Vloed','Kosmos','Riviera','Vers','Speeldoos','Nachttuin','Sonar','Mobiel','De sneltrein','Rozet','Zwerm','Scheurdruk','Kermis','Sterrenkluis','Festa','Kantel','Moiré','Klankgolf'],
  it:['Aria','Peluche','Turbo','Tipografia','Marea','Cosmo','Riviera','Versi','Carillon','Giardino notturno','Sonar','Mobile','Il rapido','Rosetta','Stormo','Strappo','Luna park','Cassaforte stellare','Festa','Flipper','Moiré','Onda sonora'],
  en:['Air','Fluff','Turbo','Press','Tide','Cosmos','Riviera','Verse','Music box','Night garden','Sonar','Mobile','The express','Rosette','Flock','Tear print','Funfair','Star vault','Festa','Tilt','Moiré','Soundwave']},
'exp.hints':{
  nl:['Sleep de letters, of prik ze lek met drie tikken','Tik de letters aan','Houd ingedrukt voor turbo','Sleep om de drukpers te draaien','Tik om een golf te maken','Houd vast om de sterren los te laten','Sleep van dag naar nacht','Tik op een regel voor een ander vers','Tik op de ringen voor je eigen ritme','Schilder met licht · Dubbeltik om te wissen','Tik voor sonar · Vind vier parels','Sleep tot de stukken samenvallen','Tik op de ramen · Zoek B → R → A → M','Teken met zestien pennen tegelijk','Houd vast en leid de zwerm','Sleep om het krantenpapier af te scheuren','Tik de eendjes aan in de volgorde B → R → A → M','Tik de ringen · Zet BRAM op twaalf uur','8 treffers · 3 levens · Tik op de maat','Tik om te lanceren · Flipper links en rechts','Draai de rode schijf naar 0°','Speel op de snaren · Kies daarna een ander spoor'],
  it:['Trascina le lettere o bucale con tre tocchi','Tocca le lettere','Tieni premuto per il turbo','Trascina per far girare la tipografia','Tocca per creare un’onda','Tieni premuto per liberare le stelle','Trascina dal giorno alla notte','Tocca un verso per cambiarlo','Tocca gli anelli per il tuo ritmo','Dipingi con la luce · Doppio tocco per cancellare','Tocca per il sonar · Trova quattro perle','Trascina finché i pezzi coincidono','Tocca i finestrini · Cerca B → R → A → M','Disegna con sedici penne insieme','Tieni premuto e guida lo stormo','Trascina per strappare la carta di giornale','Tocca le paperelle in ordine B → R → A → M','Tocca gli anelli · Metti BRAM a ore dodici','8 colpi · 3 vite · Tocca a tempo','Tocca per lanciare · Flipper a sinistra e a destra','Ruota il disco rosso fino a 0°','Suona sulle corde · Poi scegli un’altra traccia'],
  en:['Drag the letters, or pop them with three taps','Tap the letters','Hold for turbo','Drag to turn the press','Tap to make a wave','Hold to set the stars free','Drag from day to night','Tap a line for a new verse','Tap the rings for your own rhythm','Paint with light · Double-tap to erase','Tap for sonar · Find four pearls','Drag until the pieces line up','Tap the windows · Find B → R → A → M','Draw with sixteen pens at once','Hold and lead the flock','Drag to tear off the newspaper','Tap the ducks in the order B → R → A → M','Tap the rings · Put BRAM at twelve o’clock','8 hits · 3 lives · Tap on the beat','Tap to launch · Flip left and right','Turn the red disc to 0°','Play the strings · Then pick another track']},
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
'poster.for':{nl:'voor {n}',it:'per {n}',en:'for {n}'},
'poster.forLabel':{nl:'Voor wie is de poster?',it:'Per chi è il poster?',en:'Who is the poster for?'},
'poster.forHint':{nl:'naam (optioneel)',it:'nome (facoltativo)',en:'name (optional)'},
'poster.layoutLabel':{nl:'Layout',it:'Impaginazione',en:'Layout'},
'poster.layout.affiche':{nl:'Affiche',it:'Affiche',en:'Poster'},
'poster.layout.expo':{nl:'Tentoonstelling',it:'Mostra',en:'Exhibition'},
'poster.layout.vers':{nl:'Vers',it:'Versi',en:'Verse'},
'poster.layout.detail':{nl:'Detail',it:'Dettaglio',en:'Detail'},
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
