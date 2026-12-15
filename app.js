/* Portfolio Armand Ayebie : comportements de l'interface (identité d'origine).
   JavaScript sans dépendance ; le contenu reste lisible sans JS. */
(function () {
"use strict";
var R = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
var EN = (R.lang || "").slice(0, 2) === "en";
function $(s, c) { return (c || document).querySelector(s); }
function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }

/* thème */
var tb = $("#theme"), dq = matchMedia("(prefers-color-scheme: dark)");
function isDark() { return R.dataset.theme ? R.dataset.theme === "dark" : dq.matches; }
function syncTheme() { if (tb) tb.setAttribute("aria-pressed", String(isDark())); }
if (tb) {
  tb.onclick = function () { var n = isDark() ? "light" : "dark"; R.dataset.theme = n; try { localStorage.setItem("theme", n); } catch (e) {} syncTheme(); };
  syncTheme();
}

/* menu mobile */
var menu = $("#menu"), mb = $("#menu-btn");
function setMenu(open) { if (!menu || !mb) return; menu.classList.toggle("open", open); mb.setAttribute("aria-expanded", String(open)); }
if (menu && mb) {
  mb.onclick = function () { setMenu(mb.getAttribute("aria-expanded") !== "true"); };
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mb.getAttribute("aria-expanded") === "true") { setMenu(false); mb.focus(); } });
  addEventListener("resize", function () { if (innerWidth > 980) setMenu(false); });
}

/* section active dans la navigation (accueil) */
if (menu && $(".hero") && "IntersectionObserver" in window) {
  var byId = {};
  $$("a[href*='#']", menu).forEach(function (a) { byId[a.hash.slice(1)] = a; });
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      $$("a", menu).forEach(function (a) { a.removeAttribute("aria-current"); });
      if (byId[x.target.id]) byId[x.target.id].setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
}

/* filtres et recherche des projets, filtre conservé dans l'URL */
var grid = $("#grid"), chips = $$(".chip[data-filter]"), q = $("#q"), countEl = $("#count"), empty = $("#empty");
var state = { cat: "all", q: "" };
var cards = grid ? $$(".card", grid).map(function (c) {
  return { el: c, cats: (c.dataset.cats || "").split(" "), text: norm(c.textContent + " " + (c.dataset.keywords || "")) };
}) : [];
function label(cat) { var c = chips.filter(function (x) { return x.dataset.filter === cat; })[0]; return c ? c.textContent.trim() : ""; }
function run(updateUrl) {
  if (!grid) return;
  var tokens = norm(state.q).split(/\s+/).filter(Boolean), n = 0;
  cards.forEach(function (c) {
    var ok = (state.cat === "all" || c.cats.indexOf(state.cat) > -1) && tokens.every(function (t) { return c.text.indexOf(t) > -1; });
    c.el.hidden = !ok;
    if (ok) { n++; c.el.classList.add("in"); }
  });
  chips.forEach(function (c) { var on = c.dataset.filter === state.cat; c.classList.toggle("on", on); c.setAttribute("aria-pressed", String(on)); });
  if (countEl) {
    var t = EN ? n + (n === 1 ? " project" : " projects") : n + (n > 1 ? " projets" : " projet");
    if (state.cat !== "all") t += (EN ? " in " : " en ") + label(state.cat);
    if (state.q) t += EN ? " for “" + state.q + "”" : " pour « " + state.q + " »";
    countEl.textContent = t;
  }
  if (empty) empty.hidden = n > 0;
  if (updateUrl && history.replaceState) {
    var p = new URLSearchParams(location.search);
    if (state.cat === "all") p.delete("cat"); else p.set("cat", state.cat);
    if (state.q) p.set("q", state.q); else p.delete("q");
    var s = p.toString();
    history.replaceState(null, "", location.pathname + (s ? "?" + s : "") + location.hash);
  }
}
function setCat(cat, scroll) {
  state.cat = chips.some(function (c) { return c.dataset.filter === cat; }) ? cat : "all";
  run(true);
  if (scroll) { var t = $("#projets"); if (t) t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }
}
if (grid) {
  var params = new URLSearchParams(location.search);
  if (params.get("cat")) state.cat = params.get("cat");
  if (params.get("q")) { state.q = params.get("q"); if (q) q.value = state.q; }
  chips.forEach(function (c) { c.onclick = function () { setCat(c.dataset.filter, false); }; });
  if (q) q.oninput = function () { state.q = q.value.trim(); run(true); };
  var reset = $("#reset");
  if (reset) reset.onclick = function () { state = { cat: "all", q: "" }; if (q) { q.value = ""; q.focus(); } run(true); };
  setCat(state.cat, false);
}

/* lignage : l'étape choisie et tout ce dont elle dépend */
var ln = $("#ln");
if (ln) {
  var LAYERS = ["src", "bronze", "silver", "gold"], nodes = $$(".ln-node", ln), edges = $$(".ln-edge", ln),
      fans = $$(".ln-fan path", ln), panels = $$(".ln-detail"), active = null;
  var show = function (id) { panels.forEach(function (p) { p.hidden = p.id !== "ln-d-" + (id || "default"); }); };
  var pick = function (id) {
    active = id === active ? null : id;
    var li = LAYERS.indexOf(active), isUse = active && li === -1, upto = isUse ? LAYERS.length - 1 : li;
    ln.classList.toggle("has-active", !!active);
    nodes.forEach(function (n) {
      var k = LAYERS.indexOf(n.dataset.node);
      n.classList.toggle("is-path", !!active && ((k > -1 && k <= upto) || n.dataset.node === active));
      n.setAttribute("aria-pressed", String(n.dataset.node === active));
    });
    edges.forEach(function (e) { var k = LAYERS.indexOf(e.dataset.after); e.classList.toggle("is-path", !!active && k > -1 && k < upto); });
    fans.forEach(function (f) { f.classList.toggle("is-path", !!isUse && f.dataset.use === active); });
    show(active);
  };
  nodes.forEach(function (n) { n.onclick = function () { pick(n.dataset.node); }; });
  $$(".ln-detail [data-filter]").forEach(function (b) { b.onclick = function () { setCat(b.dataset.filter, true); }; });
  show(null);
}

/* compteurs : anime chaque nombre du texte, puis remet le texte exact */
/* nombres à la française (933 325 ; 0,911) ou à l'anglaise (933,325 ; 0.911) selon la langue de la page */
var DEC = EN ? "." : ",", GRP = EN ? "," : " ";
var NUM = EN ? /\d(?:\d|,(?=\d{3}))*(?:\.\d+)?/g : /\d[\d\s\u00a0\u202f]*(?:,\d+)?/g;
var GRP_RE = EN ? /,/g : /[\s\u00a0\u202f]/g;
function count(el) {
  var orig = el.textContent; if (!/^[-+]?\d/.test(orig.trim())) return;
  var vals = (orig.match(NUM) || []).map(function (m) {
    var t = m.trim(); return { v: parseFloat(t.replace(GRP_RE, "").replace(DEC, ".")), dec: (t.split(DEC)[1] || "").length, sp: EN ? /,\d/.test(t) : /[\s\u00a0\u202f]\d/.test(t) };
  });
  var t0 = null, D = 1100;
  function fmt(x, o) { var s = x.toFixed(o.dec).replace(".", DEC); if (o.sp) { var p = s.split(DEC); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, GRP === " " ? "\u202f" : GRP); s = p.join(DEC); } return s; }
  function st(t) {
    if (!t0) t0 = t; var k = Math.min((t - t0) / D, 1), e = 1 - Math.pow(1 - k, 3), i = 0;
    el.textContent = orig.replace(NUM, function (m) { var o = vals[i++]; var sp = m.match(/[\s  ]+$/); return fmt(o.v * e, o) + (sp ? sp[0] : ""); });
    if (k < 1) requestAnimationFrame(st); else el.textContent = orig;
  }
  requestAnimationFrame(st);
}

/* apparitions au défilement */
var targets = $$(".rv"), nums = $$(".num");
if (!reduce && "IntersectionObserver" in window) {
  var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
  targets.forEach(function (t, i) { t.style.setProperty("--i", i % 6); io.observe(t); });
  var io2 = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { count(x.target); io2.unobserve(x.target); } }); }, { threshold: .6 });
  nums.forEach(function (n) { io2.observe(n); });
} else { targets.forEach(function (t) { t.classList.add("in"); }); }

/* sommaire actif : dernière section passée sous l'en-tête */
var toc = $$(".toc a"), secs = $$(".detail section[id]");
if (toc.length && secs.length) {
  var cur = null, tick = false, bar = $(".toc");
  var mark = function () {
    tick = false; var id = null;
    secs.forEach(function (s) { if (s.getBoundingClientRect().top <= 170) id = s.id; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = secs[secs.length - 1].id;
    if (id === cur) return; cur = id;
    toc.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id; a.classList.toggle("on", on);
      if (on) { a.setAttribute("aria-current", "true"); if (bar) bar.scrollLeft = a.offsetLeft - 16; } else a.removeAttribute("aria-current");
    });
  };
  addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(mark); } }, { passive: true });
  mark();
}

/* animation du hero : figée si l'utilisateur limite les animations */
var sv = $(".pipe"); if (sv && sv.pauseAnimations && reduce) { sv.pauseAnimations(); sv.setCurrentTime(3.2); }

/* visionneuse d'images */
var lb = $("#lb"), zs = $$(".zoom"), at = 0;
function view(i) { at = (i + zs.length) % zs.length; var a = zs[at]; $("img", lb).src = a.getAttribute("href"); $("img", lb).alt = a.dataset.cap; $("p", lb).textContent = a.dataset.cap; $(".lbn", lb).hidden = zs.length < 2; }
if (lb && zs.length && lb.showModal) {
  zs.forEach(function (a, i) { a.onclick = function (ev) { ev.preventDefault(); view(i); lb.showModal(); }; });
  $(".lbx", lb).onclick = function () { lb.close(); };
  $(".lbp", lb).onclick = function () { view(at - 1); };
  $(".lbnx", lb).onclick = function () { view(at + 1); };
  lb.addEventListener("click", function (ev) { if (ev.target === lb) lb.close(); });
  lb.addEventListener("keydown", function (ev) { if (ev.key === "ArrowRight") view(at + 1); if (ev.key === "ArrowLeft") view(at - 1); });
}
})();
