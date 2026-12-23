/* CDC · Modo Administrador (solo dueño) — bloqueo de nivel demo, datos en localStorage */
(function(){
  "use strict";
  const A = window.CDC_ADMIN;
  if (!A) return;
  const D = A.D, state = A.state;
  const $ = A.$, esc = A.esc;

  const K_DATA = "cdc_admin_data_v1";
  const K_PIN = "cdc_admin_pin_v1";
  const IDLE_MS = 15 * 60 * 1000;
  const DEFAULTS = JSON.parse(JSON.stringify(D.competitors));

  let store = loadStore();
  let unlocked = false;
  let idleTimer = null;
  let editPhoto = null;      // pending photo data URL in edit form (null = unchanged)
  let editPhotoCleared = false;
  let pendingConfirm = null; // { kind, id, compId }
  let tapTimes = [];
  let pressTimer = null;
  let pressFired = false;

  /* ---------- storage ---------- */
  function emptyStore(){ return { version: 2, edits: {}, added: [], deleted: [], results: [], imports: [], undoStack: [], scoreLog: [], eventRules: { lola: true, secondArcionDq: false, custom: [] }, labels: {} }; }
  function loadStore(){
    try {
      const raw = localStorage.getItem(K_DATA);
      if (!raw) return emptyStore();
      const s = JSON.parse(raw);
      return Object.assign(emptyStore(), s && typeof s === "object" ? s : {});
    } catch(_) { return emptyStore(); }
  }
  function saveStore(){
    try { localStorage.setItem(K_DATA, JSON.stringify(store)); return true; }
    catch(_) { A.toast("No se pudo guardar", "El almacenamiento del navegador está lleno o bloqueado. Exporta tus datos como respaldo.", "⚠️"); return false; }
  }
  function clone(x){ return JSON.parse(JSON.stringify(x)); }

  function applyStore(){
    const del = new Set(store.deleted || []);
    const list = [];
    DEFAULTS.forEach(d => { if (!del.has(d.id)) list.push(Object.assign(clone(d), clone(store.edits[d.id] || {}))); });
    (store.added || []).forEach(a => { if (!del.has(a.id)) list.push(Object.assign(clone(a), clone(store.edits[a.id] || {}))); });
    D.competitors = list;
    // keep selections valid if a rider was deleted
    if (!D.competitors.find(r => r.id === state.h2hA)) state.h2hA = (D.competitors[0] || {}).id;
    if (!D.competitors.find(r => r.id === state.h2hB)) state.h2hB = (D.competitors[1] || D.competitors[0] || {}).id;
    if (!D.competitors.find(r => r.id === state.judgeRiderId)) state.judgeRiderId = (D.competitors[0] || {}).id;
    D.competitors.forEach(r => { delete r._autoStats; delete r._pubPlace; delete r.cardCat; delete r.hasPublished; });
    applyResults();
  }
  function isDefault(id){ return DEFAULTS.some(d => d.id === id); }
  function findRider(id){ return D.competitors.find(r => r.id === id); }

  /* ---------- Resultados (importados o anotados) → estadísticas automáticas ---------- */
  function has(v){ return v !== undefined && v !== null && v !== ""; }
  function resultsOf(rid){ return (store.results || []).filter(x => x.riderId === rid); }
  function applyResults(){
    D.competitors.forEach(r => {
      const rs = resultsOf(r.id);
      if (!rs.length) return;
      let counted = rs.filter(x => x.kind !== "replay" && x.phase !== "final");
      const finals = rs.filter(x => x.kind !== "replay" && x.phase === "final");
      // un coleador puede competir en varias categorías: las estadísticas de la tarjeta usan su mejor categoría
      const catKey = (x) => (x.eventId || x.event || "ev") + "|" + (x.categoryScope || x.division || "");
      const groups = {};
      counted.forEach(x => { const k = catKey(x); groups[k] = (groups[k] || 0) + (Number(x.total) || 0); });
      const gks = Object.keys(groups);
      let bestK = null;
      if (gks.length > 1){
        const bestK = gks.slice().sort((a, b) => groups[b] - groups[a])[0];
        counted = counted.filter(x => catKey(x) === bestK);
      } else if (gks.length === 1) bestK = gks[0];
      r._statCat = bestK ? bestK.split("|").slice(1).join("|") : "";
      const perCola = counted.filter(x => !x.summary && x.kind !== "protest");
      const protestPts = counted.filter(x => x.kind === "protest").reduce((a, x) => a + (Number(x.total) || 0), 0);
      const summ = counted.filter(x => x.summary);
      let colas = perCola.length, pts = 0, best = null;
      perCola.forEach(x => { const t = Number(x.total) || 0; pts += t; if (best === null || t > best) best = t; });
      summ.forEach(x => {
        const t = Number(x.total) || 0;
        pts += t;
        colas += has(x.colas) ? Number(x.colas) || 0 : 1;
        const b = has(x.best) ? Number(x.best) : (has(x.colas) && Number(x.colas) > 1 ? null : t);
        if (b !== null && isFinite(b) && (best === null || b > best)) best = b;
      });
      const cs = Object.assign({}, r.cardStats || {});
      pts += protestPts;
      cs.seasonPts = pts;
      cs.colas = colas;
      cs.avg = colas > 0 ? Math.round((pts / colas) * 10) / 10 : 0;
      if (best !== null) cs.best = best;
      r.cardStats = cs;
      r._autoStats = true;
      // estadísticas de fases
      const gen = {};
      counted.forEach(x => { const k = (x.eventId || x.event || "ev") + "|" + (x.division || ""); gen[k] = (gen[k] || 0) + (Number(x.total) || 0); });
      const genTotals = Object.keys(gen).map(k => gen[k]);
      r.phaseStats = {
        bestGeneral: genTotals.length ? Math.max.apply(null, genTotals) : null,
        finalsReached: new Set(finals.map(x => x.eventId || x.event || "ev")).size,
        titles: r.titles || 0
      };
    });
    // resultados publicados: el lugar de la tarjeta es el lugar de su tabla publicada
    D.competitors.forEach(r => {
      if (!r._autoStats) return;
      const pub = resultsOf(r.id).filter(x => x.source === "published" && x.phase !== "final" && x.publishedRank && (!r._statCat || (x.categoryScope || x.division) === r._statCat));
      if (pub.length){
        r.cardStats = Object.assign({}, r.cardStats, { place: pub[0].publishedRank });
        r.cardCat = r._statCat || pub[0].categoryScope || "";
        r._pubPlace = true;
      }
      const pubAny = resultsOf(r.id).some(x => x.source === "published");
      if (pubAny && !r.real && !(r.colas && r.colas.length)) r.real = true;
      if (pubAny) r.hasPublished = true;
    });
    // títulos: campeón = 1.º de la final de una categoría
    if (window.CDC_EVENTS && window.CDC_EVENTS.champions){
      const champs = window.CDC_EVENTS.champions();
      D.competitors.forEach(r => { if (r.phaseStats) r.phaseStats.titles = champs[r.id] || 0; else if (champs[r.id]) r.phaseStats = { bestGeneral: null, finalsReached: 0, titles: champs[r.id] }; });
    }
    D.divisions.forEach(div => {
      const list = D.competitors.filter(r => r.division === div);
      if (!list.some(r => r._autoStats)) return;
      const sorted = list.slice().sort(compareStandings);
      let place = 0;
      sorted.forEach((r, i) => {
        if (i === 0 || compareStandings(sorted[i - 1], r) !== 0) place = i + 1;
        if (r._autoStats && !r._pubPlace){ r.cardStats = Object.assign({}, r.cardStats, { place }); }
      });
    });
  }
  /* Orden de tabla: total, menos infracciones, menos adicionales, puntaje del equipo */
  function inCat(r, x, cat){ return (x.categoryScope || x.division || r.division) === cat; }
  function catResultsOf(r, cat){ return resultsOf(r.id).filter(x => x.kind !== "replay" && x.phase !== "final" && inCat(r, x, cat)); }
  // coleadores de una categoría: los de esa división + los que tienen resultados en esa categoría
  function ridersInCat(cat){
    return D.competitors.filter(r => r.division === cat || catResultsOf(r, cat).length);
  }
  function catScore(r, cat){
    const rs = catResultsOf(r, cat);
    if (rs.length) return rs.reduce((s, x) => s + (Number(x.total) || 0), 0);
    return r.division === cat ? demoTotal(r) : 0;
  }
  function catColas(r, cat){
    const rs = catResultsOf(r, cat);
    if (!rs.length) return null;
    return rs.reduce((s, x) => s + (x.summary ? (has(x.colas) ? Number(x.colas) || 0 : 1) : 1), 0);
  }
  function compareInCat(cat){
    return (a, b) => {
      const d = catScore(b, cat) - catScore(a, cat);
      if (d) return d;
      const pa = resultsOf(a.id).filter(x => x.publishedRank && inCat(a, x, cat));
      const pb = resultsOf(b.id).filter(x => x.publishedRank && inCat(b, x, cat));
      if (pa.length && pb.length && pa[0].publishedRank !== pb[0].publishedRank) return pa[0].publishedRank - pb[0].publishedRank;
      return 0;
    };
  }
  const demoTotal = (r) => (r.colas || []).reduce((s, c) => s + (Number(c.total) || 0), 0);
  // tablas por división: solo cuentan los resultados de esa división (un coleador puede competir en varias categorías)
  function divResults(r){ return catResultsOf(r, r.division); }
  function eventScore(r){
    if (r._autoStats){
      const rs = divResults(r);
      if (!rs.length) return demoTotal(r);
      return rs.reduce((s, x) => s + (Number(x.total) || 0), 0);
    }
    return demoTotal(r);
  }
  function tieStats(r){
    const rs = divResults(r).filter(x => !x.summary);
    if (rs.length){
      return {
        infr: rs.reduce((s, x) => s + (Number(x.infractionPts) || 0), 0),
        bonus: rs.reduce((s, x) => s + (Number(x.bonusPts) || 0), 0)
      };
    }
    const summ = divResults(r).filter(x => x.summary);
    if (summ.length) return { infr: summ.reduce((s, x) => s + Math.abs(Number(x.infractionPts) || 0), 0), bonus: summ.reduce((s, x) => s + (Number(x.bonusPts) || 0), 0) };
    return { infr: (r.colas || []).reduce((s, c) => s + Math.abs(Number(c.fouls) || 0), 0), bonus: 0 };
  }
  function teamScore(r){
    if (!r.team) return 0;
    return D.competitors.filter(x => x.team === r.team).reduce((s, x) => s + eventScore(x), 0);
  }
  function tieRule(){ const s = store; return (s.tieBreak === "published") ? "published" : "fmch"; }
  function pubRank(r){
    const rs = resultsOf(r.id).filter(x => x.publishedRank && ((x.categoryScope || x.division || r.division) === r.division));
    return rs.length ? Math.min.apply(null, rs.map(x => Number(x.publishedRank))) : null;
  }
  function compareStandings(a, b){
    const d = eventScore(b) - eventScore(a);
    if (d) return d;
    if (tieRule() === "fmch"){
      const ta = tieStats(a), tb = tieStats(b);
      if (ta.infr !== tb.infr) return ta.infr - tb.infr;
      if (ta.bonus !== tb.bonus) return ta.bonus - tb.bonus;
      const td = teamScore(b) - teamScore(a);
      if (td) return td;
    }
    // se conserva el orden publicado cuando existe
    const pa = pubRank(a), pb = pubRank(b);
    if (pa !== null && pb !== null && pa !== pb) return pa - pb;
    return 0;
  }

  /* ---------- PIN (SHA-256 hash only) ---------- */
  function getPinRecord(){
    try { return JSON.parse(localStorage.getItem(K_PIN) || "null"); } catch(_) { return null; }
  }
  function randomSalt(){
    const a = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.from(a).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  async function sha256(text){
    if (window.crypto && window.crypto.subtle && window.TextEncoder){
      const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }
    return sha256Fallback(text);
  }
  /* SHA-256 en JavaScript puro (respaldo si Web Crypto no está disponible) */
  function sha256Fallback(ascii){
    function rr(n, x){ return (x >>> n) | (x << (32 - n)); }
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const bytes = [];
    for (let i = 0; i < ascii.length; i++){
      const c = ascii.charCodeAt(i);
      if (c < 128) bytes.push(c);
      else if (c < 2048) bytes.push(192 | (c >> 6), 128 | (c & 63));
      else bytes.push(224 | (c >> 12), 128 | ((c >> 6) & 63), 128 | (c & 63));
    }
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bitLen / Math.pow(2, i * 8)) & 255);
    const w = new Array(64);
    for (let off = 0; off < bytes.length; off += 64){
      for (let i = 0; i < 16; i++) w[i] = (bytes[off + i*4] << 24) | (bytes[off + i*4 + 1] << 16) | (bytes[off + i*4 + 2] << 8) | bytes[off + i*4 + 3];
      for (let i = 16; i < 64; i++){
        const s0 = rr(7, w[i-15]) ^ rr(18, w[i-15]) ^ (w[i-15] >>> 3);
        const s1 = rr(17, w[i-2]) ^ rr(19, w[i-2]) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0;
      }
      let [a,b,c,d,e,f,g,h] = H;
      for (let i = 0; i < 64; i++){
        const S1 = rr(6, e) ^ rr(11, e) ^ rr(25, e);
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + w[i]) | 0;
        const S0 = rr(2, a) ^ rr(13, a) ^ rr(22, a);
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H = H.map((x, i) => (x + [a,b,c,d,e,f,g,h][i]) | 0);
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  async function savePin(pin){
    const salt = randomSalt();
    const hash = await sha256(salt + ":" + pin);
    localStorage.setItem(K_PIN, JSON.stringify({ salt, hash }));
  }
  async function checkPin(pin){
    const rec = getPinRecord();
    if (!rec) return false;
    return (await sha256(rec.salt + ":" + pin)) === rec.hash;
  }
  const pinOk = (p) => /^\d{4,6}$/.test(p);

  /* ---------- lock state ---------- */
  function setBadge(){
    const b = $("#adminBadge");
    if (b) b.hidden = !unlocked;
    document.body.classList.toggle("admin-on", unlocked);
  }
  function unlock(){
    unlocked = true;
    setBadge();
    resetIdle();
    A.closeModal();
    A.render();
    A.toast("Modo Administrador activado", "Ya puedes editar coleadores, tarjetas y competencias. Se bloquea solo tras 15 minutos sin uso.", "🔓");
  }
  function lock(silent){
    if (!unlocked) return;
    unlocked = false;
    clearTimeout(idleTimer);
    setBadge();
    A.closeModal();
    A.render();
    if (!silent) A.toast("Sesión de administrador cerrada", "La vista pública vuelve a ser solo de lectura.", "🔒");
  }
  function resetIdle(){
    clearTimeout(idleTimer);
    if (unlocked) idleTimer = setTimeout(() => lock(false), IDLE_MS);
  }
  ["pointerdown", "keydown", "touchstart", "input", "change"].forEach(ev => document.addEventListener(ev, resetIdle, { passive: true }));

  /* ---------- hidden gesture on top-bar logo ---------- */
  const brand = $("#topbar .brand");
  if (brand){
    brand.style.webkitTouchCallout = "none";
    brand.style.webkitUserSelect = "none";
    brand.style.userSelect = "none";
    brand.addEventListener("contextmenu", (e) => e.preventDefault());
    brand.addEventListener("pointerdown", () => {
      pressFired = false;
      clearTimeout(pressTimer);
      pressTimer = setTimeout(() => { pressFired = true; openGate(); }, 1500);
    });
    const cancel = () => clearTimeout(pressTimer);
    let pressX = 0, pressY = 0;
    brand.addEventListener("pointerdown", (e) => { pressX = e.clientX; pressY = e.clientY; });
    brand.addEventListener("pointermove", (e) => { if (Math.hypot(e.clientX - pressX, e.clientY - pressY) > 14) cancel(); });
    brand.addEventListener("pointerup", cancel);
    brand.addEventListener("pointercancel", cancel);
    brand.addEventListener("click", () => {
      if (pressFired){ pressFired = false; return; }
      const now = Date.now();
      tapTimes = tapTimes.filter(t => now - t < 2500);
      tapTimes.push(now);
      if (tapTimes.length >= 5){ tapTimes = []; openGate(); }
    });
  }

  /* ---------- PIN screens ---------- */
  function pinInput(id, label){
    return '<label class="adm-lbl" for="' + id + '">' + label + '</label>' +
      '<input class="in adm-pin" id="' + id + '" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" />';
  }
  function openGate(){
    if (unlocked){ openAdminPanel(); return; }
    if (!getPinRecord()){
      A.openModal("Modo Administrador", '' +
        '<div class="tag gold" style="margin-bottom:8px">PRIMERA VEZ · CREA TU PIN</div>' +
        '<p class="small" style="margin:0 0 10px">Crea un PIN de 4 a 6 números. Solo se guarda una huella cifrada (SHA-256) en este teléfono.</p>' +
        pinInput("admPinNew", "Nuevo PIN") +
        pinInput("admPinNew2", "Confirma tu PIN") +
        '<div class="adm-err" id="admErr" hidden></div>' +
        '<button class="btn btn-primary btn-block" id="admPinCreate" type="button" style="margin-top:12px">Guardar PIN y entrar</button>');
      setTimeout(() => $("#admPinNew")?.focus(), 50);
    } else {
      A.openModal("Modo Administrador", '' +
        '<p class="small" style="margin:0 0 10px">Escribe tu PIN de administrador.</p>' +
        pinInput("admPinIn", "PIN") +
        '<div class="adm-err" id="admErr" hidden></div>' +
        '<button class="btn btn-primary btn-block" id="admPinEnter" type="button" style="margin-top:12px">Entrar</button>');
      setTimeout(() => $("#admPinIn")?.focus(), 50);
    }
  }
  function showErr(msg){
    const e = $("#admErr");
    if (e){ e.hidden = false; e.textContent = msg; }
  }

  /* ---------- admin panel ---------- */
  function openAdminPanel(){
    const edited = Object.keys(store.edits || {}).length;
    A.openModal("Modo Administrador", '' +
      '<div class="adm-bar"><span class="tag gold">ADMIN ACTIVO</span><span class="small">' + D.competitors.length + ' coleadores · ' + edited + ' editado(s) · ' + (store.added || []).length + ' agregado(s)</span></div>' +
      '<div class="adm-actions">' +
        '<button class="btn btn-primary btn-block" id="admAddRider" type="button">➕ Agregar coleador</button>' +
        '<button class="btn btn-primary btn-block" id="admImportResults" type="button">📥 Importar resultados (Excel/CSV)</button>' +
        '<button class="btn btn-block" id="anRules" type="button">⚙️ Reglas del evento</button>' +
        (A.eventsAdminHtml ? A.eventsAdminHtml() : '') +
        '<button class="btn btn-block" id="admExport" type="button">⬇️ Exportar datos (JSON)</button>' +
        '<button class="btn btn-block" id="admImportBtn" type="button">⬆️ Importar datos</button>' +
        '<input type="file" id="admImportFile" accept="application/json,.json" hidden />' +
        '<button class="btn btn-block" id="admChangePin" type="button">🔑 Cambiar PIN</button>' +
        '<button class="btn btn-bad btn-block" id="admRestore" type="button">♻️ Restaurar datos originales</button>' +
        '<button class="btn btn-block" id="admLogout" type="button">🔒 Cerrar sesión de administrador</button>' +
      '</div>' +
      '<p class="small" style="margin-top:12px">Tus cambios se guardan solo en este teléfono o navegador. Exporta tus datos de vez en cuando como respaldo.</p>');
  }

  /* ---------- edit form ---------- */
  function numOrBlank(v){ return (v === undefined || v === null) ? "" : String(v); }
  function horsesTextOf(r){
    if (typeof r.horsesText === "string") return r.horsesText;
    return D.horses.filter(h => (r.horseIds || []).includes(h.id)).map(h => h.name).join(", ");
  }
  function field(id, label, value, attrs){
    return '<label class="adm-lbl" for="' + id + '">' + label + '</label>' +
      '<input class="in" id="' + id + '" ' + (attrs || 'type="text"') + ' value="' + esc(value) + '" />';
  }
  function openEditRider(id){
    const isNew = !id;
    const r = isNew ? {
      id: "", name: "", nickname: "", age: "", city: "", homeLienzo: "", team: "", division: "AA", cardNumber: "",
      bio: "", photo: "", horseIds: [], seasons: [], colas: [], divisionHistory: [], wins: 0, lifetimePoints: 0, eventsEntered: 0, bestCola: 0
    } : findRider(id);
    if (!r) return;
    editPhoto = null; editPhotoCleared = false;
    const cs = r.cardStats || {};
    const divOpts = D.divisions.map(d => '<option value="' + esc(d) + '"' + (r.division === d ? " selected" : "") + '>' + esc(d) + '</option>').join("");
    const photoSrc = r.photo || "";
    const comps = (r.competitions || []).slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    const html = '' +
      '<input type="hidden" id="admRiderId" value="' + esc(r.id) + '" />' +
      '<div class="adm-photo-row">' +
        '<div class="adm-photo-prev" id="admPhotoPrev">' + (photoSrc ? '<img src="' + esc(photoSrc) + '" alt="Foto" />' : '<span>Sin foto</span>') + '</div>' +
        '<div style="flex:1;display:grid;gap:8px">' +
          '<label class="btn btn-block" for="admPhotoFile">📷 ' + (photoSrc ? "Cambiar foto" : "Subir foto") + '</label>' +
          '<input type="file" id="admPhotoFile" accept="image/*" hidden />' +
          (photoSrc ? '<button class="btn btn-sm btn-block" id="admPhotoClear" type="button">Quitar foto</button>' : '') +
          '<div class="small">Se ajusta a máximo 900 px y conserva la foto completa.</div>' +
        '</div>' +
      '</div>' +
      field("admName", "Nombre completo", r.name) +
      field("admNick", "Apodo", r.nickname || "") +
      '<div class="adm-two">' +
        '<div>' + field("admAge", "Edad", numOrBlank(r.age), 'type="number" inputmode="numeric" min="5" max="99"') + '</div>' +
        '<div>' + field("admNumber", "Número", r.cardNumber || "") + '</div>' +
      '</div>' +
      field("admCity", "Ciudad / estado", r.city || "") +
      field("admLienzo", "Lienzo de casa", r.homeLienzo || "") +
      '<label class="adm-lbl" for="admDiv">Categoría</label>' +
      '<select class="in" id="admDiv">' + divOpts + '</select>' +
      field("admTeam", "Equipo / familia", r.team || "") +
      field("admHorses", "Caballo(s) (separados por coma)", horsesTextOf(r)) +
      '<label class="adm-lbl" for="admBio">Biografía</label>' +
      '<textarea class="in" id="admBio" rows="3">' + esc(r.bio || "") + '</textarea>' +
      '<h4 class="gta adm-h">Estadísticas de la tarjeta</h4>' +
      '<p class="small" style="margin:0 0 6px">Deja un campo vacío para usar el cálculo automático.</p>' +
      '<div class="adm-two">' +
        '<div>' + field("admAvg", "Promedio", numOrBlank(cs.avg), 'type="number" inputmode="decimal" step="0.1" min="0" max="20"') + '</div>' +
        '<div>' + field("admBest", "Mejor colada", numOrBlank(cs.best), 'type="number" inputmode="decimal" step="0.5" min="0" max="20"') + '</div>' +
        '<div>' + field("admColas", "Coladas", numOrBlank(cs.colas), 'type="number" inputmode="numeric" step="1" min="0"') + '</div>' +
        '<div>' + field("admSeason", "Pts temporada", numOrBlank(cs.seasonPts), 'type="number" inputmode="numeric" step="1" min="0"') + '</div>' +
        '<div>' + field("admPlace", "Lugar", numOrBlank(cs.place), 'type="number" inputmode="numeric" step="1" min="1"') + '</div>' +
      '</div>' +
      '<div class="adm-err" id="admErr" hidden></div>' +
      '<button class="btn btn-primary btn-block" id="admSaveRider" type="button" style="margin-top:12px">💾 Guardar cambios</button>' +
      (isNew ? '' :
        '<h4 class="gta adm-h">Competencias (' + comps.length + ')</h4>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">' +
          '<button class="btn btn-primary btn-sm" style="flex:1" data-adm-add-comp="' + esc(r.id) + '" type="button">➕ Agregar competencia</button>' +
          (comps.length ? '<button class="btn btn-sm" style="flex:1" data-adm-recalc="' + esc(r.id) + '" type="button">🔄 Recalcular desde competencias</button>' : '') +
        '</div>' +
        (comps.length ? comps.map(c => compRow(r.id, c, true)).join("") : '<div class="small">Todavía no hay competencias registradas.</div>') +
        '<button class="btn btn-bad btn-block" data-adm-del-rider="' + esc(r.id) + '" type="button" style="margin-top:16px">🗑️ Eliminar coleador</button>'
      ) +
      '<button class="btn btn-block" id="admCancelEdit" type="button" style="margin-top:8px">Cancelar</button>';
    A.openModal(isNew ? "Agregar coleador" : "Editar · " + r.name, html);
  }

  function fmtDate(d){
    if (!d) return "Sin fecha";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
    if (!m) return d;
    const meses = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
    return Number(m[3]) + " " + meses[Number(m[2]) - 1] + " " + m[1];
  }
  function compRow(riderId, c, admin){
    const bits = [];
    if (c.division) bits.push(esc(c.division));
    if (c.place !== "" && c.place != null) bits.push("Lugar " + esc(c.place));
    if (c.points !== "" && c.points != null) bits.push(esc(c.points) + " pts");
    if (c.best !== "" && c.best != null) bits.push("Mejor colada " + esc(c.best));
    if (c.colas !== "" && c.colas != null) bits.push(esc(c.colas) + " coladas");
    return '<div class="ig-post adm-comp">' +
      '<div class="ig-head"><b>' + esc(c.event || "Competencia") + '</b><span class="small">' + esc(fmtDate(c.date)) + '</span></div>' +
      '<div class="small">' + bits.join(" · ") + '</div>' +
      (c.notes ? '<div class="small" style="margin-top:4px;color:#dfe5f5">' + esc(c.notes) + '</div>' : '') +
      (admin ? '<div style="display:flex;gap:8px;margin-top:8px">' +
        '<button class="btn btn-sm" style="flex:1" data-adm-edit-comp="' + esc(riderId) + ':' + esc(c.id) + '" type="button">✏️ Editar</button>' +
        '<button class="btn btn-bad btn-sm" style="flex:1" data-adm-del-comp="' + esc(riderId) + ':' + esc(c.id) + '" type="button">🗑️ Eliminar</button>' +
      '</div>' : '') +
    '</div>';
  }

  function openCompForm(riderId, compId){
    const r = findRider(riderId);
    if (!r) return;
    const c = compId ? (r.competitions || []).find(x => x.id === compId) : null;
    const v = c || { date: "", event: "", division: r.division, place: "", points: "", best: "", colas: "", notes: "" };
    const divOpts = '<option value="">Sin categoría</option>' + D.divisions.map(d => '<option value="' + esc(d) + '"' + (v.division === d ? " selected" : "") + '>' + esc(d) + '</option>').join("");
    A.openModal(c ? "Editar competencia" : "Agregar competencia", '' +
      '<input type="hidden" id="admCompRider" value="' + esc(riderId) + '" />' +
      '<input type="hidden" id="admCompId" value="' + esc(c ? c.id : "") + '" />' +
      '<div class="small" style="margin-bottom:6px">Coleador: <b>' + esc(r.name) + '</b></div>' +
      field("admCompDate", "Fecha", v.date || "", 'type="date"') +
      (window.CDC_EVENTS ? window.CDC_EVENTS.compLinkHtml(c || {}) : '') +
      field("admCompEvent", "Evento / lienzo", v.event || "") +
      '<label class="adm-lbl" for="admCompDiv">Categoría</label><select class="in" id="admCompDiv">' + divOpts + '</select>' +
      '<div class="adm-two">' +
        '<div>' + field("admCompPlace", "Lugar obtenido", numOrBlank(v.place), 'type="number" inputmode="numeric" min="1" step="1"') + '</div>' +
        '<div>' + field("admCompPoints", "Puntos", numOrBlank(v.points), 'type="number" inputmode="decimal" min="0" step="0.5"') + '</div>' +
        '<div>' + field("admCompBest", "Mejor colada", numOrBlank(v.best), 'type="number" inputmode="decimal" min="0" max="20" step="0.5"') + '</div>' +
        '<div>' + field("admCompColas", "Coladas (opcional)", numOrBlank(v.colas), 'type="number" inputmode="numeric" min="0" step="1"') + '</div>' +
      '</div>' +
      '<label class="adm-lbl" for="admCompNotes">Notas</label><textarea class="in" id="admCompNotes" rows="3">' + esc(v.notes || "") + '</textarea>' +
      '<div class="adm-err" id="admErr" hidden></div>' +
      '<button class="btn btn-primary btn-block" id="admSaveComp" type="button" style="margin-top:12px">💾 Guardar competencia</button>' +
      '<button class="btn btn-block" data-adm-edit="' + esc(riderId) + '" type="button" style="margin-top:8px">Volver a la ficha</button>');
  }

  function openConfirm(title, text, yesLabel){
    A.openModal(title, '' +
      '<p style="margin:0 0 14px">' + text + '</p>' +
      '<button class="btn btn-bad btn-block" id="admConfirmYes" type="button">' + yesLabel + '</button>' +
      '<button class="btn btn-block" id="admConfirmNo" type="button" style="margin-top:8px">Cancelar</button>');
  }

  /* ---------- write helpers ---------- */
  function writeEdit(id, patch){
    store.edits[id] = Object.assign({}, store.edits[id] || {}, patch);
    saveStore();
    applyStore();
  }
  function val(id){ const el = $("#" + id); return el ? el.value.trim() : ""; }
  function parseOpt(id, label, opts){
    opts = opts || {};
    const s = val(id);
    if (s === "") return { ok: true, v: undefined };
    const n = Number(s.replace(",", "."));
    if (!isFinite(n)) return { ok: false, msg: label + ": escribe un número válido." };
    if (opts.min != null && n < opts.min) return { ok: false, msg: label + ": el mínimo es " + opts.min + "." };
    if (opts.max != null && n > opts.max) return { ok: false, msg: label + ": el máximo es " + opts.max + "." };
    if (opts.int && !Number.isInteger(n)) return { ok: false, msg: label + ": usa un número entero." };
    return { ok: true, v: n };
  }

  function saveRiderForm(){
    const id = val("admRiderId");
    const name = val("admName");
    if (!name){ showErr("El nombre es obligatorio."); return; }
    const age = parseOpt("admAge", "Edad", { min: 5, max: 99, int: true });
    const avg = parseOpt("admAvg", "Promedio", { min: 0, max: 20 });
    const best = parseOpt("admBest", "Mejor colada", { min: 0, max: 20 });
    const colas = parseOpt("admColas", "Coladas", { min: 0, int: true });
    const season = parseOpt("admSeason", "Pts temporada", { min: 0 });
    const place = parseOpt("admPlace", "Lugar", { min: 1, int: true });
    const bad = [age, avg, best, colas, season, place].find(x => !x.ok);
    if (bad){ showErr(bad.msg); return; }
    const cs = {};
    if (avg.v !== undefined) cs.avg = avg.v;
    if (best.v !== undefined) cs.best = best.v;
    if (colas.v !== undefined) cs.colas = colas.v;
    if (season.v !== undefined) cs.seasonPts = season.v;
    if (place.v !== undefined) cs.place = place.v;
    const patch = {
      name,
      nickname: val("admNick"),
      age: age.v === undefined ? "" : age.v,
      cardNumber: val("admNumber"),
      city: val("admCity"),
      homeLienzo: val("admLienzo"),
      division: $("#admDiv") ? $("#admDiv").value : "AA",
      team: val("admTeam"),
      horsesText: val("admHorses"),
      bio: ($("#admBio") ? $("#admBio").value.trim() : ""),
      cardStats: cs
    };
    if (editPhoto) patch.photo = editPhoto;
    else if (editPhotoCleared) patch.photo = "";

    let rid = id;
    if (!id){
      rid = "c-" + Date.now().toString(36);
      const nuevo = Object.assign({
        id: rid, divisionHistory: [patch.division], wins: 0, lifetimePoints: 0, eventsEntered: 0,
        bestCola: 0, redondaPct: 0, respect: 0, horseIds: [], seasons: [], colas: [], competitions: []
      }, patch);
      store.added = (store.added || []).concat([nuevo]);
      saveStore();
      applyStore();
    } else {
      writeEdit(id, patch);
    }
    A.closeModal();
    A.render();
    A.toast("Cambios guardados", name + " se actualizó en este dispositivo.", "✅");
    if (!id) openEditRider(rid);
  }

  function saveCompForm(){
    const rid = val("admCompRider");
    const cid = val("admCompId");
    const r = findRider(rid);
    if (!r) return;
    let event = val("admCompEvent");
    if (!event && $("#admCompEventSel") && $("#admCompEventSel").value && window.CDC_EVENTS){ const ev0 = window.CDC_EVENTS.findEvent($("#admCompEventSel").value); if (ev0) event = ev0.name; }
    if (!event){ showErr("Escribe el evento o lienzo."); return; }
    const place = parseOpt("admCompPlace", "Lugar obtenido", { min: 1, int: true });
    const points = parseOpt("admCompPoints", "Puntos", { min: 0 });
    const best = parseOpt("admCompBest", "Mejor colada", { min: 0, max: 20 });
    const colas = parseOpt("admCompColas", "Coladas", { min: 0, int: true });
    const bad = [place, points, best, colas].find(x => !x.ok);
    if (bad){ showErr(bad.msg); return; }
    const comp = {
      id: cid || ("k-" + Date.now().toString(36)),
      date: val("admCompDate"),
      event,
      division: $("#admCompDiv") ? $("#admCompDiv").value : "",
      place: place.v === undefined ? "" : place.v,
      points: points.v === undefined ? "" : points.v,
      best: best.v === undefined ? "" : best.v,
      colas: colas.v === undefined ? "" : colas.v,
      notes: $("#admCompNotes") ? $("#admCompNotes").value.trim() : ""
    };
    if ($("#admCompEventSel")){
      comp.eventId = $("#admCompEventSel").value || "";
      comp.dayId = $("#admCompDaySel") ? $("#admCompDaySel").value : "";
      comp.loteId = $("#admCompLoteSel") ? $("#admCompLoteSel").value : "";
      const EV = window.CDC_EVENTS;
      const loc = EV && comp.loteId ? EV.locateLote(comp.loteId) : null;
      if (loc && !(loc.lote.riderIds || []).includes(rid)){ loc.lote.riderIds = (loc.lote.riderIds || []).concat([rid]); saveStore(); }
    }
    let list = (r.competitions || []).slice();
    if (cid) list = list.map(x => x.id === cid ? comp : x);
    else list.push(comp);
    writeEdit(rid, { competitions: list });
    A.render();
    openEditRider(rid);
    A.toast("Competencia guardada", event, "✅");
  }

  function recalcFromComps(rid){
    const r = findRider(rid);
    if (!r) return;
    const comps = r.competitions || [];
    if (!comps.length){ A.toast("Sin competencias", "Agrega al menos una competencia para recalcular.", "ℹ️"); return; }
    const pts = comps.map(c => Number(c.points)).filter(n => isFinite(n) && n !== 0 || n === 0).filter(n => isFinite(n));
    const withPts = comps.filter(c => c.points !== "" && c.points != null);
    const totalPts = withPts.reduce((s, c) => s + (Number(c.points) || 0), 0);
    const totalColas = comps.reduce((s, c) => s + (c.colas !== "" && c.colas != null ? Number(c.colas) || 0 : 3), 0);
    const bests = comps.filter(c => c.best !== "" && c.best != null).map(c => Number(c.best) || 0);
    const cs = Object.assign({}, r.cardStats || {});
    cs.seasonPts = totalPts;
    cs.colas = totalColas;
    if (bests.length) cs.best = Math.max.apply(null, bests);
    if (totalColas > 0 && withPts.length) cs.avg = Math.round((totalPts / totalColas) * 10) / 10;
    writeEdit(rid, { cardStats: cs });
    A.render();
    openEditRider(rid);
    A.toast("Estadísticas recalculadas", "Promedio, mejor colada, coladas y pts temporada se calcularon desde las competencias (3 coladas por competencia si no se indica).", "🔄");
  }

  /* ---------- photo ---------- */
  function resizePhoto(file){
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const max = 900;
        const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.max(1, Math.round(img.naturalWidth * s));
        const h = Math.max(1, Math.round(img.naturalHeight * s));
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#0b1730"; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("imagen")); };
      img.src = url;
    });
  }

  /* ---------- export / import ---------- */
  function exportData(){
    const payload = { app: "CDC", type: "cdc-admin-backup", version: 1, exportedAt: new Date().toISOString(), data: store };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "cdc-datos-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    A.toast("Respaldo exportado", "Se descargó el archivo JSON con tus cambios.", "⬇️");
  }
  function importData(file){
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const p = JSON.parse(String(fr.result));
        const data = p && p.data && typeof p.data === "object" ? p.data : p;
        if (!data || typeof data !== "object" || (!data.edits && !data.added && !data.deleted)) throw new Error("formato");
        store = Object.assign(emptyStore(), data);
        saveStore(); applyStore(); A.render(); openAdminPanel();
        A.toast("Datos importados", "Se cargaron los cambios del archivo.", "⬆️");
      } catch(_) {
        A.toast("Archivo no válido", "Elige un respaldo JSON exportado desde CDC.", "⚠️");
      }
    };
    fr.readAsText(file);
  }

  /* ---------- public hooks used by app.js ---------- */
  A.isAdmin = () => unlocked;
  A.cardAdminHtml = function(r){
    if (!unlocked) return "";
    return '<button class="btn btn-sm adm-edit-btn" data-adm-edit="' + esc(r.id) + '" type="button">✏️ Editar</button>';
  };
  A.listAdminHtml = function(){
    if (!unlocked) return "";
    return '<div class="adm-toolbar">' +
      '<span class="tag gold">MODO ADMINISTRADOR</span>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button class="btn btn-primary btn-sm" id="admAddRider" type="button">➕ Agregar coleador</button>' +
        '<button class="btn btn-sm" id="admImportResults2" type="button">📥 Importar resultados</button>' +
        '<button class="btn btn-sm" id="admPanel" type="button">⚙️ Ajustes de administrador</button>' +
      '</div></div>';
  };
  A.profileHtml = function(r){
    let html = "";
    const meta = [];
    if (r.nickname) meta.push('Apodo: “' + esc(r.nickname) + '”');
    if (r.cardNumber) meta.push("Número: " + esc(r.cardNumber));
    if (meta.length) html += '<div class="small" style="margin:4px 0">' + meta.join(" · ") + '</div>';
    if (r.bio) html += '<div class="adm-bio">' + esc(r.bio) + '</div>';
    const comps = (r.competitions || []).slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    if (comps.length || unlocked){
      html += '<h4 class="gta" style="margin:14px 0 6px;color:var(--gold-soft)">🏆 Historial de competencias</h4>';
      html += comps.length ? comps.map(c => compRow(r.id, c, unlocked)).join("") : '<div class="small">Todavía no hay competencias registradas.</div>';
      if (unlocked) html += '<button class="btn btn-primary btn-sm btn-block" data-adm-add-comp="' + esc(r.id) + '" type="button" style="margin-top:6px">➕ Agregar competencia</button>';
    }
    if (unlocked){
      html += '<div style="display:flex;gap:8px;margin-top:14px">' +
        '<button class="btn btn-sm" style="flex:1" data-adm-edit="' + esc(r.id) + '" type="button">✏️ Editar ficha</button>' +
        '<button class="btn btn-bad btn-sm" style="flex:1" data-adm-del-rider="' + esc(r.id) + '" type="button">🗑️ Eliminar</button>' +
      '</div>';
    }
    return html;
  };
  A.horsesTextOf = horsesTextOf;

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.id === "adminBadge"){ if (unlocked) openAdminPanel(); return; }
    if (t.id === "admPinCreate"){
      const p1 = val("admPinNew"), p2 = val("admPinNew2");
      if (!pinOk(p1)){ showErr("El PIN debe tener de 4 a 6 números."); return; }
      if (p1 !== p2){ showErr("Los dos PIN no coinciden."); return; }
      savePin(p1).then(unlock).catch(() => showErr("No se pudo guardar el PIN en este navegador."));
      return;
    }
    if (t.id === "admPinEnter"){
      checkPin(val("admPinIn")).then(ok => { if (ok) unlock(); else showErr("PIN incorrecto."); });
      return;
    }
    if (!unlocked) return; // everything below is admin-only

    if (t.id === "admPanel"){ openAdminPanel(); return; }
    if (t.id === "admLogout"){ lock(false); return; }
    if (t.id === "admAddRider"){ openEditRider(null); return; }
    if (t.dataset.admEdit){ openEditRider(t.dataset.admEdit); return; }
    if (t.id === "admCancelEdit"){ A.closeModal(); return; }
    if (t.id === "admSaveRider"){ saveRiderForm(); return; }
    if (t.id === "admPhotoClear"){
      editPhoto = null; editPhotoCleared = true;
      const p = $("#admPhotoPrev"); if (p) p.innerHTML = "<span>Sin foto</span>";
      t.hidden = true;
      return;
    }
    if (t.dataset.admAddComp){ openCompForm(t.dataset.admAddComp, null); return; }
    if (t.dataset.admEditComp){ const [rid, cid] = t.dataset.admEditComp.split(":"); openCompForm(rid, cid); return; }
    if (t.id === "admSaveComp"){ saveCompForm(); return; }
    if (t.dataset.admRecalc){ recalcFromComps(t.dataset.admRecalc); return; }
    if (t.dataset.admDelComp){
      const [rid, cid] = t.dataset.admDelComp.split(":");
      pendingConfirm = { kind: "comp", rid, cid };
      openConfirm("Eliminar competencia", "¿Seguro que quieres eliminar esta competencia? Esta acción no se puede deshacer.", "Sí, eliminar");
      return;
    }
    if (t.dataset.admDelRider){
      const r = findRider(t.dataset.admDelRider);
      pendingConfirm = { kind: "rider", rid: t.dataset.admDelRider };
      openConfirm("Eliminar coleador", "¿Seguro que quieres eliminar a <b>" + esc(r ? r.name : "") + "</b>? Puedes recuperarlo con “Restaurar datos originales”.", "Sí, eliminar");
      return;
    }
    if (t.id === "admConfirmYes"){
      const pc = pendingConfirm; pendingConfirm = null;
      if (!pc) return;
      if (pc.kind === "comp"){
        const r = findRider(pc.rid);
        if (r) writeEdit(pc.rid, { competitions: (r.competitions || []).filter(c => c.id !== pc.cid) });
        A.render(); openEditRider(pc.rid);
        A.toast("Competencia eliminada", "", "🗑️");
      } else if (pc.kind === "rider"){
        if (!store.deleted.includes(pc.rid)) store.deleted.push(pc.rid);
        saveStore(); applyStore(); A.closeModal(); A.render();
        A.toast("Coleador eliminado", "", "🗑️");
      } else if (pc.kind === "restore"){
        store = emptyStore();
        try { localStorage.removeItem(K_DATA); } catch(_) {}
        applyStore(); A.render(); openAdminPanel();
        A.toast("Datos originales restaurados", "Se borraron las ediciones guardadas en este dispositivo.", "♻️");
      }
      return;
    }
    if (t.id === "admConfirmNo"){
      const pc = pendingConfirm; pendingConfirm = null;
      if (pc && pc.rid && pc.kind !== "restore") openEditRider(pc.rid); else openAdminPanel();
      return;
    }
    if (t.id === "admRestore"){
      pendingConfirm = { kind: "restore" };
      openConfirm("Restaurar datos originales", "Se borrarán todas las ediciones, coleadores agregados y competencias guardadas en este dispositivo. ¿Continuar?", "Sí, restaurar");
      return;
    }
    if (t.id === "admExport"){ exportData(); return; }
    if (t.id === "admImportBtn"){ $("#admImportFile")?.click(); return; }
    if (t.id === "admChangePin"){
      A.openModal("Cambiar PIN", '' +
        pinInput("admPinCur", "PIN actual") +
        pinInput("admPinNew", "Nuevo PIN (4 a 6 números)") +
        pinInput("admPinNew2", "Confirma el nuevo PIN") +
        '<div class="adm-err" id="admErr" hidden></div>' +
        '<button class="btn btn-primary btn-block" id="admPinChangeSave" type="button" style="margin-top:12px">Guardar nuevo PIN</button>' +
        '<button class="btn btn-block" id="admPanelBack" type="button" style="margin-top:8px">Volver</button>');
      return;
    }
    if (t.id === "admPanelBack"){ openAdminPanel(); return; }
    if (t.id === "admPinChangeSave"){
      const cur = val("admPinCur"), p1 = val("admPinNew"), p2 = val("admPinNew2");
      checkPin(cur).then(ok => {
        if (!ok){ showErr("El PIN actual no es correcto."); return; }
        if (!pinOk(p1)){ showErr("El nuevo PIN debe tener de 4 a 6 números."); return; }
        if (p1 !== p2){ showErr("Los dos PIN nuevos no coinciden."); return; }
        return savePin(p1).then(() => { openAdminPanel(); A.toast("PIN actualizado", "Usa tu nuevo PIN la próxima vez.", "🔑"); });
      });
      return;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    if (e.target && e.target.id === "admPinIn"){ e.preventDefault(); $("#admPinEnter")?.click(); }
    if (e.target && e.target.id === "admPinNew2" && $("#admPinCreate")){ e.preventDefault(); $("#admPinCreate")?.click(); }
  });

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!unlocked) return;
    if (el.id === "admPhotoFile" && el.files && el.files[0]){
      resizePhoto(el.files[0]).then(url => {
        editPhoto = url; editPhotoCleared = false;
        const p = $("#admPhotoPrev"); if (p) p.innerHTML = '<img src="' + url + '" alt="Foto" />';
      }).catch(() => A.toast("No se pudo leer la foto", "Intenta con otra imagen.", "⚠️"));
    }
    if (el.id === "admImportFile" && el.files && el.files[0]) importData(el.files[0]);
  });

  A.catApi = { ridersInCat, catScore, catColas, compareInCat, catResultsOf };
  A.store = {
    get: () => store,
    save: saveStore,
    apply: () => { applyStore(); },
    results: () => (store.results || []).slice(),
    empty: emptyStore,
    clone
  };
  A.compareStandings = compareStandings;
  A.eventScore = eventScore;

  /* ---------- init: apply saved edits before first paint ---------- */
  applyStore();
  setBadge();
  A.render();
})();
