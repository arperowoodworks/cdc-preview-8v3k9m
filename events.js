/* CDC · Eventos → Días → Lotes → Resultados · Categorías editables (modelo de competencias) */
(function(){
  "use strict";
  const A = window.CDC_ADMIN;
  if (!A || !A.store) return;
  const D = A.D, state = A.state, $ = A.$, esc = A.esc;
  const S = A.store;
  const uid = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const isAdmin = () => !!(A.isAdmin && A.isAdmin());

  /* ---------- categorías editables ---------- */
  const BASE_DIVS = D.divisions.slice();
  function cats(){
    const s = S.get();
    if (!Array.isArray(s.categories) || !s.categories.length) s.categories = BASE_DIVS.slice();
    return s.categories;
  }
  const JUV_GROUP = "Juveniles y Menores";
  const JUV_CATS = ["21 Años y Menores", "19 Años y Menores", "17 Años y Menores", "15 Años y Menores", "13 Años y Menores", "11 Años y Menores", "Juvenil 11", "Juvenil 12", "Juvenil 13-14", "Juvenil 15-16", "Juvenil 17-18"];
  const isJuv = (c) => JUV_CATS.includes(c) || /^ju[wv]enil/i.test(c) || /a[ñn]os y menores/i.test(c);
  const YOUTH_NAMES = { "11 Años y Menores": "Futuras Estrellas · 11 Años y Menores", "13 Años y Menores": "Nuevos Talentos · 13 Años y Menores", "15 Años y Menores": "Leyendas del Futuro · 15 Años y Menores", "17 Años y Menores": "Forjando Campeones · 17 Años y Menores", "19 Años y Menores": "Talentos Élite · 19 Años y Menores", "21 Años y Menores": "Herederos del Trono · 21 Años y Menores" };
  function catLabel(c){
    const s = S.get();
    if (s.catLabels && s.catLabels[c]) return s.catLabels[c];
    if (c === "Jefe de Jefes") return "Jefe de Jefes (40+)";
    return YOUTH_NAMES[c] || c;
  }
  // pastillas agrupadas: las de edad van bajo "Juveniles y Menores"
  function catPillsGrouped(list, attr, active, allHtml){
    const pill = (c) => '<button class="pill ' + (active === c ? "active" : "") + '" ' + attr + '="' + esc(c) + '" type="button">' + esc(catLabel(c)) + '</button>';
    const juv = list.filter(isJuv), rest = list.filter(c => !isJuv(c));
    let h = allHtml || "";
    h += '<div class="scroll-row">' + rest.filter(c => !NON_COLEO.includes(c)).map(pill).join("") + '</div>';
    if (juv.length) h += '<div class="cat-group"><span class="cat-group-lbl">' + JUV_GROUP + '</span><div class="scroll-row">' + juv.map(pill).join("") + '</div></div>';
    const nc = rest.filter(c => NON_COLEO.includes(c));
    if (nc.length) h += '<div class="cat-group"><span class="cat-group-lbl">Otros eventos</span><div class="scroll-row">' + nc.map(pill).join("") + '</div></div>';
    return h;
  }
  const NON_COLEO = ["Charreadas de Lujo", "Punteadero Femenil", "Caladero de Patrones", "Caladero Abierto"];
  function syncDivisions(){
    const c = cats();
    D.divisions.splice(0, D.divisions.length, ...c);
  }

  /* ---------- Horario real Campeón de Campeones 2026 (imágenes oficiales del horario) ---------- */
  function L(id, name, category, start, end, cupo, type){
    return { id, name, category: category || "", start, end, time: start, cupo: (cupo == null ? "" : cupo), type: type || "lote", riderIds: [] };
  }
  function seedEvents(){
    return [
      {
        id: "ev-cdc-2026", name: "Campeón de Campeones 2026", venue: "Lienzo Charro Los Pinos · 4801 County Rd 616, Alvarado, TX 76009",
        scheduleId: "ev1", official: true, seedVersion: 2,
        days: [
          { id: "cdc-vie", date: "2026-11-27", label: "Vie 27", tab: "Vie 27", lotes: [
            L("v01", "", "21 Años y Menores", "08:00", "09:30", 20),
            L("v02", "", "19 Años y Menores", "09:30", "10:45", 20),
            L("v03", "", "17 Años y Menores", "10:45", "11:45", 20),
            L("v04", "", "15 Años y Menores", "11:45", "12:45", 20),
            L("v05", "", "13 Años y Menores", "12:45", "13:15", 10),
            L("v06", "", "11 Años y Menores", "13:15", "13:45", 10),
            L("v07", "Descanso", "", "13:45", "14:30", null, "break"),
            L("v08", "Lote #1", "AAA", "14:30", "15:45", 25),
            L("v09", "Lote #2", "AAA", "15:45", "17:00", 25),
            L("v10", "", "Jefe de Jefes", "17:00", "18:00", 25),
            L("v11", "Lote #1", "AA", "18:00", "19:00", 25),
            L("v12", "Lote #2", "AA", "19:00", "20:00", 25)
          ] },
          { id: "cdc-sab", date: "2026-11-28", label: "Sáb 28", tab: "Sáb 28", lotes: [
            L("s01", "Lote 1", "AA+", "08:00", "09:45", 25),
            L("s02", "Lote #1", "AAA+", "09:45", "11:00", 25),
            Object.assign(L("s03", "", "40+ Internacional", "11:00", "12:15", 25), { categories: ["40+ Internacional", "50"], title: "40+ Internacional & 50" }),
            L("s04", "Lote #3", "AA", "12:15", "13:30", 25),
            L("s05", "Lote #4", "AA", "13:30", "14:45", 25),
            L("s06", "Lote #5", "AA", "14:45", "16:00", 25),
            L("s07", "Lote #3", "AAA", "16:00", "18:00", 25),
            L("s08", "", "De los Buenos el Mejor", "18:00", "19:15", 25),
            L("s09", "", "Una Cola", "19:15", "20:15", 20)
          ] },
          { id: "cdc-dom", date: "2026-11-29", label: "Dom 29", tab: "Dom 29", lotes: [
            L("d01", "Reconocimiento del Cuadro", "", "08:00", "09:00", null, "activity"),
            L("d02", "Caladero Abierto", "", "09:00", "10:00", null, "activity"),
            L("d03", "Punteadero", "", "10:00", "11:00", null, "activity"),
            L("d04", "Charreada #1", "", "11:00", "14:00", null, "activity"),
            L("d05", "Finales de Coleadero", "", "14:00", "14:40", null, "finals"),
            L("d06", "Charreada #2", "", "14:40", "17:40", null, "activity"),
            L("d07", "Charreada #3", "", "17:40", "20:40", null, "activity")
          ] }
        ]
      }
    ];
  }
  // "40+ Internacional & 50" es un solo bloque del horario con dos categorías

  function events(){ const s = S.get(); if (!Array.isArray(s.events)) s.events = []; return s.events; }
  function findEvent(id){ return events().find(e => e.id === id); }
  function findDay(ev, id){ return ev ? (ev.days || []).find(d => d.id === id) : null; }
  function findLote(day, id){ return day ? (day.lotes || []).find(l => l.id === id) : null; }
  function locateLote(loteId){
    for (const ev of events()) for (const d of ev.days || []) for (const l of d.lotes || []) if (l.id === loteId) return { ev, day: d, lote: l };
    return null;
  }

  /* ---------- Tabla general AAA real (publicada) del CDC 2026 ---------- */
  const REAL_AAA = [
    { id: "jose-manuel-aguayo", name: "José Manuel Aguayo", runs: [15, 15, 15], rank: 1 },
    { id: "sebastian-perez",    name: "Sebastián Pérez",     runs: [15, 14, 15], rank: 2 },
    { id: "pedro-banuelos",     name: "Pedro Bañuelos",      runs: [15, 15, 12], rank: 3 },
    { id: "antonio-chavez",     name: "Antonio Chávez",      runs: [15, 14, 13], rank: 4 },
    { id: "alfredo-hernandez",  name: "Alfredo Hernández",   runs: [13, 14, 15], rank: 5 }
  ];
  function seedRealAAA(){
    const s = S.get();
    if (s.realAAASeeded) return;
    s.added = s.added || []; s.results = s.results || [];
    const ev = s.events.find(e => e.id === "ev-cdc-2026");
    if (!ev) return;
    const aaaLotes = [];
    (ev.days || []).forEach(d => (d.lotes || []).forEach(l => { if (l.category === "AAA" && (l.type || "lote") === "lote") aaaLotes.push({ d, l }); }));
    REAL_AAA.forEach(p => {
      if (!s.added.some(a => a.id === p.id) && !D.competitors.some(r => r.id === p.id)){
        s.added.push({
          id: p.id, name: p.name, nickname: "", age: "", city: "", homeLienzo: "", team: "", division: "AAA", cardNumber: "",
          bio: "", photo: "", horseIds: [], horsesText: "", seasons: [], colas: [], divisionHistory: [], wins: 0, lifetimePoints: 0,
          eventsEntered: 1, bestCola: Math.max.apply(null, p.runs), redondaPct: 0, respect: 0, competitions: [],
          real: true, realNote: "Resultado real de la tabla general AAA publicada"
        });
      }
      p.runs.forEach((pts, i) => {
        const rid = "pub-" + p.id + "-" + (i + 1);
        if (s.results.some(x => x.id === rid)) return;
        s.results.push({
          id: rid, source: "published", kind: "score", riderId: p.id, riderName: p.name,
          eventId: ev.id, dayId: "", loteId: "", categoryScope: "AAA",
          division: "AAA", colaNum: i + 1, total: pts, bonusPts: 0, infractionPts: 0,
          publishedRank: p.rank, real: true, event: ev.name
        });
      });
      aaaLotes.forEach(x => { x.l.published = true; });
    });
    ev.scoring = ev.scoring || { preset: "evento", maxPerRun: 15 };
    ev.tieBreak = "desempate";
    s.realAAASeeded = true;
    S.save();
  }

  /* ---------- Otras tablas generales reales publicadas (AA+, AA, Jefe de Jefes) ---------- */
  const REAL_TABLES = [
    { cat: "AA+", provisional: false, rows: [
      { id: "adan-higareda", name: "Adán Higareda", runs: [13, 12, 15], rank: 1 },
      { id: "arturo-ibarra-ramirez", name: "Arturo Ibarra Ramírez", runs: [15, 11, 14], rank: 2 },
      { id: "alfredo-hernandez", name: "Alfredo Hernández", runs: [15, 13, 12], rank: 3 },
      { id: "cristopher-diaz", name: "Cristopher Díaz", runs: [14, 13, 12], rank: 4 },
      { id: "ezequiel-garcia", name: "Ezequiel García", runs: [13, 13, 13], rank: 5 }
    ] },
    { cat: "AA", provisional: true, rows: [
      { id: "isaac-santoyo", name: "Isaac Santoyo", runs: [15, 15, 14], rank: 1 },
      { id: "daniel-mendoza", name: "Daniel Mendoza", runs: [12, 15, 15], rank: 2 },
      { id: "noel-hernandez", name: "Noel Hernández", runs: [14, 9, 15], rank: 3 },
      { id: "alejandro-arpero", name: "Alejandro Arpero", runs: [15, 13, 8], rank: 4 },
      { id: "alfredo-hernandez", name: "Alfredo Hernández", runs: [13, 13, 9], rank: 5 }
    ] },
    { cat: "Jefe de Jefes", provisional: false, rows: [
      { id: "daniel-banuelos", name: "Daniel Bañuelos", runs: [14, 14, 12], rank: 1 },
      { id: "jose-ma-covarrubias", name: "José Ma. Covarrubias", runs: [12, 15, 13], rank: 2 },
      { id: "miguel-alvarez", name: "Miguel Álvarez", runs: [14, 11, 14], rank: 3 },
      { id: "armando-avelar", name: "Armando Avelar", runs: [12, 11, 15], rank: 4 },
      { id: "felix-virrueta", name: "Félix Virrueta", runs: [9, 14, 15], rank: 5 }
    ] }
  ];
  function seedRealTables(){
    const s = S.get();
    if (s.realTablesSeeded) return;
    s.added = s.added || []; s.results = s.results || [];
    const ev = s.events.find(e => e.id === "ev-cdc-2026");
    if (!ev) return;
    ev.tableStatus = ev.tableStatus || {};
    ev.tableStatus["AAA"] = ev.tableStatus["AAA"] || { top: 5, provisional: false };
    REAL_TABLES.forEach(tb => {
      ev.tableStatus[tb.cat] = { top: 5, provisional: tb.provisional };
      tb.rows.forEach(p => {
        const exists = s.added.some(a => a.id === p.id) || D.competitors.some(r => r.id === p.id);
        if (!exists){
          s.added.push({
            id: p.id, name: p.name, nickname: "", age: "", city: "", homeLienzo: "", team: "", division: tb.cat, cardNumber: "",
            bio: "", photo: "", horseIds: [], horsesText: "", seasons: [], colas: [], divisionHistory: [], wins: 0, lifetimePoints: 0,
            eventsEntered: 1, bestCola: Math.max.apply(null, p.runs), redondaPct: 0, respect: 0, competitions: [],
            real: true, realNote: "Resultado real de la tabla general publicada"
          });
        }
        p.runs.forEach((pts, i) => {
          const rid = "pub-" + tb.cat.replace(/[^A-Za-z0-9+]/g, "") + "-" + p.id + "-" + (i + 1);
          if (s.results.some(x => x.id === rid)) return;
          s.results.push({
            id: rid, source: "published", kind: "score", riderId: p.id, riderName: p.name,
            eventId: ev.id, dayId: "", loteId: "", categoryScope: tb.cat,
            division: tb.cat, colaNum: i + 1, total: pts, bonusPts: 0, infractionPts: 0,
            publishedRank: p.rank, real: true, provisional: tb.provisional, event: ev.name
          });
        });
      });
    });
    s.realTablesSeeded = true;
    S.save();
  }

  /* ---------- migración ---------- */
  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  function migrate(){
    const s = S.get();
    let changed = false;
    if (!Array.isArray(s.categories) || !s.categories.length){ s.categories = BASE_DIVS.slice(); changed = true; }
    if (s.scheduleVersion !== 2){
      // lista oficial de categorías del horario 2026 (editable por el administrador)
      const official = ["21 Años y Menores", "19 Años y Menores", "17 Años y Menores", "15 Años y Menores", "13 Años y Menores", "11 Años y Menores", "AAA", "AAA+", "AA", "AA+", "Jefe de Jefes", "40+ Internacional", "50", "De los Buenos el Mejor", "Una Cola"];
      const used = D.competitors.map(r => r.division).filter(Boolean);
      s.categories = official.concat(used.filter(c => !official.includes(c)));
      s.scheduleVersion = 2; changed = true;
    }
    if (!Array.isArray(s.events)){ s.events = []; changed = true; }
    const seeded = s.events.find(e => e.id === "ev-cdc-2026");
    if (!seeded && !s.eventsSeeded){ s.events = seedEvents().concat(s.events); s.eventsSeeded = true; changed = true; }
    else if (seeded && seeded.seedVersion !== 2 && seeded.example){
      // reemplaza el evento de ejemplo anterior por el horario real, conservando inscritos ya capturados
      const real = seedEvents()[0];
      s.events[s.events.indexOf(seeded)] = real; changed = true;
    }
    s.events = s.events.filter(e => !(e.id === "ev-navidad-2026" && e.example));
    s.events.forEach(e => { if (e.id === "ev-cdc-2026" && e.venue === "Lienzo Charro Los Pinos · Alvarado, TX"){ e.venue = "Lienzo Charro Los Pinos · 4801 County Rd 616, Alvarado, TX 76009"; changed = true; } });
    if (s.rulesVersion !== 1){
      // reglas oficiales CDC 2026: cola de desempate, sin Lola
      const e0 = s.events.find(e => e.id === "ev-cdc-2026");
      if (e0) e0.tieBreak = "desempate";
      if (e0 && e0.lola === undefined) e0.lola = false;
      // pases: AA top 5 y AA+ top 3 ganan pase del domingo a AAA "previo a la final"
      if (e0 && !Array.isArray(e0.qualifierLinks)) e0.qualifierLinks = [{ from: "AA", to: "AAA", n: 5 }, { from: "AA+", to: "AAA", n: 3 }];
      s.eventRules = Object.assign({}, s.eventRules || {}, { lola: false });
      s.rulesVersion = 1; changed = true;
    }
    if (s.categoriesVersion !== 3){
      // categorías oficiales de promocionesarpero.com
      const site = ["Charreadas de Lujo", "Punteadero Femenil", "Caladero de Patrones", "Caladero Abierto"];
      site.forEach(c => { if (!s.categories.includes(c)) s.categories.push(c); });
      s.categoriesVersion = 3; changed = true;
    }
    // categorías usadas por coleadores que no estén en la lista
    D.competitors.forEach(r => { if (r.division && !s.categories.includes(r.division)){ s.categories.push(r.division); changed = true; } });
    // competencias antiguas por coleador → evento de un día con un lote
    D.competitors.forEach(r => {
      (r.competitions || []).forEach(c => {
        if (c.loteId && locateLote(c.loteId)) return;
        const key = norm(c.event) + "|" + (c.date || "");
        let ev = s.events.find(e => e.migratedKey === key);
        if (!ev){
          ev = { id: uid("ev"), name: c.event || "Competencia", venue: "", migratedKey: key, migrated: true,
            days: [{ id: uid("d"), date: c.date || "", label: "Día 1", lotes: [{ id: uid("l"), name: "Lote 1", category: c.division || r.division || "", time: "", cupo: "", riderIds: [] }] }] };
          s.events.push(ev);
        }
        const lote = ev.days[0].lotes[0];
        if (!lote.riderIds.includes(r.id)) lote.riderIds.push(r.id);
        c.eventId = ev.id; c.dayId = ev.days[0].id; c.loteId = lote.id;
        changed = true;
        // guarda el vínculo en la capa de ediciones
        const list = (r.competitions || []);
        if (DEFAULT_IDS.has(r.id)) s.edits[r.id] = Object.assign({}, s.edits[r.id] || {}, { competitions: list });
        else { const a = (s.added || []).find(x => x.id === r.id); if (a) a.competitions = list; }
      });
    });
    // resultados importados → vincular a evento/día/lote
    (s.results || []).forEach(x => {
      if (x.source !== "import" || (x.loteId && locateLote(x.loteId))) return;
      const link = ensureLoteFor(x.event || "Resultados importados", x.date || "", x.division || "");
      x.eventId = link.ev.id; x.dayId = link.day.id; x.loteId = link.lote.id;
      if (!link.lote.riderIds.includes(x.riderId)) link.lote.riderIds.push(x.riderId);
      changed = true;
    });
    if (changed) S.save();
  }
  const DEFAULT_IDS = new Set(D.competitors.map(r => r.id));

  function ensureLoteFor(eventName, date, category){
    const s = S.get();
    let ev = s.events.find(e => norm(e.name) === norm(eventName));
    if (!ev){ ev = { id: uid("ev"), name: eventName, venue: "", imported: true, days: [] }; s.events.push(ev); }
    let day = (ev.days || []).find(d => !date || d.date === date) || (ev.days || [])[0];
    if (!day){ day = { id: uid("d"), date: date || "", label: "Día 1", lotes: [] }; ev.days.push(day); }
    let lote = (day.lotes || []).find(l => !category || norm(l.category) === norm(category));
    if (!lote){
      lote = { id: uid("l"), name: "Lote " + ((day.lotes || []).length + 1), category: category || "", time: "", cupo: "", riderIds: [] };
      day.lotes = (day.lotes || []).concat([lote]);
    }
    return { ev, day, lote };
  }

  /* ---------- resultados por lote ---------- */
  function loteResults(loteId){ return S.results().filter(x => x.loteId === loteId && x.kind !== "replay"); }
  function scoreOf(rs){ return rs.reduce((s, x) => s + (Number(x.total) || 0), 0); }
  function loteStandings(loteId){
    const loc = locateLote(loteId);
    if (!loc) return [];
    const rs = loteResults(loteId);
    const idsAll = Array.from(new Set((loc.lote.riderIds || []).concat(rs.map(x => x.riderId))));
    const rows = idsAll.map(id => {
      const r = D.competitors.find(c => c.id === id);
      const mine = rs.filter(x => x.riderId === id);
      return { id, name: r ? r.name : "(coleador eliminado)", team: r ? r.team : "", total: scoreOf(mine),
        infr: mine.reduce((s, x) => s + (Number(x.infractionPts) || 0), 0),
        bonus: mine.reduce((s, x) => s + (Number(x.bonusPts) || 0), 0), n: mine.length };
    }).filter(x => x.n > 0 || (loc.lote.riderIds || []).includes(x.id));
    const teamTot = {};
    rows.forEach(x => { if (x.team) teamTot[x.team] = (teamTot[x.team] || 0) + x.total; });
    rows.sort((a, b) => (b.total - a.total) || (a.infr - b.infr) || (a.bonus - b.bonus) || ((teamTot[b.team] || 0) - (teamTot[a.team] || 0)));
    return rows;
  }
  function eventStandings(evId, category){
    const ev = findEvent(evId);
    if (!ev) return [];
    const lotes = [];
    (ev.days || []).forEach(d => (d.lotes || []).forEach(l => { if ((l.type || "lote") === "activity" || l.type === "break") return; if (!category || l.category === category || (l.categories || []).includes(category)) lotes.push(l.id); }));
    const rs = S.results().filter(x => x.kind !== "replay" && (lotes.includes(x.loteId) || (x.source === "published" && x.eventId === evId && (!category || x.categoryScope === category || (x.categoryScope === "AAA" && category === "AAA")))));
    const by = {};
    rs.forEach(x => { (by[x.riderId] = by[x.riderId] || []).push(x); });
    const rows = Object.keys(by).map(id => {
      const r = D.competitors.find(c => c.id === id);
      const mine = by[id];
      return { id, name: r ? r.name : "(coleador eliminado)", team: r ? r.team : "", total: scoreOf(mine),
        infr: mine.reduce((s, x) => s + (Number(x.infractionPts) || 0), 0), bonus: mine.reduce((s, x) => s + (Number(x.bonusPts) || 0), 0) };
    });
    const teamTot = {};
    rows.forEach(x => { if (x.team) teamTot[x.team] = (teamTot[x.team] || 0) + x.total; });
    rows.sort((a, b) => (b.total - a.total) || (a.infr - b.infr) || (a.bonus - b.bonus) || ((teamTot[b.team] || 0) - (teamTot[a.team] || 0)));
    return rows;
  }

  /* ---------- formato ---------- */
  const MESES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const DIAS = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  function fmtDate(d){
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || "");
    if (!m) return d || "Sin fecha";
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return DIAS[dt.getDay()] + " " + Number(m[3]) + " " + MESES[Number(m[2]) - 1] + " " + m[1];
  }
  function fmtTime(t){
    const m = /^(\d{1,2}):(\d{2})$/.exec(t || "");
    if (!m) return t || "Sin hora";
    let h = Number(m[1]); const ap = h >= 12 ? "p.m." : "a.m."; h = h % 12 || 12;
    return h + ":" + m[2] + " " + ap;
  }
  function eventDates(ev){
    const ds = (ev.days || []).map(d => d.date).filter(Boolean).sort();
    if (!ds.length) return (ev.days || []).length + " día(s)";
    return ds.length === 1 ? fmtDate(ds[0]) : fmtDate(ds[0]) + " – " + fmtDate(ds[ds.length - 1]);
  }

  /* ---------- Fases: Tabla General y Final ---------- */
  function phaseOf(x){ return x.phase === "final" ? "final" : "general"; }
  function catSettings(ev, cat){
    ev.catSettings = ev.catSettings || {};
    const c = ev.catSettings[cat] || {};
    return { generalRounds: Number(c.generalRounds) || 3, cutoff: Number(c.cutoff) || 5, finalRounds: Number(c.finalRounds) || 3,
      filterMin: c.filterMin === undefined ? (isJuv(cat) ? 0 : 16) : Number(c.filterMin) };
  }
  function eventScoring(ev){
    const sc = (ev && ev.scoring) || {};
    return { preset: sc.preset || "fmch", maxPerRun: Number(sc.maxPerRun) || (sc.preset === "evento" ? 15 : 18) };
  }
  function catResults(evId, cat, phase){
    const ev = findEvent(evId);
    if (!ev) return [];
    const lotes = [];
    (ev.days || []).forEach(d => (d.lotes || []).forEach(l => {
      const t = l.type || "lote";
      if (t === "activity" || t === "break") return;
      if (phase === "final" ? t !== "finals" : t === "finals") return;
      if (l.category === cat || (l.categories || []).includes(cat) || (t === "finals" && !l.category)) lotes.push(l.id);
    }));
    return S.results().filter(x => x.kind !== "replay" && phaseOf(x) === phase && (x.eventId === evId || lotes.includes(x.loteId)))
      .filter(x => {
        if (x.categoryScope) return x.categoryScope === cat;
        if (x.division && phase === "final" && !x.loteId) return x.division === cat;
        const loc = x.loteId ? locateLote(x.loteId) : null;
        if (loc && loc.lote.type === "finals" && !loc.lote.category) return x.division === cat;
        if (loc) return loc.lote.category === cat || (loc.lote.categories || []).includes(cat);
        return x.division === cat;
      });
  }
  function tieBreakMode(ev){ return (ev && ev.tieBreak) || S.get().tieBreak || "desempate"; }
  // colas de desempate registradas: ev.tieTails[cat|fase][riderId] = [pts, pts...]
  function tieTails(ev, cat, phase, rid){
    const m = ((ev && ev.tieTails) || {})[cat + "|" + phase] || {};
    return (m[rid] || []).map(Number);
  }
  // filtro de puntos: sin al menos N puntos buenos después de la 2.ª colada no se tira la 3.ª (solo tabla general)
  function filterInfo(evId, cat, rid, phase){
    const ev = findEvent(evId); if (!ev || phase === "final") return null;
    const cs = catSettings(ev, cat);
    if (!(cs.filterMin > 0) || cs.generalRounds < 3) return null;
    const mine = catResults(evId, cat, "general").filter(x => x.riderId === rid);
    const r1 = mine.filter(x => Number(x.colaNum) === 1), r2 = mine.filter(x => Number(x.colaNum) === 2);
    if (!r1.length || !r2.length) return null;
    const sum = r1.concat(r2).reduce((a, x) => a + (Number(x.total) || 0), 0);
    return { sum, min: cs.filterMin, failed: sum < cs.filterMin };
  }
  function phaseTable(evId, cat, phase){
    const ev = findEvent(evId);
    const cs = catSettings(ev, cat);
    const rounds = phase === "final" ? cs.finalRounds : cs.generalRounds;
    const rs = catResults(evId, cat, phase);
    const by = {};
    rs.forEach(x => { (by[x.riderId] = by[x.riderId] || []).push(x); });
    // finalistas: los que tienen resultados de final, o los inscritos en el bloque de finales
    if (phase === "final"){
      (ev.days || []).forEach(d => (d.lotes || []).forEach(l => { if (l.type === "finals") (l.riderIds || []).forEach(id => { by[id] = by[id] || []; }); }));
    }
    const rows = Object.keys(by).map(id => {
      const r = D.competitors.find(c => c.id === id);
      const mine = by[id];
      const cols = [];
      for (let n = 1; n <= rounds; n++){
        const xs = mine.filter(x => Number(x.colaNum) === n || (x.summary && n === 1 && !x.colaNum));
        cols.push(xs.length ? xs.reduce((s, x) => s + (Number(x.total) || 0), 0) : null);
      }
      const extra = mine.filter(x => !x.colaNum && !x.summary);
      const protest = mine.filter(x => x.kind === "protest").reduce((s, x) => s + (Number(x.total) || 0), 0);
      const total = mine.reduce((s, x) => s + (Number(x.total) || 0), 0);
      const fi = filterInfo(evId, cat, id, phase);
      const pub = mine.filter(x => x.publishedRank).map(x => Number(x.publishedRank));
      return { id, name: r ? r.name : (mine[0] && mine[0].riderName) || "(coleador eliminado)", team: r ? r.team : "", cols, extra, total, protest, filtered: !!(fi && fi.failed), filterSum: fi ? fi.sum : null, tt: tieTails(ev, cat, phase, id), n: mine.filter(x => x.kind !== "protest").length,
        infr: mine.reduce((s, x) => s + (Number(x.infractionPts) || 0), 0),
        bonus: mine.reduce((s, x) => s + (Number(x.bonusPts) || 0), 0),
        pub: pub.length ? Math.min.apply(null, pub) : null };
    });
    const teamTot = {};
    rows.forEach(x => { if (x.team) teamTot[x.team] = (teamTot[x.team] || 0) + x.total; });
    const mode = tieBreakMode(ev);
    rows.sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      if (mode === "desempate"){
        // cola de desempate: una cola extra por empatado, se repite hasta que haya ganador
        const n = Math.max(a.tt.length, b.tt.length);
        for (let k = 0; k < n; k++){
          const va = a.tt[k], vb = b.tt[k];
          if (va === undefined || vb === undefined) break;
          if (va !== vb) return vb - va;
        }
      }
      if (mode === "fmch"){
        if (a.infr !== b.infr) return a.infr - b.infr;
        if (a.bonus !== b.bonus) return a.bonus - b.bonus;
        const td = (teamTot[b.team] || 0) - (teamTot[a.team] || 0);
        if (a.team && b.team && td) return td;
      }
      if (a.pub !== null && b.pub !== null && a.pub !== b.pub) return a.pub - b.pub;
      return 0;
    });
    // lugar de competencia
    rows.forEach((x, i) => { x.rank = i + 1; });
    if (phase === "general"){
      rows.forEach((x, i) => { x.qualified = i < cs.cutoff; });
    }
    return { rows, rounds, cutoff: cs.cutoff };
  }
  function champions(){
    const out = {};
    events().forEach(ev => {
      const cats = Array.from(new Set([].concat(...(ev.days || []).map(d => (d.lotes || []).reduce((a, l) => a.concat(l.categories || [l.category]), [])))).values()).filter(Boolean);
      cats.push("AAA");
      Array.from(new Set(cats)).forEach(cat => {
        const t = phaseTable(ev.id, cat, "final");
        const scored = t.rows.filter(x => x.n > 0);
        if (scored.length){ const top = scored[0]; out[top.id] = (out[top.id] || 0) + 1; }
      });
    });
    return out;
  }
  function qualifiedIn(evId, cat, rid){
    const t = phaseTable(evId, cat, "general");
    const r = t.rows.find(x => x.id === rid);
    return !!(r && r.qualified);
  }

  function ordinal(n){ return n + ".ª"; }
  function phaseTableHtml(ev, cat, phase){
    const t = phaseTable(ev.id, cat, phase);
    const adm = isAdmin();
    const cs = catSettings(ev, cat);
    const sc = eventScoring(ev);
    let h = '<div class="tg-title gta">' + (phase === "final" ? "FINAL · " : "TABLA GENERAL ") + esc(catLabel(cat)) + '</div>';
    const stt = (ev.tableStatus || {})[cat];
    if (phase === "general" && stt) h += '<div class="tg-badges">' + (stt.provisional ? '<span class="tag o">Hasta el momento · provisional</span>' : '') + (stt.top ? '<span class="tag gold">Top ' + stt.top + ' publicado</span>' : '') + '</div>';
    if (phase === "final") h += '<div class="small" style="text-align:center;margin-bottom:6px">Final oficial: pasan los primeros ' + cs.cutoff + ' de la tabla general, el puntaje empieza desde cero y cada finalista tira ' + cs.finalRounds + ' colas. Los empates se definen con cola de desempate. El campeón sale solo del puntaje de la final.</div>';
    else if (ev.id === "ev-cdc-2026" && cat === "AAA") h += '<div class="small" style="text-align:center;margin-bottom:6px">Reglas AAA oficiales: grupos de 25 · filtro de ' + cs.filterMin + ' pts tras la 2.ª colada · reclamo improcedente −2 · reglas FMCH 2025 sin Lola.</div>';
    else h += '<div class="small" style="text-align:center;margin-bottom:6px">Pasan a la final los primeros ' + cs.cutoff + ' de la tabla general.</div>';
    if (!t.rows.length) return h + '<div class="small" style="text-align:center">' + (phase === "final" ? "Todavía no hay finalistas ni resultados de la final." : "Todavía no hay resultados en esta categoría.") + '</div>';
    h += '<div class="tg-wrap"><table class="tg"><thead><tr><th></th><th class="nm">Coleador</th>';
    for (let n = 1; n <= t.rounds; n++) h += '<th>' + ordinal(n) + '</th>';
    h += '<th>Tot</th></tr></thead><tbody>';
    t.rows.forEach((x, i) => {
      h += '<tr class="' + (phase === "general" && x.qualified ? "q" : "") + '" data-open-rider-row="' + esc(x.id) + '">' +
        '<td class="rk">' + x.rank + '</td><td class="nm"><button class="tg-name" data-open-rider="' + esc(x.id) + '" type="button">' + esc(x.name) + '</button>' +
        (phase === "general" && x.qualified ? '<span class="tg-q">Clasificado a la Final</span>' : '') +
        (phase === "final" && i === 0 && x.n > 0 ? '<span class="tg-q champ">🏆 Campeón</span>' : '') +
        (x.filtered ? '<span class="tg-npf-tag">No pasó filtro (' + x.filterSum + ' de ' + cs.filterMin + ' pts tras la 2.ª)</span>' : '') +
        (x.protest ? '<span class="tg-npf-tag">Reclamo improcedente ' + x.protest + '</span>' : '') +
        (x.tt.length ? '<span class="tg-tt">Cola de desempate: ' + x.tt.join(", ") + '</span>' : '') + '</td>' +
        x.cols.map((v, k) => '<td>' + (v === null ? (x.filtered && k === 2 ? '<span class="tg-npf">No pasó filtro</span>' : "—") : v) + '</td>').join("") +
        '<td class="tot">' + x.total + '</td></tr>';
      if (phase === "general" && i === cs.cutoff - 1 && i < t.rows.length - 1){
        h += '<tr class="tg-cut"><td colspan="' + (t.rounds + 3) + '">▲ Clasifican a la Final · ▼ Fuera de la Final</td></tr>';
      }
    });
    h += '</tbody></table></div>';
    const tm = tieBreakMode(ev);
    h += '<div class="small" style="margin-top:6px">Desempate: ' + (tm === "published" ? "orden publicado" : tm === "desempate" ? "cola de desempate (una cola extra por cada empatado, se repite hasta que haya ganador; si el empatado del día anterior no está presente, se corre al final del día)" : "FMCH (menos infracciones, luego menos adicionales, luego puntaje del equipo)") + '. Si sigue el empate, se conserva el orden publicado. · Máximo por oportunidad: ' + sc.maxPerRun + ' (' + (sc.preset === "fmch" ? "FMCH" : "escala del evento") + ')</div>';
    if (adm && tm === "desempate" && t.rows.length) h += '<button class="btn btn-sm btn-block" data-tie-edit="' + esc(ev.id) + '|' + esc(cat) + '|' + phase + '" type="button" style="margin-top:8px">🐎 Registrar colas de desempate</button>';
    h += passHtml(ev, cat, phase);
    h += prizeHtml(ev, cat, phase);
    if (adm) h += '<button class="btn btn-sm btn-block" data-cat-settings="' + esc(ev.id) + '|' + esc(cat) + '" type="button" style="margin-top:8px">⚙️ Ajustes de ' + esc(cat) + ' (rondas, corte, escala, desempate)</button>';
    return h;
  }

  /* ---------- vista: lista y detalle ---------- */
  state.eventView = state.eventView || { id: "", dayId: "", loteId: "", scope: "lote" };

  function pastChampions(){
    const s = S.get();
    if (!Array.isArray(s.pastChampions)) s.pastChampions = [{ year: 2023, name: "René Gámez" }, { year: 2024, name: "" }, { year: 2025, name: "" }];
    if (s.pastChampionsVersion !== 6){
      const known = [
        { year: 2012, name: "Roberto Arpero", note: "1.er campeón · 32 pts · $6,800" },
        { year: 2015, name: "Mario Solis", note: "" },
        { year: 2018, name: "Jesús Aceves", note: "7.º campeón · 41 pts · $38,000 + montura de $2,000" },
        { year: 2026, name: "Pedro (por confirmar)", note: "Campeón AAA · 15.º campeón · IG @pedro_anbr" }
      ];
      known.forEach(k => { const ex = s.pastChampions.find(x => Number(x.year) === k.year); if (ex){ if (!ex.name) ex.name = k.name; if (!ex.note) ex.note = k.note; } else s.pastChampions.push(k); });
      const later = [{ year: 2024, name: "Lino Cardenas" }, { year: 2025, name: "Jesús Aceves Padilla", person: "jesus-aceves" }];
      later.forEach(k => { const ex = s.pastChampions.find(x => Number(x.year) === k.year); if (ex){ if (!ex.name) ex.name = k.name; if (k.person && !ex.person) ex.person = k.person; } else s.pastChampions.push(k); });
      const j18 = s.pastChampions.find(x => Number(x.year) === 2018);
      if (j18 && !j18.person) j18.person = "jesus-aceves";
      // deshacer el cambio de apellido anterior si nadie lo editó a mano
      s.pastChampions.forEach(x => { if (Number(x.year) === 2012 && x.name === "Roberto Orpedo") x.name = "Roberto Arpero"; });
      s.pastChampions.forEach(x => { if (x.person === "jesus-aceves") delete x.person; });
      s.pastChampionsVersion = 6;
      S.save();
    }
    return s.pastChampions;
  }
  function pastChampionsHtml(){
    const adm = isAdmin();
    const list = pastChampions().slice().sort((a, b) => b.year - a.year).filter(x => adm || x.name);
    if (!list.length) return "";
    return '<div class="card" id="pastChamps"><div class="sec-head"><h3 class="gta">🏆 Campeones del Pasado</h3>' +
      (adm ? '<button class="btn btn-sm" id="pcEdit" type="button">✏️ Editar</button>' : '') + '</div>' +
      pcRowsHtml(list) +
      socialLinksHtml() + '</div>';
  }
  // agrupa años de la misma persona (campo "person"); sin grupo = una fila por año
  function pcRowsHtml(list){
    const groups = [];
    list.forEach(x => {
      const g = x.person ? groups.find(y => y.person === x.person) : null;
      if (g) g.items.push(x); else groups.push({ person: x.person || "", items: [x] });
    });
    return groups.map(g => {
      const items = g.items.slice().sort((a, b) => b.year - a.year);
      const named = items.filter(x => x.name);
      const multi = items.length > 1 && named.length > 1;
      const years = items.map(x => esc(x.year)).join("<br>");
      const title = named.length ? esc(named[0].name) : '<i class="small">Por confirmar</i>';
      let body = title;
      if (multi) body += ' <span class="tag gold">Bicampeón</span><br><span class="small">' + items.slice().sort((a, b) => a.year - b.year).map(x => esc(x.year) + ': ' + esc(x.name)).join(" · ") + '</span>';
      items.forEach(x => { if (x.note) body += '<br><span class="small">' + esc(x.note) + '</span>'; });
      return '<div class="pc-row"><b class="gta">' + years + '</b><span>' + body + '</span></div>';
    }).join("");
  }
  const SOCIALS = [
    { ico: "📸", name: "Instagram", url: "https://www.instagram.com/promociones_arpero/" },
    { ico: "👍", name: "Facebook", url: "https://www.facebook.com/lienzocharro.losarpero.5" },
    { ico: "🎵", name: "TikTok", url: "https://www.tiktok.com/@promociones.arper" }
  ];
  function socialLinksHtml(){
    return '<div class="social-row">' + SOCIALS.map(x => '<a class="btn social-btn" href="' + x.url + '" target="_blank" rel="noopener noreferrer">' + x.ico + ' ' + x.name + '</a>').join("") + '</div>';
  }
  function openPastChampions(){
    const list = pastChampions();
    A.openModal("Campeones del Pasado", '<p class="small" style="margin:0 0 8px">Escribe el campeón de cada año. Los años sin nombre no se muestran al público.</p>' +
      list.map((x, i) => '<div class="cat-row"><input class="in pc-year" data-pc-year="' + i + '" type="number" inputmode="numeric" value="' + esc(x.year) + '" style="max-width:100px" /><input class="in" data-pc-name="' + i + '" value="' + esc(x.name) + '" placeholder="Nombre del campeón" /></div>' +
        '<input class="in" data-pc-note="' + i + '" value="' + esc(x.note || "") + '" placeholder="Detalle (opcional): puntos, premio" style="margin:-2px 0 8px" />' +
        '<input class="in" data-pc-person="' + i + '" value="' + esc(x.person || "") + '" placeholder="Misma persona: escribe la misma clave (ej. jesus-aceves). Borra para separar." style="margin:-2px 0 8px" />').join("") +
      '<div class="cat-row" style="margin-top:10px"><input class="in" id="pcNewYear" type="number" inputmode="numeric" placeholder="Año" style="max-width:100px" /><button class="btn btn-primary btn-sm" id="pcAdd" type="button">➕ Agregar año</button></div>' +
      '<button class="btn btn-primary btn-block" id="pcSave" type="button" style="margin-top:12px">💾 Guardar</button>' +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cerrar</button>');
  }
  function savePastChampions(){
    const list = pastChampions();
    document.querySelectorAll("[data-pc-name]").forEach(inp => { const i = Number(inp.dataset.pcName); if (list[i]) list[i].name = inp.value.trim(); });
    document.querySelectorAll("[data-pc-note]").forEach(inp => { const i = Number(inp.dataset.pcNote); if (list[i]) list[i].note = inp.value.trim(); });
    document.querySelectorAll("[data-pc-person]").forEach(inp => { const i = Number(inp.dataset.pcPerson); if (list[i]) list[i].person = inp.value.trim(); });
    document.querySelectorAll("[data-pc-year]").forEach(inp => { const i = Number(inp.dataset.pcYear); if (list[i] && Number(inp.value)) list[i].year = Number(inp.value); });
    S.save();
  }
  const LIVE_BTN = '<a class="btn btn-primary btn-block live-link" href="https://arrierotv.com" target="_blank" rel="noopener noreferrer">📺 Ver en vivo en ArrieroTV</a>';

  function eventsListHtml(){
    const adm = isAdmin();
    return LIVE_BTN + pastChampionsHtml() + '<div class="card" id="evListCard">' +
      '<div class="sec-head"><h3 class="gta">📅 Eventos, días y lotes</h3></div>' +
      (adm ? '<button class="btn btn-primary btn-block" id="evAdd" type="button" style="margin-bottom:10px">➕ Agregar evento</button>' : '') +
      (events().length ? events().map(ev => {
        const nl = (ev.days || []).reduce((s, d) => s + (d.lotes || []).length, 0);
        return '<button class="row-item ev-row" data-ev-open="' + esc(ev.id) + '" type="button"><div style="min-width:0;text-align:left">' +
          '<div style="font-weight:700">' + esc(ev.name) + '</div>' +
          '<div class="small">' + esc(eventDates(ev)) + (ev.venue ? ' · ' + esc(ev.venue) : '') + '</div>' +
          '<div class="small">' + (ev.days || []).length + ' día(s) · ' + nl + ' en el horario' + (ev.example ? ' · Ejemplo' : '') + '</div></div>' +
          '<span class="tag gold">Ver ›</span></button>';
      }).join("") : '<div class="small">Todavía no hay eventos.</div>') +
    '</div>';
  }

  function standingsTable(rows, empty){
    if (!rows.length) return '<div class="small">' + empty + '</div>';
    return rows.map((x, i) => '<button class="row-item" data-open-rider="' + esc(x.id) + '" type="button"><div style="display:flex;align-items:center;gap:10px;min-width:0">' +
      '<div class="rank-num ' + (i === 0 ? "r1" : "") + '">' + (i + 1) + '</div><div style="min-width:0;text-align:left"><div style="font-weight:700">' + esc(x.name) + '</div>' +
      '<div class="small">Infr. ' + x.infr + ' · Adic. ' + x.bonus + (x.team ? ' · ' + esc(x.team) : '') + '</div></div></div>' +
      '<div class="gta" style="font-size:22px;color:var(--gold-soft)">' + x.total + '</div></button>').join("");
  }

  function eventDetailHtml(){
    const v = state.eventView;
    const ev = findEvent(v.id);
    if (!ev){ v.id = ""; return eventsListHtml(); }
    const adm = isAdmin();
    let day = findDay(ev, v.dayId) || (ev.days || [])[0];
    if (day) v.dayId = day.id;
    const lote = day ? findLote(day, v.loteId) : null;
    const catsInEvent = Array.from(new Set([].concat(...(ev.days || []).map(d => (d.lotes || []).reduce((acc, l) => acc.concat(l.categories || [l.category]), [])))).values()).filter(Boolean);
    let h = '<button class="btn btn-sm" id="evBack" type="button" style="margin-bottom:10px">‹ Todos los eventos</button>' +
      '<div class="card card-hero"><div class="sec-head"><div><span class="tag gold">' + (ev.example ? "DATOS DE EJEMPLO" : ev.official ? "HORARIO OFICIAL 2026" : "EVENTO") + '</span>' +
      '<h2 class="gta" style="margin-top:6px">' + esc(ev.name) + '</h2><div class="small">' + esc(eventDates(ev)) + (ev.venue ? ' · ' + esc(ev.venue) : '') + '</div></div></div>' +
      (adm ? '<div class="ev-adm"><button class="btn btn-sm" data-ev-edit="' + esc(ev.id) + '" type="button">✏️ Editar evento</button>' +
        '<button class="btn btn-sm btn-primary" data-day-add="' + esc(ev.id) + '" type="button">➕ Agregar día</button></div>' : '') +
      '</div>';
    h += LIVE_BTN;
    h += '<div class="scroll-row ev-days">' + (ev.days || []).map((d, i) => '<button class="pill ' + (day && d.id === day.id ? "active" : "") + '" data-day-tab="' + esc(d.id) + '" type="button">' + esc(d.tab || d.label || ("Día " + (i + 1))) + '</button>').join("") + '</div>';
    if (day){
      h += '<div class="ev-day-head"><div><b>' + esc(fmtDate(day.date)) + '</b><div class="small">' + (day.lotes || []).length + ' en el horario</div></div>' +
        (adm ? '<div class="ev-adm"><button class="btn btn-sm" data-day-edit="' + esc(day.id) + '" type="button">✏️ Día</button><button class="btn btn-sm btn-primary" data-lote-add="' + esc(day.id) + '" type="button">➕ Agregar al horario</button></div>' : '') + '</div>';
      h += (day.lotes || []).map(l => {
        const type = l.type || "lote";
        const rango = fmtTime(l.start || l.time) + (l.end ? " – " + fmtTime(l.end) : "");
        if (type === "break"){
          return '<div class="sched-break">☕ ' + esc(rango) + ' · ' + esc((l.name || "Descanso").toUpperCase()) + '</div>';
        }
        if (type === "activity" || type === "finals"){
          const fin = type === "finals";
          return '<div class="card lote-card sched-' + type + (lote && lote.id === l.id ? " sel" : "") + '">' +
            '<button class="lote-main" data-lote-open="' + esc(l.id) + '" type="button">' +
              '<div class="lote-top"><span class="tag ' + (fin ? "gold" : "") + '">' + (fin ? "FINAL" : "ACTIVIDAD") + '</span><span class="lote-time">🕒 ' + esc(rango) + '</span></div>' +
              '<div class="gta lote-cat">' + esc(l.name) + '</div>' +
              '<div class="small">' + (fin ? 'Pasan los calificados de los lotes · ' + (l.riderIds || []).length + ' finalista(s) · ' + loteResults(l.id).length + ' resultado(s)' : 'No se califica en esta fase') + '</div>' +
            '</button>' +
            (adm ? '<div class="ev-adm"><button class="btn btn-sm" data-lote-edit="' + esc(l.id) + '" type="button">✏️ Editar</button>' +
              (fin ? '<button class="btn btn-sm" data-lote-riders="' + esc(l.id) + '" type="button">🤠 Finalistas</button>' : '') + '</div>' : '') +
          '</div>';
        }
        const n = (l.riderIds || []).length;
        const insc = (l.cupo !== "" && l.cupo != null) ? 'Charros: ' + l.cupo + (n ? ' · ' + n + ' inscritos' : '') : (n ? n + ' inscritos' : 'Charros: —');
        return '<div class="card lote-card' + (lote && lote.id === l.id ? " sel" : "") + '">' +
          '<button class="lote-main" data-lote-open="' + esc(l.id) + '" type="button">' +
            '<div class="lote-top"><span class="tag gold">' + esc(l.name || "Lote") + '</span><span class="lote-time">🕒 ' + esc(rango) + '</span></div>' +
            '<div class="gta lote-cat">' + esc(l.title || (l.category ? catLabel(l.category) : "") || "Sin categoría") + '</div>' +
            '<div class="small">👥 ' + esc(insc) + ' · ' + loteResults(l.id).length + ' resultado(s)</div>' +
          '</button>' +
          (adm ? '<div class="ev-adm"><button class="btn btn-sm" data-lote-edit="' + esc(l.id) + '" type="button">✏️ Editar lote</button>' +
            '<button class="btn btn-sm" data-lote-riders="' + esc(l.id) + '" type="button">🤠 Inscritos</button></div>' : '') +
        '</div>';
      }).join("") || '<div class="card small">Este día todavía no tiene lotes.</div>';
    }
    // resultados por categoría: Tabla General / Final
    const scopeCat = v.scope && v.scope.indexOf("cat:") === 0 ? v.scope.slice(4) : (catsInEvent.includes("AAA") ? "AAA" : catsInEvent[0]);
    const phase = v.phase === "final" ? "final" : "general";
    h += '<div class="card tg-card"><div class="sec-head"><h3 class="gta">🏆 Resultados por categoría</h3></div>' +
      '<div class="cat-pills">' + catPillsGrouped(catsInEvent, "data-ev-scope", "cat:" + scopeCat).replace(/data-ev-scope="([^"]*)"/g, 'data-ev-scope="cat:$1"') + '</div>' +
      '<div class="subtabs tg-phase"><button class="subtab ' + (phase === "general" ? "active" : "") + '" data-ev-phase="general" type="button">Tabla General</button>' +
      '<button class="subtab ' + (phase === "final" ? "active" : "") + '" data-ev-phase="final" type="button">Final</button></div>' +
      (scopeCat ? phaseTableHtml(ev, scopeCat, phase) : '<div class="small">Sin categorías.</div>') + '</div>';
    if (lote && (lote.type || "lote") === "lote"){
      h += '<div class="card"><div class="sec-head"><h3 class="gta">Resultados · ' + esc((lote.name || "Lote") + " · " + (lote.title || lote.category)) + '</h3></div>' + standingsTable(loteStandings(lote.id), "Todavía no hay resultados en este lote.") + '</div>';
    }
    if (lote){
      const names = (lote.riderIds || []).map(id => { const r = D.competitors.find(c => c.id === id); return r ? r.name : null; }).filter(Boolean);
      h += '<div class="card"><div class="sec-head"><h3 class="gta">🤠 Inscritos · ' + esc(lote.name) + '</h3><span class="tag">' + names.length + '</span></div>' +
        (names.length ? names.map(n => '<div class="small" style="padding:5px 0;border-bottom:1px solid rgba(52,64,106,.4)">' + esc(n) + '</div>').join("") : '<div class="small">Sin inscritos todavía.</div>') + '</div>';
    }
    if (window.CDC_DOCS) h += window.CDC_DOCS.eventDocsHtml(ev);
    h += pastChampionsHtml();
    return h;
  }

  /* ---------- pases a otra categoría ---------- */
  function linksOf(ev){ return Array.isArray(ev.qualifierLinks) ? ev.qualifierLinks : []; }
  function passHtml(ev, cat, phase){
    if (phase !== "general") return "";
    const adm = isAdmin();
    let h = "";
    linksOf(ev).filter(l => l.from === cat).forEach(l => {
      h += '<div class="small" style="margin-top:6px">🎟️ Los primeros ' + l.n + ' de ' + esc(catLabel(cat)) + ' ganan pase del domingo a ' + esc(catLabel(l.to)) + ', previo a la final, por un lugar en la final.</div>';
    });
    linksOf(ev).filter(l => l.to === cat).forEach(l => {
      const t = phaseTable(ev.id, l.from, "general");
      const top = t.rows.slice(0, l.n);
      h += '<div class="pass-box"><div class="gta" style="color:var(--gold-soft)">🎟️ Pases desde ' + esc(catLabel(l.from)) + ' (primeros ' + l.n + ') · domingo, previo a la final</div>' +
        (top.length ? top.map((x, i) => '<div class="pc-row"><b class="gta">' + (i + 1) + '</b><span>' + esc(x.name) + ' · ' + x.total + ' pts' + (l.from === "AA" && ((ev.tableStatus || {}).AA || {}).provisional ? ' · provisional' : '') + '</span></div>').join("") : '<div class="small">Todavía no hay resultados en ' + esc(catLabel(l.from)) + '.</div>') + '</div>';
    });
    if (adm && (linksOf(ev).some(l => l.from === cat || l.to === cat))) h += '<button class="btn btn-sm btn-block" data-pass-edit="' + esc(ev.id) + '" type="button" style="margin-top:6px">✏️ Configurar pases</button>';
    return h;
  }
  function openPassEdit(evId){
    const ev = findEvent(evId); if (!ev) return;
    const ls = linksOf(ev);
    A.openModal("Pases entre categorías", '<input type="hidden" id="psEv" value="' + esc(evId) + '" />' +
      '<p class="small" style="margin:0 0 8px">Cuántos de la tabla general de una categoría ganan pase a otra.</p>' +
      ls.map((l, i) => '<div class="cat-row"><span style="flex:1">' + esc(catLabel(l.from)) + ' → ' + esc(catLabel(l.to)) + '</span><input class="in" data-ps-n="' + i + '" type="number" inputmode="numeric" min="0" max="50" value="' + esc(l.n) + '" style="max-width:90px" /></div>').join("") +
      '<button class="btn btn-primary btn-block" id="psSave" type="button" style="margin-top:12px">💾 Guardar</button>' +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }

  /* ---------- premios (top 5) ---------- */
  function money(n){ return (n < 0 ? "−$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US"); }
  function prizeHtml(ev, cat, phase){
    const P = ev.prizes || {};
    const adm = isAdmin();
    const pot = Number(P.pot) || 0;
    const pct = P.pct || [50, 20, 15, 10, 5];
    const share = (Number(P.sharePct) || 70) / 100, ded = P.deduct === undefined ? 8000 : Number(P.deduct);
    let h = '<div class="prize-box"><div class="gta" style="color:var(--gold-soft)">🏅 Premios · primeros 5 lugares</div>' +
      '<div class="small">El ' + Math.round(share * 100) + '% de la bolsa, menos ' + money(ded) + ' para monturas y hebillas, se reparte así: ' + pct.join('% · ') + '%.</div>' +
      '<div class="small">Monturas para el 1.º, 2.º y 3.º · Hebillas del 1.º al 5.º.</div>';
    if (pot > 0){
      const pool = share * pot - ded;
      h += '<div class="small" style="margin-top:4px">Bolsa: <b>' + money(pot) + '</b> · A repartir: <b>' + money(pool) + '</b></div>' +
        pct.map((p, i) => '<div class="pc-row"><b class="gta">' + (i + 1) + '.º</b><span>' + money(pool * p / 100) + (i < 3 ? ' + montura' : '') + ' + hebilla</span></div>').join("");
    } else h += '<div class="small" style="margin-top:4px">Los montos se calculan cuando se capture la bolsa.</div>';
    if (adm) h += '<button class="btn btn-sm btn-block" data-prize-edit="' + esc(ev.id) + '" type="button" style="margin-top:8px">✏️ Capturar bolsa</button>';
    return h + '</div>';
  }
  function openPrizes(evId){
    const ev = findEvent(evId); if (!ev) return;
    const P = ev.prizes || {};
    A.openModal("Premios · " + ev.name, '<input type="hidden" id="pzEv" value="' + esc(evId) + '" />' +
      fld("pzPot", "Bolsa total ($)", P.pot || "", 'type="number" inputmode="decimal" min="0"') +
      '<div class="adm-two"><div>' + fld("pzShare", "% de la bolsa para premios", P.sharePct || 70, 'type="number" inputmode="numeric" min="0" max="100"') + '</div>' +
      '<div>' + fld("pzDed", "Monturas y hebillas ($)", P.deduct === undefined ? 8000 : P.deduct, 'type="number" inputmode="numeric" min="0"') + '</div></div>' +
      '<button class="btn btn-primary btn-block" id="pzSave" type="button" style="margin-top:12px">💾 Guardar</button>' +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }
  /* ---------- colas de desempate ---------- */
  function openTieEdit(evId, cat, phase){
    const ev = findEvent(evId); if (!ev) return;
    const t = phaseTable(evId, cat, phase);
    const tied = t.rows.filter(x => t.rows.some(y => y !== x && y.total === x.total));
    const list = tied.length ? tied : t.rows;
    A.openModal("Colas de desempate · " + catLabel(cat), '<input type="hidden" id="ttEv" value="' + esc(evId) + '" /><input type="hidden" id="ttCat" value="' + esc(cat) + '" /><input type="hidden" id="ttPhase" value="' + esc(phase) + '" />' +
      '<p class="small" style="margin:0 0 8px">Una cola extra por cada empatado; se repite hasta que haya ganador. Si el empatado del día anterior no está presente, se corre al final del día. Escribe los puntos separados por coma (ej. 12, 14).</p>' +
      (tied.length ? "" : '<p class="small">No hay empates ahora; puedes registrar colas de todos modos.</p>') +
      list.map(x => '<label class="adm-lbl">' + esc(x.name) + ' · ' + x.total + ' pts</label><input class="in" data-tt-rider="' + esc(x.id) + '" inputmode="decimal" value="' + esc(x.tt.join(", ")) + '" placeholder="Sin cola de desempate" />').join("") +
      '<button class="btn btn-primary btn-block" id="ttSave" type="button" style="margin-top:12px">💾 Guardar desempate</button>' +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }
  function saveTieEdit(){
    const ev = findEvent(val("ttEv")); if (!ev) return;
    const key = val("ttCat") + "|" + val("ttPhase");
    ev.tieTails = ev.tieTails || {}; ev.tieTails[key] = ev.tieTails[key] || {};
    document.querySelectorAll("[data-tt-rider]").forEach(inp => {
      const arr = inp.value.split(/[,;\s]+/).map(v => v.trim()).filter(Boolean).map(Number).filter(v => isFinite(v));
      if (arr.length) ev.tieTails[key][inp.dataset.ttRider] = arr; else delete ev.tieTails[key][inp.dataset.ttRider];
    });
    S.save(); S.apply();
  }

  function renderEvents(){
    return state.eventView.id ? eventDetailHtml() : eventsListHtml();
  }

  /* ---------- editores admin ---------- */
  function fld(id, label, value, attrs){
    return '<label class="adm-lbl" for="' + id + '">' + label + '</label><input class="in" id="' + id + '" ' + (attrs || 'type="text"') + ' value="' + esc(value == null ? "" : value) + '" />';
  }
  const val = (id) => { const el = $("#" + id); return el ? el.value.trim() : ""; };
  function catOptions(sel){
    const list = cats().slice();
    if (sel && !list.includes(sel)) list.push(sel);
    return '<option value="">Sin categoría</option>' + list.map(c => '<option value="' + esc(c) + '"' + (c === sel ? " selected" : "") + '>' + esc(c) + '</option>').join("");
  }
  function openEventForm(id){
    const ev = id ? findEvent(id) : null;
    A.openModal(ev ? "Editar evento" : "Agregar evento", '<input type="hidden" id="evId" value="' + esc(ev ? ev.id : "") + '" />' +
      fld("evName", "Nombre del evento", ev ? ev.name : "") + fld("evVenue", "Lienzo / sede", ev ? ev.venue : "") +
      '<div class="adm-err" id="admErr" hidden></div>' +
      '<button class="btn btn-primary btn-block" id="evSave" type="button" style="margin-top:12px">💾 Guardar evento</button>' +
      (ev ? '<button class="btn btn-bad btn-block" data-ev-del="' + esc(ev.id) + '" type="button" style="margin-top:8px">🗑️ Eliminar evento</button>' : '') +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }
  function openDayForm(evId, dayId){
    const ev = findEvent(evId);
    const d = dayId ? findDay(ev, dayId) : null;
    A.openModal(d ? "Editar día" : "Agregar día", '<input type="hidden" id="dayEv" value="' + esc(evId) + '" /><input type="hidden" id="dayId" value="' + esc(d ? d.id : "") + '" />' +
      fld("dayDate", "Fecha", d ? d.date : "", 'type="date"') +
      fld("dayLabel", "Nombre del día", d ? d.label : "Día " + ((ev.days || []).length + 1)) +
      '<button class="btn btn-primary btn-block" id="daySave" type="button" style="margin-top:12px">💾 Guardar día</button>' +
      (d ? '<button class="btn btn-bad btn-block" data-day-del="' + esc(d.id) + '" type="button" style="margin-top:8px">🗑️ Eliminar día</button>' : '') +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }
  function openLoteForm(dayId, loteId){
    let day = null, ev = null;
    events().forEach(e => (e.days || []).forEach(d => { if (d.id === dayId){ day = d; ev = e; } }));
    if (!day) return;
    const l = loteId ? findLote(day, loteId) : null;
    A.openModal(l ? "Editar lote" : "Agregar lote", '<input type="hidden" id="loteDay" value="' + esc(dayId) + '" /><input type="hidden" id="loteId" value="' + esc(l ? l.id : "") + '" />' +
      '<div class="small">' + esc(ev.name) + ' · ' + esc(fmtDate(day.date)) + '</div>' +
      fld("loteName", "Nombre del lote", l ? l.name : "Lote " + ((day.lotes || []).length + 1)) +
      '<label class="adm-lbl" for="loteCat">Categoría</label><select class="in" id="loteCat">' + catOptions(l ? l.category : "") + '</select>' +
      '<label class="adm-lbl" for="loteType">Tipo</label><select class="in" id="loteType">' + [["lote","Lote de coleadero (se califica)"],["finals","Finales de coleadero (se califica)"],["break","Descanso"],["activity","Actividad (no se califica)"]].map(o => '<option value="' + o[0] + '"' + ((l ? (l.type || "lote") : "lote") === o[0] ? " selected" : "") + '>' + o[1] + '</option>').join("") + '</select>' +
      '<div class="adm-two"><div>' + fld("loteTime", "Hora de inicio", l ? (l.start || l.time) : "", 'type="time"') + '</div><div>' + fld("loteEnd", "Hora de fin", l ? l.end : "", 'type="time"') + '</div></div>' +
      fld("loteCupo", "Charros (cupo)", l ? l.cupo : "", 'type="number" inputmode="numeric" min="0" step="1"') +
      '<button class="btn btn-primary btn-block" id="loteSave" type="button" style="margin-top:12px">💾 Guardar lote</button>' +
      (l ? '<button class="btn btn-block" data-lote-riders="' + esc(l.id) + '" type="button" style="margin-top:8px">🤠 Elegir inscritos</button>' +
        '<button class="btn btn-bad btn-block" data-lote-del="' + esc(l.id) + '" type="button" style="margin-top:8px">🗑️ Eliminar lote</button>' : '') +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }
  function openLoteRiders(loteId){
    const loc = locateLote(loteId);
    if (!loc) return;
    const set = new Set(loc.lote.riderIds || []);
    const sorted = D.competitors.slice().sort((a, b) => (a.division === loc.lote.category ? -1 : 0) - (b.division === loc.lote.category ? -1 : 0));
    A.openModal("Inscritos · " + loc.lote.name, '<div class="small" style="margin-bottom:8px">' + esc(loc.lote.category) + ' · marca a los coleadores inscritos.</div>' +
      '<div class="lote-riders">' + sorted.map(r => '<label class="an-toggle"><input type="checkbox" data-lote-rider="' + esc(loteId) + ':' + esc(r.id) + '"' + (set.has(r.id) ? " checked" : "") + ' /><span>' + esc(r.name) + ' <small class="small">· ' + esc(r.division) + '</small></span></label>').join("") + '</div>' +
      '<button class="btn btn-primary btn-block" id="evCancel" type="button" style="margin-top:8px">Listo</button>');
  }
  function openCategories(){
    const c = cats();
    A.openModal("Categorías", '<p class="small" style="margin:0 0 8px">Agrega, renombra o quita categorías. Se usan en los lotes, filtros y tarjetas.</p>' +
      c.map((x, i) => '<div class="cat-row"><input class="in" data-cat-name="' + i + '" value="' + esc(x) + '" /><button class="btn btn-bad btn-sm" data-cat-del="' + i + '" type="button" aria-label="Quitar categoría">🗑️</button></div>').join("") +
      '<div class="cat-row" style="margin-top:10px"><input class="in" id="catNew" placeholder="Nueva categoría (ej. Jefe de Jefes)" /><button class="btn btn-primary btn-sm" id="catAdd" type="button">➕ Agregar</button></div>' +
      '<div class="adm-err" id="admErr" hidden></div>' +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:10px">Listo</button>');
  }
  function renameCategory(i, name){
    const s = S.get(); const old = s.categories[i];
    if (!name || name === old) return;
    if (s.categories.includes(name)) return;
    s.categories[i] = name;
    events().forEach(e => (e.days || []).forEach(d => (d.lotes || []).forEach(l => { if (l.category === old) l.category = name; })));
    S.save(); syncDivisions();
    // actualizar categoría de coleadores
    D.competitors.forEach(r => { if (r.division === old){ r.division = name; if (DEFAULT_IDS.has(r.id)) s.edits[r.id] = Object.assign({}, s.edits[r.id] || {}, { division: name }); else { const a = (s.added || []).find(x => x.id === r.id); if (a) a.division = name; } } });
    S.save();
  }

  function openCatSettings(evId, cat){
    const ev = findEvent(evId); if (!ev) return;
    const cs = catSettings(ev, cat);
    const sc = eventScoring(ev);
    A.openModal("Ajustes · " + cat, '<input type="hidden" id="csEv" value="' + esc(evId) + '" /><input type="hidden" id="csCat" value="' + esc(cat) + '" />' +
      '<div class="adm-two"><div>' + fld("csRounds", "Rondas tabla general", cs.generalRounds, 'type="number" inputmode="numeric" min="1" max="10"') + '</div>' +
      '<div>' + fld("csCut", "Clasifican a la final (top N)", cs.cutoff, 'type="number" inputmode="numeric" min="1" max="50"') + '</div></div>' +
      fld("csFinal", "Rondas de la final", cs.finalRounds, 'type="number" inputmode="numeric" min="1" max="10"') +
      '<label class="an-toggle"><input type="checkbox" id="csLola"' + (ev.lola === true ? " checked" : "") + ' /><span>Permitir adicional por colear <b>a la Lola</b> (+2) · en CDC 2026 va apagado</span></label>' +
      fld("csFilter", "Filtro: puntos mínimos tras la 2.ª colada para tirar la 3.ª (0 = sin filtro)", cs.filterMin, 'type="number" inputmode="numeric" min="0" max="99"') +
      '<h4 class="gta adm-h">Escala de puntos del evento</h4>' +
      '<label class="adm-lbl" for="csPreset">Escala</label><select class="in" id="csPreset"><option value="fmch"' + (sc.preset === "fmch" ? " selected" : "") + '>FMCH (máximo 18 por oportunidad)</option><option value="evento"' + (sc.preset === "evento" ? " selected" : "") + '>Escala propia del evento</option></select>' +
      fld("csMax", "Máximo de puntos por oportunidad", sc.maxPerRun, 'type="number" inputmode="numeric" min="1" max="99"') +
      '<label class="adm-lbl" for="csTie">Desempate</label><select class="in" id="csTie"><option value="desempate"' + (tieBreakMode(ev) === "desempate" ? " selected" : "") + '>Cola de desempate (oficial CDC)</option><option value="fmch"' + (tieBreakMode(ev) === "fmch" ? " selected" : "") + '>FMCH: menos infracciones, luego menos adicionales</option><option value="published"' + (tieBreakMode(ev) === "published" ? " selected" : "") + '>Conservar el orden publicado</option></select>' +
      '<button class="btn btn-primary btn-block" id="csSave" type="button" style="margin-top:12px">💾 Guardar ajustes</button>' +
      '<button class="btn btn-block" id="evCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }

  /* ---------- competencia por coleador: evento/día/lote ---------- */
  function compLinkHtml(c){
    c = c || {};
    const evOpts = '<option value="">Sin evento</option>' + events().map(e => '<option value="' + esc(e.id) + '"' + (e.id === c.eventId ? " selected" : "") + '>' + esc(e.name) + '</option>').join("");
    return '<label class="adm-lbl" for="admCompEventSel">Evento</label><select class="in" id="admCompEventSel">' + evOpts + '</select>' +
      '<div id="admCompDayLote">' + dayLoteHtml(c.eventId, c.dayId, c.loteId) + '</div>';
  }
  function dayLoteHtml(evId, dayId, loteId){
    const ev = findEvent(evId);
    if (!ev) return "";
    const days = ev.days || [];
    const day = findDay(ev, dayId) || days[0];
    return '<div class="adm-two"><div><label class="adm-lbl" for="admCompDaySel">Día</label><select class="in" id="admCompDaySel">' + days.map(d => '<option value="' + esc(d.id) + '"' + (day && d.id === day.id ? " selected" : "") + '>' + esc(d.label + " · " + fmtDate(d.date)) + '</option>').join("") + '</select></div>' +
      '<div><label class="adm-lbl" for="admCompLoteSel">Lote</label><select class="in" id="admCompLoteSel">' + (day ? (day.lotes || []).map(l => '<option value="' + esc(l.id) + '"' + (l.id === loteId ? " selected" : "") + '>' + esc(l.name + " · " + l.category) + '</option>').join("") : "") + '</select></div></div>';
  }

  /* ---------- eventos de clic ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    const v = state.eventView;
    if (t.dataset.evOpen){
      state.tab = "fan"; state.sub.fan = "events";
      v.id = t.dataset.evOpen; v.dayId = ""; v.loteId = ""; v.scope = "all"; v.phase = "general";
      if (t.dataset.evCat){ v.scope = "cat:" + t.dataset.evCat; A.closeModal(); }
      A.render(); window.scrollTo({ top: 0 }); return;
    }
    if (t.id === "evBack"){ v.id = ""; A.render(); return; }
    if (t.dataset.dayTab){ v.dayId = t.dataset.dayTab; v.loteId = ""; if (v.scope === "lote") v.scope = "all"; A.render(); return; }
    if (t.dataset.loteOpen){ v.loteId = v.loteId === t.dataset.loteOpen ? "" : t.dataset.loteOpen; v.scope = v.loteId ? "lote" : "all"; A.render(); return; }
    if (t.dataset.evScope){ v.scope = t.dataset.evScope; A.render(); return; }
    if (t.dataset.evPhase){ v.phase = t.dataset.evPhase; A.render(); return; }
    if (t.dataset.passEdit && isAdmin()){ openPassEdit(t.dataset.passEdit); return; }
    if (t.id === "psSave" && isAdmin()){ const ev = findEvent(val("psEv")); if (ev){ document.querySelectorAll("[data-ps-n]").forEach(inp => { const l = linksOf(ev)[Number(inp.dataset.psN)]; if (l) l.n = Math.max(0, Number(inp.value) || 0); }); S.save(); } A.closeModal(); A.render(); return; }
    if (t.dataset.tieEdit && isAdmin()){ const [a, b, c] = t.dataset.tieEdit.split("|"); openTieEdit(a, b, c); return; }
    if (t.id === "ttSave" && isAdmin()){ saveTieEdit(); A.closeModal(); A.render(); A.toast("Desempate guardado", "", "✅"); return; }
    if (t.dataset.prizeEdit && isAdmin()){ openPrizes(t.dataset.prizeEdit); return; }
    if (t.id === "pzSave" && isAdmin()){ const ev = findEvent(val("pzEv")); if (ev){ ev.prizes = Object.assign({}, ev.prizes || {}, { pot: Number(val("pzPot")) || 0, sharePct: Number(val("pzShare")) || 70, deduct: val("pzDed") === "" ? 8000 : Number(val("pzDed")) }); S.save(); } A.closeModal(); A.render(); return; }
    if (t.id === "pcEdit"){ openPastChampions(); return; }
    if (t.id === "pcSave"){ savePastChampions(); openPastChampions(); A.render(); A.toast && A.toast("Campeones guardados"); return; }
    if (t.id === "pcAdd"){ savePastChampions(); const y = Number(($("#pcNewYear") || {}).value); if (y){ pastChampions().push({ year: y, name: "" }); S.save(); } openPastChampions(); return; }
    if (t.id === "evCancel"){ A.closeModal(); A.render(); return; }
    if (t.dataset.catSettings && isAdmin()){ const [a, b] = t.dataset.catSettings.split("|"); openCatSettings(a, b); return; }
    if (t.id === "csSave" && isAdmin()){
      const ev = findEvent(val("csEv")); const cat = val("csCat");
      if (ev){
        ev.catSettings = ev.catSettings || {};
        ev.catSettings[cat] = { generalRounds: Math.max(1, Number(val("csRounds")) || 3), cutoff: Math.max(1, Number(val("csCut")) || 5), finalRounds: Math.max(1, Number(val("csFinal")) || 3), filterMin: Math.max(0, Number(val("csFilter")) || 0) };
        const preset = $("#csPreset").value;
        ev.scoring = { preset, maxPerRun: Math.max(1, Number(val("csMax")) || (preset === "fmch" ? 18 : 15)) };
        if ($("#csLola")) ev.lola = $("#csLola").checked;
        ev.tieBreak = $("#csTie").value;
        S.get().tieBreak = ev.tieBreak;
        S.save(); S.apply();
      }
      A.closeModal(); A.render(); A.toast("Ajustes guardados", cat, "✅"); return;
    }
    if (!isAdmin()) return;
    if (t.id === "evAdd"){ openEventForm(null); return; }
    if (t.dataset.evEdit){ openEventForm(t.dataset.evEdit); return; }
    if (t.id === "evSave"){
      const name = val("evName");
      if (!name){ const er = $("#admErr"); er.hidden = false; er.textContent = "Escribe el nombre del evento."; return; }
      const id = val("evId");
      if (id){ const ev = findEvent(id); ev.name = name; ev.venue = val("evVenue"); }
      else { const ev = { id: uid("ev"), name, venue: val("evVenue"), days: [{ id: uid("d"), date: "", label: "Día 1", lotes: [] }] }; events().push(ev); v.id = ev.id; }
      S.save(); A.closeModal(); A.render(); A.toast("Evento guardado", name, "✅"); return;
    }
    if (t.dataset.evDel){
      const id = t.dataset.evDel;
      if (S.results().some(x => x.eventId === id) && !confirmDel(t)) return;
      S.get().events = events().filter(x => x.id !== id);
      S.save(); v.id = ""; A.closeModal(); A.render(); A.toast("Evento eliminado", "", "🗑️"); return;
    }
    if (t.dataset.dayAdd){ openDayForm(t.dataset.dayAdd, null); return; }
    if (t.dataset.dayEdit){ openDayForm(v.id, t.dataset.dayEdit); return; }
    if (t.id === "daySave"){
      const ev = findEvent(val("dayEv")); if (!ev) return;
      const id = val("dayId");
      if (id){ const d = findDay(ev, id); d.date = val("dayDate"); d.label = val("dayLabel") || d.label; }
      else { const d = { id: uid("d"), date: val("dayDate"), label: val("dayLabel") || ("Día " + (ev.days.length + 1)), lotes: [] }; ev.days.push(d); v.dayId = d.id; }
      S.save(); A.closeModal(); A.render(); return;
    }
    if (t.dataset.dayDel){
      const ev = findEvent(v.id); if (!ev) return;
      ev.days = ev.days.filter(d => d.id !== t.dataset.dayDel);
      S.save(); v.dayId = ""; A.closeModal(); A.render(); return;
    }
    if (t.dataset.loteAdd){ openLoteForm(t.dataset.loteAdd, null); return; }
    if (t.dataset.loteEdit){ const loc = locateLote(t.dataset.loteEdit); if (loc) openLoteForm(loc.day.id, loc.lote.id); return; }
    if (t.id === "loteSave"){
      let day = null; events().forEach(ev => (ev.days || []).forEach(d => { if (d.id === val("loteDay")) day = d; }));
      if (!day) return;
      const id = val("loteId");
      const data = { name: val("loteName") || "Lote", category: $("#loteCat").value, time: val("loteTime"), cupo: val("loteCupo") === "" ? "" : Number(val("loteCupo")), start: val("loteTime"), end: val("loteEnd"), type: $("#loteType") ? $("#loteType").value : "lote" };
      if (id){ Object.assign(findLote(day, id), data); }
      else { const l = Object.assign({ id: uid("l"), riderIds: [] }, data); day.lotes.push(l); }
      S.save(); A.closeModal(); A.render(); A.toast("Lote guardado", data.name + " · " + data.category, "✅"); return;
    }
    if (t.dataset.loteDel){
      const loc = locateLote(t.dataset.loteDel); if (!loc) return;
      loc.day.lotes = loc.day.lotes.filter(l => l.id !== loc.lote.id);
      S.save(); v.loteId = ""; A.closeModal(); A.render(); return;
    }
    if (t.dataset.loteRiders){ openLoteRiders(t.dataset.loteRiders); return; }
    if (t.id === "admCategories"){ openCategories(); return; }
    if (t.id === "catAdd"){
      const n = val("catNew");
      if (!n) return;
      if (!cats().includes(n)){ cats().push(n); S.save(); syncDivisions(); }
      openCategories(); A.render(); return;
    }
    if (t.dataset.catDel){
      const i = Number(t.dataset.catDel);
      cats().splice(i, 1); S.save(); syncDivisions(); openCategories(); A.render(); return;
    }
  });
  function confirmDel(btn){
    if (btn.dataset.sure) return true;
    btn.dataset.sure = "1"; btn.textContent = "Tiene resultados. Toca otra vez para eliminar";
    return false;
  }
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "csPreset"){ const m = $("#csMax"); if (m) m.value = el.value === "fmch" ? "18" : "15"; }
    if (el.dataset.loteRider && isAdmin()){
      const [lid, rid] = el.dataset.loteRider.split(":");
      const loc = locateLote(lid); if (!loc) return;
      const set = new Set(loc.lote.riderIds || []);
      if (el.checked) set.add(rid); else set.delete(rid);
      loc.lote.riderIds = Array.from(set);
      S.save(); return;
    }
    if (el.dataset.catName !== undefined && isAdmin()){ renameCategory(Number(el.dataset.catName), el.value.trim()); A.render(); return; }
    if (el.id === "admCompEventSel"){ const box = $("#admCompDayLote"); if (box) box.innerHTML = dayLoteHtml(el.value); return; }
    if (el.id === "admCompDaySel"){ const evId = $("#admCompEventSel").value; const box = $("#admCompDayLote"); if (box) box.innerHTML = dayLoteHtml(evId, el.value); return; }
    if (el.id === "admCompLoteSel"){
      const loc = locateLote(el.value);
      if (loc){
        const ev = $("#admCompEvent"); if (ev) ev.value = loc.ev.name;
        const dt = $("#admCompDate"); if (dt && loc.day.date) dt.value = loc.day.date;
        const dv = $("#admCompDiv"); if (dv && loc.lote.category && cats().includes(loc.lote.category)) dv.value = loc.lote.category;
      }
    }
  });

  // botón de categorías en ajustes de administrador
  A.eventsAdminHtml = () => isAdmin() ? '<button class="btn btn-block" id="admCategories" type="button">🏷️ Categorías</button>' : "";

  migrate();
  seedRealAAA();
  seedRealTables();
  S.apply();
  syncDivisions();
  A.render();

  function categoryEntries(rid){
    const out = [];
    events().forEach(ev => {
      const cats = Array.from(new Set(S.results().filter(x => x.riderId === rid).map(x => x.categoryScope || x.division).filter(Boolean)));
      cats.forEach(cat => {
        ["general", "final"].forEach(ph => {
          const t = phaseTable(ev.id, cat, ph);
          const row = t.rows.find(x => x.id === rid);
          if (!row || !row.n) return;
          const stt = (ev.tableStatus || {})[cat] || {};
          out.push({ eventId: ev.id, event: ev.name, cat, phase: ph, cols: row.cols, total: row.total, rank: row.rank, qualified: !!row.qualified, provisional: ph === "general" && !!stt.provisional, top: stt.top || 0 });
        });
      });
    });
    return out;
  }
  function categoryEntriesHtml(rid){
    const list = categoryEntries(rid);
    if (!list.length) return "";
    return '<h4 class="gta" style="margin:14px 0 6px;color:var(--gold-soft)">🏆 Resultados por categoría · Campeón de Campeones 2026</h4>' +
      list.map(x => '<div class="ig-post"><div class="ig-head"><b>' + esc(x.cat) + ' · ' + (x.phase === "final" ? "Final" : "Tabla General") + '</b><span class="tag gold">Lugar ' + x.rank + '</span></div>' +
        '<div class="small">' + x.cols.map((v, i) => ordinal(i + 1) + ' ' + (v === null ? "—" : v)).join(" · ") + ' · <b>Total ' + x.total + '</b></div>' +
        '<div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap">' + (x.provisional ? '<span class="tag o">Hasta el momento · provisional</span>' : '') + (x.top ? '<span class="tag">Top ' + x.top + ' publicado</span>' : '') + (x.phase === "general" && x.qualified ? '<span class="tag ok">Clasificado a la Final</span>' : '') + '</div>' +
        '<button class="btn btn-sm btn-block" data-ev-open="' + esc(x.eventId) + '" data-ev-cat="' + esc(x.cat) + '" type="button" style="margin-top:6px">Ver tabla</button></div>').join("");
  }

  window.CDC_EVENTS = { categoryEntries, categoryEntriesHtml, champions, phaseTable, catSettings, eventScoring, phaseOf, events, findEvent, findDay, findLote, locateLote, ensureLoteFor, renderEvents, loteStandings, eventStandings, cats, syncDivisions, compLinkHtml, migrate, fmtDate, fmtTime, catLabel, catPillsGrouped, isJuv, filterInfo };
})();
