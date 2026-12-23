/* CDC · Documentos de caballos (Coggins) · SOLO ADMINISTRADOR
   Almacenamiento: metadatos en el respaldo del administrador; archivos en IndexedDB del dispositivo.
   Para pasar a Supabase Storage después, solo se cambia el objeto FILES (put/get/del). */
(function(){
  "use strict";
  const A = window.CDC_ADMIN;
  if (!A || !A.store) return;
  const D = A.D, $ = A.$, esc = A.esc;
  const S = A.store;
  const isAdmin = () => !!(A.isAdmin && A.isAdmin());
  const MAX_BYTES = 2 * 1024 * 1024;
  const uid = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ---------- capa de archivos (IndexedDB hoy; bucket después) ---------- */
  const FILES = {
    kind: "indexeddb",
    db(){
      return new Promise((res, rej) => {
        const rq = indexedDB.open("cdc_docs_v1", 1);
        rq.onupgradeneeded = () => { rq.result.createObjectStore("files"); };
        rq.onsuccess = () => res(rq.result);
        rq.onerror = () => rej(rq.error);
      });
    },
    async put(key, blob){ const db = await this.db(); return new Promise((res, rej) => { const tx = db.transaction("files", "readwrite"); tx.objectStore("files").put(blob, key); tx.oncomplete = () => res(key); tx.onerror = () => rej(tx.error); }); },
    async get(key){ const db = await this.db(); return new Promise((res, rej) => { const rq = db.transaction("files").objectStore("files").get(key); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => rej(rq.error); }); },
    async del(key){ const db = await this.db(); return new Promise((res) => { const tx = db.transaction("files", "readwrite"); tx.objectStore("files").delete(key); tx.oncomplete = () => res(); tx.onerror = () => res(); }); }
  };

  function compressImage(file){
    return new Promise((res) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1600;
        let w = img.width, h = img.height;
        if (Math.max(w, h) > max){ const k = max / Math.max(w, h); w = Math.round(w * k); h = Math.round(h * k); }
        const c = document.createElement("canvas"); c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        let q = 0.82;
        const next = () => c.toBlob(b => {
          if (b && b.size > MAX_BYTES && q > 0.4){ q -= 0.15; next(); } else res(b || file);
        }, "image/jpeg", q);
        next();
      };
      img.onerror = () => { URL.revokeObjectURL(url); res(file); };
      img.src = url;
    });
  }

  /* ---------- datos ---------- */
  function docs(){ const s = S.get(); if (!Array.isArray(s.horseDocs)) s.horseDocs = []; return s.horseDocs; }
  function horsesOf(rid){
    const r = D.competitors.find(x => x.id === rid);
    const base = (D.horses || []).filter(h => (h.riderIds || []).includes(rid) || (r && (r.horseIds || []).includes(h.id))).map(h => ({ id: h.id, nombre: h.name }));
    docs().filter(d => d.coleadorId === rid && !base.some(b => b.id === d.horseId)).forEach(d => { if (!base.some(b => b.id === d.horseId)) base.push({ id: d.horseId, nombre: d.nombre }); });
    return base;
  }
  function docOf(rid, hid){ return docs().find(d => d.coleadorId === rid && d.horseId === hid) || null; }
  function estadoOf(d){
    if (!d || !d.cogginsKey) return "Pendiente";
    if (d.cogginsFecha){
      const f = new Date(d.cogginsFecha + "T00:00:00");
      const lim = new Date(f); lim.setFullYear(lim.getFullYear() + 1);
      if (lim < new Date()) return "Vencido";
    }
    return d.estado === "Pendiente" ? "Recibido" : (d.estado || "Recibido");
  }
  const tagCls = (e) => e === "Recibido" ? "ok" : e === "Vencido" ? "bad" : "o";

  /* ---------- vista en la ficha del coleador (solo admin) ---------- */
  function riderDocsHtml(rid){
    if (!isAdmin()) return "";
    const hs = horsesOf(rid);
    return '<div class="doc-box" id="docBox"><h4 class="gta" style="margin:14px 0 6px;color:var(--gold-soft)">📄 Documentos de caballos · solo administrador</h4>' +
      (hs.length ? hs.map(h => {
        const d = docOf(rid, h.id); const e = estadoOf(d);
        return '<div class="ig-post"><div class="ig-head"><b>🐎 ' + esc(h.nombre) + '</b><span class="tag ' + tagCls(e) + '">Coggins: ' + e + '</span></div>' +
          (d && d.cogginsFecha ? '<div class="small">Fecha del Coggins: ' + esc(d.cogginsFecha) + '</div>' : '') +
          (d && d.fueraDeTexas ? '<div class="small">Viene de fuera de Texas · Certificado de salud: ' + (d.saludKey ? "Recibido" : "Pendiente") + '</div>' : '') +
          '<button class="btn btn-sm btn-block" data-doc-horse="' + esc(rid) + '|' + esc(h.id) + '" type="button" style="margin-top:6px">📄 Ver / subir documentos</button></div>';
      }).join("") : '<div class="small">Este coleador no tiene caballos registrados.</div>') +
      '<button class="btn btn-sm btn-block" data-doc-add="' + esc(rid) + '" type="button" style="margin-top:6px">➕ Agregar caballo</button></div>';
  }

  let cur = null;
  function openHorseDoc(rid, hid){
    if (!isAdmin()) return;
    const h = horsesOf(rid).find(x => x.id === hid) || { nombre: "" };
    const d = docOf(rid, hid) || {};
    cur = { rid, hid };
    const e = estadoOf(d.cogginsKey ? d : null);
    A.openModal("Documentos · " + h.nombre, '<div class="small">Solo visible en modo administrador.</div>' +
      '<div style="margin:8px 0"><span class="tag ' + tagCls(e) + '">Coggins: ' + e + '</span></div>' +
      '<label class="adm-lbl">Certificado de Coggins (foto o PDF, máx. 2 MB)</label>' +
      '<input class="in" type="file" id="docCogFile" accept="image/*,application/pdf" />' +
      (d.cogginsKey ? '<button class="btn btn-block" id="docCogView" type="button" style="margin-top:8px">👁️ Ver Coggins' + (d.cogginsName ? ' · ' + esc(d.cogginsName) : '') + '</button>' +
        '<button class="btn btn-bad btn-block" id="docCogDel" type="button" style="margin-top:8px">🗑️ Quitar Coggins</button>' : '') +
      '<label class="adm-lbl" for="docCogFecha" style="margin-top:8px">Fecha del Coggins</label><input class="in" type="date" id="docCogFecha" value="' + esc(d.cogginsFecha || "") + '" />' +
      '<label class="an-toggle" style="margin-top:8px"><input type="checkbox" id="docFuera"' + (d.fueraDeTexas ? " checked" : "") + ' /><span>El caballo viene de fuera de Texas (pide certificado de salud)</span></label>' +
      '<label class="adm-lbl">Certificado de salud (opcional)</label><input class="in" type="file" id="docSaludFile" accept="image/*,application/pdf" />' +
      (d.saludKey ? '<button class="btn btn-block" id="docSaludView" type="button" style="margin-top:8px">👁️ Ver certificado de salud</button>' : '') +
      '<div class="adm-err" id="docErr" hidden></div>' +
      '<button class="btn btn-primary btn-block" id="docSave" type="button" style="margin-top:12px">💾 Guardar</button>' +
      '<button class="btn btn-block" id="docClose" type="button" style="margin-top:8px">Cerrar</button>');
  }
  function upsert(rid, hid){
    let d = docOf(rid, hid);
    if (!d){ const h = horsesOf(rid).find(x => x.id === hid); d = { id: uid("cab"), coleadorId: rid, horseId: hid, nombre: h ? h.nombre : "", estado: "Pendiente" }; docs().push(d); }
    return d;
  }
  async function prepare(file){
    if (!file) return null;
    let blob = file;
    if (/^image\//.test(file.type)) blob = await compressImage(file);
    if (blob.size > MAX_BYTES) throw new Error("El archivo pesa más de 2 MB. Usa una foto más ligera o un PDF más chico.");
    return blob;
  }
  async function view(key, name){
    const blob = await FILES.get(key);
    if (!blob){ A.toast("Archivo no encontrado", "No está guardado en este dispositivo.", "⚠️"); return; }
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function showErr(msg){ const el = $("#docErr"); if (el){ el.textContent = msg; el.hidden = false; } }

  async function saveDoc(){
    if (!cur || !isAdmin()) return;
    const d = upsert(cur.rid, cur.hid);
    try {
      const cf = $("#docCogFile") && $("#docCogFile").files[0];
      if (cf){ const b = await prepare(cf); const key = "cog-" + d.id; await FILES.put(key, b); d.cogginsKey = key; d.cogginsName = cf.name; d.cogginsType = b.type; d.cogginsStore = FILES.kind; d.estado = "Recibido"; }
      const sf = $("#docSaludFile") && $("#docSaludFile").files[0];
      if (sf){ const b = await prepare(sf); const key = "salud-" + d.id; await FILES.put(key, b); d.saludKey = key; d.saludName = sf.name; d.saludStore = FILES.kind; }
    } catch (err){ showErr(err.message || "No se pudo guardar el archivo."); return; }
    d.cogginsFecha = ($("#docCogFecha") || {}).value || "";
    d.fueraDeTexas = !!($("#docFuera") && $("#docFuera").checked);
    d.estado = estadoOf(d.cogginsKey ? d : null);
    S.save();
    openHorseDoc(cur.rid, cur.hid);
    A.toast("Documentos guardados", d.nombre + " · Coggins: " + d.estado, "✅");
  }

  /* ---------- lista de documentos por evento (solo admin) ---------- */
  function eventEntries(ev){
    const out = [];
    (ev.days || []).forEach(day => (day.lotes || []).forEach(l => {
      if ((l.type || "lote") !== "lote") return;
      (l.riderIds || []).forEach(rid => { if (!out.some(x => x.rid === rid)) out.push({ rid, lote: l }); });
    }));
    return out;
  }
  function eventDocsHtml(ev){
    if (!isAdmin() || !ev) return "";
    const list = eventEntries(ev);
    const rows = list.map(x => {
      const r = D.competitors.find(c => c.id === x.rid);
      const hs = horsesOf(x.rid);
      const sts = hs.map(h => estadoOf(docOf(x.rid, h.id)));
      const missing = !hs.length || sts.some(s => s !== "Recibido");
      return { x, r, hs, sts, missing };
    });
    const miss = rows.filter(y => y.missing).length;
    return '<div class="card" id="evDocs"><div class="sec-head"><h3 class="gta">📄 Documentos</h3><span class="tag ' + (miss ? "o" : "ok") + '">' + (list.length ? miss + ' con Coggins faltante' : 'Sin inscritos') + '</span></div>' +
      '<div class="small">Solo administrador. Los documentos se abren desde la ficha de cada coleador.</div>' +
      (list.length ? rows.map(y => '<div class="pc-row" style="justify-content:space-between"><span style="min-width:0"><b>' + esc(y.r ? y.r.name : "(coleador eliminado)") + '</b><br><span class="small">' + esc((y.x.lote.title || y.x.lote.category || y.x.lote.name) + "") + (y.hs.length ? ' · ' + y.hs.map((h, i) => esc(h.nombre) + ': ' + y.sts[i]).join(" · ") : ' · sin caballo registrado') + '</span></span>' +
        '<span class="tag ' + (y.missing ? "o" : "ok") + '">' + (y.missing ? "Falta" : "Completo") + '</span></div>').join("")
        : '<div class="small" style="margin-top:6px">Todavía no hay inscritos capturados en los lotes de este evento.</div>') + '</div>';
  }

  document.addEventListener("click", async (e) => {
    const t = e.target.closest("button");
    if (!t || !isAdmin()) return;
    if (t.dataset.docHorse){ const [a, b] = t.dataset.docHorse.split("|"); openHorseDoc(a, b); return; }
    if (t.dataset.docAdd){
      const rid = t.dataset.docAdd;
      const name = prompt("Nombre del caballo");
      if (name && name.trim()){ const hid = uid("caballo"); docs().push({ id: uid("cab"), coleadorId: rid, horseId: hid, nombre: name.trim(), estado: "Pendiente" }); S.save(); openHorseDoc(rid, hid); }
      return;
    }
    if (t.id === "docSave"){ saveDoc(); return; }
    if (t.id === "docClose"){ A.closeModal(); A.render(); return; }
    if (t.id === "docCogView" && cur){ const d = docOf(cur.rid, cur.hid); if (d) view(d.cogginsKey); return; }
    if (t.id === "docSaludView" && cur){ const d = docOf(cur.rid, cur.hid); if (d) view(d.saludKey); return; }
    if (t.id === "docCogDel" && cur){ const d = docOf(cur.rid, cur.hid); if (d && d.cogginsKey){ await FILES.del(d.cogginsKey); delete d.cogginsKey; delete d.cogginsName; d.estado = "Pendiente"; S.save(); openHorseDoc(cur.rid, cur.hid); } return; }
  });

  window.CDC_DOCS = { riderDocsHtml, eventDocsHtml, FILES, estadoOf };
})();
