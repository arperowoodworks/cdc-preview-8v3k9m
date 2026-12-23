/* CDC · Importar resultados desde Excel/CSV (solo administrador) */
(function(){
  "use strict";
  const A = window.CDC_ADMIN;
  if (!A || !A.store) return;
  const D = A.D, $ = A.$, esc = A.esc;
  const S = A.store;

  const FIELDS = [
    { id: "fecha", label: "Fecha" },
    { id: "evento", label: "Evento / lienzo" },
    { id: "categoria", label: "Categoría" },
    { id: "coleador", label: "Coleador", req: true },
    { id: "caballo", label: "Caballo" },
    { id: "cola", label: "N.º de colada" },
    { id: "caida", label: "Tipo de caída" },
    { id: "ptsCaida", label: "Puntos de la caída" },
    { id: "distancia", label: "Distancia" },
    { id: "bonos", label: "Bonos / adicionales" },
    { id: "infracciones", label: "Infracciones" },
    { id: "total", label: "Total / puntos" },
    { id: "coladas", label: "Coladas (resumen)" },
    { id: "lugar", label: "Lugar" }
  ];
  const SYN = {
    fecha: ["fecha", "date", "dia", "fecha del evento"],
    evento: ["evento", "lienzo", "event", "competencia", "torneo", "sede", "coleadero", "nombre del evento", "lugar del evento"],
    categoria: ["categoria", "category", "division", "cat", "rama"],
    coleador: ["coleador", "nombre", "nombre del coleador", "jinete", "charro", "competidor", "participante", "rider", "name", "concursante"],
    caballo: ["caballo", "horse", "monta", "cabalgadura"],
    cola: ["colada", "cola", "no colada", "numero de colada", "n colada", "# colada", "oportunidad", "vuelta", "turno", "pass", "intento", "no"],
    caida: ["tipo de caida", "caida", "suerte", "fall", "tipo", "calificacion de caida"],
    ptsCaida: ["puntos de caida", "puntos caida", "base", "calificacion", "pts caida", "puntos base"],
    distancia: ["distancia", "metros", "zona", "distance"],
    bonos: ["bonos", "bono", "adicionales", "adicional", "bonus", "puntos adicionales", "extras"],
    infracciones: ["infracciones", "infraccion", "faltas", "falta", "castigos", "castigo", "puntos malos", "fouls", "penalizaciones", "penalizacion", "malos"],
    total: ["total", "puntos", "pts", "puntaje", "puntuacion", "total puntos", "puntos totales", "score", "points", "resultado", "total de puntos"],
    coladas: ["coladas", "numero de coladas", "no coladas", "num coladas", "intentos", "oportunidades"],
    lugar: ["lugar", "posicion", "rank", "puesto", "place", "pos"]
  };

  const norm = (s) => String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9#ñ ]+/g, " ").replace(/\s+/g, " ").trim();

  let wb = null, fileName = "", sheetName = "", rows = [], headerRow = 0, mapping = {}, matches = {}, step = 1;
  let impPhase = "general", impEventId = "", impCat = "";

  /* ---------- utilidades ---------- */
  function lev(a, b){
    const m = a.length, n = b.length;
    if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++){
      const cur = [i];
      for (let j = 1; j <= n; j++){
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function sim(a, b){ const L = Math.max(a.length, b.length); return L ? 1 - lev(a, b) / L : 1; }

  function guessField(h){
    const n = norm(h);
    if (!n) return "";
    let best = "", score = 0;
    Object.keys(SYN).forEach(f => {
      SYN[f].forEach(sy => {
        let sc = 0;
        if (n === sy) sc = 1;
        else if (n.split(" ").includes(sy) || (" " + n + " ").includes(" " + sy + " ")) sc = 0.85;
        else if (sy.length >= 4 && n.includes(sy)) sc = 0.75;
        else sc = sim(n, sy) * 0.7;
        if (sc > score){ score = sc; best = f; }
      });
    });
    return score >= 0.6 ? best : "";
  }

  function detectHeader(all){
    let best = 0, bestScore = -1;
    for (let i = 0; i < Math.min(all.length, 15); i++){
      const r = all[i] || [];
      const cells = r.filter(c => String(c == null ? "" : c).trim() !== "");
      if (cells.length < 2) continue;
      const textCells = cells.filter(c => isNaN(Number(String(c).replace(",", ".")))).length;
      const hits = new Set(cells.map(guessField).filter(Boolean)).size;
      const sc = hits * 2 + textCells / Math.max(1, cells.length);
      if (sc > bestScore){ bestScore = sc; best = i; }
    }
    return best;
  }

  function autoMap(){
    mapping = {};
    const hdr = rows[headerRow] || [];
    const used = new Set();
    hdr.forEach((h, i) => {
      const f = guessField(h);
      if (f && !used.has(f)){ mapping[f] = i; used.add(f); }
    });
  }

  function colLetter(i){
    let s = ""; i += 1;
    while (i > 0){ const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); }
    return s;
  }

  function cellVal(row, field){
    const i = mapping[field];
    if (i === undefined || i === "" || i === null) return "";
    const v = row[i];
    return v === undefined || v === null ? "" : v;
  }
  function num(v){
    if (v === "" || v === null || v === undefined) return null;
    if (typeof v === "number") return v;
    const s = String(v).replace(/[−–]/g, "-").replace(",", ".").replace(/[^0-9.\-]/g, "");
    if (s === "" || s === "-") return null;
    const n = Number(s);
    return isFinite(n) ? n : null;
  }
  function fmtDate(v){
    if (v === "" || v == null) return "";
    if (v instanceof Date && !isNaN(v)) return v.toISOString().slice(0, 10);
    if (typeof v === "number" && v > 20000 && v < 80000 && window.XLSX){
      const d = XLSX.SSF.parse_date_code(v);
      if (d) return d.y + "-" + String(d.m).padStart(2, "0") + "-" + String(d.d).padStart(2, "0");
    }
    const s = String(v).trim();
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
    if (m) return m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0");
    m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/.exec(s);
    if (m){ const y = m[3].length === 2 ? "20" + m[3] : m[3]; return y + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0"); }
    return s;
  }
  function show(v){ return v instanceof Date ? fmtDate(v) : String(v == null ? "" : v); }

  /* ---------- caídas ---------- */
  function fallFromText(t){
    const n = norm(t);
    if (!n) return null;
    const sc = window.CDC_SCORING;
    const falls = sc ? sc.allFalls() : [];
    if (/^(sin caida|no cayo|no tumba|cero|0|sin tumbar)/.test(n)) return { label: "Sin caída", pts: 0 };
    let best = null, bs = 0;
    falls.forEach(f => { const s = sim(n, norm(f.label)); if (s > bs){ bs = s; best = f; } });
    if (best && bs >= 0.7) return { label: best.label, pts: best.pts };
    if (/redonda/.test(n) && /(contraria|izquierd|left)/.test(n)) return { label: "Redonda contraria", pts: 8 };
    if (/redonda/.test(n)) return { label: "Redonda derecha", pts: 12 };
    if (/sobre lomo/.test(n) && /(izquierd|contraria)/.test(n)) return { label: "Sobre lomo izquierda", pts: 6 };
    if (/sobre lomo/.test(n)) return { label: "Sobre lomo derecha", pts: 10 };
    if (/media/.test(n) && /(contraria|izquierd)/.test(n)) return { label: "Media contraria", pts: 6 };
    if (/media/.test(n)) return { label: "Media derecha", pts: 10 };
    if (/panzazo|senton|molinete/.test(n)) return { label: n.includes("panzazo") ? "Panzazo" : n.includes("senton") ? "Sentón" : "Molinete", pts: 6 };
    return null;
  }
  function distBonus(t){
    const n = norm(t);
    if (!n) return 0;
    if (/antes de 30|menos de 30|^30 m?$|<\s*30/.test(String(t).toLowerCase()) || /antes de 30|menos de 30/.test(n)) return 3;
    if (/30\s*(a|-|–)\s*40/.test(String(t)) || /30 40/.test(n)) return 2;
    if (/40\s*(a|-|–)\s*50/.test(String(t)) || /40 50/.test(n)) return 1;
    const m = /(\d+(?:[.,]\d+)?)\s*m/.exec(String(t));
    if (m){ const d = Number(m[1].replace(",", ".")); return d < 30 ? 3 : d < 40 ? 2 : d < 50 ? 1 : 0; }
    return 0;
  }

  /* ---------- lectura de filas ---------- */
  function dataRows(){
    return rows.slice(headerRow + 1).map((r, k) => ({ r: r || [], line: headerRow + 2 + k }))
      .filter(x => x.r.some(c => String(c == null ? "" : c).trim() !== ""));
  }
  function parseRow(x){
    const r = x.r;
    const name = String(cellVal(r, "coleador")).trim();
    const fallTxt = String(cellVal(r, "caida")).trim();
    const fall = fallFromText(fallTxt);
    const ptsCaida = num(cellVal(r, "ptsCaida"));
    let bonus = num(cellVal(r, "bonos"));
    const distTxt = cellVal(r, "distancia");
    if (bonus === null && distTxt !== "") bonus = distBonus(distTxt);
    let infr = num(cellVal(r, "infracciones"));
    if (infr !== null) infr = Math.abs(infr);
    let total = num(cellVal(r, "total"));
    let computed = false;
    if (total === null && (fall || ptsCaida !== null)){
      total = (fall ? fall.pts : ptsCaida) + (bonus || 0) - (infr || 0);
      computed = true;
    }
    const colaNum = num(cellVal(r, "cola"));
    const coladas = num(cellVal(r, "coladas"));
    const perCola = colaNum !== null || !!fallTxt || ptsCaida !== null || mapping.cola !== undefined || mapping.caida !== undefined;
    return {
      line: x.line, name,
      date: fmtDate(cellVal(r, "fecha")),
      event: String(cellVal(r, "evento")).trim(),
      division: String(cellVal(r, "categoria")).trim(),
      horse: String(cellVal(r, "caballo")).trim(),
      colaNum: colaNum, colas: coladas,
      fallLabel: fall ? fall.label : fallTxt,
      bonusPts: bonus || 0, infractionPts: infr || 0,
      total, computed,
      place: num(cellVal(r, "lugar")),
      summary: !perCola
    };
  }

  /* ---------- coincidencia de coleadores ---------- */
  function matchName(name){
    const n = norm(name);
    if (!n) return { id: "", how: "vacío" };
    const list = D.competitors;
    let hit = list.find(r => norm(r.name) === n);
    if (hit) return { id: hit.id, how: "exacto" };
    const toks = n.split(" ").filter(Boolean);
    hit = list.find(r => { const t = norm(r.name).split(" "); return toks.length >= 2 && toks.every(w => t.includes(w)); });
    if (hit) return { id: hit.id, how: "parecido" };
    let best = null, bs = 0;
    list.forEach(r => { const s = sim(n, norm(r.name)); if (s > bs){ bs = s; best = r; } });
    if (best && bs >= 0.8) return { id: best.id, how: "parecido" };
    // solo apellido o solo nombre si es único
    if (toks.length === 1){
      const c = list.filter(r => norm(r.name).split(" ").includes(toks[0]));
      if (c.length === 1) return { id: c[0].id, how: "parecido" };
    }
    return { id: "__new", how: "nuevo" };
  }

  function normalizeDiv(s){
    const n = norm(s).replace(/\s+/g, "");
    if (!n) return "";
    const hit = D.divisions.find(d => norm(d).replace(/\s+/g, "") === n);
    if (hit) return hit;
    if (/^(aaa\+|tripleaplus|aaamas|3a\+)$/.test(n)) return "AAA+";
    if (/^(aaa|triplea|3a)$/.test(n)) return "AAA";
    if (/^(aa|doblea|2a)$/.test(n)) return "AA";
    if (/40|veteran/.test(n)) return "40+ Veteranos";
    return s;
  }

  /* ---------- pantallas ---------- */
  function steps(n){
    return '<div class="imp-steps">' + ["Archivo", "Hoja", "Columnas", "Coleadores", "Listo"].map((t, i) =>
      '<span class="imp-step' + (i + 1 === n ? " on" : i + 1 < n ? " done" : "") + '">' + (i + 1) + ". " + t + '</span>').join("") + '</div>';
  }

  function openImport(){
    wb = null; step = 1;
    A.openModal("Importar resultados", steps(1) +
      '<p class="small" style="margin:0 0 10px">Sube un archivo de Excel (.xlsx o .xls) o CSV con los resultados. Después eliges la hoja, revisas las columnas y confirmas. Las tarjetas y la tabla se actualizan solas.</p>' +
      '<label class="btn btn-primary btn-block" for="impFile">📂 Elegir archivo de Excel o CSV</label>' +
      '<input type="file" id="impFile" accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv" hidden />' +
      '<button class="btn btn-block" id="impTemplate" type="button" style="margin-top:8px">⬇️ Descargar plantilla</button>' +
      '<div class="adm-err" id="impErr" hidden></div>' +
      historyHtml());
  }

  function historyHtml(){
    const h = (S.get().imports || []).slice().reverse();
    return '<h4 class="gta adm-h">Historial de importaciones</h4>' +
      (h.length ? h.map(x => '<div class="ig-post"><div class="ig-head"><b>' + esc(x.fileName) + '</b><span class="small">' + esc(x.when) + '</span></div>' +
        '<div class="small">' + x.rows + ' resultado(s) · ' + x.riders + ' coleador(es)' + (x.created && x.created.length ? ' · ' + x.created.length + ' nuevo(s)' : '') + (x.sheet ? ' · Hoja: ' + esc(x.sheet) : '') + '</div>' +
        '<button class="btn btn-bad btn-sm btn-block" data-imp-undo="' + esc(x.id) + '" type="button" style="margin-top:8px">↩️ Deshacer importación</button></div>').join("")
        : '<div class="small">Todavía no hay importaciones.</div>');
  }

  function err(msg){ const e = $("#impErr"); if (e){ e.hidden = false; e.textContent = msg; } }

  function readFile(file){
    fileName = file.name;
    if (!window.XLSX){ err("No se pudo cargar el lector de Excel."); return; }
    const fr = new FileReader();
    fr.onload = () => {
      try {
        wb = XLSX.read(new Uint8Array(fr.result), { type: "array", cellDates: true });
        if (!wb.SheetNames.length) throw new Error("vacío");
        sheetName = wb.SheetNames[0];
        if (wb.SheetNames.length === 1) loadSheet(); else showSheets();
      } catch(_) { err("No se pudo leer el archivo. Usa un archivo .xlsx, .xls o .csv."); }
    };
    fr.onerror = () => err("No se pudo abrir el archivo.");
    fr.readAsArrayBuffer(file);
  }

  function showSheets(){
    A.openModal("Importar resultados", steps(2) + '<p class="small">El archivo <b>' + esc(fileName) + '</b> tiene varias hojas. Elige cuál importar.</p>' +
      '<label class="adm-lbl" for="impSheet">Hoja</label><select class="in" id="impSheet">' + wb.SheetNames.map(n => '<option value="' + esc(n) + '">' + esc(n) + '</option>').join("") + '</select>' +
      '<button class="btn btn-primary btn-block" id="impSheetNext" type="button" style="margin-top:12px">Continuar</button>' +
      '<button class="btn btn-block" id="impRestart" type="button" style="margin-top:8px">Elegir otro archivo</button>');
  }

  function loadSheet(){
    const ws = wb.Sheets[sheetName];
    rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: true, blankrows: true });
    headerRow = detectHeader(rows);
    autoMap();
    showColumns();
  }

  function previewTable(maxRows){
    const hdr = rows[headerRow] || [];
    const cols = Math.max(hdr.length, ...rows.slice(headerRow + 1, headerRow + 1 + maxRows).map(r => (r || []).length), 1);
    let h = '<div class="imp-table-wrap"><table class="mini imp-table"><thead><tr><th>#</th>';
    for (let c = 0; c < cols; c++) h += '<th>' + esc(show(hdr[c]) || colLetter(c)) + '</th>';
    h += '</tr></thead><tbody>';
    rows.slice(headerRow + 1, headerRow + 1 + maxRows).forEach((r, k) => {
      h += '<tr><td>' + (headerRow + 2 + k) + '</td>';
      for (let c = 0; c < cols; c++) h += '<td>' + esc(show((r || [])[c])) + '</td>';
      h += '</tr>';
    });
    return h + '</tbody></table></div>';
  }

  function showColumns(){
    const hdr = rows[headerRow] || [];
    const cols = Math.max(hdr.length, ...rows.map(r => (r || []).length), 1);
    const opts = (sel) => '<option value="">— No usar —</option>' + Array.from({ length: cols }, (_, c) =>
      '<option value="' + c + '"' + (sel === c ? " selected" : "") + '>' + colLetter(c) + ': ' + esc(show(hdr[c]) || "(sin título)") + '</option>').join("");
    const sheetSel = wb.SheetNames.length > 1 ? '<label class="adm-lbl" for="impSheet2">Hoja</label><select class="in" id="impSheet2">' + wb.SheetNames.map(n => '<option value="' + esc(n) + '"' + (n === sheetName ? " selected" : "") + '>' + esc(n) + '</option>').join("") + '</select>' : '<div class="small">Hoja: <b>' + esc(sheetName) + '</b></div>';
    A.openModal("Importar resultados", steps(3) +
      '<div class="small">Archivo: <b>' + esc(fileName) + '</b></div>' + sheetSel +
      '<label class="adm-lbl" for="impHeader">Fila de títulos</label><select class="in" id="impHeader">' + rows.slice(0, 15).map((r, i) => '<option value="' + i + '"' + (i === headerRow ? " selected" : "") + '>Fila ' + (i + 1) + ': ' + esc((r || []).filter(c => c !== "").slice(0, 4).map(show).join(" | ").slice(0, 60)) + '</option>').join("") + '</select>' +
      '<h4 class="gta adm-h">Vista previa</h4>' + previewTable(6) +
      '<h4 class="gta adm-h">Relacionar columnas</h4>' +
      '<p class="small" style="margin:0 0 6px">Se relacionaron solas por el título. Corrige cualquier columna si hace falta. Solo <b>Coleador</b> es obligatorio.</p>' +
      '<div class="imp-map">' + FIELDS.map(f => '<div class="imp-map-row"><label class="adm-lbl" for="impMap_' + f.id + '">' + f.label + (f.req ? " *" : "") + '</label><select class="in" id="impMap_' + f.id + '" data-imp-map="' + f.id + '">' + opts(mapping[f.id]) + '</select></div>').join("") + '</div>' +
      '<div class="adm-err" id="impErr" hidden></div>' +
      '<button class="btn btn-primary btn-block" id="impColsNext" type="button" style="margin-top:12px">Continuar</button>' +
      '<button class="btn btn-block" id="impRestart" type="button" style="margin-top:8px">Elegir otro archivo</button>');
  }

  function buildMatches(){
    const names = [];
    dataRows().map(parseRow).forEach(p => { if (p.name && !names.some(n => norm(n) === norm(p.name))) names.push(p.name); });
    const old = matches;
    matches = {};
    names.forEach(n => { matches[n] = old[n] || matchName(n); });
  }

  function showMatches(){
    buildMatches();
    const parsed = dataRows().map(parseRow);
    const valid = parsed.filter(p => p.name && p.total !== null);
    const skipped = parsed.length - valid.length;
    const riderOpts = (sel) => '<option value="__new"' + (sel === "__new" ? " selected" : "") + '>➕ Crear coleador nuevo</option><option value="__skip"' + (sel === "__skip" ? " selected" : "") + '>Omitir estas filas</option>' +
      D.competitors.map(r => '<option value="' + esc(r.id) + '"' + (sel === r.id ? " selected" : "") + '>' + esc(r.name) + ' (' + esc(r.division) + ')</option>').join("");
    const names = Object.keys(matches);
    A.openModal("Importar resultados", steps(4) +
      '<div class="small" style="margin-bottom:8px"><b>' + valid.length + '</b> resultado(s) listos para guardar' + (skipped ? ' · <b>' + skipped + '</b> fila(s) sin coleador o sin puntos se omiten' : '') + '.</div>' +
      '<h4 class="gta adm-h">Coleadores en el archivo</h4>' +
      names.map((n, i) => {
        const m = matches[n];
        const cnt = valid.filter(p => norm(p.name) === norm(n)).length;
        const tag = m.id === "__new" ? '<span class="tag o">Nuevo</span>' : m.how === "parecido" ? '<span class="tag gold">Coincidencia parecida</span>' : m.id === "__skip" ? '<span class="tag">Omitido</span>' : '<span class="tag ok">Encontrado</span>';
        return '<div class="imp-match"><div class="imp-match-head"><b>' + esc(n) + '</b>' + tag + '</div><div class="small">' + cnt + ' resultado(s)</div>' +
          '<select class="in" data-imp-match="' + i + '">' + riderOpts(m.id) + '</select></div>';
      }).join("") +
      '<h4 class="gta adm-h">Vista previa de resultados</h4>' +
      '<div class="imp-table-wrap"><table class="mini imp-table"><thead><tr><th>Coleador</th><th>Evento</th><th>Cola</th><th>Caída</th><th>Bonos</th><th>Infr.</th><th>Total</th></tr></thead><tbody>' +
      valid.slice(0, 10).map(p => '<tr><td>' + esc(p.name) + '</td><td>' + esc(p.event) + '</td><td>' + esc(p.colaNum == null ? "" : p.colaNum) + '</td><td>' + esc(p.fallLabel) + '</td><td>' + p.bonusPts + '</td><td>' + p.infractionPts + '</td><td><b>' + p.total + '</b>' + (p.computed ? "*" : "") + '</td></tr>').join("") +
      '</tbody></table></div><div class="small">* Total calculado con caída + bonos − infracciones.</div>' +
      '<div class="adm-err" id="impErr" hidden></div>' +
      '<h4 class="gta adm-h">¿Dónde se guardan?</h4>' +
      '<label class="adm-lbl" for="impPhase">Fase</label><select class="in" id="impPhase"><option value="general"' + (impPhase === "general" ? " selected" : "") + '>Tabla General</option><option value="final"' + (impPhase === "final" ? " selected" : "") + '>Final</option></select>' +
      '<div class="adm-two"><div><label class="adm-lbl" for="impEvent">Evento</label><select class="in" id="impEvent"><option value="">Según el archivo</option>' + (window.CDC_EVENTS ? window.CDC_EVENTS.events().map(e => '<option value="' + esc(e.id) + '"' + (e.id === impEventId ? " selected" : "") + '>' + esc(e.name) + '</option>').join("") : '') + '</select></div>' +
      '<div><label class="adm-lbl" for="impCat">Categoría</label><select class="in" id="impCat"><option value="">Según el archivo</option>' + (window.CDC_EVENTS ? window.CDC_EVENTS.cats().map(c => '<option value="' + esc(c) + '"' + (c === impCat ? " selected" : "") + '>' + esc(c) + '</option>').join("") : '') + '</select></div></div>' +
      '<button class="btn btn-primary btn-block" id="impConfirm" type="button" style="margin-top:12px">✅ Confirmar y guardar</button>' +
      '<button class="btn btn-block" id="impBackCols" type="button" style="margin-top:8px">Volver a columnas</button>');
  }

  function confirmImport(){
    const parsed = dataRows().map(parseRow).filter(p => p.name && p.total !== null);
    const s = S.get();
    s.results = s.results || []; s.imports = s.imports || []; s.added = s.added || [];
    const impId = "imp-" + Date.now().toString(36);
    const created = [];
    const affected = new Set();
    const byNorm = {};
    Object.keys(matches).forEach(n => { byNorm[norm(n)] = matches[n]; });
    let saved = 0;
    parsed.forEach(p => {
      const m = byNorm[norm(p.name)] || { id: "__skip" };
      if (m.id === "__skip") return;
      let rid = m.id;
      if (rid === "__new"){
        const ex = created.find(c => norm(c.name) === norm(p.name));
        if (ex) rid = ex.id;
        else {
          rid = "c-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
          const div = normalizeDiv(p.division) || "AA";
          const nuevo = {
            id: rid, name: p.name, nickname: "", age: "", city: "", homeLienzo: p.event || "", team: "", division: D.divisions.includes(div) ? div : "AA", cardNumber: "",
            bio: "", photo: "", horseIds: [], horsesText: p.horse || "", seasons: [], colas: [], divisionHistory: [], wins: 0, lifetimePoints: 0, eventsEntered: 0, bestCola: 0, redondaPct: 0, respect: 0, competitions: []
          };
          s.added.push(nuevo);
          created.push({ id: rid, name: p.name });
        }
      }
      if (!D.competitors.find(r => r.id === rid) && !created.find(c => c.id === rid)) return;
      affected.add(rid);
      s.results.push({
        id: impId + "-" + saved, source: "import", importId: impId, kind: "score",
        riderId: rid, riderName: p.name,
        date: p.date, event: p.event, division: normalizeDiv(p.division), horse: p.horse,
        colaNum: p.colaNum == null ? "" : p.colaNum, colas: p.summary && p.colas != null ? p.colas : undefined,
        fallLabel: p.fallLabel, bonusPts: p.bonusPts, infractionPts: p.infractionPts,
        total: p.total, place: p.place == null ? "" : p.place,
        summary: !!p.summary,
        phase: impPhase === "final" ? "final" : "general"
      });
      saved++;
    });
    if (!saved){ err("No hay resultados para guardar. Revisa las columnas y los coleadores."); return; }
    const rec = { id: impId, fileName, sheet: sheetName, when: new Date().toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" }), rows: saved, riders: affected.size, created };
    s.imports.push(rec);
    S.save();
    if (window.CDC_EVENTS){
      // vincula cada resultado importado a evento → día → lote (categoría)
      s.results.filter(x => x.importId === impId).forEach(x => {
        const link = window.CDC_EVENTS.ensureLoteFor(x.event || "Resultados importados", x.date || "", x.division || "");
        x.eventId = link.ev.id; x.dayId = link.day.id; x.loteId = link.lote.id;
        if (!(link.lote.riderIds || []).includes(x.riderId)) link.lote.riderIds = (link.lote.riderIds || []).concat([x.riderId]);
      });
      const EVC = window.CDC_EVENTS;
      s.results.filter(x => x.importId === impId).forEach(x => {
        if (impEventId && EVC.findEvent(impEventId)){
          x.eventId = impEventId;
          if (impPhase === "final"){
            let fin = null;
            (EVC.findEvent(impEventId).days || []).forEach(d => (d.lotes || []).forEach(l => { if (l.type === "finals" && !fin) fin = { d, l }; }));
            if (fin){ x.dayId = fin.d.id; x.loteId = fin.l.id; if (!(fin.l.riderIds || []).includes(x.riderId)) fin.l.riderIds = (fin.l.riderIds || []).concat([x.riderId]); }
          }
        }
        if (impCat){ x.categoryScope = impCat; x.division = impCat; }
      });
      S.save();
    }
    S.apply(); A.render();
    // resumen después de recalcular
    const lines = Array.from(affected).map(id => {
      const r = D.competitors.find(x => x.id === id);
      if (!r) return "";
      const cs = r.cardStats || {};
      return '<div class="row-item"><div><b>' + esc(r.name) + '</b><div class="small">Prom. ' + (cs.avg != null ? Number(cs.avg).toFixed(1) : "—") + ' · Mejor ' + (cs.best != null ? cs.best : "—") + ' · ' + (cs.colas != null ? cs.colas : "—") + ' coladas</div></div>' +
        '<div style="text-align:right"><div class="gta" style="font-size:20px;color:var(--gold-soft)">' + (cs.seasonPts != null ? cs.seasonPts : "") + '</div><div class="small">' + (cs.place ? "Lugar " + cs.place : "") + '</div></div></div>';
    }).join("");
    matches = {};
    A.openModal("Importación guardada", steps(5) +
      '<p style="margin:0 0 8px">Se guardaron <b>' + saved + '</b> resultado(s) de <b>' + affected.size + '</b> coleador(es)' + (created.length ? ', con ' + created.length + ' coleador(es) nuevo(s)' : '') + '. Las tarjetas y la tabla ya se recalcularon.</p>' +
      lines +
      '<button class="btn btn-primary btn-block" id="impDone" type="button" style="margin-top:12px">Listo</button>' +
      '<button class="btn btn-bad btn-block" data-imp-undo="' + esc(impId) + '" type="button" style="margin-top:8px">↩️ Deshacer esta importación</button>');
    A.toast("Resultados importados", saved + " resultado(s) guardados. Tarjetas y tabla actualizadas.", "📥");
  }

  function undoImport(id){
    const s = S.get();
    const rec = (s.imports || []).find(x => x.id === id);
    if (!rec) return;
    s.results = (s.results || []).filter(x => x.importId !== id);
    const ids = new Set((rec.created || []).map(c => c.id));
    s.added = (s.added || []).filter(a => !ids.has(a.id));
    ids.forEach(i => { if (s.edits) delete s.edits[i]; });
    s.imports = s.imports.filter(x => x.id !== id);
    S.save(); S.apply(); A.render();
    openImport();
    A.toast("Importación deshecha", "Se quitaron los resultados de “" + rec.fileName + "” y las tarjetas volvieron a como estaban.", "↩️");
  }

  function downloadTemplate(){
    if (!window.XLSX) return;
    const head = ["Fecha", "Evento / lienzo", "Categoría", "Coleador", "Caballo", "N.º de colada", "Tipo de caída", "Distancia", "Bonos", "Infracciones", "Total", "Lugar"];
    const data = [head,
      ["2026-11-27", "Lienzo Charro Los Pinos", "AAA", "Alejandro Arpero", "El Relámpago", 1, "Redonda derecha", "Antes de 30 m", 3, 0, 15, ""],
      ["2026-11-27", "Lienzo Charro Los Pinos", "AAA", "Alejandro Arpero", "El Relámpago", 2, "Media derecha", "30–40 m", 2, 0, 12, ""],
      ["2026-11-27", "Lienzo Charro Los Pinos", "AAA", "Alejandro Arpero", "El Relámpago", 3, "Redonda derecha", "A la Lola", 4, 2, 14, ""],
      ["2026-11-27", "Lienzo Charro Los Pinos", "AAA", "Carlos Mendoza", "Don Julio", 1, "Redonda derecha", "Antes de 30 m", 3, 0, 15, ""],
      ["2026-11-27", "Lienzo Charro Los Pinos", "AAA", "Carlos Mendoza", "Don Julio", 2, "Sin caída", "", 0, 2, -2, ""],
      ["2026-11-27", "Lienzo Charro Los Pinos", "AAA", "Carlos Mendoza", "Don Julio", 3, "Panzazo", "40–50 m", 1, 0, 7, ""]
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws["!cols"] = head.map(() => ({ wch: 18 }));
    const res = [["Fecha", "Evento / lienzo", "Categoría", "Coleador", "Coladas", "Puntos", "Lugar"],
      ["2026-11-27", "Lienzo Charro Los Pinos", "AAA", "Alejandro Arpero", 3, 41, 1]];
    const ws2 = XLSX.utils.aoa_to_sheet(res);
    const out = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(out, ws, "Por colada");
    XLSX.utils.book_append_sheet(out, ws2, "Resumen por coleador");
    XLSX.writeFile(out, "cdc-plantilla-resultados.xlsx");
    A.toast("Plantilla descargada", "Llena la hoja “Por colada” o “Resumen por coleador” y súbela aquí.", "⬇️");
  }

  /* ---------- eventos ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || !A.isAdmin()) return;
    if (t.id === "admImportResults" || t.id === "admImportResults2"){ matches = {}; openImport(); return; }
    if (t.id === "impTemplate"){ downloadTemplate(); return; }
    if (t.id === "impRestart"){ openImport(); return; }
    if (t.id === "impSheetNext"){ sheetName = $("#impSheet").value; loadSheet(); return; }
    if (t.id === "impColsNext"){
      if (mapping.coleador === undefined){ err("Elige la columna del coleador."); return; }
      if (mapping.total === undefined && mapping.caida === undefined && mapping.ptsCaida === undefined){ err("Elige la columna del total o la del tipo de caída."); return; }
      showMatches(); return;
    }
    if (t.id === "impBackCols"){ showColumns(); return; }
    if (t.id === "impConfirm"){ confirmImport(); return; }
    if (t.id === "impDone"){ A.closeModal(); return; }
    if (t.dataset.impUndo){ undoImport(t.dataset.impUndo); return; }
  });
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (!A.isAdmin()) return;
    if (el.id === "impFile" && el.files && el.files[0]) readFile(el.files[0]);
    if (el.id === "impSheet2"){ sheetName = el.value; loadSheet(); }
    if (el.id === "impHeader"){ headerRow = Number(el.value); autoMap(); showColumns(); }
    if (el.dataset.impMap){
      const f = el.dataset.impMap;
      if (el.value === "") delete mapping[f];
      else {
        const c = Number(el.value);
        Object.keys(mapping).forEach(k => { if (mapping[k] === c && k !== f) delete mapping[k]; });
        mapping[f] = c;
      }
    }
    if (el.id === "impPhase") impPhase = el.value;
    if (el.id === "impEvent") impEventId = el.value;
    if (el.id === "impCat") impCat = el.value;
    if (el.dataset.impMatch){
      const names = Object.keys(matches);
      const n = names[Number(el.dataset.impMatch)];
      if (n) matches[n] = { id: el.value, how: "manual" };
    }
  });

  window.CDC_IMPORT = { openImport, guessField, matchName };
})();
