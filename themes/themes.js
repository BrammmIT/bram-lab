/* Experimenten — losse werken met hun eigen code, elk in een eigen map onder /experimenten/.
   Een experiment toevoegen: map erin zetten en hieronder een regel toevoegen. */
window.EXPERIMENTS = [
  {
    id: "in-beweging",
    name: "In beweging",
    desc: "Tien werelden: BRAM als rotskust van de Riviera, een gedicht, een speeldoos, een nachttuin, ballonnen, vacht, chroom, drukpers, gelei en sterren.",
    href: "experimenten/in-beweging/",
    img: "experimenten/in-beweging/day.webp",
    cover: true,
    bg: "#102239",
    ink: "#ffffff"
  }
];

/* Thema's — één object per pagina. Nieuw thema? Maak het in het Lab, kopieer de code en plak hem hieronder.
   id: kort, kleine letters, koppeltekens (wordt het adres: /#id)
   palettes: [achtergrond, tekst, accent, extra] — de motor kiest er bij elke wissel een */
window.THEMES = [
  {
    id: "origineel",
    name: "Origineel",
    desc: "Het begin: zes modi, acht felle paletten.",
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
    desc: "Zee, citroen en zon. Rustiger tempo, zachte bewegingen.",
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
    desc: "Risografie-druk: roze, blauw, geel op wit. Snel en grafisch.",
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
