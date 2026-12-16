/* Experimenten — losse werken met hun eigen code, elk in een eigen map onder /experimenten/.
   Een experiment toevoegen: map erin zetten en hieronder een regel toevoegen. */
window.EXPERIMENTS = [
  {
    id: "in-beweging",
    name: { nl: "In beweging", it: "In movimento", en: "In motion" },
    desc: {
      nl: "Tweeëntwintig werelden: een loopstation, een flipperkast, een moiré, een kermis, een sterrenkluis, vuurwerk boven de haven, sonar in de diepzee, een mobiel, een sneltrein vol letters, een rozet, een zwerm, de Riviera, een gedicht, een speeldoos, een nachttuin, ballonnen en meer.",
      it: "Ventidue mondi: una loop station, un flipper, un moiré, un luna park, una cassaforte stellare, fuochi sul porto, sonar negli abissi, un mobile, un rapido pieno di lettere, una rosetta, uno stormo, la Riviera, una poesia, un carillon, un giardino notturno, palloncini e altro.",
      en: "Twenty-two worlds: a loop station, a pinball table, a moiré, a funfair, a star vault, fireworks over the harbour, sonar in the deep sea, a mobile, an express train full of letters, a rosette, a flock, the Riviera, a poem, a music box, a night garden, balloons and more."
    },
    href: "experimenten/in-beweging/",
    img: "experimenten/in-beweging/deep.webp",
    cover: true,
    bg: "#052433",
    ink: "#ffffff"
  },
  {
    id: "kopstuk",
    name: { nl: "Kopstuk", it: "Kopstuk", en: "Kopstuk" },
    desc: {
      nl: "Elf spellen met mijn kop: een vergezicht in de zonnebril, breakout tegen een kop van zand, een schuifpuzzel, een koor van vier hoofden, een gedachtenfabriek, een kunstroof, Bramzilla in Sanremo, een krant om weer heel te plakken en meer.",
      it: "Undici giochi con la mia testa: un panorama negli occhiali da sole, breakout contro una testa di sabbia, un puzzle scorrevole, un coro di quattro teste, una fabbrica di pensieri, un furto d'arte, Bramzilla a Sanremo, un giornale da rincollare e altro ancora.",
      en: "Eleven games with my head: a vista in the sunglasses, breakout against a head of sand, a sliding puzzle, a choir of four heads, a thought factory, an art heist, Bramzilla in Sanremo, a newspaper to tape back together and more."
    },
    href: "experimenten/kopstuk/",
    img: "experimenten/kopstuk/cover.webp",
    cover: true,
    bg: "#ff532b",
    ink: "#151319"
  }
];

/* Thema's — één object per pagina. Nieuw thema? Maak het in het Lab, kopieer de code en plak hem hieronder.
   id: kort, kleine letters, koppeltekens (wordt het adres: /#id)
   name en desc: gewone tekst, of { nl, it, en } voor alle drie de talen
   palettes: [achtergrond, tekst, accent, extra] — de motor kiest er bij elke wissel een */
window.THEMES = [
  {
    id: "kantelen",
    name: { nl: "Kantelen", it: "Inclina", en: "Tilt" },
    desc: {
      nl: "Mijn letters als knikkers op een tafel. Kantel je telefoon (of beweeg de muis) en rol elke letter in zijn eigen kuiltje. Staat de naam, dan zie je je tijd.",
      it: "Le mie lettere come biglie su un tavolo. Inclina il telefono (o muovi il mouse) e fai rotolare ogni lettera nella sua buca. Quando il nome è completo, vedi il tuo tempo.",
      en: "My letters as marbles on a table. Tilt your phone (or move the mouse) and roll each letter into its own hollow. Once the name stands, you see your time."
    },
    word: "BRAM",
    font: "Alfa Slab One",
    duration: 120,
    modes: ["kantelen"],
    palettes: [
      ["#1f5c43", "#f3ecd8", "#e8b23a", "#d2462f"],
      ["#f1ebe0", "#1b1b1f", "#2f5bd0", "#e4572e"],
      ["#101218", "#eae6dc", "#ff5c8a", "#4fd1c5"]
    ]
  },
  {
    id: "kalligram",
    name: { nl: "Kalligram", it: "Calligramma", en: "Calligram" },
    desc: {
      nl: "Naar Apollinaire: mijn naam gebouwd uit honderden woorden van een gedicht. Ze landen als een zwerm, wijken voor je uit en zwermen rond je vinger. Tik voor een andere taal.",
      it: "Da Apollinaire: il mio nome fatto di centinaia di parole di una poesia. Atterrano come uno stormo, si scostano al tuo passaggio e sciamano intorno al dito. Tocca per un'altra lingua.",
      en: "After Apollinaire: my name built from hundreds of words of a poem. They land like a flock, step aside for you and swarm around your finger. Tap for another language."
    },
    word: "BRAM",
    font: "EB Garamond",
    duration: 90,
    modes: ["kalligram"],
    palettes: [
      ["#f3ede1", "#2a2420", "#b5482a", "#6b7f5e"],
      ["#14171f", "#e9e3d6", "#e3b45a", "#7aa7c7"],
      ["#e8eef0", "#1d2b38", "#c2452d", "#3a7d6b"]
    ]
  },
  {
    id: "zwitsers",
    name: { nl: "Zwitsers raster", it: "Griglia svizzera", en: "Swiss grid" },
    desc: {
      nl: "Een levende affiche in Zwitserse stijl: stroken springen op de maat door een modulair raster, ringen à la musica viva, tekst in drie talen. Sleep en alles klikt vast.",
      it: "Un manifesto vivo in stile svizzero: strisce che saltano a tempo in una griglia modulare, cerchi alla musica viva, testo in tre lingue. Trascina e tutto si aggancia.",
      en: "A living poster in Swiss style: strips hop to the beat through a modular grid, rings à la musica viva, text in three languages. Drag and everything snaps."
    },
    word: "BRAM",
    font: "Inter",
    duration: 90,
    modes: ["zwitsers"],
    palettes: [
      ["#f2efe8", "#111111", "#e3221c", "#1f4fd1"],
      ["#e3221c", "#111111", "#f2efe8", "#ffd400"],
      ["#111111", "#f2efe8", "#ff5a1f", "#2f6bff"],
      ["#1f4fd1", "#f2efe8", "#ffd400", "#111111"]
    ]
  },
  {
    id: "proefblad",
    name: { nl: "Proefblad", it: "Provino", en: "Specimen" },
    desc: {
      nl: "Een levend letterproefblad door 2000 jaar letters: hulplijnen, maten in em, tekenset en waterval. Tik verder, beweeg voor het gewicht.",
      it: "Un provino vivo attraverso 2000 anni di lettere: linee guida, misure in em, set di caratteri e cascata. Tocca per andare avanti, muoviti per il peso.",
      en: "A living type specimen through 2000 years of letters: guides, em measurements, character set and waterfall. Tap onwards, move for the weight."
    },
    word: "BRAM",
    font: "Space Grotesk",
    duration: 90,
    modes: ["proefblad"],
    palettes: [
      ["#f4f0e6", "#161616", "#e04a2f", "#2b59c3"],
      ["#121212", "#efe9dc", "#ffb347", "#6ec1ff"],
      ["#e9eef5", "#0f1b33", "#d6336c", "#1c7c54"]
    ]
  },
  {
    id: "adem",
    name: { nl: "Adem", it: "Respiro", en: "Breath" },
    desc: {
      nl: "Adem op het glas en er verschijnt wat iemand er eerder op schreef. Schrijf zelf in de wasem: het komt terug bij je volgende adem.",
      it: "Respira sul vetro e appare ciò che qualcuno vi aveva scritto. Scrivi anche tu nella condensa: tornerà al prossimo respiro.",
      en: "Breathe on the glass and what someone wrote on it appears. Write in the mist yourself: it returns with your next breath."
    },
    word: "BRAM",
    font: "Pacifico",
    duration: 90,
    modes: ["adem"],
    palettes: [
      ["#0e1a24", "#e8eef2", "#ffb35c", "#6fc3ff"],
      ["#1d1430", "#f3e9ff", "#ff7aa8", "#ffd36b"],
      ["#0f2420", "#e6f2ee", "#7fe0b8", "#ffc46b"]
    ]
  },
  {
    id: "metamorfose",
    name: { nl: "Metamorfose", it: "Metamorfosi", en: "Metamorphosis" },
    desc: {
      nl: "Reis door negentien eeuwen letters: van de Romeinse kapitaal tot de variabele letter. Bij elk tijdperk een weetje.",
      it: "Un viaggio in diciannove secoli di lettere: dalla capitale romana al font variabile. Per ogni epoca una curiosità.",
      en: "Travel through nineteen centuries of letters, from Roman capitals to variable fonts. A short story for every era."
    },
    word: "BRAM",
    font: "Playfair Display",
    weight: 700,
    duration: 60,
    modes: ["metamorfose"],
    palettes: [
      ["#f3eee4", "#141210", "#d42a1f", "#1590b8"],
      ["#141210", "#f3eee4", "#ff5a36", "#5ec8e5"],
      ["#1d2b53", "#f3eee4", "#ffc24b", "#8fd3ff"]
    ]
  },
  {
    id: "spatiering",
    name: { nl: "Spatiëring", it: "Spaziatura", en: "Spacing" },
    desc: {
      nl: "Spatieer zelf zoals een letterontwerper. De motor meet de witruimte tussen elk letterpaar en zegt wanneer het optisch klopt.",
      it: "Spazia le lettere come un type designer. Il motore misura lo spazio bianco tra ogni coppia e ti dice quando è otticamente giusto.",
      en: "Space letters like a type designer. The engine measures the white space between each pair and tells you when it is optically right."
    },
    word: "BRAM",
    font: "Playfair Display",
    weight: 700,
    duration: 60,
    modes: ["spatiering"],
    palettes: [
      ["#1d2b53", "#f3eee4", "#ffc24b", "#8fd3ff"],
      ["#f3eee4", "#141210", "#d42a1f", "#1590b8"],
      ["#141210", "#f3eee4", "#ff5a36", "#5ec8e5"]
    ]
  },
  {
    id: "origineel",
    name: { nl: "Origineel", it: "Originale", en: "Original" },
    desc: { nl: "Het begin: zes modi, acht felle paletten.", it: "L'inizio: sei modalità, otto palette accese.", en: "Where it began: six modes, eight bold palettes." },
    word: "BRAM",
    font: "Anton",
    duration: 8,
    modes: ["deeltjes", "echo", "raster", "stuiter", "glitch", "confetti"],
    palettes: [
      ["#ff3b1f", "#fff4e0", "#1a1aff", "#ffd400"],
      ["#0d0d0d", "#ff2e88", "#00f0ff", "#f7ff00"],
      ["#1a1aff", "#ffffff", "#ff5ad1", "#b6ff00"],
      ["#ffd400", "#111111", "#ff3b1f", "#1a1aff"],
      ["#ff7a00", "#140a00", "#ffffff", "#5b2bff"],
      ["#ffffff", "#0b0b0b", "#ff2e2e", "#2b59ff"],
      ["#7b2bff", "#ffffff", "#ffe600", "#00f5c4"],
      ["#00e0c6", "#0b0b0b", "#ff2e88", "#ffffff"]
    ]
  },
  {
    id: "riviera",
    name: "Riviera",
    desc: { nl: "Zee, citroen en zon. Rustiger tempo, zachte bewegingen.", it: "Mare, limoni e sole. Ritmo più calmo, movimenti morbidi.", en: "Sea, lemons and sun. Slower tempo, gentle motion." },
    word: "BRAM",
    font: "Abril Fatface",
    duration: 11,
    modes: ["echo", "deeltjes", "stuiter"],
    palettes: [
      ["#0047ab", "#ffffff", "#ffe14d", "#ff6f59"],
      ["#ffe14d", "#0b2a5b", "#0091d5", "#ff6f59"],
      ["#00a3c4", "#ffffff", "#0b2a5b", "#ffe14d"],
      ["#ff6f59", "#ffffff", "#0b2a5b", "#ffe14d"]
    ]
  },
  {
    id: "riso",
    name: "Riso",
    desc: { nl: "Risografie-druk: roze, blauw, geel op wit. Snel en grafisch.", it: "Stampa risograph: rosa, blu, giallo su bianco. Veloce e grafica.", en: "Risograph print: pink, blue, yellow on white. Fast and graphic." },
    word: "BRAM",
    font: "Rubik Mono One",
    duration: 5,
    modes: ["raster", "glitch", "confetti"],
    palettes: [
      ["#ffffff", "#ff48b0", "#0078bf", "#ffe800"],
      ["#ff48b0", "#ffffff", "#0078bf", "#ffe800"],
      ["#0078bf", "#ffe800", "#ff48b0", "#ffffff"]
    ]
  }
];
