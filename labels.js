/* CDC · Mantener presionado para editar cualquier texto (solo administrador) */
(function(){
  "use strict";
  const A = window.CDC_ADMIN;
  if (!A || !A.store) return;
  const S = A.store;
  const HOLD_MS = 700;
  const SKIP = "script,style,svg,input,textarea,select,option,#splash,.splash-skip,noscript";

  function labels(){ const s = S.get(); if (!s.labels || typeof s.labels !== "object") s.labels = {}; return s.labels; }

  function hash(str){
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function pathOf(el){
    const parts = [];
    let n = el;
    while (n && n !== document.body && n.parentElement){
      const p = n.parentElement;
      parts.push(Array.prototype.indexOf.call(p.children, n));
      n = p;
    }
    return parts.reverse().join(".");
  }

  /* Recorre los nodos de texto y los envuelve en <span data-edit> con clave estable */
  function wrapTexts(){
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(t){
        const p = t.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        if (p.hasAttribute("data-edit")) return NodeFilter.FILTER_REJECT;
        const v = t.nodeValue;
        if (!v || !v.trim()) return NodeFilter.FILTER_REJECT;
        if (!/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(v)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const list = [];
    let n; while ((n = walker.nextNode())) list.push(n);
    const counts = {};
    list.forEach(t => {
      const p = t.parentElement;
      const lead = (t.nodeValue.match(/^\s*/) || [""])[0];
      const trail = (t.nodeValue.match(/\s*$/) || [""])[0];
      const core = t.nodeValue.slice(lead.length, t.nodeValue.length - trail.length);
      const base = pathOf(p) + "|" + hash(core.replace(/\s+/g, " "));
      counts[base] = (counts[base] || 0) + 1;
      const key = counts[base] > 1 ? base + "~" + counts[base] : base;
      const span = document.createElement("span");
      span.setAttribute("data-edit", key);
      span.setAttribute("data-orig", core);
      const ov = labels()[key];
      span.textContent = (ov !== undefined) ? ov : core;
      if (lead) p.insertBefore(document.createTextNode(lead), t);
      p.insertBefore(span, t);
      if (trail) p.insertBefore(document.createTextNode(trail), t);
      p.removeChild(t);
    });
  }

  let scheduled = false;
  function schedule(){
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; wrapTexts(); });
  }
  const mo = new MutationObserver((muts) => {
    if (muts.some(m => !(m.target.nodeType === 1 && m.target.closest && m.target.closest("[data-edit]")))) schedule();
  });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  wrapTexts();

  /* ---------- gesto de mantener presionado ---------- */
  let timer = null, startX = 0, startY = 0, target = null, fired = false, suppressUntil = 0;
  let lastPt = null;

  function editableFrom(el){
    if (!el || !el.closest) return null;
    if (el.closest("#topbar .brand")) return null; // el logo abre el modo administrador
    if (el.closest("input,textarea,select,[contenteditable],.lbl-editor")) return null;
    const direct = el.closest("[data-edit]");
    if (direct) return direct;
    // el dedo cayó en el espacio vacío de un cuadro: usa el texto dentro de ese cuadro
    const host = el.closest("button,a,.card,.pill,.tag,.q-slot,.stat-box,.bb-stats>div,.ig-post,.row-item,.an-btn,.an-foul,h1,h2,h3,h4,p,div,span");
    if (!host || host === document.body || host.closest("#topbar .brand")) return null;
    const inner = host.querySelectorAll("[data-edit]");
    if (!inner.length) return null;
    if (lastPt){
      let best = null, bd = Infinity;
      inner.forEach(k => { const r = k.getBoundingClientRect(); const d = Math.hypot((r.left + r.right) / 2 - lastPt.x, (r.top + r.bottom) / 2 - lastPt.y); if (d < bd){ bd = d; best = k; } });
      return best;
    }
    return inner[0];
  }
  function cancel(){ clearTimeout(timer); timer = null; target = null; }

  document.addEventListener("pointerdown", (e) => {
    if (!A.isAdmin() || e.button > 0) return;
    lastPt = { x: e.clientX, y: e.clientY };
    const t = editableFrom(e.target);
    if (!t) return;
    target = t; startX = e.clientX; startY = e.clientY; fired = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!target || !A.isAdmin()) return;
      fired = true;
      suppressUntil = Date.now() + 800;
      openEditor(target);
    }, HOLD_MS);
  }, true);
  document.addEventListener("pointermove", (e) => {
    if (!timer) return;
    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) cancel();
  }, true);
  ["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { if (!fired) cancel(); else { cancel(); } }, true));
  document.addEventListener("scroll", () => { if (timer) cancel(); }, true);
  // evita que el toque largo active el botón o abra la carta
  document.addEventListener("click", (e) => {
    if (Date.now() < suppressUntil || (e.target.closest && e.target.closest(".lbl-editor"))){
      if (e.target.closest && e.target.closest(".lbl-editor")) return;
      e.preventDefault(); e.stopPropagation();
    }
  }, true);
  document.addEventListener("contextmenu", (e) => {
    if (A.isAdmin() && editableFrom(e.target)) e.preventDefault();
  });

  /* ---------- editor ---------- */
  let editing = null;
  function openEditor(span){
    closeEditor();
    editing = span;
    const key = span.getAttribute("data-edit");
    const orig = span.getAttribute("data-orig") || "";
    const box = document.createElement("div");
    box.className = "lbl-editor";
    box.setAttribute("role", "dialog");
    box.innerHTML = '<div class="lbl-editor-card">' +
      '<div class="lbl-editor-title">✏️ Editar texto</div>' +
      '<textarea class="in" id="lblEditIn" rows="2"></textarea>' +
      '<div class="small lbl-orig"></div>' +
      '<div class="lbl-editor-btns">' +
        '<button class="btn btn-primary" id="lblSave" type="button">Guardar</button>' +
        '<button class="btn" id="lblCancel" type="button">Cancelar</button>' +
        '<button class="btn" id="lblRestore" type="button">Restaurar original</button>' +
      '</div></div>';
    document.body.appendChild(box);
    const ta = box.querySelector("#lblEditIn");
    ta.value = span.textContent;
    box.querySelector(".lbl-orig").textContent = "Original: " + orig;
    span.classList.add("lbl-editing");
    setTimeout(() => { ta.focus(); ta.select(); }, 30);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b){ if (e.target === box) closeEditor(); return; }
      if (b.id === "lblSave"){
        const v = ta.value.trim();
        const L = labels();
        if (!v || v === orig) delete L[key]; else L[key] = v;
        S.save();
        span.textContent = L[key] !== undefined ? L[key] : orig;
        closeEditor();
        A.toast("Texto guardado", "El cambio se guardó en este dispositivo.", "✅");
      }
      if (b.id === "lblCancel") closeEditor();
      if (b.id === "lblRestore"){
        const L = labels();
        delete L[key];
        S.save();
        span.textContent = orig;
        closeEditor();
        A.toast("Texto original restaurado", orig, "↩️");
      }
    });
  }
  function closeEditor(){
    document.querySelectorAll(".lbl-editor").forEach(x => x.remove());
    document.querySelectorAll(".lbl-editing").forEach(x => x.classList.remove("lbl-editing"));
    editing = null;
    suppressUntil = Date.now() + 400;
  }

  window.CDC_LABELS = { wrapTexts, labels };
})();
