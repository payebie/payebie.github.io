/* Portfolio Armand Ayebie : comportements de l'interface.
   JavaScript sans dépendance. Le site reste lisible sans JS :
   chaque fonction ne fait qu'améliorer un contenu déjà présent dans le HTML. */
(function () {
  "use strict";

  var root = document.documentElement;
  var EMAIL = "payebie1@gmail.com";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  /* 1. Thème clair / sombre --------------------------------------------- */
  var themeBtn = $("#theme");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  function isDark() {
    return root.dataset.theme ? root.dataset.theme === "dark" : darkQuery.matches;
  }
  function syncThemeButton() {
    if (themeBtn) themeBtn.setAttribute("aria-pressed", String(isDark()));
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) { /* navigation privée */ }
      syncThemeButton();
    });
    if (darkQuery.addEventListener) darkQuery.addEventListener("change", syncThemeButton);
    syncThemeButton();
  }

  /* 2. Menu mobile -------------------------------------------------------- */
  var menu = $("#menu");
  var menuBtn = $("#menu-btn");
  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  if (menu && menuBtn) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 960) setMenu(false); });
  }

  /* 3. Lien CV : si le PDF n'est pas encore publié, proposer de le demander par e-mail */
  var cvLinks = $$("[data-cv]");
  if (cvLinks.length && /^https?:$/.test(location.protocol) && window.fetch) {
    fetch(cvLinks[0].href, { method: "HEAD" }).then(function (r) {
      if (!r.ok) throw new Error("absent");
    }).catch(function () {
      cvLinks.forEach(function (a) {
        a.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Demande de CV");
        a.removeAttribute("download");
        var label = $("span", a) || a;
        label.textContent = label.textContent === "CV" ? "CV" : "Demander le CV";
      });
    });
  }

  /* 4. Section active dans la navigation (accueil) ------------------------ */
  var navLinks = menu ? $$("a", menu) : [];
  var onHome = !!$("#projets") && !!$(".hero");
  if (onHome && "IntersectionObserver" in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.hash.slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
        var link = byId[en.target.id];
        if (link) link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* 5. Filtres et recherche des projets ---------------------------------- */
  var grid = $("#grid");
  var chips = $$(".chip[data-filter]");
  var search = $("#q");
  var countEl = $("#count");
  var emptyEl = $("#empty");
  var state = { cat: "all", q: "" };
  var cards = grid ? $$(".pcard", grid).map(function (li) {
    return { el: li, cats: (li.dataset.cats || "").split(" "), text: norm(li.textContent + " " + (li.dataset.keywords || "")) };
  }) : [];

  function catLabel(cat) {
    var chip = chips.filter(function (c) { return c.dataset.filter === cat; })[0];
    return chip ? chip.textContent.trim() : "";
  }
  function applyFilters(updateUrl) {
    if (!grid) return;
    var tokens = norm(state.q).split(/\s+/).filter(Boolean);
    var shown = 0;
    cards.forEach(function (c) {
      var okCat = state.cat === "all" || c.cats.indexOf(state.cat) > -1;
      var okText = tokens.every(function (t) { return c.text.indexOf(t) > -1; });
      var ok = okCat && okText;
      c.el.hidden = !ok;
      if (ok) shown++;
    });
    chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.filter === state.cat)); });
    if (countEl) {
      var txt = shown + (shown > 1 ? " projets" : " projet");
      if (state.cat !== "all") txt += " en " + catLabel(state.cat);
      if (state.q) txt += " pour « " + state.q + " »";
      countEl.textContent = txt;
    }
    if (emptyEl) emptyEl.hidden = shown > 0;
    if (updateUrl && window.history && history.replaceState) {
      var params = new URLSearchParams(location.search);
      if (state.cat === "all") params.delete("cat"); else params.set("cat", state.cat);
      if (state.q) params.set("q", state.q); else params.delete("q");
      var qs = params.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    }
  }
  function setCategory(cat, scroll) {
    state.cat = chips.some(function (c) { return c.dataset.filter === cat; }) ? cat : "all";
    applyFilters(true);
    if (scroll) {
      var target = $("#projets");
      if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }
  if (grid) {
    var params = new URLSearchParams(location.search);
    if (params.get("cat")) state.cat = params.get("cat");
    if (params.get("q")) { state.q = params.get("q"); if (search) search.value = state.q; }
    chips.forEach(function (c) {
      c.addEventListener("click", function () { setCategory(c.dataset.filter, false); });
    });
    if (search) {
      search.addEventListener("input", function () { state.q = search.value.trim(); applyFilters(true); });
    }
    var reset = $("#reset");
    if (reset) reset.addEventListener("click", function () {
      state = { cat: "all", q: "" };
      if (search) search.value = "";
      applyFilters(true);
      if (search) search.focus();
    });
    setCategory(state.cat, false);
  }

  /* 6. Schéma de lignage : l'étape choisie et tout ce dont elle dépend ---- */
  var ln = $("#ln");
  if (ln) {
    var LAYERS = ["src", "bronze", "silver", "gold"];
    var nodes = $$(".ln-node", ln);
    var edges = $$(".ln-edge", ln);
    var fans = $$(".ln-fan path", ln);
    var panels = $$(".ln-detail");
    var active = null;

    function showPanel(id) {
      panels.forEach(function (p) { p.hidden = p.id !== "ln-d-" + (id || "default"); });
    }
    function setActive(id) {
      active = id === active ? null : id;
      var layerIdx = LAYERS.indexOf(active);
      var isUse = active && layerIdx === -1;
      var upto = isUse ? LAYERS.length - 1 : layerIdx;
      ln.classList.toggle("has-active", !!active);
      nodes.forEach(function (n) {
        var id2 = n.dataset.node;
        var li = LAYERS.indexOf(id2);
        var onPath = !!active && ((li > -1 && li <= upto) || id2 === active);
        n.classList.toggle("is-path", onPath);
        n.setAttribute("aria-pressed", String(id2 === active));
      });
      edges.forEach(function (e) {
        e.classList.toggle("is-path", !!active && LAYERS.indexOf(e.dataset.after) > -1 && LAYERS.indexOf(e.dataset.after) < upto);
      });
      fans.forEach(function (f) {
        f.classList.toggle("is-path", !!isUse && f.dataset.use === active);
      });
      showPanel(active);
    }
    nodes.forEach(function (n) {
      n.addEventListener("click", function () { setActive(n.dataset.node); });
    });
    $$(".ln-detail [data-filter]").forEach(function (b) {
      b.addEventListener("click", function () { setCategory(b.dataset.filter, true); });
    });
    showPanel(null);
  }

  /* 7. Sommaire actif (pages projet) : dernière section passée sous l'en-tête */
  var tocLinks = $$(".toc a");
  var caseSections = $$(".case section[id]");
  if (tocLinks.length && caseSections.length) {
    var tocList = $(".toc ol");
    var tocCurrent = null, ticking = false;
    function markToc() {
      ticking = false;
      var limit = 150, id = null;
      caseSections.forEach(function (s) { if (s.getBoundingClientRect().top <= limit) id = s.id; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        id = caseSections[caseSections.length - 1].id;
      }
      if (id === tocCurrent) return;
      tocCurrent = id;
      tocLinks.forEach(function (a) {
        var on = a.getAttribute("href") === "#" + id;
        a.classList.toggle("on", on);
        if (on) {
          a.setAttribute("aria-current", "true");
          if (tocList) tocList.scrollLeft = a.offsetLeft - 16;
        } else {
          a.removeAttribute("aria-current");
        }
      });
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(markToc); }
    }, { passive: true });
    markToc();
  }

  /* 8. Visionneuse d'images ---------------------------------------------- */
  var lb = $("#lb");
  var zooms = $$("a.zoom");
  if (lb && zooms.length && typeof lb.showModal === "function") {
    var img = $("img", lb), cap = $("p", lb), cur = 0;
    var multi = zooms.length > 1;
    $(".lb-prev", lb).hidden = !multi;
    $(".lb-next", lb).hidden = !multi;
    function show(i) {
      cur = (i + zooms.length) % zooms.length;
      var a = zooms[cur];
      img.src = a.getAttribute("href");
      img.alt = a.dataset.cap || "";
      cap.textContent = a.dataset.cap || "";
    }
    zooms.forEach(function (a, i) {
      a.addEventListener("click", function (e) { e.preventDefault(); show(i); lb.showModal(); });
    });
    $(".lb-close", lb).addEventListener("click", function () { lb.close(); });
    $(".lb-prev", lb).addEventListener("click", function () { show(cur - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(cur + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (!multi) return;
      if (e.key === "ArrowRight") show(cur + 1);
      if (e.key === "ArrowLeft") show(cur - 1);
    });
  }
})();
