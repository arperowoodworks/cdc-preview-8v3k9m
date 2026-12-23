/* Campeón de Campeones · XV Aniversario — Prototype Data (SAMPLE / DEMO) */
window.CDC_DATA = {
  event: {
    name: "Campeón de Campeones · XV Aniversario",
    organizer: "Promociones Arpero",
    venue: "Lienzo Charro Los Pinos · Alvarado, TX",
    dates: "27–29 nov 2026",
    igHandle: "@promociones_arpero",
    igUrl: "https://www.instagram.com/promociones_arpero/"
  },

  divisions: [
    "AAA+",
    "AAA",
    "AA",
    "40+ Veteranos",
    "Juvenil 11",
    "Juvenil 12",
    "Juvenil 13-14",
    "Juvenil 15-16",
    "Juvenil 17-18"
  ],

  /* Official FMCH Reglamento 2024–2028 Cap. XIV "Del Coleadero" */
  scoring: {
    baseFalls: [
      { id: "rd", label: "Redonda Derecha", en: "Right Full Roll", pts: 12 },
      { id: "md", label: "Media Derecha", en: "Right Half Roll", pts: 10 },
      { id: "sld", label: "Sobre Lomo Derecha", en: "Over Back (Right)", pts: 10 },
      { id: "rc", label: "Redonda Contraria", en: "Left Full Roll", pts: 8 },
      { id: "mc", label: "Media Contraria / Panzazo / Sentón / Molinete", en: "Left Half / Belly / Sit / Spin", pts: 6 },
      { id: "cero", label: "Cero / Descalificada", en: "Zero / DQ", pts: 0 }
    ],
    distances: [
      { id: "d30", label: "< 30 m", pts: 3, dq: false },
      { id: "d40", label: "30–40 m", pts: 2, dq: false },
      { id: "d50", label: "40–50 m", pts: 1, dq: false },
      { id: "d60", label: "50–60 m", pts: 0, dq: false },
      { id: "d60p", label: "> 60 m (descalificada)", pts: 0, dq: true }
    ],
    fouls: [
      { id: "f_saludo", label: "No saludar / No pachonear (−2)", pts: -2 },
      { id: "f_parar", label: "No parar caballo / Rebasar línea (−2)", pts: -2 },
      { id: "f_sombrero", label: "Quitarse sombrero / Rienda en ramo (−2)", pts: -2 },
      { id: "f_arriba", label: "Amarrar arriba de rodilla (−4, sin caída)", pts: -4 },
      { id: "f_ayuda", label: "Sombra en 5m / Más de 1 apachurrando (−4)", pts: -4 },
      { id: "f_70m", label: "Derribar después de 70m / Lesionar (−4)", pts: -4 }
    ]
  },

  /* 9 Realistic Sample Competitors across all brackets (DEMO / SAMPLE) */
  competitors: [
    {
      id: "alejandro-arpero",
      name: "Alejandro Arpero",
      photo: "assets/alejandro-arpero.jpg",
      age: 27,
      city: "Alvarado / Houston, TX",
      homeLienzo: "Lienzo Charro Los Pinos",
      team: "Cuadrilla Familia Arpero",
      division: "AAA",
      divisionHistory: ["AA (2023–2024)", "AAA (2025–2026)"],
      wins: 9,
      lifetimePoints: 1482,
      eventsEntered: 34,
      bestCola: 15,
      redondaPct: 58,
      respect: 1840,
      horseIds: ["el-relampago", "el-centenario"],
      seasons: [
        { year: 2026, div: "AAA", events: 11, wins: 3, avgCola: 10.4, totalPts: 343 },
        { year: 2025, div: "AAA", events: 10, wins: 2, avgCola: 9.8, totalPts: 294 },
        { year: 2024, div: "AA", events: 8, wins: 3, avgCola: 10.1, totalPts: 242 },
        { year: 2023, div: "AA", events: 5, wins: 1, avgCola: 8.7, totalPts: 131 }
      ],
      colas: [
        { num: 1, horse: "El Relámpago", fall: "Redonda Derecha", dist: "< 30 m", fouls: 0, j1: 15, j2: 15, j3: 14, total: 15, time: "14:12", videoTime: "00:18" },
        { num: 2, horse: "El Relámpago", fall: "Media Derecha", dist: "30–40 m", fouls: 0, j1: 12, j2: 12, j3: 12, total: 12, time: "15:04", videoTime: "00:14" },
        { num: 3, horse: "El Relámpago", fall: "Redonda Derecha", dist: "30–40 m", fouls: -2, j1: 12, j2: 12, j3: 12, total: 12, time: "16:18", videoTime: "00:21" }
      ]
    },
    {
      id: "carlos-mendoza",
      name: "Carlos Mendoza",
      photo: "",
      age: 31,
      city: "Fort Worth, TX",
      homeLienzo: "Rancho El Dorado",
      team: "Charros de Fort Worth",
      division: "AAA",
      divisionHistory: ["AA (2022)", "AAA (2023–2026)"],
      wins: 11,
      lifetimePoints: 1620,
      eventsEntered: 39,
      bestCola: 15,
      redondaPct: 54,
      respect: 1960,
      horseIds: ["don-julio"],
      seasons: [
        { year: 2026, div: "AAA", events: 12, wins: 3, avgCola: 10.6, totalPts: 381 },
        { year: 2025, div: "AAA", events: 11, wins: 4, avgCola: 10.2, totalPts: 336 },
        { year: 2024, div: "AAA", events: 9, wins: 2, avgCola: 9.5, totalPts: 256 }
      ],
      colas: [
        { num: 1, horse: "Don Julio", fall: "Redonda Derecha", dist: "< 30 m", fouls: 0, j1: 15, j2: 15, j3: 15, total: 15, time: "14:05", videoTime: "00:16" },
        { num: 2, horse: "Don Julio", fall: "Sobre Lomo Derecha", dist: "30–40 m", fouls: 0, j1: 12, j2: 12, j3: 11, total: 12, time: "14:58", videoTime: "00:19" },
        { num: 3, horse: "Don Julio", fall: "Media Derecha", dist: "40–50 m", fouls: 0, j1: 11, j2: 11, j3: 11, total: 11, time: "16:10", videoTime: "00:15" }
      ]
    },
    {
      id: "rafael-valdez",
      name: "Rafael Valdez",
      photo: "",
      age: 34,
      city: "Guadalajara, JAL",
      homeLienzo: "Lienzo Charro Jalisco",
      team: "Tres Potrillos Invitados",
      division: "AAA+",
      divisionHistory: ["AAA (2021–2023)", "AAA+ (2024–2026)"],
      wins: 18,
      lifetimePoints: 2340,
      eventsEntered: 52,
      bestCola: 15,
      redondaPct: 67,
      respect: 2890,
      horseIds: ["el-patron"],
      seasons: [
        { year: 2026, div: "AAA+", events: 14, wins: 5, avgCola: 11.9, totalPts: 499 },
        { year: 2025, div: "AAA+", events: 13, wins: 6, avgCola: 11.4, totalPts: 444 }
      ],
      colas: [
        { num: 1, horse: "El Patrón", fall: "Redonda Derecha", dist: "< 30 m", fouls: 0, j1: 15, j2: 15, j3: 15, total: 15, time: "13:30", videoTime: "00:13" },
        { num: 2, horse: "El Patrón", fall: "Redonda Derecha", dist: "30–40 m", fouls: 0, j1: 14, j2: 14, j3: 14, total: 14, time: "14:22", videoTime: "00:17" },
        { num: 3, horse: "El Patrón", fall: "Media Derecha", dist: "< 30 m", fouls: 0, j1: 13, j2: 13, j3: 13, total: 13, time: "15:35", videoTime: "00:15" }
      ]
    },
    {
      id: "diego-ramirez",
      name: "Diego Ramírez",
      photo: "",
      age: 29,
      city: "Laredo, TX",
      homeLienzo: "Lienzo Santa Fe",
      team: "Norteños de Laredo",
      division: "AAA+",
      divisionHistory: ["AAA (2022–2024)", "AAA+ (2025–2026)"],
      wins: 14,
      lifetimePoints: 1980,
      eventsEntered: 44,
      bestCola: 15,
      redondaPct: 61,
      respect: 2410,
      horseIds: ["la-catrina"],
      seasons: [
        { year: 2026, div: "AAA+", events: 11, wins: 4, avgCola: 11.2, totalPts: 369 }
      ],
      colas: [
        { num: 1, horse: "La Catrina", fall: "Redonda Derecha", dist: "30–40 m", fouls: 0, j1: 14, j2: 14, j3: 14, total: 14, time: "13:36", videoTime: "00:18" },
        { num: 2, horse: "La Catrina", fall: "Media Derecha", dist: "< 30 m", fouls: 0, j1: 13, j2: 13, j3: 12, total: 13, time: "14:29", videoTime: "00:15" },
        { num: 3, horse: "La Catrina", fall: "Redonda Derecha", dist: "40–50 m", fouls: 0, j1: 13, j2: 13, j3: 13, total: 13, time: "15:42", videoTime: "00:20" }
      ]
    },
    {
      id: "oscar-arpero-jr",
      name: "Oscar Arpero Jr.",
      photo: "",
      age: 30,
      city: "Cypress, TX",
      homeLienzo: "Lienzo Charro Los Pinos",
      team: "Cuadrilla Familia Arpero",
      division: "AA",
      divisionHistory: ["AA (2024–2026)"],
      wins: 3,
      lifetimePoints: 615,
      eventsEntered: 16,
      bestCola: 14,
      redondaPct: 44,
      respect: 1120,
      horseIds: ["el-centenario"],
      seasons: [
        { year: 2026, div: "AA", events: 6, wins: 2, avgCola: 9.4, totalPts: 169 }
      ],
      colas: [
        { num: 1, horse: "El Centenario", fall: "Media Derecha", dist: "30–40 m", fouls: 0, j1: 12, j2: 12, j3: 12, total: 12, time: "11:15", videoTime: "00:16" },
        { num: 2, horse: "El Centenario", fall: "Redonda Derecha", dist: "40–50 m", fouls: 0, j1: 13, j2: 13, j3: 12, total: 13, time: "12:08", videoTime: "00:19" },
        { num: 3, horse: "El Centenario", fall: "Redonda Contraria", dist: "30–40 m", fouls: 0, j1: 10, j2: 10, j3: 10, total: 10, time: "13:02", videoTime: "00:17" }
      ]
    },
    {
      id: "hector-trevino",
      name: "Héctor Treviño",
      photo: "",
      age: 24,
      city: "Monterrey, NL",
      homeLienzo: "Lienzo Guadalupe",
      team: "Regios del Norte",
      division: "AA",
      divisionHistory: ["Juvenil 17-18 (2020)", "AA (2021–2026)"],
      wins: 5,
      lifetimePoints: 890,
      eventsEntered: 22,
      bestCola: 14,
      redondaPct: 49,
      respect: 1290,
      horseIds: ["el-tapatio"],
      seasons: [
        { year: 2026, div: "AA", events: 8, wins: 3, avgCola: 10.1, totalPts: 242 }
      ],
      colas: [
        { num: 1, horse: "El Tapatío", fall: "Redonda Derecha", dist: "30–40 m", fouls: 0, j1: 14, j2: 14, j3: 14, total: 14, time: "11:20", videoTime: "00:14" },
        { num: 2, horse: "El Tapatío", fall: "Media Derecha", dist: "30–40 m", fouls: 0, j1: 12, j2: 12, j3: 12, total: 12, time: "12:15", videoTime: "00:17" },
        { num: 3, horse: "El Tapatío", fall: "Media Derecha", dist: "40–50 m", fouls: -2, j1: 9, j2: 9, j3: 9, total: 9, time: "13:09", videoTime: "00:22" }
      ]
    },
    {
      id: "roberto-salinas",
      name: "Roberto Salinas",
      photo: "",
      age: 48,
      city: "Waco, TX",
      homeLienzo: "Lienzo Brazos Valley",
      team: "Veteranos de Texas",
      division: "40+ Veteranos",
      divisionHistory: ["AAA (2015–2020)", "40+ Veteranos (2021–2026)"],
      wins: 12,
      lifetimePoints: 1710,
      eventsEntered: 48,
      bestCola: 14,
      redondaPct: 52,
      respect: 2150,
      horseIds: ["don-julio"],
      seasons: [
        { year: 2026, div: "40+ Veteranos", events: 9, wins: 4, avgCola: 10.3, totalPts: 278 }
      ],
      colas: [
        { num: 1, horse: "Don Julio", fall: "Redonda Derecha", dist: "30–40 m", fouls: 0, j1: 14, j2: 14, j3: 14, total: 14, time: "10:15", videoTime: "00:15" },
        { num: 2, horse: "Don Julio", fall: "Media Derecha", dist: "30–40 m", fouls: 0, j1: 12, j2: 12, j3: 12, total: 12, time: "10:55", videoTime: "00:18" },
        { num: 3, horse: "Don Julio", fall: "Sobre Lomo Derecha", dist: "40–50 m", fouls: 0, j1: 11, j2: 11, j3: 11, total: 11, time: "11:40", videoTime: "00:16" }
      ]
    },
    {
      id: "mateo-arpero",
      name: "Mateo Arpero",
      photo: "",
      age: 14,
      city: "Alvarado, TX",
      homeLienzo: "Lienzo Charro Los Pinos",
      team: "Cuadrilla Familia Arpero",
      division: "Juvenil 13-14",
      divisionHistory: ["Juvenil 11 (2023)", "Juvenil 12 (2024)", "Juvenil 13-14 (2025–2026)"],
      wins: 4,
      lifetimePoints: 480,
      eventsEntered: 14,
      bestCola: 13,
      redondaPct: 41,
      respect: 890,
      horseIds: ["el-centenario"],
      seasons: [
        { year: 2026, div: "Juvenil 13-14", events: 6, wins: 2, avgCola: 9.2, totalPts: 165 }
      ],
      colas: [
        { num: 1, horse: "El Centenario", fall: "Media Derecha", dist: "< 30 m", fouls: 0, j1: 13, j2: 13, j3: 13, total: 13, time: "09:20", videoTime: "00:14" },
        { num: 2, horse: "El Centenario", fall: "Redonda Contraria", dist: "30–40 m", fouls: 0, j1: 10, j2: 10, j3: 10, total: 10, time: "10:02", videoTime: "00:17" },
        { num: 3, horse: "El Centenario", fall: "Media Derecha", dist: "40–50 m", fouls: 0, j1: 11, j2: 11, j3: 11, total: 11, time: "10:48", videoTime: "00:16" }
      ]
    },
    {
      id: "emiliano-cruz",
      name: "Emiliano Cruz",
      photo: "",
      age: 16,
      city: "San Antonio, TX",
      homeLienzo: "Lienzo San Antonio",
      team: "Juveniles del Sur",
      division: "Juvenil 15-16",
      divisionHistory: ["Juvenil 13-14 (2024)", "Juvenil 15-16 (2025–2026)"],
      wins: 3,
      lifetimePoints: 510,
      eventsEntered: 15,
      bestCola: 14,
      redondaPct: 46,
      respect: 920,
      horseIds: ["el-tapatio"],
      seasons: [
        { year: 2026, div: "Juvenil 15-16", events: 7, wins: 2, avgCola: 9.5, totalPts: 199 }
      ],
      colas: [
        { num: 1, horse: "El Tapatío", fall: "Redonda Derecha", dist: "30–40 m", fouls: 0, j1: 14, j2: 14, j3: 13, total: 14, time: "09:45", videoTime: "00:15" },
        { num: 2, horse: "El Tapatío", fall: "Media Derecha", dist: "40–50 m", fouls: 0, j1: 11, j2: 11, j3: 11, total: 11, time: "10:30", videoTime: "00:18" },
        { num: 3, horse: "El Tapatío", fall: "Media Contraria", dist: "30–40 m", fouls: 0, j1: 8, j2: 8, j3: 8, total: 8, time: "11:10", videoTime: "00:19" }
      ]
    }
  ],

  /* Verified Horse Registry, Leaderboard & Marketplace */
  horses: [
    {
      id: "el-relampago",
      name: "El Relámpago",
      photo: "assets/alejandro-horse.jpg",
      breed: "Cuarto de Milla (AQHA)",
      coat: "Prieto / Negro (Cuarto de Milla negro con calcetín blanco en la mano)",
      age: 8,
      owner: "Alejandro Arpero",
      riderIds: ["alejandro-arpero"],
      divisions: ["AAA"],
      events: 14,
      wins: 3,
      podiums: 7,
      totalPts: 412,
      colas: 42,
      avgCola: 9.8,
      bestCola: 15,
      training: "4 años de entrenamiento especializado en coleadero · Salida rápida del partidero, parada firme a los 60 m, sin abrirse a la barda.",
      estValue: "$18,000 – $25,000",
      forSale: false,
      price: null,
      location: "Alvarado, TX",
      verifiedBadge: true
    },
    {
      id: "el-centenario",
      name: "El Centenario",
      photo: "assets/horse-centenario.svg",
      breed: "Cuarto de Milla (AQHA)",
      coat: "Tordillo",
      age: 6,
      owner: "Alejandro Arpero",
      riderIds: ["alejandro-arpero", "oscar-arpero-jr", "mateo-arpero"],
      divisions: ["AA", "Juvenil 13-14"],
      events: 6,
      wins: 1,
      podiums: 3,
      totalPts: 155,
      colas: 18,
      avgCola: 8.6,
      bestCola: 13,
      training: "2.5 años de rancho + acabado de coleadero · Temperamento tranquilo, ideal para AA o juveniles en ascenso.",
      estValue: "$10,000 – $14,000",
      forSale: true,
      price: "$12,500",
      location: "Alvarado, TX",
      verifiedBadge: true
    },
    {
      id: "el-patron",
      name: "El Patrón",
      photo: "assets/horse-relampago.svg",
      breed: "Cuarto de Milla (AQHA)",
      coat: "Colorado",
      age: 9,
      owner: "Rafael Valdez",
      riderIds: ["rafael-valdez"],
      divisions: ["AAA+"],
      events: 19,
      wins: 6,
      podiums: 12,
      totalPts: 618,
      colas: 57,
      avgCola: 10.8,
      bestCola: 15,
      training: "Veterano del circuito de élite AAA+ · Montura campeona en Guadalajara y Texas.",
      estValue: "$28,000 – $35,000",
      forSale: false,
      price: null,
      location: "Guadalajara, JAL",
      verifiedBadge: true
    },
    {
      id: "don-julio",
      name: "Don Julio",
      photo: "assets/horse-centenario.svg",
      breed: "Cuarto de Milla (AQHA)",
      coat: "Bayo",
      age: 7,
      owner: "Carlos Mendoza",
      riderIds: ["carlos-mendoza", "roberto-salinas"],
      divisions: ["AAA", "40+ Veteranos"],
      events: 15,
      wins: 4,
      podiums: 8,
      totalPts: 458,
      colas: 45,
      avgCola: 10.2,
      bestCola: 15,
      training: "Salida explosiva del partidero y apertura suave a la derecha · Revisado por veterinario en nov 2026.",
      estValue: "$20,000 – $26,000",
      forSale: true,
      price: "$22,000",
      location: "Fort Worth, TX",
      verifiedBadge: true
    },
    {
      id: "la-catrina",
      name: "La Catrina",
      photo: "assets/horse-relampago.svg",
      breed: "Cuarto de Milla (AQHA)",
      coat: "Palomino",
      age: 7,
      owner: "Diego Ramírez",
      riderIds: ["diego-ramirez"],
      divisions: ["AAA+"],
      events: 12,
      wins: 3,
      podiums: 6,
      totalPts: 374,
      colas: 36,
      avgCola: 10.4,
      bestCola: 15,
      training: "Yegua veloz del circuito fronterizo · Caídas constantes antes de 30 m.",
      estValue: "$22,000 – $28,000",
      forSale: false,
      price: null,
      location: "Laredo, TX",
      verifiedBadge: true
    },
    {
      id: "el-tapatio",
      name: "El Tapatío",
      photo: "assets/horse-centenario.svg",
      breed: "Cuarto de Milla (AQHA)",
      coat: "Alazán",
      age: 5,
      owner: "Héctor Treviño",
      riderIds: ["hector-trevino", "emiliano-cruz"],
      divisions: ["AA", "Juvenil 15-16"],
      events: 9,
      wins: 2,
      podiums: 5,
      totalPts: 254,
      colas: 27,
      avgCola: 9.4,
      bestCola: 14,
      training: "Prospecto joven listo para subir a AAA · Radiografías limpias y hojas de calificación 2026 verificadas.",
      estValue: "$14,000 – $17,500",
      forSale: true,
      price: "$15,800",
      location: "Monterrey, NL",
      verifiedBadge: true
    }
  ],

  /* @promociones_arpero Social & Official Announcements Feed (Simulated) */
  announcements: [
    {
      id: "ig1",
      handle: "@promociones_arpero",
      time: "Hace 18 min",
      tag: "OFICIAL · HORARIO",
      text: "🔥 ¡Arranca la 3ª pasada de Categoría AAA en Lienzo Charro Los Pinos! Revisen su turno en vivo aquí en la app para evitar retrasos en el partidero.",
      likes: 418
    },
    {
      id: "ig2",
      handle: "@promociones_arpero",
      time: "Hace 2 h",
      tag: "TAQUILLA · ENTRADA",
      text: "🎟️ Entrada general $60 antes de las 6:00 p.m. · XV Aniversario Campeón de Campeones en Alvarado, TX. Música en vivo al terminar las finales.",
      likes: 892
    },
    {
      id: "ig3",
      handle: "@promociones_arpero",
      time: "Ayer",
      tag: "CLIMA & LIENZO",
      text: "☀️ Pista rastra y compactada al 100% en Los Pinos. Temperatura 68°F despejado. ¡Activa el Modo Jinete (🤠) bajo el sol para ver tu turno en grande!",
      likes: 534
    }
  ],

  /* Initial Notifications (Arpero Family app style) */
  notifications: [
    { id: "n1", icon: "🤠", title: "Aviso de turno · Categoría AAA", body: "Alejandro Arpero está a 2 turnos del partidero (3ª Cola).", time: "Ahora", unread: true },
    { id: "n2", icon: "⚖️", title: "Puntaje Oficial Publicado", body: "Carlos Mendoza registró 15 pts (Redonda Derecha <30m) por J1/J2/J3.", time: "Hace 6 min", unread: true },
    { id: "n3", icon: "📢", title: "@promociones_arpero Anuncio", body: "Finales AAA+ programadas a las 5:30 PM en Lienzo Los Pinos.", time: "Hace 22 min", unread: true }
  ],

  /* Auto-Categorization Engine Queue (AA -> AAA Promotions & AAA -> AA Vetoes) */
  divisionQueue: [
    {
      id: "dq1",
      riderId: "hector-trevino",
      riderName: "Héctor Treviño",
      fromDiv: "AA",
      toDiv: "AAA",
      type: "PROMOTION",
      reason: "3 triunfos y 242 pts en los últimos 12 meses (supera el tope de AA: ≥2 triunfos o ≥100 pts por temporada).",
      status: "PENDING"
    },
    {
      id: "dq2",
      riderId: "oscar-arpero-jr",
      riderName: "Oscar Arpero Jr.",
      fromDiv: "AA",
      toDiv: "AAA",
      type: "PROMOTION",
      reason: "2 triunfos y 169 pts en los últimos 12 meses — elegible para revisión de ascenso a AAA.",
      status: "PENDING"
    },
    {
      id: "dq3",
      riderId: "carlos-mendoza",
      riderName: "Carlos Mendoza",
      fromDiv: "AAA",
      toDiv: "AAA+",
      type: "PROMOTION",
      reason: "Entre los 3 primeros en 3 eventos AAA consecutivos (promedio 10.6 pts por cola).",
      status: "PENDING"
    }
  ],

  auditLog: [
    { time: "27 nov, 09:15", text: "El sistema verificó automáticamente la categoría Juvenil 13-14 de Mateo Arpero (14 años)." },
    { time: "27 nov, 10:02", text: "El organizador aprobó la elegibilidad de Alejandro Arpero en AAA (récord 2025–2026)." }
  ],

  /* Charro Plus Parity: Upcoming Coleadero Schedule Calendar */
  scheduleEvents: [
    { id: "ev1", name: "Campeón de Campeones · XV Aniversario", date: "27–29 nov 2026", venue: "Lienzo Los Pinos · Alvarado, TX", fee: "$250 AAA / $200 AA", spots: "EN VIVO AHORA", registered: true },
    { id: "ev2", name: "Coleadero Navideño de Houston", date: "12–13 dic 2026", venue: "Lienzo El Potrero · Houston, TX", fee: "$200", spots: "14 lugares disponibles", registered: false },
    { id: "ev3", name: "Gran Coleadero de Año Nuevo", date: "9–10 ene 2027", venue: "Rancho San Miguel · Waco, TX", fee: "$225", spots: "28 lugares disponibles", registered: false },
    { id: "ev4", name: "Copa Charra Internacional", date: "6–8 feb 2027", venue: "Lienzo Jalisco · Guadalajara, MX", fee: "$300 USD", spots: "19 lugares disponibles", registered: false }
  ],

  /* International Coleadores Ranking (U.S. + Mexico) */
  intlRanking: [
    { rank: 1, flag: "🇲🇽", name: "Rafael Valdez", city: "Guadalajara, JAL", div: "AAA+", pts: 2340, events: 52 },
    { rank: 2, flag: "🇺🇸", name: "Diego Ramírez", city: "Laredo, TX", div: "AAA+", pts: 1980, events: 44 },
    { rank: 3, flag: "🇺🇸", name: "Carlos Mendoza", city: "Fort Worth, TX", div: "AAA", pts: 1620, events: 39 },
    { rank: 4, flag: "🇺🇸", name: "Alejandro Arpero", city: "Alvarado / Houston, TX", div: "AAA", pts: 1482, events: 34 },
    { rank: 5, flag: "🇲🇽", name: "Héctor Treviño", city: "Monterrey, NL", div: "AA", pts: 890, events: 22 }
  ],

  /* Free Spectator Pick-'Em Questions */
  pickem: [
    { id: "pk1", title: "Campeón Categoría AAA+", options: ["Rafael Valdez", "Diego Ramírez"] },
    { id: "pk2", title: "Campeón Categoría AAA", options: ["Alejandro Arpero", "Carlos Mendoza"] },
    { id: "pk3", title: "Campeón Categoría AA", options: ["Héctor Treviño", "Oscar Arpero Jr."] },
    { id: "pk4", title: "Mejor Caballo del Evento", options: ["El Relámpago", "El Patrón", "Don Julio"] }
  ],

  /* GTA-Style Charrería Rank Ladder & Season Missions */
  ranks: [
    { min: 0, name: "Novato" },
    { min: 600, name: "Coleador" },
    { min: 1200, name: "Puntero" },
    { min: 1800, name: "Campeón" },
    { min: 2500, name: "Leyenda del Lienzo" }
  ],
  missions: [
    { id: "m1", title: "Redonda Derecha < 30m", desc: "Logra una caída perfecta de 15 pts en evento oficial", pts: 150, done: true },
    { id: "m2", title: "3 Colas Sin Castigo", desc: "Completa tus 3 pasadas con 0 puntos de infracción", pts: 200, done: true },
    { id: "m3", title: "Subir al Podio AAA", desc: "Termina entre los 3 primeros en Campeón de Campeones", pts: 300, done: false },
    { id: "m4", title: "Récord de Caballo Verificado", desc: "Registra 40+ colas oficiales con El Relámpago", pts: 250, done: true }
  ],

  /* Bilingual Official FMCH Rules & 2026 Convocatoria */
  rules: [
    {
      cat: "Calificaciones",
      esTitle: "Tabla de Caídas Base (FMCH Arts. 111–133)",
      esBody: "Redonda derecha: 12 pts · Media derecha: 10 pts · Sobre lomo derecha: 10 pts · Redonda contraria: 8 pts · Sobre lomo izquierda / Media contraria / Panzazo / Sentón / Molinete: 6 pts · Cero o Descalificación: 0 pts.",
      enTitle: "Base Fall Points (FMCH Arts. 111–133)",
      enBody: "Redonda derecha (Right full roll): 12 pts · Media derecha: 10 pts · Sobre lomo derecha: 10 pts · Redonda contraria: 8 pts · Left half / Belly / Sit / Spin: 6 pts · Zero or DQ: 0 pts."
    },
    {
      cat: "Distancia",
      esTitle: "Adicionales por Distancia (60 metros)",
      esBody: "Derribar antes de 30m: +3 pts · Entre 30 y 40m: +2 pts · Entre 40 y 50m: +1 pt · Entre 50 y 60m: 0 pts · Pasando los 60m: Descalificada (0 pts). Pasando 70m: −4 pts de infracción.",
      enTitle: "Distance Bonuses (60m Strip)",
      enBody: "Fall before 30m: +3 pts · 30–40m: +2 pts · 40–50m: +1 pt · 50–60m: 0 pts · Past 60m: Disqualified (0 pts). Past 70m: −4 pt foul."
    },
    {
      cat: "Infracciones",
      esTitle: "Infracciones Comunes (−2 y −4 pts)",
      esBody: "−2 pts: No saludar antes de 10m, no pachonear, no parar el caballo, chocar contra la barda, quitarse el sombrero, rienda en ramo. −4 pts: Amarrar arriba de la rodilla (no cuenta la caída), sombra en zona de 5m, más de un charro apachurrando.",
      enTitle: "Common Infractions (−2 & −4 pts)",
      enBody: "−2 pts: Missing saludo before 10m, missing pachoneo, failing to stop horse, hitting boards, removing hat, holding reins incorrectly. −4 pts: Tying above knee (fall void), helper in 5m zone, multiple riders pressing steer."
    },
    {
      cat: "Descalificaciones",
      esTitle: "Causas de Descalificación de la Oportunidad",
      esBody: "Usar guantes de cualquier tipo, aplicar brea o sustancias a la cola, caer del caballo, jalar solo con la mano sin arcionar, estribos amarrados (pierde las 3 colas), o recibir la cola de otra persona.",
      enTitle: "Disqualifications (Zero Score)",
      enBody: "Wearing gloves, applying resin/substances to tail, falling off horse, pulling steer down by hand without arción, tied stirrups (loses all 3 passes), or anyone handing the tail to the rider."
    },
    {
      cat: "Categorías",
      esTitle: "Promoción Automática, Veto y Juveniles",
      esBody: "Categorías: AAA+, AAA, AA, 40+ Veteranos y Juveniles por edad (11, 12, 13–14, 15–16, 17–18). El motor analiza triunfos y puntos de los últimos 12 meses para sugerir ascensos AA→AAA o vetos con aprobación y bitácora del organizador.",
      enTitle: "Auto-Promotion, Veto & Youth Brackets",
      enBody: "Divisions: AAA+, AAA, AA, 40+ Veterans, and Youth age brackets (11, 12, 13–14, 15–16, 17–18). The engine tracks 12-month wins/points to flag AA→AAA promotions or vetoes with organizer approval and audit log."
    },
    {
      cat: "Convocatoria 2026",
      esTitle: "XV Aniversario · Lienzo Charro Los Pinos",
      esBody: "27, 28 y 29 de noviembre de 2026 en Alvarado, Texas. Organiza Promociones Arpero. Entrada general $60 antes de las 6:00 p.m. Reglas específicas de cuota y premios se sincronizan al subir la convocatoria oficial.",
      enTitle: "15th Anniversary · Lienzo Charro Los Pinos",
      enBody: "Nov 27–29, 2026 in Alvarado, Texas. Hosted by Promociones Arpero. General spectator entry $60 before 6:00 p.m. Final entry fees & payout tiers sync directly once the official convocatoria PDF is uploaded."
    }
  ]
};
