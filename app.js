/* Campeón de Campeones · XV Aniversario — Interactive Prototype */
(function(){
  "use strict";
  const D = window.CDC_DATA;

  const state = {
    tab: "live",
    sub: {
      riders: "lookup",
      horses: "registry",
      official: "judge",
      fan: "ticket"
    },
    division: "AAA",
    riderMode: false,
    searchQuery: "",
    searchDiv: "ALL",
    h2hA: "alejandro-arpero",
    h2hB: "carlos-mendoza",
    rulesLang: "es",
    rulesQuery: "",
    judgeUnlocked: false,
    judgeRole: "j1",
    judgeRiderId: "alejandro-arpero",
    judgeColaNum: 3,
    judgeFallId: "rd",
    judgeDistId: "d30",
    judgeFoulIds: [],
    offlineMode: false,
    offlineQueue: [],
    notifPush: true,
    notifSms: true,
    notifEvents: true,
    ticket: {
      generated: true,
      id: "CDC-2026-8492",
      holder: "Alejandro Arpero",
      passType: "Inscripción de coleador · AAA ($250 — simulado)",
      scans: 0,
      lastScanAt: ""
    },
    crewRegistered: false,
    picks: { pk1: "Rafael Valdez", pk2: "Alejandro Arpero" },
    fanPoints: 240,
    replayAngle: "Cámara Lienzo (amplia)",
    replayPlaying: false,
    replayPct: 34,
    replayTimer: null,
    replayContext: {
      riderName: "Alejandro Arpero",
      colaNum: 1,
      horse: "El Relámpago",
      fall: "Redonda Derecha",
      dist: "< 30 m",
      j1: 15, j2: 15, j3: 14, total: 15
    },
    respect: 1840
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));

  function riderTotal(r){
    return r.colas.reduce((sum, c) => sum + (Number(c.total) || 0), 0);
  }

  function getDivStandings(div){
    return D.competitors
      .filter(r => r.division === div)
      .slice()
      .sort((a, b) => riderTotal(b) - riderTotal(a));
  }

  function avatarHtml(r, cls = "avatar-sm"){
    if (r.photo) return '<img class="' + cls + '" src="' + esc(r.photo) + '" alt="' + esc(r.name) + '" />';
    const initials = r.name.split(" ").map(p => p[0]).slice(0,2).join("").toUpperCase();
    return '<div class="' + cls + '" style="display:grid;place-items:center;font:700 15px Oswald,sans-serif;color:var(--gold-soft)">' + esc(initials) + '</div>';
  }

  /* ===== BASEBALL-CARD STYLE CARDS (full, uncropped photo) ===== */
  function initialsOf(name){
    return name.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
  }
  function riderBaseballCard(r, opts){
    opts = opts || {};
    const standings = getDivStandings(r.division);
    const idx = standings.findIndex(x => x.id === r.id);
    const cs = r.cardStats || {};
    const has = (v) => v !== undefined && v !== null && v !== "";
    const rank = has(cs.place) ? "#" + cs.place : (idx >= 0 ? "#" + (idx + 1) : "—");
    const n = Math.max(1, r.colas.length);
    const avg = has(cs.avg) ? Number(cs.avg).toFixed(1) : (riderTotal(r) / n).toFixed(1);
    const totalColas = has(cs.colas) ? cs.colas : ((r.seasons || []).reduce((a, x) => a + (Number(x.events) || 0) * 3, 0) || r.colas.length);
    const seasonPts = has(cs.seasonPts) ? cs.seasonPts : ((r.seasons && r.seasons[0]) ? r.seasons[0].totalPts : r.lifetimePoints);
    const bestCola = has(cs.best) ? cs.best : r.bestCola;
    const horses = (typeof r.horsesText === "string" ? r.horsesText.trim() : "") || D.horses.filter(h => (r.horseIds || []).includes(h.id)).map(h => h.name).join(" · ") || "—";
    const adminBtn = window.CDC_ADMIN && window.CDC_ADMIN.cardAdminHtml ? window.CDC_ADMIN.cardAdminHtml(r) : "";
    const photo = r.photo
      ? '<img src="' + esc(r.photo) + '" alt="' + esc(r.name) + '" />'
      : '<div class="bc-ph"><span class="bc-ph-ini">' + esc(initialsOf(r.name)) + '</span><span class="bc-ph-note">Foto próximamente</span></div>';
    const tag = opts.modal ? "div" : "button";
    const attrs = opts.modal ? "" : ' type="button" data-open-rider="' + esc(r.id) + '"';
    return '<' + tag + ' class="bbcard' + (opts.compact ? " compact" : "") + '"' + attrs + '>' +
      '<div class="bb-in">' +
        '<div class="bb-top"><span class="bb-corner">' + esc(r.division) + '</span><span class="bb-brand">CDC · XV ANIVERSARIO</span><span class="bb-corner alt">' + rank + '</span></div>' +
        '<div class="bb-photo">' + photo + '</div>' +
        '<div class="bb-name">' + esc(r.name) + '</div>' +
        '<div class="bb-sub">' + (r.nickname ? '“' + esc(r.nickname) + '” · ' : '') + (r.age !== "" && r.age != null ? r.age + ' años · ' : '') + esc(r.homeLienzo) + (r.cardNumber ? ' · #' + esc(r.cardNumber) : '') + '</div>' +
        '<div class="bb-stats">' +
          '<div><b>' + avg + '</b><span>Promedio</span></div>' +
          '<div><b>' + bestCola + '</b><span>Mejor colada</span></div>' +
          '<div><b>' + totalColas + '</b><span>Coladas</span></div>' +
          '<div><b>' + Number(seasonPts).toLocaleString() + '</b><span>Pts temporada</span></div>' +
          '<div><b>' + rank + '</b><span>Lugar ' + esc(r.division) + '</span></div>' +
          '<div><b class="sm">' + esc(horses) + '</b><span>Caballo</span></div>' +
        '</div>' +
        '<div class="bb-foot">DATOS DE EJEMPLO · PROMOCIONES ARPERO</div>' +
      '</div>' +
    '</' + tag + '>' +
    (adminBtn && !opts.modal ? '<div class="adm-card-actions">' + adminBtn + '</div>' : '');
  }
  function horseBaseballCard(h, opts){
    opts = opts || {};
    const ranked = D.horses.slice().sort((a, b) => b.totalPts - a.totalPts);
    const rank = "#" + (ranked.findIndex(x => x.id === h.id) + 1);
    const actions = opts.actions === false ? "" :
      '<div class="bb-actions">' +
        '<button class="btn btn-sm" data-open-horse="' + esc(h.id) + '" type="button">Récord completo</button>' +
        (h.forSale ? '<button class="btn btn-primary btn-sm" data-inquire-horse="' + esc(h.id) + '" type="button">Contactar vendedor (demo)</button>' : '') +
      '</div>';
    return '<div class="bbcard horse">' +
      '<div class="bb-in">' +
        '<div class="bb-top"><span class="bb-corner">' + esc(h.divisions.join("/")) + '</span><span class="bb-brand">REGISTRO DE CABALLOS</span><span class="bb-corner alt">' + rank + '</span></div>' +
        '<div class="bb-photo"><img src="' + esc(h.photo) + '" alt="' + esc(h.name) + '" /></div>' +
        '<div class="bb-name">' + esc(h.name) + '</div>' +
        '<div class="bb-sub">' + esc(h.breed) + ' · ' + h.age + ' años · ' + esc(h.coat) + '</div>' +
        '<div class="bb-sub">Propietario: <b>' + esc(h.owner) + '</b> · ' + (h.forSale ? '<span class="bb-sale">En venta ' + esc(h.price) + '</span>' : 'No está en venta') + '</div>' +
        '<div class="bb-stats">' +
          '<div><b>' + h.avgCola + '</b><span>Promedio</span></div>' +
          '<div><b>' + h.bestCola + '</b><span>Mejor colada</span></div>' +
          '<div><b>' + h.colas + '</b><span>Coladas</span></div>' +
          '<div><b>' + h.totalPts + '</b><span>Puntos</span></div>' +
          '<div><b>' + h.wins + '</b><span>Triunfos</span></div>' +
          '<div><b>' + h.events + '</b><span>Eventos</span></div>' +
        '</div>' +
        actions +
        '<div class="bb-foot">RÉCORD VERIFICADO POR JUECES · DATOS DE EJEMPLO</div>' +
      '</div>' +
    '</div>';
  }

  /* ===== SPLASH SCREEN ===== */

  let splashTimer = null;
  function runSplash(){
    const sp = $("#splash");
    const fill = $("#splashFill");
    if (!sp || !fill) return;
    sp.classList.remove("hide");
    fill.style.transition = "none";
    fill.style.width = "0%";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        fill.style.transition = "width 1.55s cubic-bezier(.2,.8,.2,1)";
        fill.style.width = "100%";
      });
    });
    clearTimeout(splashTimer);
    splashTimer = setTimeout(() => sp.classList.add("hide"), 1800);
  }

  /* ===== PUSH TOAST ===== */
  let toastTimer = null;
  function showToast(title, body, ico = "🔔"){
    $("#toastIco").textContent = ico;
    $("#toastTitle").textContent = title;
    $("#toastBody").textContent = body;
    $("#pushToast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#pushToast").classList.remove("show"), 4200);
  }

  function addNotification(icon, title, body){
    D.notifications.unshift({ id: "n" + Date.now(), icon, title, body, time: "Ahora mismo", unread: true });
    updateNotifBadge();
    showToast(title, body, icon);
  }

  function updateNotifBadge(){
    const n = D.notifications.filter(x => x.unread).length;
    const b = $("#notifBadge");
    b.textContent = String(n);
    b.hidden = n === 0;
  }

  /* ===== MODAL ===== */
  function openModal(title, html){
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    $("#modalBackdrop").hidden = false;
  }
  function closeModal(){
    $("#modalBackdrop").hidden = true;
    stopReplayTimer();
  }

  /* ===== GTA MISSION PASSED ===== */
  function triggerMissionPassed(title, pts, detail){
    state.respect += pts;
    $("#mpSub").textContent = title.toUpperCase() + " · +" + pts + " RESPETO";
    $("#mpDetail").textContent = detail;
    $("#missionOverlay").hidden = false;
    if (navigator.vibrate) try { navigator.vibrate([80, 40, 120]); } catch(_) {}
    render();
  }

  /* ===== QR SVG GENERATOR ===== */
  function makeQrSvg(seed){
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++){ h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    const size = 21;
    let rects = "";
    const finder = (ox, oy) => {
      for (let y = 0; y < 7; y++){
        for (let x = 0; x < 7; x++){
          const border = x === 0 || y === 0 || x === 6 || y === 6;
          const inner = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          if (border || inner) rects += '<rect x="' + (ox + x) + '" y="' + (oy + y) + '" width="1" height="1" fill="#0b1730"/>';
        }
      }
    };
    finder(0, 0); finder(14, 0); finder(0, 14);
    for (let y = 0; y < size; y++){
      for (let x = 0; x < size; x++){
        const inF = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
        if (inF) continue;
        h = (Math.imul(h ^ (x * 31 + y * 17), 1664525) + 1013904223) >>> 0;
        if ((h & 3) === 0 || (h & 7) === 1) rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#0b1730"/>';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" width="140" height="140">' + rects + '</svg>';
  }

  /* ===== REPLAY TIMER ===== */
  function stopReplayTimer(){
    if (state.replayTimer){ clearInterval(state.replayTimer); state.replayTimer = null; }
    state.replayPlaying = false;
  }

  /* ===== VIEW 1: LIVE SCOREBOARD ===== */
  function renderLive(){
    const standings = getDivStandings(state.division);
    const leader = standings[0];
    const divPills = D.divisions.map(d =>
      '<button class="pill ' + (state.division === d ? "active" : "") + '" data-div="' + esc(d) + '" type="button">' + esc(d) + '</button>'
    ).join("");

    const standingsRows = standings.length ? standings.map((r, i) => {
      const tot = riderTotal(r);
      const colasTxt = r.colas.map(c => 'C' + c.num + ':' + c.total).join(" · ");
      return '<button class="row-item" data-open-rider="' + esc(r.id) + '" type="button">' +
        '<div style="display:flex;align-items:center;gap:10px;min-width:0">' +
          '<div class="rank-num ' + (i === 0 ? "r1" : "") + '">' + (i + 1) + '</div>' +
          avatarHtml(r, "avatar-sm") +
          '<div style="min-width:0">' +
            '<div style="font-weight:700;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.name) + '</div>' +
            '<div class="small">' + esc(colasTxt) + ' · ' + esc(r.team) + '</div>' +
          '</div>' +
        '</div>' +
        '<div style="text-align:right;flex:0 0 auto">' +
          '<div class="gta" style="font-size:24px;line-height:1;color:var(--gold-soft)">' + tot + '</div>' +
          '<div class="small">PTS</div>' +
        '</div>' +
      '</button>';
    }).join("") : '<div class="muted" style="padding:10px 0">Todavía no hay coleadores de ejemplo en ' + esc(state.division) + '. Usa el motor de categorías o la calculadora juvenil para asignar coleadores.</div>';

    const igPosts = D.announcements.map(p =>
      '<div class="ig-post">' +
        '<div class="ig-head"><span class="ig-handle">' + esc(p.handle) + '</span><span class="tag o">' + esc(p.tag) + '</span></div>' +
        '<div style="font-size:13.5px;line-height:1.45">' + esc(p.text) + '</div>' +
        '<div class="small" style="margin-top:6px;display:flex;justify-content:space-between"><span>' + esc(p.time) + '</span><span>❤️ ' + p.likes + '</span></div>' +
      '</div>'
    ).join("");

    return '' +
      '<div class="card card-hero">' +
        '<div class="sec-head">' +
          '<div>' +
            '<span class="tag gold">EN VIVO · DEMO · XV ANIVERSARIO</span>' +
            '<h2 class="gta" style="margin-top:6px">Lienzo Charro Los Pinos</h2>' +
            '<div class="small">27–29 nov 2026 · Alvarado, TX · Promociones Arpero</div>' +
          '</div>' +
          '<button class="btn btn-primary btn-sm" id="btnTestAlert" type="button">🔔 Probar aviso</button>' +
        '</div>' +
        '<div class="scroll-row" style="margin-top:8px">' + divPills + '</div>' +
        (leader ? (
          '<div class="leader-box">' +
            '<div style="display:flex;align-items:center;gap:10px;min-width:0">' +
              avatarHtml(leader, "avatar-sm") +
              '<div style="min-width:0">' +
                '<div class="tag ok">LÍDER · ' + esc(state.division) + '</div>' +
                '<div style="font-weight:700;font-size:16px;margin-top:3px">' + esc(leader.name) + '</div>' +
                '<div class="small">Toca cualquier coleador abajo para ver J1/J2/J3 y repeticiones</div>' +
              '</div>' +
            '</div>' +
            '<div style="text-align:right">' +
              '<div class="gta leader-pts">' + riderTotal(leader) + '</div>' +
              '<div class="small">PTS TOTALES</div>' +
            '</div>' +
          '</div>'
        ) : '') +
        '<div class="queue-grid">' +
          '<div class="q-slot now"><div class="lbl">EN PUERTA</div><div class="nm">Carlos Mendoza</div><div class="small">Cola 3 · AAA</div></div>' +
          '<div class="q-slot"><div class="lbl">SIGUE (2.º)</div><div class="nm">Alejandro Arpero</div><div class="small">El Relámpago</div></div>' +
          '<div class="q-slot"><div class="lbl">EN ESPERA (3.º)</div><div class="nm">Héctor Treviño</div><div class="small">Termina AA</div></div>' +
        '</div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="sec-head">' +
          '<h3 class="gta">Tabla en vivo · ' + esc(state.division) + '</h3>' +
          '<span class="tag">Verificado por juez</span>' +
        '</div>' +
        standingsRows +
      '</div>' +

      '<div class="card">' +
        '<div class="sec-head">' +
          '<h3 class="gta">📢 Avisos de @promociones_arpero</h3>' +
          '<span class="tag gold">Avisos simulados</span>' +
        '</div>' +
        igPosts +
        '<a class="btn btn-block btn-sm" href="' + esc(D.event.igUrl) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none;margin-top:4px">Abrir @promociones_arpero en Instagram ↗</a>' +
      '</div>';
  }

  /* ===== VIEW 2: RIDERS (LOOKUP, H2H, TEAM) ===== */
  function renderRiders(){
    const sub = state.sub.riders;
    const subNav = '<div class="subtabs">' +
      '<button class="subtab ' + (sub === "lookup" ? "active" : "") + '" data-sub="riders:lookup" type="button">Buscar y perfiles</button>' +
      '<button class="subtab ' + (sub === "h2h" ? "active" : "") + '" data-sub="riders:h2h" type="button">Cara a cara</button>' +
      '<button class="subtab ' + (sub === "team" ? "active" : "") + '" data-sub="riders:team" type="button">Familia Arpero</button>' +
    '</div>';

    if (sub === "lookup"){
      const alejandro = D.competitors.find(r => r.id === "alejandro-arpero") || D.competitors[0];
      const adminBar = window.CDC_ADMIN && window.CDC_ADMIN.listAdminHtml ? window.CDC_ADMIN.listAdminHtml() : "";
      const q = state.searchQuery.trim().toLowerCase();
      const filtered = D.competitors.filter(r => {
        const divOk = state.searchDiv === "ALL" || r.division === state.searchDiv;
        const txtOk = !q || r.name.toLowerCase().includes(q) || r.division.toLowerCase().includes(q) || String(r.homeLienzo || "").toLowerCase().includes(q) || String(r.team || "").toLowerCase().includes(q) || String(r.nickname || "").toLowerCase().includes(q);
        return divOk && txtOk;
      });

      return subNav + adminBar +
        '<div class="bb-section-label"><span class="tag gold">CARTA DESTACADA · DATOS DE EJEMPLO</span></div>' +
        (alejandro ? riderBaseballCard(alejandro) : '<div class="card small">No hay coleadores registrados.</div>') +
        '<div style="height:12px"></div>' +

        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">Búsqueda pública de coleadores</h3><span class="tag">' + filtered.length + ' coleadores</span></div>' +
          '<div style="display:grid;grid-template-columns:minmax(0,1fr) 118px;gap:8px;margin-bottom:10px">' +
            '<input class="in" id="riderSearchIn" type="search" placeholder="Buscar nombre o lienzo…" value="' + esc(state.searchQuery) + '" />' +
            '<select class="in" id="riderDivFilter">' +
              '<option value="ALL">Todas</option>' +
              D.divisions.map(d => '<option value="' + esc(d) + '" ' + (state.searchDiv === d ? "selected" : "") + '>' + esc(d) + '</option>').join("") +
            '</select>' +
          '</div>' +
          '<div class="bb-grid">' + filtered.map(r => riderBaseballCard(r, { compact: true })).join("") + '</div>' +
        '</div>';
        '</div>';
    }

    if (sub === "h2h"){
      const rA = D.competitors.find(r => r.id === state.h2hA) || D.competitors[0];
      const rB = D.competitors.find(r => r.id === state.h2hB) || D.competitors[1];
      const avgA = (riderTotal(rA) / Math.max(1, rA.colas.length)).toFixed(1);
      const avgB = (riderTotal(rB) / Math.max(1, rB.colas.length)).toFixed(1);
      const opts = (sel) => D.competitors.map(r => '<option value="' + esc(r.id) + '" ' + (r.id === sel ? "selected" : "") + '>' + esc(r.name) + ' (' + esc(r.division) + ')</option>').join("");

      const cmpRow = (label, a, b) =>
        '<tr><td style="font-weight:700;color:' + (a >= b ? "var(--ok)" : "#fff") + '">' + esc(a) + '</td>' +
        '<td style="text-align:center;color:var(--gold-soft);font-weight:600">' + esc(label) + '</td>' +
        '<td style="text-align:right;font-weight:700;color:' + (b >= a ? "var(--ok)" : "#fff") + '">' + esc(b) + '</td></tr>';

      return subNav +
        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">⚔️ Cara a cara · Estilo liga profesional</h3><span class="tag gold">Datos de ejemplo</span></div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px">' +
            '<select class="in" id="h2hSelA">' + opts(rA.id) + '</select>' +
            '<select class="in" id="h2hSelB">' + opts(rB.id) + '</select>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">' +
            '<div style="text-align:center;width:44%">' + avatarHtml(rA, "avatar-sm") + '<div style="font-weight:700;margin-top:4px">' + esc(rA.name) + '</div><span class="tag o">' + esc(rA.division) + '</span></div>' +
            '<div class="gta" style="font-size:22px;color:var(--gold-soft)">VS</div>' +
            '<div style="text-align:center;width:44%">' + avatarHtml(rB, "avatar-sm") + '<div style="font-weight:700;margin-top:4px">' + esc(rB.name) + '</div><span class="tag o">' + esc(rB.division) + '</span></div>' +
          '</div>' +
          '<table class="mini"><tbody>' +
            cmpRow("Triunfos de carrera", rA.wins, rB.wins) +
            cmpRow("Puntos históricos", rA.lifetimePoints, rB.lifetimePoints) +
            cmpRow("Total del evento (en vivo)", riderTotal(rA), riderTotal(rB)) +
            cmpRow("Promedio por colada", Number(avgA), Number(avgB)) +
            cmpRow("Mejor colada", rA.bestCola, rB.bestCola) +
            cmpRow("Redonda %", rA.redondaPct + "%", rB.redondaPct + "%") +
          '</tbody></table>' +
          '<div class="small" style="margin-top:10px">Enfrentamientos cara a cara simulados (2025–2026): <b>' + esc(rA.name) + ' 4 – 3 ' + esc(rB.name) + '</b></div>' +
        '</div>';
    }

    const crew = D.competitors.filter(r => r.team === "Cuadrilla Familia Arpero");
    const crewWins = crew.reduce((s, r) => s + r.wins, 0);
    const crewPts = crew.reduce((s, r) => s + r.lifetimePoints, 0);
    return subNav +
      '<div class="card card-hero">' +
        '<div class="sec-head"><div><span class="tag ok">CUENTA FAMILIAR COMPARTIDA</span><h2 class="gta" style="margin-top:4px">Cuadrilla Familia Arpero</h2></div><span class="tag gold">' + crew.length + ' coleadores</span></div>' +
        '<div class="stat-grid">' +
          '<div class="stat-box"><b>' + crewWins + '</b><span>Triunfos combinados</span></div>' +
          '<div class="stat-box"><b>' + crewPts.toLocaleString() + '</b><span>Puntos familiares</span></div>' +
          '<div class="stat-box"><b>3</b><span>Avisos activos</span></div>' +
        '</div>' +
        '<div class="small" style="margin-bottom:10px">Avisos de turno unificados activos para Alejandro (AAA), Oscar Jr. (AA) y Mateo (Juvenil 13–14).</div>' +
        crew.map(r =>
          '<button class="row-item" data-open-rider="' + esc(r.id) + '" type="button">' +
            '<div style="display:flex;align-items:center;gap:10px">' + avatarHtml(r, "avatar-sm") +
              '<div><div style="font-weight:700">' + esc(r.name) + '</div><div class="small">' + esc(r.division) + ' · ' + r.wins + ' triunfos</div></div>' +
            '</div>' +
            '<div class="gta" style="font-size:20px;color:var(--gold-soft)">' + riderTotal(r) + ' PTS</div>' +
          '</button>'
        ).join("") +
        '<button class="btn btn-primary btn-block" id="btnRegisterCrew" type="button" style="margin-top:8px">' +
          (state.crewRegistered ? "✅ Cuadrilla inscrita y pases emitidos (demo)" : "💳 Inscribir y pagar toda la cuadrilla ($600 — demo)") +
        '</button>' +
      '</div>';
  }

  /* ===== VIEW 3: HORSES (REGISTRY, LEADERBOARD, MARKETPLACE) ===== */
  function renderHorses(){
    const sub = state.sub.horses;
    const subNav = '<div class="subtabs">' +
      '<button class="subtab ' + (sub === "registry" ? "active" : "") + '" data-sub="horses:registry" type="button">Registro</button>' +
      '<button class="subtab ' + (sub === "leaderboard" ? "active" : "") + '" data-sub="horses:leaderboard" type="button">Tabla</button>' +
      '<button class="subtab ' + (sub === "market" ? "active" : "") + '" data-sub="horses:market" type="button">Mercado</button>' +
    '</div>';

    if (sub === "registry"){
      return subNav +
        '<div class="small" style="margin-bottom:8px">Los récords oficiales verificados por jueces dan prueba del valor de los caballos charros entrenados (datos de ejemplo).</div>' +
        D.horses.map(h => horseBaseballCard(h)).join("");
    }

    if (sub === "leaderboard"){
      const ranked = D.horses.slice().sort((a, b) => b.totalPts - a.totalPts);
      return subNav +
        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">🏆 Tabla de caballos entre eventos</h3><span class="tag gold">Pts verificados</span></div>' +
          ranked.map((h, i) =>
            '<button class="row-item" data-open-horse="' + esc(h.id) + '" type="button">' +
              '<div style="display:flex;align-items:center;gap:10px;min-width:0">' +
                '<div class="rank-num ' + (i === 0 ? "r1" : "") + '">' + (i + 1) + '</div>' +
                '<img class="avatar-sm" src="' + esc(h.photo) + '" alt="' + esc(h.name) + '" />' +
                '<div style="min-width:0">' +
                  '<div style="font-weight:700">' + esc(h.name) + '</div>' +
                  '<div class="small">' + esc(h.owner) + ' · ' + h.wins + ' triunfos · Prom. ' + h.avgCola + ' · ' + esc(h.divisions.join("/")) + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="gta" style="font-size:21px;color:var(--gold-soft)">' + h.totalPts + '<div class="small" style="font-family:Montserrat">PTS</div></div>' +
            '</button>'
          ).join("") +
        '</div>';
    }

    const forSale = D.horses.filter(h => h.forSale);
    return subNav +
      '<div class="card card-hero">' +
        '<div class="sec-head"><h3 class="gta">🐎 Mercado de caballos verificados</h3><span class="tag ok">' + forSale.length + ' anuncios</span></div>' +
        '<div class="small">Cada anuncio fija en la carta las estadísticas oficiales del caballo verificadas por jueces, para que el comprador confíe en su rendimiento real.</div>' +
      '</div>' +
      forSale.map(h => horseBaseballCard(h) +
        '<div class="small" style="margin:-6px 2px 14px">' + esc(h.training) + ' · Valor est. ' + esc(h.estValue) + '</div>'
      ).join("");
  }

  /* ===== VIEW 4: OFFICIAL (JUDGE PAD, DIVISIONS ENGINE, RULES) ===== */
  function calcJudgePreview(){
    const fall = D.scoring.baseFalls.find(f => f.id === state.judgeFallId) || D.scoring.baseFalls[0];
    const dist = D.scoring.distances.find(d => d.id === state.judgeDistId) || D.scoring.distances[0];
    const foulPts = state.judgeFoulIds.reduce((s, fid) => {
      const f = D.scoring.fouls.find(x => x.id === fid);
      return s + (f ? f.pts : 0);
    }, 0);
    if (fall.pts === 0 || dist.dq) return { total: 0 + foulPts, fall, dist, foulPts, dq: true };
    return { total: fall.pts + dist.pts + foulPts, fall, dist, foulPts, dq: false };
  }

  function renderOfficial(){
    const sub = state.sub.official;
    const subNav = '<div class="subtabs">' +
      '<button class="subtab ' + (sub === "judge" ? "active" : "") + '" data-sub="official:judge" type="button">Jueces</button>' +
      '<button class="subtab ' + (sub === "divisions" ? "active" : "") + '" data-sub="official:divisions" type="button">Categorías</button>' +
      '<button class="subtab ' + (sub === "rules" ? "active" : "") + '" data-sub="official:rules" type="button">Reglamento</button>' +
    '</div>';

    if (sub === "judge"){
      if (!state.judgeUnlocked){
        return subNav +
          '<div class="card card-hero" style="text-align:center;padding:22px 16px">' +
            '<div style="font-size:38px">⚖️</div>' +
            '<h2 class="gta" style="margin:8px 0 4px">Tablero oficial de calificación de jueces</h2>' +
            '<div class="muted" style="margin-bottom:14px">Reemplaza Excel en la caseta de 60 m. Cada juez captura su propio puntaje y la tabla en vivo se actualiza en menos de 1 segundo.</div>' +
            '<div style="max-width:260px;margin:0 auto 10px">' +
              '<input class="in" id="judgePinIn" type="password" inputmode="numeric" placeholder="PIN de demo: 1234" style="text-align:center;letter-spacing:.2em" />' +
            '</div>' +
            '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">' +
              '<button class="btn btn-primary" id="btnPinUnlock" type="button">Desbloquear con PIN</button>' +
              '<button class="btn btn-ok" id="btnInstantUnlock" type="button">Desbloqueo de juez con 1 toque (demo)</button>' +
            '</div>' +
          '</div>';
      }

      const prev = calcJudgePreview();
      return subNav +
        '<div class="card">' +
          '<div class="sec-head">' +
            '<div><span class="tag ok">JUEZ DESBLOQUEADO · TABLA FMCH</span><h3 class="gta" style="margin-top:4px">Tablero de calificación en vivo</h3></div>' +
            '<button class="btn btn-sm ' + (state.offlineMode ? "btn-bad" : "") + '" id="btnToggleOffline" type="button">' + (state.offlineMode ? "📡 Sin conexión" : "📶 En línea") + '</button>' +
          '</div>' +
          (state.offlineQueue.length ? (
            '<div class="demo-strip" style="margin-bottom:10px">' +
              '<span>📦 <b>' + state.offlineQueue.length + ' puntaje(s) guardado(s) sin conexión</b> (seguros en el dispositivo)</span>' +
              '<button id="btnSyncOffline" type="button">Sincronizar</button>' +
            '</div>'
          ) : '') +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">' +
            '<select class="in" id="judgeRoleSel">' +
              '<option value="j1" ' + (state.judgeRole === "j1" ? "selected" : "") + '>Juez 1</option>' +
              '<option value="j2" ' + (state.judgeRole === "j2" ? "selected" : "") + '>Juez 2 (Lienzo)</option>' +
              '<option value="j3" ' + (state.judgeRole === "j3" ? "selected" : "") + '>Juez 3 (línea de 60 m)</option>' +
            '</select>' +
            '<select class="in" id="judgeColaSel">' +
              '<option value="1" ' + (state.judgeColaNum === 1 ? "selected" : "") + '>1ª Cola</option>' +
              '<option value="2" ' + (state.judgeColaNum === 2 ? "selected" : "") + '>2ª Cola</option>' +
              '<option value="3" ' + (state.judgeColaNum === 3 ? "selected" : "") + '>3ª Cola</option>' +
            '</select>' +
          '</div>' +
          '<select class="in" id="judgeRiderSel" style="margin-bottom:10px">' +
            D.competitors.map(r => '<option value="' + esc(r.id) + '" ' + (state.judgeRiderId === r.id ? "selected" : "") + '>' + esc(r.name) + ' (' + esc(r.division) + ' — En vivo: ' + riderTotal(r) + ' pts)</option>').join("") +
          '</select>' +

          '<div class="gta small" style="color:var(--gold-soft)">1. Caída base (calificación FMCH)</div>' +
          '<div class="pad-grid">' +
            D.scoring.baseFalls.map(f =>
              '<button class="pad-btn ' + (state.judgeFallId === f.id ? "sel" : "") + '" data-jfall="' + esc(f.id) + '" type="button"><b>+' + f.pts + '</b><span>' + esc(f.label) + '</span></button>'
            ).join("") +
          '</div>' +

          '<div class="gta small" style="color:var(--gold-soft);margin-top:8px">2. Adicional por distancia (60 m)</div>' +
          '<div class="pad-grid four">' +
            D.scoring.distances.map(d =>
              '<button class="pad-btn ' + (state.judgeDistId === d.id ? (d.dq ? "sel-bad" : "sel") : "") + '" data-jdist="' + esc(d.id) + '" type="button"><b>' + (d.dq ? "DESC." : "+" + d.pts) + '</b><span>' + esc(d.label) + '</span></button>'
            ).join("") +
          '</div>' +

          '<div class="gta small" style="color:var(--gold-soft);margin-top:8px">3. Infracciones / castigos (toca para marcar)</div>' +
          '<div class="pad-grid">' +
            D.scoring.fouls.map(f =>
              '<button class="pad-btn ' + (state.judgeFoulIds.includes(f.id) ? "sel-bad" : "") + '" data-jfoul="' + esc(f.id) + '" type="button"><b>' + f.pts + '</b><span>' + esc(f.label) + '</span></button>'
            ).join("") +
          '</div>' +

          '<div class="leader-box" style="margin-top:12px">' +
            '<div><div class="small">PUNTAJE CALCULADO DE LA COLADA</div><div style="font-weight:700">' + esc(prev.fall.label) + ' · ' + esc(prev.dist.label) + (prev.foulPts ? ' · Infracciones ' + prev.foulPts : '') + '</div></div>' +
            '<div class="gta" style="font-size:36px;color:' + (prev.dq ? "var(--bad)" : "var(--ok)") + '">' + prev.total + '</div>' +
          '</div>' +
          '<button class="btn btn-primary btn-block" id="btnSaveJudgeScore" type="button" style="margin-top:10px">' +
            (state.offlineMode ? "📦 Guardar sin conexión" : "✅ Publicar puntaje en la tabla en vivo") +
          '</button>' +
        '</div>';
    }

    if (sub === "divisions"){
      return subNav +
        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">⚡ Revisión de categorización automática</h3><span class="tag gold">AA ↔ AAA</span></div>' +
          '<div class="small" style="margin-bottom:10px">Marca automáticamente a los coleadores que cruzan los límites de triunfos o puntos de 12 meses para ascenso o veto. Las aprobaciones del organizador actualizan las categorías en vivo y quedan en la bitácora.</div>' +
          D.divisionQueue.map(q =>
            '<div class="ig-post">' +
              '<div class="ig-head"><b>' + esc(q.riderName) + '</b><span class="tag ' + (q.status === "APPROVED" ? "ok" : q.status === "OVERRIDDEN" ? "bad" : "o") + '">' + esc(q.fromDiv) + ' → ' + esc(q.toDiv) + ' · ' + esc({ PENDING: 'PENDIENTE', APPROVED: 'APROBADO', OVERRIDDEN: 'ANULADO' }[q.status] || q.status) + '</span></div>' +
              '<div class="small" style="margin-bottom:8px">' + esc(q.reason) + '</div>' +
              (q.status === "PENDING" ? (
                '<div style="display:flex;gap:8px">' +
                  '<button class="btn btn-ok btn-sm" style="flex:1" data-dq-action="approve:' + esc(q.id) + '" type="button">Aprobar cambio</button>' +
                  '<button class="btn btn-bad btn-sm" style="flex:1" data-dq-action="override:' + esc(q.id) + '" type="button">Anular / mantener</button>' +
                '</div>'
              ) : '') +
            '</div>'
          ).join("") +
        '</div>' +

        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">🎂 Calculadora de categorías juveniles y por edad</h3><span class="tag">Cada 2 años</span></div>' +
          '<div style="display:flex;gap:8px;align-items:center">' +
            '<input class="in" id="youthAgeIn" type="number" min="7" max="80" placeholder="Edad del coleador (ej. 11, 14, 42)" />' +
            '<button class="btn btn-primary" id="btnCalcAge" type="button" style="flex:0 0 auto">Calcular</button>' +
          '</div>' +
          '<div id="youthAgeOut" class="small" style="margin-top:8px">Categorías: Juvenil 11 · Juvenil 12 · Juvenil 13–14 · Juvenil 15–16 · Juvenil 17–18 · Adultos (AA/AAA/AAA+) · 40+ Veteranos.</div>' +
        '</div>' +

        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">📜 Bitácora del organizador</h3><span class="tag">' + D.auditLog.length + '</span></div>' +
          D.auditLog.map(a => '<div class="small" style="padding:5px 0;border-bottom:1px solid rgba(52,64,106,.4)"><b>' + esc(a.time) + ':</b> ' + esc(a.text) + '</div>').join("") +
        '</div>';
    }

    const q = state.rulesQuery.trim().toLowerCase();
    const filteredRules = D.rules.filter(r => {
      const hay = (r.cat + " " + r.esTitle + " " + r.esBody).toLowerCase();
      return !q || hay.includes(q);
    });
    return subNav +
      '<div class="card">' +
        '<div class="sec-head">' +
          '<h3 class="gta">📖 Reglamento oficial FMCH y convocatoria</h3>' +
          '' +
        '</div>' +
        '<input class="in" id="rulesSearchIn" type="search" placeholder="Buscar: redonda, 30 m, infracciones, juvenil…" value="' + esc(state.rulesQuery) + '" style="margin-bottom:10px" />' +
        filteredRules.map(r =>
          '<div class="ig-post">' +
            '<div class="tag gold" style="margin-bottom:5px">' + esc(r.cat) + '</div>' +
            '<div style="font-weight:700;font-size:14.5px">' + esc(r.esTitle) + '</div>' +
            '<div class="small" style="margin-top:4px;color:#dfe5f5;line-height:1.5">' + esc(r.esBody) + '</div>' +
          '</div>'
        ).join("") +
      '</div>';
  }

  /* ===== VIEW 5: FAN & PASS (TICKETS, EVENTS/PICKEM, REPLAYS, RANK HUD) ===== */
  function renderFan(){
    const sub = state.sub.fan;
    const subNav = '<div class="subtabs">' +
      '<button class="subtab ' + (sub === "ticket" ? "active" : "") + '" data-sub="fan:ticket" type="button">Boleto QR</button>' +
      '<button class="subtab ' + (sub === "events" ? "active" : "") + '" data-sub="fan:events" type="button">Eventos y pronósticos</button>' +
      '<button class="subtab ' + (sub === "replays" ? "active" : "") + '" data-sub="fan:replays" type="button">Repeticiones</button>' +
      '<button class="subtab ' + (sub === "rank" ? "active" : "") + '" data-sub="fan:rank" type="button">Rango</button>' +
    '</div>';

    if (sub === "ticket"){
      const t = state.ticket;
      let scanBox = "";
      if (t.scans === 1) scanBox = '<div class="scan-result ok">✅ VÁLIDO — ACCESO PERMITIDO · Escaneado a las ' + esc(t.lastScanAt) + '</div>';
      else if (t.scans >= 2) scanBox = '<div class="scan-result bad">⛔ YA USADO — ESCANEO DUPLICADO BLOQUEADO (primer escaneo: ' + esc(t.lastScanAt) + ')</div>';

      return subNav +
        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">💳 Inscripción digital y boleto de entrada</h3><span class="tag gold">Simulado — sin cargo real</span></div>' +
          '<div style="display:grid;gap:8px;margin-bottom:10px">' +
            '<input class="in" id="ticketNameIn" type="text" placeholder="Nombre completo" value="' + esc(t.holder) + '" />' +
            '<select class="in" id="ticketTypeSel">' +
              '<option value="Inscripción de coleador · AAA ($250 — simulado)" ' + (t.passType.includes("AAA") ? "selected" : "") + '>Inscripción de coleador · AAA ($250 — simulado)</option>' +
              '<option value="Inscripción de coleador · AA ($200 — simulado)" ' + (t.passType.includes("AA (") ? "selected" : "") + '>Inscripción de coleador · AA ($200 — simulado)</option>' +
              '<option value="Entrada general de espectador ($60 antes de 6 p.m. — simulado)" ' + (t.passType.includes("$60") ? "selected" : "") + '>Entrada general de espectador ($60 antes de 6 p.m. — simulado)</option>' +
            '</select>' +
            '<button class="btn btn-primary btn-block" id="btnGenTicket" type="button">Completar compra demo y emitir pase digital</button>' +
          '</div>' +
        '</div>' +

        '<div class="wallet-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center">' +
            '<div style="display:flex;align-items:center;gap:8px">' +
              '<img src="assets/family-logo.png" alt="Logo" style="width:34px;height:34px;border-radius:50%;border:1px solid var(--gold)" />' +
              '<div><div class="gta" style="font-size:15px">PASE APPLE / GOOGLE WALLET</div><div class="small">XV Aniversario · Lienzo Los Pinos</div></div>' +
            '</div>' +
            '<span class="tag ok">QR LISTO</span>' +
          '</div>' +
          '<div class="qr-box">' + makeQrSvg(t.id + "-" + t.holder) + '</div>' +
          '<div style="text-align:center">' +
            '<div class="gta" style="font-size:20px">' + esc(t.holder) + '</div>' +
            '<div class="small" style="color:var(--gold-soft)">' + esc(t.passType) + '</div>' +
            '<div class="small">Folio: <b>' + esc(t.id) + '</b> · 27–29 nov 2026 · Alvarado, TX</div>' +
          '</div>' +
          scanBox +
          '<div style="display:flex;gap:8px;margin-top:12px">' +
            '<button class="btn btn-ok" style="flex:1" id="btnGateScan" type="button">📷 Simular escaneo en puerta</button>' +
            '<button class="btn btn-sm" id="btnGateReset" type="button">Reiniciar</button>' +
          '</div>' +
        '</div>';
    }

    if (sub === "events"){
      return subNav +
        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">📅 Calendario de coleaderos</h3><span class="tag">U.S. &amp; MX</span></div>' +
          D.scheduleEvents.map(ev =>
            '<div class="ig-post">' +
              '<div class="ig-head"><b>' + esc(ev.name) + '</b><span class="tag ' + (ev.registered ? "ok" : "o") + '">' + esc(ev.spots) + '</span></div>' +
              '<div class="small">' + esc(ev.date) + ' · ' + esc(ev.venue) + ' · Cuota: ' + esc(ev.fee) + '</div>' +
              '<button class="btn btn-sm ' + (ev.registered ? "btn-ok" : "btn-primary") + '" data-reg-ev="' + esc(ev.id) + '" style="margin-top:8px" type="button">' +
                (ev.registered ? "✅ Inscrito (demo)" : "Inscribirme con 1 toque (demo)") +
              '</button>' +
            '</div>'
          ).join("") +
        '</div>' +

        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">🎯 Pronósticos gratis para la afición</h3><span class="tag gold">Por diversión · sin apuestas</span></div>' +
          '<div class="small" style="margin-bottom:8px">Tus puntos de aficionado: <b style="color:var(--ok)">' + state.fanPoints + ' pts</b> (lugar #4 en la tabla de aficionados del lienzo)</div>' +
          D.pickem.map(p =>
            '<div class="ig-post">' +
              '<div style="font-weight:700;font-size:13.5px;margin-bottom:6px">' + esc(p.title) + '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap">' +
                p.options.map(opt =>
                  '<button class="pill ' + (state.picks[p.id] === opt ? "active" : "") + '" data-pick="' + esc(p.id) + ':' + esc(opt) + '" type="button" style="min-height:34px;padding:5px 11px">' + esc(opt) + '</button>'
                ).join("") +
              '</div>' +
            '</div>'
          ).join("") +
        '</div>' +

        '<div class="card">' +
          '<div class="sec-head"><h3 class="gta">🌎 Ranking internacional de coleadores</h3><span class="tag">Temporada 2026</span></div>' +
          '<table class="mini"><thead><tr><th>#</th><th>Coleador</th><th>Cat.</th><th>Pts</th></tr></thead><tbody>' +
            D.intlRanking.map(r => '<tr><td><b>' + r.rank + '</b></td><td>' + r.flag + ' ' + esc(r.name) + '</td><td><span class="tag o">' + esc(r.div) + '</span></td><td><b>' + r.pts.toLocaleString() + '</b></td></tr>').join("") +
          '</tbody></table>' +
        '</div>';
    }

    if (sub === "replays"){
      const rc = state.replayContext;
      const angles = ["Cámara Lienzo (amplia)", "Primer plano del cajón", "Cámara 60 m", "Transmisión Arriero TV"];
      return subNav +
        '<div class="card card-hero">' +
          '<div class="sec-head"><h3 class="gta">🎬 Repetición multiángulo en el evento</h3><span class="tag gold">Reproductor simulado</span></div>' +
          '<div class="replay-stage">' +
            '<div style="display:flex;justify-content:space-between;align-items:center">' +
              '<span class="tag bad">● ' + esc(state.replayAngle) + '</span>' +
              '<span class="tag ok">J1:' + rc.j1 + ' · J2:' + rc.j2 + ' · J3:' + rc.j3 + '</span>' +
            '</div>' +
            '<div style="text-align:center;padding:18px 0">' +
              '<div class="gta" style="font-size:24px;color:var(--gold-soft)">' + esc(rc.riderName) + ' · Cola ' + rc.colaNum + '</div>' +
              '<div style="font-weight:700">' + esc(rc.fall) + ' (' + esc(rc.dist) + ') · Total ' + rc.total + ' PTS</div>' +
              '<div class="small">Caballo: ' + esc(rc.horse) + ' · Marca de juez sincronizada 00:18</div>' +
            '</div>' +
            '<div>' +
              '<div class="replay-prog"><i id="replayBar" style="width:' + state.replayPct + '%"></i></div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center">' +
                '<button class="btn btn-primary btn-sm" id="btnReplayToggle" type="button">' + (state.replayPlaying ? "⏸ Pausa" : "▶ Reproducir") + '</button>' +
                '<span class="small">Repetición instantánea por Wi-Fi del lienzo</span>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="scroll-row" style="margin-top:10px">' +
            angles.map(a => '<button class="pill ' + (state.replayAngle === a ? "active" : "") + '" data-angle="' + esc(a) + '" type="button">' + esc(a) + '</button>').join("") +
          '</div>' +
          '<div class="small" style="margin-top:8px">¡Toca cualquier colada calificada en el perfil de un coleador para ir directo a su repetición sincronizada!</div>' +
        '</div>';
    }

    let curRank = D.ranks[0], nextRank = D.ranks[1];
    for (let i = 0; i < D.ranks.length; i++){
      if (state.respect >= D.ranks[i].min){ curRank = D.ranks[i]; nextRank = D.ranks[i + 1] || null; }
    }
    const pct = nextRank ? Math.min(100, Math.round(((state.respect - curRank.min) / (nextRank.min - curRank.min)) * 100)) : 100;

    return subNav +
      '<div class="card card-hero">' +
        '<div class="sec-head"><div><span class="tag gold">TABLERO DE JUEGO ARPERO</span><h2 class="gta" style="margin-top:4px">Rango: ' + esc(curRank.name) + '</h2></div><div class="gta" style="font-size:28px;color:var(--gold-soft)">' + state.respect.toLocaleString() + '<div class="small" style="font-family:Montserrat;text-align:right">RESPETO</div></div></div>' +
        '<div class="gbar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="small">' + (nextRank ? (nextRank.min - state.respect) + ' de respeto para llegar a <b>' + esc(nextRank.name) + '</b>' : '¡Rango máximo alcanzado · Leyenda del Lienzo!') + '</div>' +
        '<div class="scroll-row" style="margin-top:10px">' +
          D.ranks.map(rk => '<span class="tag ' + (state.respect >= rk.min ? "ok" : "") + '">' + esc(rk.name) + '</span>').join("") +
        '</div>' +
        '<button class="btn btn-primary btn-block" id="btnTriggerMission" type="button" style="margin-top:12px">🏆 Probar “¡Misión cumplida!” (demo)</button>' +
      '</div>' +

      '<div class="card">' +
        '<div class="sec-head"><h3 class="gta">🎯 Misiones activas de la temporada</h3><span class="tag ok">3 / 4 cumplidas</span></div>' +
        D.missions.map(m =>
          '<div class="ig-post" style="display:flex;justify-content:space-between;align-items:center;gap:10px">' +
            '<div><div style="font-weight:700">' + (m.done ? "✅ " : "⏳ ") + esc(m.title) + '</div><div class="small">' + esc(m.desc) + '</div></div>' +
            '<span class="tag gold">+' + m.pts + '</span>' +
          '</div>'
        ).join("") +
      '</div>';
  }

  /* ===== MODALS ===== */
  function openRiderModal(riderId){
    const r = D.competitors.find(x => x.id === riderId);
    if (!r) return;
    const horses = D.horses.filter(h => (r.horseIds || []).includes(h.id));
    const adminProfile = window.CDC_ADMIN && window.CDC_ADMIN.profileHtml ? window.CDC_ADMIN.profileHtml(r) : "";
    const html = '' +
      riderBaseballCard(r, { modal: true }) +
      adminProfile +
      '<div class="small" style="margin:8px 0 4px">Historial: ' + esc((r.divisionHistory || []).join(" → ")) + ' · ' + esc(r.city) + '</div>' +
      '<div class="stat-grid four">' +
        '<div class="stat-box"><b>' + r.wins + '</b><span>Triunfos</span></div>' +
        '<div class="stat-box"><b>' + r.lifetimePoints.toLocaleString() + '</b><span>Histórico</span></div>' +
        '<div class="stat-box"><b>' + r.eventsEntered + '</b><span>Eventos</span></div>' +
        '<div class="stat-box"><b>' + riderTotal(r) + '</b><span>Pts en vivo</span></div>' +
      '</div>' +

      '<h4 class="gta" style="margin:14px 0 6px;color:var(--gold-soft)">Hoja aprobada por juez (toca para ver la repetición)</h4>' +
      r.colas.map(c =>
        '<button class="row-item" data-play-replay="' + esc(r.id) + ':' + c.num + '" type="button">' +
          '<div>' +
            '<div style="font-weight:700">Cola ' + c.num + ': ' + esc(c.fall) + ' (' + esc(c.dist) + ')</div>' +
            '<div class="small">J1: <b>' + c.j1 + '</b> · J2: <b>' + c.j2 + '</b> · J3: <b>' + c.j3 + '</b> · 🐎 ' + esc(c.horse) + '</div>' +
          '</div>' +
          '<div style="text-align:right"><div class="gta" style="font-size:20px;color:var(--ok)">' + c.total + '</div><div class="small">▶ Repetición</div></div>' +
        '</button>'
      ).join("") +

      '<h4 class="gta" style="margin:14px 0 6px;color:var(--gold-soft)">🐎 Caballos vinculados (récord verificado)</h4>' +
      horses.map(h =>
        '<button class="row-item" data-open-horse="' + esc(h.id) + '" type="button">' +
          '<div style="display:flex;align-items:center;gap:10px">' +
            '<img class="avatar-sm" src="' + esc(h.photo) + '" alt="' + esc(h.name) + '" />' +
            '<div><div style="font-weight:700">' + esc(h.name) + '</div><div class="small">' + h.wins + ' triunfos · ' + h.totalPts + ' pts · Prom. ' + h.avgCola + '</div></div>' +
          '</div>' +
          '<span class="tag ' + (h.forSale ? "ok" : "gold") + '">' + (h.forSale ? esc(h.price) : "Ver") + '</span>' +
        '</button>'
      ).join("") +

      '<h4 class="gta" style="margin:14px 0 6px;color:var(--gold-soft)">Seguimiento por temporada</h4>' +
      '<table class="mini"><thead><tr><th>Año</th><th>Cat.</th><th>Eventos</th><th>Triunfos</th><th>Prom.</th><th>Pts</th></tr></thead><tbody>' +
        r.seasons.map(s => '<tr><td><b>' + s.year + '</b></td><td>' + esc(s.div) + '</td><td>' + s.events + '</td><td>' + s.wins + '</td><td>' + s.avgCola + '</td><td><b>' + s.totalPts + '</b></td></tr>').join("") +
      '</tbody></table>';

    openModal(r.name, html);
  }

  function openHorseModal(horseId){
    const h = D.horses.find(x => x.id === horseId);
    if (!h) return;
    const html = '' +
      horseBaseballCard(h, { actions: false }) +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin:10px 0 8px">' +
        '<span class="tag ok">✅ RÉCORD VERIFICADO POR JUECES</span>' +
        (h.forSale ? '<span class="tag o">EN VENTA · ' + esc(h.price) + '</span>' : '<span class="tag gold">VALOR EST. ' + esc(h.estValue) + '</span>') +
      '</div>' +
      '<div class="small" style="margin-bottom:6px"><b>Raza:</b> ' + esc(h.breed) + ' · <b>Edad:</b> ' + h.age + ' años · <b>Propietario:</b> ' + esc(h.owner) + '</div>' +
      '<div class="small" style="margin-bottom:8px"><b>Pelaje:</b> ' + esc(h.coat) + '</div>' +
      '<div class="stat-grid four">' +
        '<div class="stat-box"><b>' + h.events + '</b><span>Eventos</span></div>' +
        '<div class="stat-box"><b>' + h.wins + '</b><span>Triunfos</span></div>' +
        '<div class="stat-box"><b>' + h.podiums + '</b><span>Podios</span></div>' +
        '<div class="stat-box"><b>' + h.avgCola + '</b><span>Prom./colada</span></div>' +
      '</div>' +
      '<div class="ig-post"><div class="small" style="color:#fff"><b>Entrenamiento y notas:</b> ' + esc(h.training) + '</div><div class="small" style="margin-top:4px">Verificado: ' + h.totalPts + ' pts en ' + h.colas + ' coladas oficiales · Mejor colada: ' + h.bestCola + ' · Categorías: ' + esc(h.divisions.join(", ")) + '</div></div>' +
      (h.forSale ? '<button class="btn btn-primary btn-block" data-inquire-horse="' + esc(h.id) + '" type="button">Contactar vendedor / pedir video (demo)</button>' : '');
    openModal("🐎 " + h.name, html);
  }

  function openInquireModal(horseId){
    const h = D.horses.find(x => x.id === horseId);
    if (!h) return;
    const html = '' +
      '<div class="tag gold" style="margin-bottom:8px">CONSULTA SIMULADA DEL MERCADO</div>' +
      '<div class="small" style="margin-bottom:10px">Pregunta por <b>' + esc(h.name) + '</b> (' + esc(h.price) + ') — Propietario: ' + esc(h.owner) + '. No se envía ningún mensaje real en este demo.</div>' +
      '<div style="display:grid;gap:8px">' +
        '<input class="in" id="inqName" type="text" placeholder="Tu nombre" value="Interesado (demo)" />' +
        '<input class="in" id="inqPhone" type="tel" placeholder="Teléfono / WhatsApp" value="(555) 019-2834" />' +
        '<textarea class="in" id="inqMsg" rows="3">Hola, vi el récord verificado de ' + esc(h.name) + ' en Campeón de Campeones. ¿Me puedes mandar video de sus últimas colas?</textarea>' +
        '<button class="btn btn-primary btn-block" id="btnSendInq" type="button">Enviar consulta (demo)</button>' +
      '</div>';
    openModal("Contactar vendedor · " + h.name, html);
  }

  function openNotificationsModal(){
    D.notifications.forEach(n => { n.unread = false; });
    updateNotifBadge();
    const html = '' +
      '<div class="ig-post">' +
        '<div style="font-weight:700;margin-bottom:6px">Preferencias de avisos</div>' +
        '<label style="display:flex;justify-content:space-between;align-items:center;padding:5px 0"><span>📲 Avisos de turno (notificaciones)</span><input type="checkbox" id="chkPush" ' + (state.notifPush ? "checked" : "") + ' /></label>' +
        '<label style="display:flex;justify-content:space-between;align-items:center;padding:5px 0"><span>💬 Respaldo de turno por SMS</span><input type="checkbox" id="chkSms" ' + (state.notifSms ? "checked" : "") + ' /></label>' +
        '<label style="display:flex;justify-content:space-between;align-items:center;padding:5px 0"><span>📢 Noticias de @promociones_arpero</span><input type="checkbox" id="chkEv" ' + (state.notifEvents ? "checked" : "") + ' /></label>' +
      '</div>' +
      '<button class="btn btn-primary btn-block btn-sm" id="btnModalTestNotif" type="button" style="margin-bottom:10px">🔔 Enviar aviso de turno de prueba</button>' +
      D.notifications.map(n =>
        '<div class="ig-post">' +
          '<div class="ig-head"><span>' + n.icon + ' <b>' + esc(n.title) + '</b></span><span class="small">' + esc(n.time) + '</span></div>' +
          '<div class="small" style="color:#dfe5f5">' + esc(n.body) + '</div>' +
        '</div>'
      ).join("");
    openModal("🔔 Notificaciones y avisos", html);
  }

  function openVisionModal(){
    const html = '' +
      '<div class="ig-post">' +
        '<div class="tag ok" style="margin-bottom:6px">ARQUITECTURA MULTIORGANIZADOR (SAAS)</div>' +
        '<div style="font-weight:700">Una sola app para todos los lienzos de EE. UU. y México</div>' +
        '<div class="small" style="color:#dfe5f5;margin-top:4px">Diseñada desde el primer día para varios organizadores: un solo código y una sola publicación en las tiendas de apps, mientras cada organizador o lienzo tiene su espacio aislado (seguridad por filas de Supabase), su propia imagen y depósitos directos a su banco mediante <b>Stripe Connect</b>.</div>' +
      '</div>' +
      '<div class="ig-post">' +
        '<div class="tag gold" style="margin-bottom:6px">FASE FUTURA · SOLO DESCRITA</div>' +
        '<div style="font-weight:700">Pago por evento estilo UFC y motor de liga profesional</div>' +
        '<div class="small" style="color:#dfe5f5;margin-top:4px">Motor de calificación para grandes volúmenes cada fin de semana inspirado en las apps de MLB/NFL, repeticiones multiángulo en vivo en el evento y una fase futura de transmisiones de pago por evento para aficionados nacionales e internacionales.</div>' +
      '</div>' +
      '<div class="ig-post">' +
        '<div class="tag o" style="margin-bottom:6px">TRANSPARENCIA · SIMULADO VS. REAL</div>' +
        '<div class="small" style="color:#dfe5f5;line-height:1.5">' +
          '<b>✅ Real y funcionando aquí:</b> tablero interactivo de jueces (recalcula la tabla en vivo), categorización automática y bitácora, calculadora de categorías juveniles, bloqueo de doble escaneo del QR en puerta, Modo Jinete + comandos de voz, cara a cara, pronósticos y reglamento FMCH.<br/>' +
          '<b>🧪 Simulado para el demo:</b> estadísticas de coleadores y caballos (datos de ejemplo), pagos con Stripe (sin cargo real), avisos de Instagram de @promociones_arpero, videos multiángulo y sincronización en la nube (funciona localmente en el navegador hasta conectarse a Supabase + Stripe).' +
        '</div>' +
      '</div>' +
      '<button class="btn btn-primary btn-block" id="btnReplaySplash" type="button">🎬 Repetir pantalla de inicio con el logo familiar</button>';
    openModal("CDC · Visión", html);
  }

  /* ===== VOICE COMMANDS (RIDER MODE) ===== */
  function handleVoiceCommand(raw){
    const txt = String(raw || "").toLowerCase();
    const out = $("#voiceReply");
    out.hidden = false;
    if (txt.includes("cuando") || txt.includes("sigo") || txt.includes("turn")){
      out.textContent = "🤠 Alejandro Arpero: Estás en el siguiente turno (2.º) en Categoría AAA con El Relámpago. Prepárate en el partidero.";
    } else if (txt.includes("alejandro") || txt.includes("puntaje") || txt.includes("score")){
      const a = D.competitors.find(r => r.id === "alejandro-arpero");
      out.textContent = "📊 Alejandro Arpero lleva " + riderTotal(a) + " pts en AAA (" + a.colas.map(c => "C" + c.num + ":" + c.total).join(", ") + ").";
    } else if (txt.includes("tabla") || txt.includes("aaa")){
      state.tab = "live"; state.division = "AAA"; render();
      out.textContent = "🔥 Mostrando tabla en vivo de Categoría AAA.";
    } else if (txt.includes("redonda") || txt.includes("regla")){
      state.tab = "official"; state.sub.official = "rules"; state.rulesQuery = "redonda"; render();
      out.textContent = "📖 Redonda Derecha = 12 pts base + hasta +3 pts por distancia (<30m) = 15 pts máximo.";
    } else {
      out.textContent = "🎙️ Escuché: “" + raw + "”. Prueba: “¿Cuándo sigo?”, “Puntaje de Alejandro” o “Tabla AAA”.";
    }
  }

  /* ===== MAIN RENDER ===== */
  function render(){
    document.body.classList.toggle("rider-mode", state.riderMode);
    $("#btnRiderMode").classList.toggle("active", state.riderMode);

    document.querySelectorAll("#bottomNav .nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === state.tab);
    });

    const root = $("#viewRoot");
    if (state.tab === "live") root.innerHTML = renderLive();
    else if (state.tab === "riders") root.innerHTML = renderRiders();
    else if (state.tab === "horses") root.innerHTML = renderHorses();
    else if (state.tab === "official") root.innerHTML = renderOfficial();
    else if (state.tab === "fan") root.innerHTML = renderFan();
  }

  /* ===== EVENT DELEGATION ===== */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;

    if (t.id === "splashSkip"){ $("#splash").classList.add("hide"); return; }
    if (t.id === "toastClose"){ $("#pushToast").classList.remove("show"); return; }
    if (t.id === "mpClose"){ $("#missionOverlay").hidden = true; return; }
    if (t.id === "modalClose"){ closeModal(); return; }
    if (t.id === "btnRiderMode"){ state.riderMode = !state.riderMode; render(); return; }
    if (t.id === "btnNotifs"){ openNotificationsModal(); return; }
    if (t.id === "btnVision" || t.id === "openDemoInfo"){ openVisionModal(); return; }

    if (t.dataset.tab){
      stopReplayTimer();
      state.tab = t.dataset.tab;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (t.dataset.sub){
      const [main, s] = t.dataset.sub.split(":");
      state.sub[main] = s;
      render();
      return;
    }
    if (t.dataset.div){ state.division = t.dataset.div; render(); return; }
    if (t.dataset.openRider){ openRiderModal(t.dataset.openRider); return; }
    if (t.dataset.openHorse){ openHorseModal(t.dataset.openHorse); return; }
    if (t.dataset.inquireHorse){ openInquireModal(t.dataset.inquireHorse); return; }

    if (t.id === "btnTestAlert" || t.id === "btnModalTestNotif"){
      addNotification("🤠", "Aviso de turno · Lienzo Los Pinos", "Alejandro Arpero: ¡Eres el SIGUIENTE en el partidero (AAA · El Relámpago)!");
      return;
    }
    if (t.id === "btnReplaySplash"){ closeModal(); runSplash(); return; }

    if (t.dataset.voice){ handleVoiceCommand(t.dataset.voice); return; }
    if (t.id === "btnVoiceMic"){
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR){
        try {
          const rec = new SR();
          rec.lang = "es-MX";
          rec.onresult = (ev) => handleVoiceCommand(ev.results[0][0].transcript);
          rec.onerror = () => handleVoiceCommand("cuando sigo");
          rec.start();
          showToast("🎙️ Escuchando…", "Habla ahora (ej. “¿Cuándo sigo?”)", "🎙️");
          return;
        } catch(_) {}
      }
      handleVoiceCommand("cuando sigo");
      return;
    }

    if (t.id === "btnRegisterCrew"){
      state.crewRegistered = true;
      addNotification("🎟️", "Cuadrilla Familia Arpero inscrita", "Compra simulada de la cuadrilla completada ($600). Se generaron 3 pases digitales.");
      render();
      return;
    }

    if (t.id === "btnInstantUnlock"){ state.judgeUnlocked = true; render(); return; }
    if (t.id === "btnPinUnlock"){
      const val = ($("#judgePinIn")?.value || "").trim();
      if (val === "1234"){ state.judgeUnlocked = true; render(); }
      else showToast("PIN incorrecto", "Usa el PIN de demo 1234 o toca el desbloqueo de juez con 1 toque.", "🔒");
      return;
    }
    if (t.id === "btnToggleOffline"){ state.offlineMode = !state.offlineMode; render(); return; }
    if (t.dataset.jfall){ state.judgeFallId = t.dataset.jfall; render(); return; }
    if (t.dataset.jdist){ state.judgeDistId = t.dataset.jdist; render(); return; }
    if (t.dataset.jfoul){
      const fid = t.dataset.jfoul;
      state.judgeFoulIds = state.judgeFoulIds.includes(fid) ? state.judgeFoulIds.filter(x => x !== fid) : state.judgeFoulIds.concat(fid);
      render();
      return;
    }
    if (t.id === "btnSaveJudgeScore"){
      const prev = calcJudgePreview();
      const payload = {
        riderId: state.judgeRiderId,
        colaNum: state.judgeColaNum,
        judgeRole: state.judgeRole,
        fall: prev.fall.label,
        dist: prev.dist.label,
        fouls: prev.foulPts,
        total: prev.total
      };
      if (state.offlineMode){
        state.offlineQueue.push(payload);
        showToast("📦 Guardado sin conexión", "El puntaje quedó guardado en el dispositivo. Toca Sincronizar cuando vuelva el Wi-Fi.", "📡");
        render();
        return;
      }
      applyJudgeScore(payload);
      render();
      return;
    }
    if (t.id === "btnSyncOffline"){
      const count = state.offlineQueue.length;
      while (state.offlineQueue.length) applyJudgeScore(state.offlineQueue.shift());
      state.offlineMode = false;
      addNotification("📶", "Puntajes sincronizados", count + " puntaje(s) de juez publicado(s) en la tabla en vivo.");
      render();
      return;
    }

    if (t.dataset.dqAction){
      const [act, id] = t.dataset.dqAction.split(":");
      const item = D.divisionQueue.find(x => x.id === id);
      if (item && item.status === "PENDING"){
        if (act === "approve"){
          item.status = "APPROVED";
          const r = D.competitors.find(c => c.id === item.riderId);
          if (r) r.division = item.toDiv;
          D.auditLog.unshift({ time: "Ahora mismo", text: "El organizador APROBÓ el cambio de " + item.riderName + ": " + item.fromDiv + " → " + item.toDiv + "." });
          addNotification("⚡", "Categoría actualizada", item.riderName + " sube a " + item.toDiv + " (tabla en vivo actualizada).");
        } else {
          item.status = "OVERRIDDEN";
          D.auditLog.unshift({ time: "Ahora mismo", text: "El organizador ANULÓ el cambio de " + item.riderName + " (se queda en " + item.fromDiv + ")." });
          showToast("Anulación registrada", item.riderName + " se queda en " + item.fromDiv + ".", "📜");
        }
        render();
      }
      return;
    }

    if (t.id === "btnCalcAge"){
      const age = Number($("#youthAgeIn")?.value);
      const out = $("#youthAgeOut");
      if (!age || age < 7){ out.innerHTML = '<span style="color:var(--bad)">Escribe una edad válida (7–80).</span>'; return; }
      let bracket = "Adultos (AA / AAA / AAA+)";
      if (age <= 11) bracket = "Juvenil 11";
      else if (age === 12) bracket = "Juvenil 12";
      else if (age <= 14) bracket = "Juvenil 13–14";
      else if (age <= 16) bracket = "Juvenil 15–16";
      else if (age <= 18) bracket = "Juvenil 17–18";
      else if (age >= 40) bracket = "40+ Veteranos (también elegible para AAA/AA abierta)";
      out.innerHTML = '✅ Categoría asignada para la edad <b>' + age + '</b>: <b style="color:var(--ok)">' + bracket + '</b>';
      return;
    }

    if (t.dataset.rlang){ state.rulesLang = t.dataset.rlang; render(); return; }

    if (t.id === "btnGenTicket"){
      const nm = ($("#ticketNameIn")?.value || "").trim() || "Invitado (demo)";
      const tp = $("#ticketTypeSel")?.value || state.ticket.passType;
      state.ticket = {
        generated: true,
        id: "CDC-2026-" + Math.floor(1000 + Math.random() * 9000),
        holder: nm,
        passType: tp,
        scans: 0,
        lastScanAt: ""
      };
      addNotification("🎟️", "Pase digital emitido (demo)", "Boleto QR listo para " + nm + ". ¡Prueba Simular escaneo en puerta dos veces!");
      render();
      return;
    }
    if (t.id === "btnGateScan"){
      state.ticket.scans += 1;
      if (state.ticket.scans === 1){
        state.ticket.lastScanAt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
        showToast("✅ ESCANEO VÁLIDO", "Acceso permitido para " + state.ticket.holder + ". ¡Toca otra vez para probar la protección contra duplicados!", "📷");
      } else {
        showToast("⛔ DUPLICADO BLOQUEADO", "El boleto ya fue escaneado a las " + state.ticket.lastScanAt + " — ¡se bloqueó el uso de capturas compartidas!", "🚨");
      }
      render();
      return;
    }
    if (t.id === "btnGateReset"){ state.ticket.scans = 0; state.ticket.lastScanAt = ""; render(); return; }

    if (t.dataset.regEv){
      const ev = D.scheduleEvents.find(x => x.id === t.dataset.regEv);
      if (ev){
        ev.registered = !ev.registered;
        showToast(ev.registered ? "✅ Inscrito (demo)" : "Inscripción eliminada", ev.name, "📅");
        render();
      }
      return;
    }
    if (t.dataset.pick){
      const [pid, opt] = t.dataset.pick.split(":");
      const isNew = !state.picks[pid];
      state.picks[pid] = opt;
      if (isNew) state.fanPoints += 50;
      showToast("🎯 Pronóstico guardado", opt + (isNew ? " (+50 pts de aficionado)" : " actualizado"), "🎯");
      render();
      return;
    }

    if (t.dataset.playReplay){
      const [rid, cnum] = t.dataset.playReplay.split(":");
      const r = D.competitors.find(x => x.id === rid);
      const c = r?.colas.find(x => String(x.num) === cnum);
      if (r && c){
        state.replayContext = { riderName: r.name, colaNum: c.num, horse: c.horse, fall: c.fall, dist: c.dist, j1: c.j1, j2: c.j2, j3: c.j3, total: c.total };
        closeModal();
        state.tab = "fan";
        state.sub.fan = "replays";
        state.replayPct = 10;
        render();
      }
      return;
    }
    if (t.dataset.angle){ state.replayAngle = t.dataset.angle; render(); return; }
    if (t.id === "btnReplayToggle"){
      if (state.replayPlaying){ stopReplayTimer(); render(); }
      else {
        state.replayPlaying = true;
        render();
        state.replayTimer = setInterval(() => {
          state.replayPct = state.replayPct >= 100 ? 0 : state.replayPct + 5;
          const bar = $("#replayBar");
          if (bar) bar.style.width = state.replayPct + "%";
        }, 250);
      }
      return;
    }

    if (t.id === "btnTriggerMission"){
      triggerMissionPassed("Redonda Derecha < 30m", 150, "¡Alejandro Arpero logró 15 pts con El Relámpago en el Lienzo Los Pinos!");
      return;
    }

    if (t.id === "btnSendInq"){
      closeModal();
      showToast("🐎 Consulta enviada (demo)", "En producción, esto abre un chat verificado entre comprador y vendedor con el récord oficial del caballo adjunto.", "🐎");
      return;
    }
  });

  function applyJudgeScore(p){
    const r = D.competitors.find(x => x.id === p.riderId);
    if (!r) return;
    let c = r.colas.find(x => x.num === p.colaNum);
    if (!c){
      c = { num: p.colaNum, horse: "Caballo oficial", fall: p.fall, dist: p.dist, fouls: p.fouls, j1: p.total, j2: p.total, j3: p.total, total: p.total, time: "En vivo", videoTime: "00:15" };
      r.colas.push(c);
    } else {
      c[p.judgeRole] = p.total;
      c.fall = p.fall;
      c.dist = p.dist;
      c.fouls = p.fouls;
      c.total = Math.round((c.j1 + c.j2 + c.j3) / 3);
    }
    state.division = r.division;
    addNotification("⚖️", "Puntaje en vivo actualizado · " + r.division, r.name + " · Colada " + p.colaNum + " (" + p.judgeRole.toUpperCase().replace("J", "Juez ") + ": " + p.total + " pts) → Nuevo total: " + riderTotal(r) + " pts!");
  }

  document.addEventListener("input", (e) => {
    if (e.target.id === "riderSearchIn"){ state.searchQuery = e.target.value; render(); $("#riderSearchIn")?.focus(); }
    if (e.target.id === "rulesSearchIn"){ state.rulesQuery = e.target.value; render(); $("#rulesSearchIn")?.focus(); }
  });

  document.addEventListener("change", (e) => {
    const id = e.target.id;
    if (id === "riderDivFilter"){ state.searchDiv = e.target.value; render(); }
    if (id === "h2hSelA"){ state.h2hA = e.target.value; render(); }
    if (id === "h2hSelB"){ state.h2hB = e.target.value; render(); }
    if (id === "judgeRoleSel"){ state.judgeRole = e.target.value; render(); }
    if (id === "judgeColaSel"){ state.judgeColaNum = Number(e.target.value); render(); }
    if (id === "judgeRiderSel"){ state.judgeRiderId = e.target.value; render(); }
    if (id === "chkPush"){ state.notifPush = e.target.checked; }
    if (id === "chkSms"){ state.notifSms = e.target.checked; }
    if (id === "chkEv"){ state.notifEvents = e.target.checked; }
  });

  $("#modalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "modalBackdrop") closeModal();
  });

  updateNotifBadge();
  render();
  runSplash();

  window.CDC_ADMIN = { D, state, render, openModal, closeModal, toast: showToast, $, esc };
})();
