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

  /* ---------- gesto de mantener presionado ----------
     iOS solo abre el teclado si input.focus() ocurre dentro del mismo gesto del usuario.
     Por eso el temporizador solo "arma" el texto, y el editor se abre y se enfoca
     de forma síncrona al levantar el dedo (pointerup / touchend) o en el clic. */
  let timer = null, startX = 0, startY = 0, target = null, armed = false, suppressUntil = 0;
  let lastPt = null, activePointer = null, tapMode = false;

  function editableFrom(el){
    if (!el || !el.closest) return null;
    if (el.closest("#topbar .brand")) return null; // el logo abre el modo administrador
    if (el.closest("input,textarea,select,[contenteditable],.lbl-editor,#lblTapToggle")) return null;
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
  function clearArmed(){
    document.querySelectorAll(".lbl-armed").forEach(x => x.classList.remove("lbl-armed"));
  }
  function cancel(){ clearTimeout(timer); timer = null; target = null; armed = false; clearArmed(); }

  function startPress(el, x, y){
    if (!A.isAdmin() || tapMode) return;
    lastPt = { x, y };
    const t = editableFrom(el);
    if (!t) return;
    cancel();
    target = t; startX = x; startY = y;
    timer = setTimeout(() => {
      timer = null;
      if (!target || !A.isAdmin()) return;
      armed = true;
      target.classList.add("lbl-armed");
      try { if (navigator.vibrate) navigator.vibrate(15); } catch(_){}
    }, HOLD_MS);
  }
  function movePress(x, y){
    if (!timer && !armed) return;
    if (Math.hypot(x - startX, y - startY) > 10) cancel();
  }
  // abre el editor y enfoca DENTRO del gesto (sin setTimeout)
  function releasePress(){
    clearTimeout(timer); timer = null;
    if (armed && target && A.isAdmin()){
      const t = target;
      armed = false; target = null;
      clearArmed();
      suppressUntil = Date.now() + 900;
      openEditor(t, true);
      return true;
    }
    target = null;
    return false;
  }

  const supportsPointer = !!window.PointerEvent;
  if (supportsPointer){
    document.addEventListener("pointerdown", (e) => {
      if (e.button > 0) return;
      if (e.target.closest && e.target.closest(".lbl-editor")) return;
      activePointer = e.pointerId;
      startPress(e.target, e.clientX, e.clientY);
    }, true);
    document.addEventListener("pointermove", (e) => { if (e.pointerId === activePointer) movePress(e.clientX, e.clientY); }, true);
    document.addEventListener("pointerup", (e) => {
      if (e.pointerId !== activePointer) return;
      const wasArmed = armed;
      releasePress();
      // evita el clic posterior sobre el editor, que en iOS le quitaría el foco al campo
      if (wasArmed && e.cancelable) e.preventDefault();
    }, true);
    // iOS puede cancelar el puntero al iniciar el menú de selección: si ya estaba armado, abre igual
    document.addEventListener("pointercancel", () => { if (armed) releasePress(); else cancel(); }, true);
  } else {
    document.addEventListener("touchstart", (e) => { const t = e.touches[0]; if (t) startPress(e.target, t.clientX, t.clientY); }, true);
    document.addEventListener("touchmove", (e) => { const t = e.touches[0]; if (t) movePress(t.clientX, t.clientY); }, true);
    document.addEventListener("touchend", () => { releasePress(); }, true);
    document.addEventListener("touchcancel", () => { if (armed) releasePress(); else cancel(); }, true);
    document.addEventListener("mousedown", (e) => { if (e.button === 0) startPress(e.target, e.clientX, e.clientY); }, true);
    document.addEventListener("mousemove", (e) => movePress(e.clientX, e.clientY), true);
    document.addEventListener("mouseup", () => { releasePress(); }, true);
  }
  document.addEventListener("scroll", () => { if (timer) cancel(); }, true);

  // evita que el toque largo active el botón o abra la carta; respaldo: el clic abre y enfoca
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#lblTapToggle")) return;
    if (e.target.closest && e.target.closest(".lbl-editor")){
      if (Date.now() < suppressUntil && e.target.classList.contains("lbl-editor")){ e.preventDefault(); e.stopPropagation(); }
      // el toque que abrió el editor no debe quitarle el foco al campo (teclado en iOS)
      const ta0 = document.getElementById("lblEditIn");
      if (ta0 && Date.now() < suppressUntil && document.activeElement !== ta0 && !e.target.closest("button")){ try { ta0.focus({ preventScroll: true }); } catch(_) { ta0.focus(); } }
      return;
    }
    if (armed && target && A.isAdmin()){ releasePress(); e.preventDefault(); e.stopPropagation(); return; }
    if (Date.now() < suppressUntil){ e.preventDefault(); e.stopPropagation(); return; }
    // modo "Editar textos": un toque abre el editor (el toque es un gesto real)
    if (tapMode && A.isAdmin()){
      lastPt = { x: e.clientX, y: e.clientY };
      const t = editableFrom(e.target);
      if (t){ e.preventDefault(); e.stopPropagation(); openEditor(t, true); }
    }
  }, true);
  document.addEventListener("contextmenu", (e) => {
    if (A.isAdmin() && editableFrom(e.target)) e.preventDefault();
  });
  // iOS: bloquea el inicio de selección en textos editables mientras se mantiene presionado
  document.addEventListener("selectstart", (e) => {
    if (A.isAdmin() && (timer || armed) && !(e.target.closest && e.target.closest("input,textarea,.lbl-editor"))) e.preventDefault();
  });

  /* ---------- botón visible "Editar textos" (solo administrador) ---------- */
  function ensureToggle(){
    const host = document.querySelector("#topbar .brand");
    let b = document.getElementById("lblTapToggle");
    if (!host) return;
    if (!b){
      b = document.createElement("button");
      b.id = "lblTapToggle"; b.type = "button"; b.className = "lbl-tap-toggle";
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = "✏️ <span>Editar textos</span>";
      host.parentElement.insertBefore(b, host.nextSibling);
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        tapMode = !tapMode;
        b.setAttribute("aria-pressed", tapMode ? "true" : "false");
        document.body.classList.toggle("lbl-tap-on", tapMode);
        A.toast(tapMode ? "Editar textos activado" : "Editar textos desactivado", tapMode ? "Toca cualquier texto para editarlo." : "Mantén presionado un texto para editarlo.", "✏️");
      });
    }
    const on = !!A.isAdmin();
    b.hidden = !on;
    if (!on && tapMode){ tapMode = false; b.setAttribute("aria-pressed", "false"); document.body.classList.remove("lbl-tap-on"); }
  }
  new MutationObserver(() => ensureToggle()).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  ensureToggle();

  /* ---------- editor ---------- */
  let editing = null;
  function openEditor(span, focusNow){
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
    if (focusNow){
      // dentro del gesto del usuario: iOS abre el teclado
      try { ta.focus({ preventScroll: true }); } catch(_) { ta.focus(); }
      try { ta.setSelectionRange(0, ta.value.length); } catch(_){}
    } else {
      setTimeout(() => { ta.focus(); ta.select(); }, 30);
    }
    placeEditor(box);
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
  // mantiene el editor visible cuando abre el teclado (visualViewport de iOS)
  function placeEditor(box){
    const vv = window.visualViewport;
    if (!vv) return;
    const apply = () => {
      if (!box.isConnected) { vv.removeEventListener("resize", apply); vv.removeEventListener("scroll", apply); return; }
      box.style.top = vv.offsetTop + "px";
      box.style.height = vv.height + "px";
      box.style.bottom = "auto";
    };
    vv.addEventListener("resize", apply);
    vv.addEventListener("scroll", apply);
    apply();
  }
  function closeEditor(){
    document.querySelectorAll(".lbl-editor").forEach(x => x.remove());
    document.querySelectorAll(".lbl-editing").forEach(x => x.classList.remove("lbl-editing"));
    editing = null;
    suppressUntil = Date.now() + 400;
  }

  window.CDC_LABELS = { wrapTexts, labels };
})();
