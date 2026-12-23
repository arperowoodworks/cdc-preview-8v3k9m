/* CDC · Motor de puntuación FMCH (Reglamento 2024–2028, Cap. XIV) + Modo Anotador + Reglas del evento */
(function(){
  "use strict";
  const A = window.CDC_ADMIN;
  if (!A || !A.store) return;
  const D = A.D, state = A.state, $ = A.$, esc = A.esc;
  const S = A.store;

  /* ---------- Catálogo oficial ---------- */
  const FALLS = [
    { id: "rd",  label: "Redonda derecha",        pts: 12, ico: "🔄" },
    { id: "md",  label: "Media derecha",          pts: 10, ico: "↪️" },
    { id: "sld", label: "Sobre lomo derecha",     pts: 10, ico: "🐂" },
    { id: "rc",  label: "Redonda contraria",      pts: 8,  ico: "↩️" },
    { id: "sli", label: "Sobre lomo izquierda",   pts: 6,  ico: "🐃" },
    { id: "mc",  label: "Media contraria",        pts: 6,  ico: "⤴️" },
    { id: "pz",  label: "Panzazo",                pts: 6,  ico: "🫃" },
    { id: "st",  label: "Sentón",                 pts: 6,  ico: "🪑" },
    { id: "mo",  label: "Molinete",               pts: 6,  ico: "🌀" },
    { id: "sin", label: "Sin caída",              pts: 0,  ico: "🚫" }
  ];
  const DISTS = [
    { id: "d30",  label: "Antes de 30 m", pts: 3, dq: false },
    { id: "d40",  label: "30–40 m",       pts: 2, dq: false },
    { id: "d50",  label: "40–50 m",       pts: 1, dq: false },
    { id: "d60",  label: "50–60 m",       pts: 0, dq: false },
    { id: "d60p", label: "Más de 60 m",   pts: 0, dq: true }
  ];
  const FOULS = [
    { id: "I",    n: "I",    label: "No saludar", pts: -2, g: "a" },
    { id: "II",   n: "II",   label: "No pachonear", pts: -2, g: "a" },
    { id: "III",  n: "III",  label: "No agarrar la cola", pts: -2, g: "a" },
    { id: "IV",   n: "IV",   label: "Recargarse o sujetarse del caballo o de la cabeza de la silla", pts: -2, g: "b" },
    { id: "V",    n: "V",    label: "Arcionar o intentarlo en dos o más intentos", pts: -2, g: "b", zeroFall: true, note: "La caída no cuenta" },
    { id: "VI",   n: "VI",   label: "Que el auxiliar entre a ayudar", pts: -2, g: "c" },
    { id: "VII",  n: "VII",  label: "Perder, romper o desabrochar equipo (estribo, sombrero, cuarta, riendas, etc.)", pts: -2, g: "b" },
    { id: "VIII", n: "VIII", label: "Estirar mal amarrado (arción alto, mano delante de la pierna, amarrar en la bota o pisar la cola)", pts: -2, g: "b" },
    { id: "IX",   n: "IX",   label: "Encorvarse al jalar", pts: -2, g: "b" },
    { id: "X",    n: "X",    label: "Castigar al caballo sin necesidad", pts: -2, g: "b" },
    { id: "XI",   n: "XI",   label: "Arcionar después de 60 m", pts: -2, g: "d" },
    { id: "XII",  n: "XII",  label: "No detener por completo el caballo al terminar", pts: -2, g: "d" },
    { id: "XIII", n: "XIII", label: "Estrellar el caballo contra la barda o las tablas", pts: -2, g: "d" },
    { id: "XIV",  n: "XIV",  label: "Quitarse el sombrero al jalar o descubrirse la cabeza", pts: -2, g: "b" },
    { id: "XV",   n: "XV",   label: "Amarrar arriba de la rodilla", pts: -4, g: "b", zeroFall: true, note: "La caída no cuenta" },
    { id: "XVI",  n: "XVI",  label: "Auxiliar del lado izquierdo o jinete “sombra” en el área de 5 m", pts: -4, g: "c" },
    { id: "XVII", n: "XVII", label: "Más de un charro apachurrando al novillo", pts: -4, g: "c" },
    { id: "XVIII",n: "XVIII",label: "Lesionar al caballo y que quede cojo", pts: -4, g: "b", note: "La caída sí cuenta" },
    { id: "XIX",  n: "XIX",  label: "Que el novillo caiga después de 70 m", pts: -4, g: "d" },
    { id: "XX",   n: "XX",   label: "Calentar o usar la puerta de salida fuera del turno de su equipo", pts: -2, g: "d", note: "Por coleador y por vez" },
    { id: "XXI",  n: "XXI",  label: "Sujetar las riendas en forma de ramo", pts: -2, g: "b" }
  ];
  const FOUL_GROUPS = [
    { id: "a", label: "Saludo, pachoneo y cola" },
    { id: "b", label: "Durante la suerte" },
    { id: "c", label: "Auxiliares y otros charros" },
    { id: "d", label: "Distancia, final y orden" }
  ];
  const DQS = [
    { n: 1,  label: "Cuartear o lazar el caballo del coleador para arriarlo, a propósito o no" },
    { n: 2,  label: "Que el novillo salga por detrás del caballo o se vaya al contralienzo con el caballo viendo al partidero" },
    { n: 3,  label: "Que el novillo entre a la zona de espera de 5 a 20 m junto a la barda" },
    { n: 4,  label: "Arrear o apachurrar al novillo por más de 10 m" },
    { n: 5,  label: "Dar “sombra” o “lado” después de 20 m" },
    { n: 6,  label: "Caerse del caballo o cambiar de caballo (con infracción de 6 puntos)" },
    { n: 7,  label: "Caer con todo y caballo" },
    { n: 8,  label: "Salir con algún estribo amarrado", allThree: true, note: "Pierde las 3 oportunidades" },
    { n: 9,  label: "Amarrar arriba de la rodilla" },
    { n: 10, label: "Derribar al novillo cuando regresa del ruedo hacia el partidero" },
    { n: 11, label: "Perder la continuidad de la carrera después de 10 m" },
    { n: 12, label: "Aplicar brea o cualquier sustancia a la cola" },
    { n: 13, label: "Usar guantes de cualquier tipo" },
    { n: 14, label: "Derribar jalando con la mano o amarrado solo con la pierna (sin arción)" },
    { n: 15, label: "Que alguien le entregue la cola al coleador" }
  ];
  const REPLAYS = [
    { id: "art117", label: "Se rompe la cola estando arcionado y el novillo no cae", art: "Art. 117" },
    { id: "art131", label: "El novillo se echa o cae antes de 30 m (salvo que lo haya tumbado con el caballo)", art: "Art. 131" }
  ];
  const KIND_LABEL = { score: "Puntaje", dq: "Descalificada", replay: "Repetición" };

  /* ---------- Reglas del evento ---------- */
  function rules(){
    const r = S.get().eventRules || {};
    const loc = (typeof activeLoc === "function") ? activeLoc() : null;
    let rr = r; if (loc && loc.ev && typeof loc.ev.lola === "boolean") rr = Object.assign({}, r, { lola: loc.ev.lola });
    return { lola: rr.lola !== false, secondArcionDq: !!rr.secondArcionDq, custom: Array.isArray(rr.custom) ? rr.custom : [] };
  }
  function allFalls(){
    return FALLS.concat(rules().custom.filter(c => c.kind === "suerte").map(c => ({ id: c.id, label: c.name, pts: Number(c.pts) || 0, ico: "⭐", custom: true })));
  }
  function customBonuses(){ return rules().custom.filter(c => c.kind === "bono"); }

  /* ---------- Cálculo ---------- */
  // ch: { kind, fallId, distId, lola, noApretador, customBonusIds:[], foulIds:[], dqNums:[] }
  function calc(ch){
    const R = rules();
    const out = { base: 0, distPts: 0, bonusPts: 0, foulPts: 0, total: 0, lines: [], dq: false, replay: ch.kind === "replay", lostAll: false, fallZeroed: false };
    const fouls = (ch.foulIds || []).map(id => FOULS.find(f => f.id === id)).filter(Boolean);
    fouls.forEach(f => { out.foulPts += -f.pts; });
    if (ch.kind === "replay"){
      const rp = REPLAYS.find(x => x.id === ch.replayReason);
      out.lines.push({ t: "Repetición de la oportunidad" + (rp ? " · " + rp.art : ""), v: "—", k: "info" });
      out.foulPts = 0;
      return out;
    }
    const dqs = (ch.dqNums || []).slice();
    const dist = DISTS.find(d => d.id === ch.distId);
    if (dist && dist.dq && ch.fallId && ch.fallId !== "sin" && ch.kind !== "dq") dqs.push("60m");
    if (R.secondArcionDq && fouls.some(f => f.id === "V") && ch.kind !== "dq") dqs.push("V");
    if (ch.kind === "dq" || dqs.length){
      out.dq = true;
      dqs.forEach(n => {
        if (n === "60m") out.lines.push({ t: "Caída después de 60 m · Descalificada (Art. 123)", v: "0", k: "bad" });
        else if (n === "V") out.lines.push({ t: "Segundo intento de arcionar · Descalificada (regla del evento)", v: "0", k: "bad" });
        else {
          const d = DQS.find(x => x.n === Number(n));
          if (d){ out.lines.push({ t: "Descalificación " + d.n + ": " + d.label, v: "0", k: "bad" }); if (d.allThree) out.lostAll = true; }
        }
      });
      if (ch.kind === "dq" && !(ch.dqNums || []).length) out.lines.push({ t: "Oportunidad descalificada", v: "0", k: "bad" });
      if ((ch.dqNums || []).map(Number).includes(6)){ out.foulPts += 6; out.lines.push({ t: "Infracción por caerse o cambiar de caballo", v: "−6", k: "bad" }); }
      if (out.foulPts) out.lines.push({ t: "Infracciones registradas (se guardan aparte)", v: "−" + out.foulPts, k: "muted" });
      out.total = 0;
      return out;
    }
    const fall = allFalls().find(f => f.id === ch.fallId);
    if (!fall){ out.lines.push({ t: "Elige la caída", v: "", k: "muted" }); return out; }
    const noFall = fall.id === "sin" || fall.pts === 0 && !fall.custom;
    out.base = fall.pts;
    out.lines.push({ t: fall.label, v: String(fall.pts), k: "base" });
    const zeroByFoul = fouls.some(f => f.zeroFall);
    if (!noFall && dist){
      out.distPts = dist.pts;
      if (dist.pts) out.lines.push({ t: "Distancia " + dist.label.toLowerCase(), v: "+" + dist.pts, k: "bonus" });
    }
    let extra = 0;
    if (!noFall && ch.lola && R.lola){ extra += 2; out.lines.push({ t: "Colear a la Lola", v: "+2", k: "bonus" }); }
    if (!noFall && ch.noApretador){ extra += 1; out.lines.push({ t: "Sin apretador", v: "+1", k: "bonus" }); }
    if (!noFall) (ch.customBonusIds || []).forEach(id => {
      const c = customBonuses().find(x => x.id === id);
      if (c){ extra += Number(c.pts) || 0; out.lines.push({ t: c.name + " (regla local)", v: (c.pts >= 0 ? "+" : "−") + Math.abs(c.pts), k: "bonus" }); }
    });
    out.bonusPts = out.distPts + extra;
    if (zeroByFoul){
      out.fallZeroed = true;
      out.lines.push({ t: "La caída no cuenta por infracción", v: "−" + (out.base + out.bonusPts), k: "bad" });
    }
    fouls.forEach(f => out.lines.push({ t: "Infracción " + f.n + ": " + f.label, v: String(f.pts).replace("-", "−"), k: "bad" }));
    const scoring = zeroByFoul ? 0 : out.base + out.bonusPts;
    out.total = scoring - out.foulPts;
    return out;
  }

  /* ---------- Orden de salida ---------- */
  /* Lote activo: evento → día → lote */
  function EV(){ return window.CDC_EVENTS; }
  function activeLoc(){
    if (!an.loteId || !EV()) return null;
    return EV().locateLote(an.loteId);
  }
  function scorable(l){ const t = l.type || "lote"; return an.phase === "final" ? t === "finals" : t === "lote"; }
  function ensureLote(){
    const E = EV(); if (!E) return;
    if (an.loteId && E.locateLote(an.loteId)) return;
    const evs = E.events();
    const ev = E.findEvent(an.eventId) || evs.find(e => e.official) || evs[0];
    if (!ev){ an.loteId = ""; return; }
    an.eventId = ev.id;
    const days = ev.days || [];
    const day = E.findDay(ev, an.dayId) || days.find(d => (d.lotes || []).some(scorable)) || days[0];
    if (!day){ an.loteId = ""; return; }
    an.dayId = day.id;
    const l = (day.lotes || []).find(scorable);
    an.loteId = l ? l.id : "";
  }
  function roundsNow(){
    const loc = activeLoc();
    if (!loc || !EV().catSettings) return 3;
    const cs = EV().catSettings(loc.ev, loc.lote.category || "AAA");
    return an.phase === "final" ? cs.finalRounds : cs.generalRounds;
  }
  function lineup(div){
    const loc = activeLoc();
    if (loc){
      const idsL = loc.lote.riderIds || [];
      if (idsL.length) return idsL.map(id => D.competitors.find(r => r.id === id)).filter(Boolean);
      if (loc.lote.type === "finals") return [];
      const cats = loc.lote.categories || [loc.lote.category];
      return D.competitors.filter(r => cats.includes(r.division));
    }
    return D.competitors.filter(r => r.division === div);
  }
  function riderChances(rid){
    const lid = activeLoc() ? an.loteId : "";
    return S.results().filter(x => x.source === "anotador" && x.riderId === rid && (!lid || x.loteId === lid));
  }
  function activeCat(){
    const loc = activeLoc();
    return loc ? (loc.lote.category || (loc.lote.categories || [])[0] || "") : "";
  }
  function filterOf(rid){
    const loc = activeLoc();
    if (!loc || !EV() || !EV().filterInfo) return null;
    return EV().filterInfo(loc.ev.id, activeCat(), rid, an.phase === "final" ? "final" : "general");
  }
  function blockedByFilter(rid, cola){
    if (Number(cola) < 3) return false;
    const f = filterOf(rid);
    return !!(f && f.failed);
  }
  function catRidersResults(rid){
    const loc = activeLoc();
    const ph = an.phase === "final" ? "final" : "general";
    return S.results().filter(x => x.riderId === rid && (x.phase || "general") === ph && (!loc || x.eventId === loc.ev.id || x.loteId === an.loteId) && (!activeCat() || (x.categoryScope || x.division || "") === activeCat() || !loc));
  }
  function lostAll(rid){
    return riderChances(rid).some(x => x.lostAll);
  }
  function nextSlot(div){
    for (let cola = 1; cola <= roundsNow(); cola++){
      const list = lineup(div);
      for (let i = 0; i < list.length; i++){
        const r = list[i];
        if (lostAll(r.id) || blockedByFilter(r.id, cola)) continue;
        const done = riderChances(r.id).filter(x => x.kind !== "replay" && x.colaNum === cola).length;
        if (!done) return { riderId: r.id, colaNum: cola, idx: i };
      }
    }
    return null;
  }
  function upcoming(div, n){
    // simula los siguientes turnos sin guardar
    const fake = [];
    const res = S.results();
    const out = [];
    const lid1 = activeLoc() ? an.loteId : "";
    const has = (rid, cola) => res.concat(fake).some(x => x.source === "anotador" && x.riderId === rid && x.kind !== "replay" && x.colaNum === cola && (!lid1 || x.loteId === lid1));
    const lid0 = activeLoc() ? an.loteId : "";
    const lost = (rid) => res.some(x => x.source === "anotador" && x.riderId === rid && x.lostAll && (!lid0 || x.loteId === lid0));
    for (let cola = 1; cola <= roundsNow() && out.length < n; cola++){
      for (const r of lineup(div)){
        if (out.length >= n) break;
        if (lost(r.id) || has(r.id, cola) || blockedByFilter(r.id, cola)) continue;
        out.push({ rider: r, colaNum: cola });
        fake.push({ source: "anotador", riderId: r.id, kind: "score", colaNum: cola });
      }
    }
    return out;
  }

  /* ---------- Estado de captura ---------- */
  function blankSel(){ return { fallId: "", distId: "", lola: false, noApretador: false, customBonusIds: [], foulIds: [] }; }
  const an = state.anotador = state.anotador || { div: "AAA", riderId: "", colaNum: 0, sel: blankSel(), editId: "", showLog: false, lastSaved: null };
  let sheetPick = [];

  function currentRider(){
    if (an.editId){
      const e = S.results().find(x => x.id === an.editId);
      if (e) return { riderId: e.riderId, colaNum: e.colaNum, editing: e };
      an.editId = "";
    }
    if (an.riderId && D.competitors.find(r => r.id === an.riderId)){
      const r = D.competitors.find(x => x.id === an.riderId);
      if (lineup(an.div).some(x => x.id === r.id) || !activeLoc()) return { riderId: an.riderId, colaNum: an.colaNum || 1, manual: true };
    }
    const s = nextSlot(an.div);
    return s ? { riderId: s.riderId, colaNum: s.colaNum } : null;
  }

  function fmtSigned(n){ return (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n); }

  function breakdownHtml(c){
    return '<div class="an-break">' + c.lines.map(l =>
      '<div class="an-bl ' + l.k + '"><span>' + esc(l.t) + '</span><b>' + esc(l.v) + '</b></div>').join("") + '</div>';
  }

  function pickerHtml(){
    const E = EV(); if (!E) return "";
    ensureLote();
    const evs = E.events();
    const ev = E.findEvent(an.eventId);
    const days = ev ? (ev.days || []) : [];
    const day = ev ? E.findDay(ev, an.dayId) : null;
    const lotes = day ? (day.lotes || []).filter(scorable) : [];
    const loc = activeLoc();
    const loteLabel = (l) => (l.type === "finals" ? l.name : ((l.title || l.category) + (l.name ? " · " + l.name : ""))) + (l.start ? " · " + E.fmtTime(l.start) : "");
    return '<div class="an-picker">' +
      '<div class="subtabs an-phase"><button class="subtab ' + (an.phase !== "final" ? "active" : "") + '" data-an-phase="general" type="button">Tabla General</button><button class="subtab ' + (an.phase === "final" ? "active" : "") + '" data-an-phase="final" type="button">Final</button></div>' +
      '<label class="adm-lbl" for="anEventSel">Evento</label><select class="in" id="anEventSel">' + evs.map(e => '<option value="' + esc(e.id) + '"' + (e.id === an.eventId ? " selected" : "") + '>' + esc(e.name) + '</option>').join("") + '</select>' +
      '<div class="an-two"><div><label class="adm-lbl" for="anDaySel">Día</label><select class="in" id="anDaySel">' + days.map(d => '<option value="' + esc(d.id) + '"' + (d.id === an.dayId ? " selected" : "") + '>' + esc(d.tab || d.label) + '</option>').join("") + '</select></div>' +
      '<div><label class="adm-lbl" for="anLoteSel">Lote</label><select class="in" id="anLoteSel">' + (lotes.length ? lotes.map(l => '<option value="' + esc(l.id) + '"' + (l.id === an.loteId ? " selected" : "") + '>' + esc(loteLabel(l)) + '</option>').join("") : '<option value="">Sin lotes de coleadero</option>') + '</select></div></div>' +
      (loc && !(loc.lote.riderIds || []).length && loc.lote.type !== "finals" ? '<div class="small" style="margin-top:6px">Este lote no tiene inscritos capturados: se usan los coleadores de la categoría ' + esc((loc.lote.categories || [loc.lote.category]).join(" y ")) + '.</div>' : '') +
      (loc && loc.lote.type === "finals" && !(loc.lote.riderIds || []).length ? '<div class="small" style="margin-top:6px">Agrega a los finalistas en Afición → Eventos → Dom 29 → Finalistas.</div>' : '') +
    '</div>';
  }
  function scopeLabel(){
    const loc = activeLoc();
    if (!loc) return an.div;
    return loc.lote.type === "finals" ? loc.lote.name : ((loc.lote.title || loc.lote.category) + (loc.lote.name ? " · " + loc.lote.name : ""));
  }

  function render(){
    const isAdmin = A.isAdmin();
    const R = rules();
    ensureLote();
    const cur = currentRider();
    const divPills = '<div class="scroll-row an-divs">' + D.divisions.map(d =>
      '<button class="pill ' + (an.div === d ? "active" : "") + '" data-an-div="' + esc(d) + '" type="button">' + esc(d) + '</button>').join("") + '</div>';

    if (!isAdmin){
      // Vista pública: solo lectura de lo anotado
      const saved = S.results().filter(x => x.source === "anotador" && (!an.loteId || x.loteId === an.loteId)).slice().reverse();
      return '<div class="card card-hero">' +
        '<div class="sec-head"><div><span class="tag gold">ANOTADOR OFICIAL</span><h3 class="gta" style="margin-top:4px">Modo Anotador · ' + esc(scopeLabel()) + '</h3></div><span class="tag">Solo lectura</span></div>' +
        pickerHtml() +
        upNextHtml(an.div) +
        (saved.length ? '<h4 class="gta an-h">Últimas coladas anotadas</h4>' + saved.slice(0, 12).map(savedRow).join("") : '<div class="small" style="margin-top:8px">Todavía no hay coladas anotadas en esta categoría.</div>') +
        '<div class="small" style="margin-top:10px">Solo el administrador puede anotar puntajes.</div>' +
      '</div>';
    }

    const rider = cur ? D.competitors.find(r => r.id === cur.riderId) : null;
    const sel = an.sel;
    const ch = Object.assign({ kind: "score" }, sel);
    const c = calc(ch);
    const ready = !!sel.fallId && (sel.fallId === "sin" || !!sel.distId);

    let html = '<div class="card an-card">' +
      '<div class="sec-head"><div><span class="tag gold">MODO ANOTADOR · FMCH</span><h3 class="gta" style="margin-top:4px">' + (cur && cur.editing ? "Corregir colada" : "Anotar colada") + '</h3></div>' +
        '<button class="btn btn-sm" id="anRules" type="button">⚙️ Reglas</button></div>' +
      pickerHtml();

    if (!rider){
      html += lineup(an.div).length
        ? '<div class="leader-box" style="margin-top:8px"><div><b>Se terminaron las vueltas de ' + esc(scopeLabel()) + '.</b><div class="small">Puedes corregir coladas desde la bitácora.</div></div></div>'
        : '<div class="leader-box" style="margin-top:8px"><div><b>Este lote todavía no tiene coleadores.</b><div class="small">Agrégalos en Afición → Eventos → el lote → 🤠 Inscritos (modo administrador), o elige otro lote.</div></div></div>';
    } else if (!cur.editing && blockedByFilter(rider.id, cur.colaNum)) {
      const f = filterOf(rider.id);
      html += '<div class="an-turn npf"><div class="small">COLA ' + cur.colaNum + ' · ' + esc(scopeLabel()) + '</div><div class="gta an-turn-name">' + esc(rider.name) + '</div>' +
        '<div class="tag o" style="margin-top:6px">No pasó filtro</div><div class="small" style="margin-top:6px">Tiene ' + f.sum + ' pts después de la 2.ª colada y se necesitan ' + f.min + '. No tira la 3.ª colada.</div>' +
        '<button class="btn btn-primary btn-block" id="anAutoTurn" type="button" style="margin-top:10px">Siguiente coleador</button></div>';
    } else {
      const opts = lineup(an.div).map(r => '<option value="' + esc(r.id) + '"' + (r.id === rider.id ? " selected" : "") + '>' + esc(r.name) + '</option>').join("");
      html += '<div class="an-turn' + (cur.editing ? " editing" : "") + '">' +
        '<div class="small">' + (cur.editing ? "CORRIGIENDO" : cur.manual ? "ELEGIDO A MANO" : "SIGUE EN TURNO") + ' · COLA ' + cur.colaNum + ' · ' + esc(scopeLabel()) + '</div>' +
        '<div class="gta an-turn-name">' + esc(rider.name) + '</div>' +
        '<div class="small">' + esc(rider.team || "") + '</div>' +
        (cur.editing ? '' : '<details class="an-change"><summary>Cambiar coleador o cola</summary><div class="an-two">' +
          '<select class="in" id="anRiderSel">' + opts + '</select>' +
          '<select class="in" id="anColaSel">' + Array.from({ length: roundsNow() }, (_, k) => k + 1).map(n => '<option value="' + n + '"' + (n === cur.colaNum ? " selected" : "") + '>Cola ' + n + '</option>').join("") + '</select>' +
          '</div>' + (cur.manual ? '<button class="btn btn-sm btn-block" id="anAutoTurn" type="button" style="margin-top:8px">Volver al turno automático</button>' : '') + '</details>') +
      '</div>';

      // Paso 1: caída
      html += '<div class="gta an-step">1. Toca la caída que viste</div><div class="an-grid">' +
        allFalls().map(f => '<button class="an-btn' + (sel.fallId === f.id ? " sel" : "") + '" data-an-fall="' + esc(f.id) + '" type="button">' +
          '<span class="an-ico">' + f.ico + '</span><span class="an-lbl">' + esc(f.label) + '</span><b>' + f.pts + '</b></button>').join("") +
        '</div>';

      // Paso 2: distancia y bonos
      const noFall = sel.fallId === "sin";
      html += '<div class="gta an-step">2. Distancia y adicionales</div><div class="an-grid five">' +
        DISTS.map(d => '<button class="an-btn dist' + (sel.distId === d.id ? (d.dq ? " sel-bad" : " sel") : "") + '" data-an-dist="' + d.id + '" type="button"' + (noFall ? " disabled" : "") + '>' +
          '<span class="an-lbl">' + esc(d.label) + '</span><b>' + (d.dq ? "DESC." : "+" + d.pts) + '</b></button>').join("") +
        '</div><div class="an-grid two">' +
        (R.lola ? '<button class="an-btn bonus' + (sel.lola ? " sel" : "") + '" data-an-lola type="button"' + (noFall ? " disabled" : "") + '><span class="an-ico">🤠</span><span class="an-lbl">A la Lola</span><b>+2</b></button>' : '') +
        '<button class="an-btn bonus' + (sel.noApretador ? " sel" : "") + '" data-an-noap type="button"' + (noFall ? " disabled" : "") + '><span class="an-ico">🐎</span><span class="an-lbl">Sin apretador</span><b>+1</b></button>' +
        customBonuses().map(b => '<button class="an-btn bonus' + (sel.customBonusIds.includes(b.id) ? " sel" : "") + '" data-an-cbonus="' + esc(b.id) + '" type="button"' + (noFall ? " disabled" : "") + '><span class="an-ico">⭐</span><span class="an-lbl">' + esc(b.name) + '</span><b>' + fmtSigned(Number(b.pts) || 0) + '</b></button>').join("") +
        '</div>';

      // Paso 3: infracciones
      html += '<div class="gta an-step">3. Infracciones (puedes marcar varias)</div>';
      FOUL_GROUPS.forEach(g => {
        html += '<div class="an-group">' + esc(g.label) + '</div><div class="an-fouls">' +
          FOULS.filter(f => f.g === g.id).map(f => {
            const on = sel.foulIds.includes(f.id);
            const vNote = (f.id === "V" && R.secondArcionDq) ? "Descalifica (regla del evento)" : f.note;
            return '<button class="an-foul' + (on ? " sel-bad" : "") + '" data-an-foul="' + f.id + '" type="button" aria-pressed="' + on + '">' +
              '<span class="an-num">' + f.n + '</span><span class="an-fl">' + esc(f.label) + (vNote ? '<small>' + esc(vNote) + '</small>' : '') + '</span><b>' + String(f.pts).replace("-", "−") + '</b></button>';
          }).join("") + '</div>';
      });

      // Resultado
      html += '<div class="an-result' + (c.dq ? " dq" : "") + '">' +
        '<div class="small">PUNTOS DE LA COLADA</div>' +
        '<div class="gta an-big" id="anTotal">' + (sel.fallId ? c.total : "—") + '</div>' +
        (sel.fallId ? breakdownHtml(c) : '<div class="small">Toca la caída para calcular.</div>') +
        (sel.fallId ? '<div class="an-sep small">Adicionales: <b>' + (c.fallZeroed || c.dq ? 0 : c.bonusPts) + '</b> · Infracciones: <b>' + c.foulPts + '</b></div>' : '') +
      '</div>';

      html += '<button class="btn btn-primary btn-block an-confirm" id="anConfirm" type="button"' + (ready ? "" : " disabled") + '>✅ ' + (cur.editing ? "Guardar corrección" : "Confirmar colada") + '</button>' +
        '<div class="an-three">' +
          '<button class="btn btn-bad" id="anDqOpen" type="button">⛔ Descalificar</button>' +
          '<button class="btn" id="anReplayOpen" type="button">🔁 Repetir oportunidad</button>' +
          (cur.editing ? '<button class="btn" id="anCancelEdit" type="button">Cancelar</button>' : '<button class="btn" id="anUndo" type="button">↩️ Deshacer</button>') +
        '</div>' +
        (cur.editing ? '' : '<button class="btn btn-block" id="anProtest" type="button" style="margin-top:8px">⚠️ Reclamo improcedente −2</button>');
    }
    html += '</div>';

    // Turnos y bitácora
    html += '<div class="card">' + upNextHtml(an.div) + '</div>';
    const log = (S.get().scoreLog || []).slice().reverse();
    const saved = S.results().filter(x => x.source === "anotador").slice().reverse();
    html += '<div class="card"><div class="sec-head"><h3 class="gta">📋 Bitácora del anotador</h3><span class="tag">' + saved.length + '</span></div>' +
      (saved.length ? saved.map(x => savedRow(x, true)).join("") : '<div class="small">Todavía no hay coladas anotadas.</div>') +
      (log.length ? '<details class="an-change" style="margin-top:8px"><summary>Ver movimientos (' + log.length + ')</summary>' +
        log.slice(0, 60).map(l => '<div class="small an-logline"><b>' + esc(l.time) + '</b> · ' + esc(l.text) + '</div>').join("") + '</details>' : '') +
      '</div>';
    return html;
  }

  function upNextHtml(div){
    ensureLote();
    const up = upcoming(div, 3);
    const labels = ["EN PUERTA", "SIGUE (2.º)", "EN ESPERA (3.º)"];
    if (!up.length) return '<div class="small">No quedan turnos pendientes en ' + esc(scopeLabel()) + '.</div>';
    return '<div class="gta an-step" style="margin-top:0">Orden de salida · ' + esc(scopeLabel()) + '</div><div class="queue-grid">' +
      up.map((u, i) => '<div class="q-slot' + (i === 0 ? " now" : "") + '"><div class="lbl">' + labels[i] + '</div><div class="nm">' + esc(u.rider.name) + '</div><div class="small">Cola ' + u.colaNum + '</div></div>').join("") +
      '</div>';
  }

  function savedRow(x, admin){
    const r = D.competitors.find(c => c.id === x.riderId);
    const desc = x.kind === "replay" ? "Repetición · " + ((REPLAYS.find(p => p.id === x.replayReason) || {}).art || "")
      : x.kind === "dq" ? "Descalificada" + (x.lostAll ? " · pierde las 3 colas" : "")
      : (x.fallLabel || "") + (x.distLabel ? " · " + x.distLabel : "");
    return '<div class="row-item an-saved"><div style="min-width:0"><div style="font-weight:700">' + esc(r ? r.name : x.riderName || "") + ' · Cola ' + x.colaNum + '</div>' +
      '<div class="small">' + esc(desc) + (x.kind === "score" ? ' · Adic. ' + (x.bonusPts || 0) + ' · Infr. ' + (x.infractionPts || 0) : '') + (x.edited ? ' · corregida' : '') + '</div></div>' +
      '<div style="display:flex;align-items:center;gap:8px"><div class="gta" style="font-size:22px;color:' + (x.kind === "score" ? "var(--ok)" : "var(--gold-soft)") + '">' + (x.kind === "replay" ? "—" : x.total) + '</div>' +
      (admin ? '<button class="btn btn-sm" data-an-edit="' + esc(x.id) + '" type="button">✏️</button>' : '') + '</div></div>';
  }

  /* ---------- Guardar ---------- */
  function nowTime(){ return new Date().toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit" }); }
  function logMove(text){
    const s = S.get();
    s.scoreLog = (s.scoreLog || []).concat([{ time: nowTime(), text }]).slice(-200);
  }
  function snapshot(x){
    const o = Object.assign({}, x); return o;
  }
  function buildEntry(cur, kind, extra){
    const rider = D.competitors.find(r => r.id === cur.riderId);
    const sel = an.sel;
    const ch = Object.assign({ kind }, sel, extra || {});
    const c = calc(ch);
    const fall = allFalls().find(f => f.id === sel.fallId);
    const dist = DISTS.find(d => d.id === sel.distId);
    return {
      id: "a-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      source: "anotador",
      kind: c.dq && kind === "score" ? "dq" : kind,
      riderId: cur.riderId, riderName: rider ? rider.name : "",
      division: (activeLoc() && activeLoc().lote.category) || (rider ? rider.division : an.div),
      eventId: activeLoc() ? activeLoc().ev.id : "", dayId: activeLoc() ? activeLoc().day.id : "", loteId: activeLoc() ? an.loteId : "",
      phase: an.phase === "final" ? "final" : "general",
      categoryScope: activeLoc() ? (activeLoc().lote.category || "") : "",
      colaNum: cur.colaNum,
      fallId: sel.fallId, fallLabel: fall ? fall.label : "",
      distId: sel.distId, distLabel: dist ? dist.label : "",
      lola: !!sel.lola, noApretador: !!sel.noApretador, customBonusIds: sel.customBonusIds.slice(),
      foulIds: sel.foulIds.slice(),
      dqNums: (extra && extra.dqNums) || (c.dq ? ["auto"] : []),
      replayReason: (extra && extra.replayReason) || "",
      base: c.base, bonusPts: (c.dq || c.fallZeroed) ? 0 : c.bonusPts, infractionPts: c.foulPts,
      total: kind === "replay" ? 0 : c.total,
      lostAll: !!c.lostAll,
      lines: c.lines,
      at: new Date().toISOString()
    };
  }

  function saveChance(kind, extra){
    const cur = currentRider();
    if (!cur) return;
    const s = S.get();
    s.results = s.results || [];
    const entry = buildEntry(cur, kind, extra);
    const r = D.competitors.find(x => x.id === cur.riderId);
    const nm = r ? r.name : "";
    if (cur.editing){
      const i = s.results.findIndex(x => x.id === cur.editing.id);
      if (i >= 0){
        entry.id = cur.editing.id;
        entry.edited = true;
        logMove("Corrección: " + nm + " · Cola " + cur.colaNum + " · antes " + cur.editing.total + ", ahora " + (entry.kind === "replay" ? "repetición" : entry.total));
        s.undoStack = (s.undoStack || []).concat([{ type: "edit", before: snapshot(cur.editing) }]);
        s.results[i] = entry;
      }
      an.editId = "";
    } else {
      s.results.push(entry);
      s.undoStack = (s.undoStack || []).concat([{ type: "add", id: entry.id }]);
      const what = entry.kind === "replay" ? "repetición de oportunidad" : entry.kind === "dq" ? "descalificada (0)" : entry.total + " pts";
      logMove("Anotada: " + nm + " · Cola " + cur.colaNum + " · " + what + (entry.lostAll ? " · pierde las 3 colas" : ""));
    }
    s.undoStack = s.undoStack.slice(-50);
    S.save();
    S.apply();
    an.sel = blankSel();
    an.riderId = ""; an.colaNum = 0;
    an.lastSaved = entry.id;
    A.closeModal();
    A.render();
    const pts = entry.kind === "replay" ? "Se repite la oportunidad" : entry.kind === "dq" ? "Descalificada · 0 pts" : entry.total + " pts";
    A.toast("Colada guardada", nm + " · Cola " + cur.colaNum + " · " + pts + ". Tarjetas y tabla actualizadas.", "✅");
    if (entry.kind === "score" && r){
      A.notify && A.notify("⚖️", "Puntaje oficial · " + r.division, r.name + " · Cola " + cur.colaNum + ": " + entry.total + " pts.");
    }
  }

  function undo(){
    const s = S.get();
    const st = s.undoStack || [];
    if (!st.length){ A.toast("Nada que deshacer", "No hay movimientos del anotador para deshacer.", "↩️"); return; }
    const last = st.pop();
    s.results = s.results || [];
    if (last.type === "add"){
      const x = s.results.find(e => e.id === last.id);
      s.results = s.results.filter(e => e.id !== last.id);
      if (x) logMove("Deshacer: se quitó la colada " + x.colaNum + " de " + (x.riderName || ""));
    } else if (last.type === "edit"){
      const i = s.results.findIndex(e => e.id === last.before.id);
      if (i >= 0) s.results[i] = last.before; else s.results.push(last.before);
      logMove("Deshacer: se restauró la colada anterior de " + (last.before.riderName || ""));
    } else if (last.type === "delete"){
      s.results.push(last.before);
      logMove("Deshacer: se recuperó una colada borrada");
    }
    S.save(); S.apply();
    an.sel = blankSel(); an.editId = ""; an.riderId = "";
    A.render();
    A.toast("Movimiento deshecho", "Se regresó al estado anterior.", "↩️");
  }

  /* ---------- Hojas: descalificar / repetir ---------- */
  function openDqSheet(){
    sheetPick = [];
    A.openModal("Descalificar oportunidad", '<p class="small" style="margin:0 0 8px">Toca la causa. La oportunidad queda en 0 puntos de caída.</p><div class="an-fouls">' +
      DQS.map(d => '<button class="an-foul" data-an-dq="' + d.n + '" type="button"><span class="an-num">' + d.n + '</span><span class="an-fl">' + esc(d.label) + (d.note ? '<small>' + esc(d.note) + '</small>' : '') + '</span></button>').join("") +
      '</div><button class="btn btn-bad btn-block" id="anDqSave" type="button" style="margin-top:12px" disabled>⛔ Guardar descalificación</button>' +
      '<button class="btn btn-block" id="anSheetCancel" type="button" style="margin-top:8px">Cancelar</button>');
  }
  function openReplaySheet(){
    A.openModal("Repetir oportunidad", '<p class="small" style="margin:0 0 8px">La oportunidad se repite y no suma puntos. El coleador sigue en turno.</p>' +
      REPLAYS.map(p => '<button class="btn btn-block an-replay-opt" data-an-replay="' + p.id + '" type="button" style="margin-bottom:8px;text-align:left">🔁 ' + esc(p.label) + ' <b>(' + p.art + ')</b></button>').join("") +
      '<button class="btn btn-block" id="anSheetCancel" type="button">Cancelar</button>');
  }

  /* ---------- Reglas del evento ---------- */
  function openRules(){
    const R = rules();
    A.openModal("Reglas del evento", '' +
      '<p class="small" style="margin:0 0 10px">Competencia: <b>Campeón de Campeones · XV Aniversario</b>. Los valores base siguen el reglamento FMCH 2024–2028.</p>' +
      '<label class="an-toggle"><input type="checkbox" id="ruleLola"' + (R.lola ? " checked" : "") + ' /><span>Permitir adicional por colear <b>a la Lola</b> (+2)</span></label>' +
      '<label class="an-toggle"><input type="checkbox" id="ruleVdq"' + (R.secondArcionDq ? " checked" : "") + ' /><span>Segundo intento de arcionar <b>descalifica</b> (si no, infracción V: −2 y la caída no cuenta)</span></label>' +
      '<h4 class="gta adm-h">Suertes y adicionales locales</h4>' +
      '<p class="small" style="margin:0 0 6px">Agrega reglas propias del coleadero, por ejemplo “Sencilla”.</p>' +
      (R.custom.length ? R.custom.map(c => '<div class="row-item"><div><b>' + esc(c.name) + '</b><div class="small">' + (c.kind === "suerte" ? "Suerte local (caída)" : "Adicional local") + ' · ' + fmtSigned(Number(c.pts) || 0) + ' pts</div></div>' +
        '<button class="btn btn-bad btn-sm" data-rule-del="' + esc(c.id) + '" type="button">🗑️ Quitar</button></div>').join("") : '<div class="small">No hay reglas locales.</div>') +
      '<div class="adm-two" style="margin-top:8px"><div><label class="adm-lbl" for="ruleName">Nombre</label><input class="in" id="ruleName" type="text" placeholder="Ej. Sencilla" /></div>' +
      '<div><label class="adm-lbl" for="rulePts">Puntos</label><input class="in" id="rulePts" type="number" inputmode="decimal" step="1" /></div></div>' +
      '<label class="adm-lbl" for="ruleKind">Tipo</label><select class="in" id="ruleKind"><option value="suerte">Suerte local (como una caída)</option><option value="bono">Adicional local (se suma)</option></select>' +
      '<div class="adm-err" id="admErr" hidden></div>' +
      '<button class="btn btn-primary btn-block" id="ruleAdd" type="button" style="margin-top:10px">➕ Agregar regla local</button>' +
      '<button class="btn btn-block" id="ruleBack" type="button" style="margin-top:8px">Listo</button>');
  }
  function setRule(patch){
    const s = S.get();
    s.eventRules = Object.assign({ lola: true, secondArcionDq: false, custom: [] }, s.eventRules || {}, patch);
    S.save();
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.anPhase){ an.phase = t.dataset.anPhase; an.loteId = ""; an.dayId = ""; an.riderId = ""; an.colaNum = 0; an.editId = ""; an.sel = blankSel(); A.render(); return; }
    if (t.dataset.anDiv){ an.div = t.dataset.anDiv; an.riderId = ""; an.colaNum = 0; an.editId = ""; an.sel = blankSel(); A.render(); return; }
    if (!A.isAdmin()) return;
    const rerenderKeep = () => { const y = window.scrollY; A.render(); window.scrollTo(0, y); };
    if (t.dataset.anFall){ an.sel.fallId = t.dataset.anFall; if (an.sel.fallId === "sin"){ an.sel.distId = ""; an.sel.lola = false; an.sel.noApretador = false; an.sel.customBonusIds = []; } rerenderKeep(); return; }
    if (t.dataset.anDist){ an.sel.distId = t.dataset.anDist; rerenderKeep(); return; }
    if (t.hasAttribute("data-an-lola")){ an.sel.lola = !an.sel.lola; rerenderKeep(); return; }
    if (t.hasAttribute("data-an-noap")){ an.sel.noApretador = !an.sel.noApretador; rerenderKeep(); return; }
    if (t.dataset.anCbonus){ const id = t.dataset.anCbonus; an.sel.customBonusIds = an.sel.customBonusIds.includes(id) ? an.sel.customBonusIds.filter(x => x !== id) : an.sel.customBonusIds.concat(id); rerenderKeep(); return; }
    if (t.dataset.anFoul){ const id = t.dataset.anFoul; an.sel.foulIds = an.sel.foulIds.includes(id) ? an.sel.foulIds.filter(x => x !== id) : an.sel.foulIds.concat(id); rerenderKeep(); return; }
    if (t.id === "anAutoTurn"){ an.riderId = ""; an.colaNum = 0; A.render(); return; }
    if (t.id === "anConfirm"){ if (!an.sel.fallId){ return; } const cu = currentRider(); if (cu && !cu.editing && blockedByFilter(cu.riderId, cu.colaNum)){ A.toast("No pasó filtro", "Este coleador no tira la 3.ª colada.", "⚠️"); return; } saveChance("score"); return; }
    if (t.id === "anUndo"){ undo(); return; }
    if (t.id === "anProtest"){ saveProtest(); return; }
    if (t.id === "anDqOpen"){ openDqSheet(); return; }
    if (t.id === "anReplayOpen"){ openReplaySheet(); return; }
    if (t.id === "anSheetCancel"){ A.closeModal(); return; }
    if (t.dataset.anDq){
      const n = Number(t.dataset.anDq);
      sheetPick = sheetPick.includes(n) ? sheetPick.filter(x => x !== n) : sheetPick.concat(n);
      document.querySelectorAll("[data-an-dq]").forEach(b => b.classList.toggle("sel-bad", sheetPick.includes(Number(b.dataset.anDq))));
      const sb = $("#anDqSave"); if (sb) sb.disabled = !sheetPick.length;
      return;
    }
    if (t.id === "anDqSave"){ if (sheetPick.length) saveChance("dq", { dqNums: sheetPick.slice() }); return; }
    if (t.dataset.anReplay){ saveChance("replay", { replayReason: t.dataset.anReplay }); return; }
    if (t.dataset.anEdit){
      const x = S.results().find(r => r.id === t.dataset.anEdit);
      if (!x) return;
      an.editId = x.id; an.div = x.division || an.div;
      an.sel = { fallId: x.fallId || "", distId: x.distId || "", lola: !!x.lola, noApretador: !!x.noApretador, customBonusIds: (x.customBonusIds || []).slice(), foulIds: (x.foulIds || []).slice() };
      state.tab = "official"; state.sub.official = "judge";
      A.render(); window.scrollTo({ top: 0 });
      if (x.kind !== "score") A.toast("Corregir", "Elige la caída correcta y confirma, o usa Descalificar / Repetir.", "✏️");
      return;
    }
    if (t.id === "anCancelEdit"){ an.editId = ""; an.sel = blankSel(); A.render(); return; }
    if (t.id === "anRules"){ openRules(); return; }
    if (t.id === "ruleBack"){ A.closeModal(); A.render(); return; }
    if (t.dataset.ruleDel){ const R = rules(); setRule({ custom: R.custom.filter(c => c.id !== t.dataset.ruleDel) }); openRules(); return; }
    if (t.id === "ruleAdd"){
      const name = ($("#ruleName")?.value || "").trim();
      const pts = Number(String($("#rulePts")?.value || "").replace(",", "."));
      const kind = $("#ruleKind")?.value || "suerte";
      const err = $("#admErr");
      if (!name){ err.hidden = false; err.textContent = "Escribe el nombre de la regla."; return; }
      if (!isFinite(pts) || $("#rulePts").value.trim() === ""){ err.hidden = false; err.textContent = "Escribe los puntos."; return; }
      const R = rules();
      setRule({ custom: R.custom.concat([{ id: "loc-" + Date.now().toString(36), name, pts, kind }]) });
      logMove("Regla local agregada: " + name + " (" + fmtSigned(pts) + ")"); S.save();
      openRules();
      return;
    }
  });
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.id === "anEventSel" || el.id === "anDaySel" || el.id === "anLoteSel"){
      if (el.id === "anEventSel"){ an.eventId = el.value; an.dayId = ""; an.loteId = ""; }
      if (el.id === "anDaySel"){ an.dayId = el.value; an.loteId = ""; }
      if (el.id === "anLoteSel"){ an.loteId = el.value; }
      an.riderId = ""; an.colaNum = 0; an.editId = ""; an.sel = blankSel();
      A.render(); return;
    }
    if (!A.isAdmin()) return;
    if (el.id === "anRiderSel"){ an.riderId = el.value; if (!an.colaNum) { const s = nextSlot(an.div); an.colaNum = s ? s.colaNum : 1; } A.render(); }
    if (el.id === "anColaSel"){ if (!an.riderId){ const c = currentRider(); an.riderId = c ? c.riderId : ""; } an.colaNum = Number(el.value); A.render(); }
    if (el.id === "ruleLola"){ setRule({ lola: el.checked }); const lc = activeLoc(); if (lc && lc.ev) lc.ev.lola = el.checked; logMove("Regla del evento: Lola " + (el.checked ? "activada" : "desactivada")); S.save(); }
    if (el.id === "ruleVdq"){ setRule({ secondArcionDq: el.checked }); logMove("Regla del evento: segundo arción " + (el.checked ? "descalifica" : "como infracción V")); S.save(); }
  });

  function saveProtest(){
    const cur = currentRider();
    if (!cur || !cur.riderId) return;
    const rider = D.competitors.find(r => r.id === cur.riderId);
    const loc = activeLoc();
    const s = S.get();
    const entry = { id: "p-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), source: "anotador", kind: "protest",
      riderId: cur.riderId, riderName: rider ? rider.name : "", division: activeCat() || (rider ? rider.division : an.div),
      eventId: loc ? loc.ev.id : "", dayId: loc ? loc.day.id : "", loteId: loc ? an.loteId : "", phase: an.phase === "final" ? "final" : "general",
      categoryScope: activeCat(), total: -2, bonusPts: 0, infractionPts: 0, lines: [{ t: "Reclamo improcedente", v: "−2" }], at: new Date().toISOString() };
    s.results.push(entry);
    s.undoStack = (s.undoStack || []).concat([{ type: "add", id: entry.id }]).slice(-50);
    logMove("Reclamo improcedente: " + (rider ? rider.name : "") + " · −2");
    S.save(); S.apply(); A.render();
    A.toast("Reclamo improcedente", (rider ? rider.name : "") + " · −2 pts", "⚠️");
  }

  window.CDC_SCORING = { FALLS, DISTS, FOULS, DQS, REPLAYS, calc, rules, render, upcoming, nextSlot, allFalls };
})();
