/* CDC · Coleadores: carrusel horizontal de cartas (deslizar) + búsqueda que salta a la carta */
(function(){
  "use strict";
  const A = window.CDC_ADMIN;
  if (!A) return;
  const D = A.D, state = A.state, esc = A.esc;
  state.carouselId = state.carouselId || "";
  state.carouselSearch = "";
  state.carouselDiv = "ALL";

  const norm = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  function list(){
    return D.competitors.filter(r => state.carouselDiv === "ALL" || r.division === state.carouselDiv);
  }
  function findMatch(q, arr){
    const n = norm(q);
    if (!n) return -1;
    let i = arr.findIndex(r => norm(r.name).startsWith(n));
    if (i < 0) i = arr.findIndex(r => norm(r.name).split(" ").some(w => w.startsWith(n)));
    if (i < 0) i = arr.findIndex(r => norm(r.name).includes(n) || norm(r.nickname).includes(n) || norm(r.homeLienzo).includes(n) || norm(r.team).includes(n));
    return i;
  }

  function render(cardHtml){
    const arr = list();
    let idx = arr.findIndex(r => r.id === state.carouselId);
    if (idx < 0) idx = 0;
    const adminBar = A.listAdminHtml ? A.listAdminHtml() : "";
    const pills = '<div class="scroll-row cr-pills">' +
      (window.CDC_EVENTS && window.CDC_EVENTS.catPillsGrouped ? window.CDC_EVENTS.catPillsGrouped(D.divisions.filter(d => d !== "ALL"), "data-cr-div", state.carouselDiv, '<div class="scroll-row"><button class="pill ' + (!state.carouselDiv || state.carouselDiv === "ALL" ? "active" : "") + '" data-cr-div="ALL" type="button">Todas</button></div>') : ['ALL'].concat(D.divisions).map(d => '<button class="pill ' + (state.carouselDiv === d ? "active" : "") + '" data-cr-div="' + esc(d) + '" type="button">' + (d === "ALL" ? "Todas" : esc(d)) + '</button>').join("")) +
      '</div>';
    const slides = arr.map((r, i) => '<div class="cr-slide" data-cr-idx="' + i + '" data-cr-id="' + esc(r.id) + '" role="group" aria-roledescription="carta" aria-label="' + esc(r.name) + '">' +
      cardHtml(r) + '</div>').join("");
    return adminBar +
      '<div class="card cr-tools">' +
        '<label class="adm-lbl" for="crSearch" style="margin-top:0">Buscar coleador</label>' +
        '<input class="in" id="crSearch" type="search" autocomplete="off" placeholder="Escribe un nombre para ir a su carta…" value="' + esc(state.carouselSearch) + '" />' +
        '<div class="small cr-msg" id="crMsg" aria-live="polite"></div>' +
        pills +
      '</div>' +
      (arr.length ? (
        '<div class="cr-wrap">' +
          '<div class="cr-track" id="crTrack" tabindex="0" aria-label="Cartas de coleadores, desliza a los lados">' + slides + '</div>' +
          '<div class="cr-nav">' +
            '<button class="cr-arrow" id="crPrev" type="button" aria-label="Coleador anterior">‹</button>' +
            '<div class="cr-info">' +
              '<div class="cr-count" id="crCount"></div>' +
              '<div class="cr-peek"><span id="crPrevName"></span><span class="cr-dotsep">·</span><span id="crNextName"></span></div>' +
            '</div>' +
            '<button class="cr-arrow" id="crNext" type="button" aria-label="Siguiente coleador">›</button>' +
          '</div>' +
          '<div class="cr-dots" id="crDots"></div>' +
          '<div class="small cr-hint">Desliza a los lados para cambiar de coleador · toca la carta para ver su perfil</div>' +
        '</div>'
      ) : '<div class="card small">No hay coleadores en esta categoría.</div>');
  }

  function track(){ return document.getElementById("crTrack"); }
  function slides(){ const t = track(); return t ? Array.from(t.querySelectorAll(".cr-slide")) : []; }
  function currentIdx(){
    const t = track(); if (!t) return 0;
    const sl = slides(); if (!sl.length) return 0;
    const mid = t.scrollLeft + t.clientWidth / 2;
    let best = 0, bd = Infinity;
    sl.forEach((s, i) => { const c = s.offsetLeft - t.offsetLeft + s.clientWidth / 2; const d = Math.abs(c - mid); if (d < bd){ bd = d; best = i; } });
    return best;
  }
  function goTo(i, smooth){
    const t = track(); const sl = slides();
    if (!t || !sl.length) return;
    i = Math.max(0, Math.min(sl.length - 1, i));
    const s = sl[i];
    const left = s.offsetLeft - t.offsetLeft - (t.clientWidth - s.clientWidth) / 2;
    t.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
    updateInfo(i);
  }
  function updateInfo(i){
    const sl = slides(); if (!sl.length) return;
    if (i == null) i = currentIdx();
    const n = sl.length;
    const name = (k) => { const s = sl[k]; const r = s && D.competitors.find(x => x.id === s.dataset.crId); return r ? r.name : ""; };
    const c = document.getElementById("crCount"); if (c) c.textContent = (i + 1) + " de " + n;
    const p = document.getElementById("crPrevName"); if (p) p.textContent = i > 0 ? "‹ " + name(i - 1) : "";
    const nx = document.getElementById("crNextName"); if (nx) nx.textContent = i < n - 1 ? name(i + 1) + " ›" : "";
    const prev = document.getElementById("crPrev"); if (prev) prev.disabled = i === 0;
    const next = document.getElementById("crNext"); if (next) next.disabled = i === n - 1;
    const dots = document.getElementById("crDots");
    if (dots){
      // ventana de hasta 9 puntos alrededor del actual
      const max = 9;
      let a = Math.max(0, Math.min(i - Math.floor(max / 2), n - max));
      const b = Math.min(n, a + max);
      let h = "";
      for (let k = a; k < b; k++) h += '<button class="cr-dot' + (k === i ? " on" : "") + '" data-cr-go="' + k + '" type="button" aria-label="Ir a la carta ' + (k + 1) + '"></button>';
      dots.innerHTML = h;
    }
    if (sl[i]) state.carouselId = sl[i].dataset.crId;
  }

  function afterRender(){
    const t = track(); if (!t) return;
    const arr = slides();
    let idx = arr.findIndex(s => s.dataset.crId === state.carouselId);
    if (idx < 0) idx = 0;
    goTo(idx, false);
    let raf = null;
    t.addEventListener("scroll", () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = null; updateInfo(); });
    }, { passive: true });
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight"){ e.preventDefault(); goTo(currentIdx() + 1, true); }
      if (e.key === "ArrowLeft"){ e.preventDefault(); goTo(currentIdx() - 1, true); }
    });
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.id === "crPrev"){ goTo(currentIdx() - 1, true); return; }
    if (t.id === "crNext"){ goTo(currentIdx() + 1, true); return; }
    if (t.dataset.crGo){ goTo(Number(t.dataset.crGo), true); return; }
    if (t.dataset.crDiv){ state.carouselDiv = t.dataset.crDiv; state.carouselId = ""; A.render(); return; }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id !== "crSearch") return;
    state.carouselSearch = e.target.value;
    const msg = document.getElementById("crMsg");
    const arr = slides().map(s => D.competitors.find(r => r.id === s.dataset.crId)).filter(Boolean);
    if (!state.carouselSearch.trim()){ if (msg) msg.textContent = ""; return; }
    let i = findMatch(state.carouselSearch, arr);
    if (i < 0 && state.carouselDiv !== "ALL"){
      // busca en todas las categorías y cambia el filtro si hace falta
      const all = D.competitors;
      const j = findMatch(state.carouselSearch, all);
      if (j >= 0){
        state.carouselDiv = "ALL";
        state.carouselId = all[j].id;
        A.render();
        const inp = document.getElementById("crSearch");
        if (inp){ inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        const m2 = document.getElementById("crMsg"); if (m2) m2.textContent = "Mostrando a " + all[j].name;
        return;
      }
    }
    if (i >= 0){ goTo(i, true); if (msg) msg.textContent = "Mostrando a " + arr[i].name; }
    else if (msg) msg.textContent = "No se encontró ningún coleador con ese nombre.";
  });

  window.CDC_CAROUSEL = { render, afterRender, goTo, currentIdx };
})();
