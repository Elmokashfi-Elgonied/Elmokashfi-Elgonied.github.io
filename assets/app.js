/* ============================================================
   المكاشفي الجنيد — site behaviour
   Language (AR/EN), theme, mobile menu, reveal, projects
   ============================================================ */
(function () {
  "use strict";

  var root = document.documentElement;
  var LANG_KEY = "mk-lang";
  var THEME_KEY = "mk-theme";
  var lang = "ar";

  /* ---------- theme ---------- */
  function stored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function store(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  var savedTheme = stored(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
    root.setAttribute("data-theme", "light");
  } else {
    root.setAttribute("data-theme", "dark");
  }

  var themeBtn = document.getElementById("themeBtn");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      store(THEME_KEY, next);
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", next === "light" ? "#f7f5ef" : "#0a0f1e");
    });
  }

  /* ---------- language ---------- */
  var langBtn = document.getElementById("langBtn");
  var langLabel = langBtn ? langBtn.querySelector(".lang-label") : null;

  function applyStaticText(next) {
    var nodes = document.querySelectorAll("[data-ar]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var value = el.getAttribute("data-" + next);
      if (value !== null) el.textContent = value;
    }
  }

  function setLang(next, persist) {
    lang = next === "en" ? "en" : "ar";
    root.setAttribute("lang", lang);
    root.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    applyStaticText(lang);
    if (langLabel) langLabel.textContent = lang === "ar" ? "EN" : "ع";
    if (langBtn) langBtn.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل إلى العربية");
    if (persist) store(LANG_KEY, lang);
    renderProjects();
    var active = document.querySelector(".nav a.is-active");
    if (active) active.style.setProperty("--origin", lang === "ar" ? "right" : "left");
  }

  if (langBtn) {
    langBtn.addEventListener("click", function () {
      setLang(lang === "ar" ? "en" : "ar", true);
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var nav = document.querySelector(".nav");
  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 860) closeMenu();
    });
  }

  /* ---------- header state + scroll progress ---------- */
  var topbar = document.getElementById("topbar");
  var progress = document.getElementById("scrollProgress");
  function onScroll() {
    if (!topbar) return;
    topbar.classList.toggle("stuck", window.scrollY > 8);
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var observer = null;
  if ("IntersectionObserver" in window && !reduceMotion) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  }
  function watchReveals() {
    var nodes = document.querySelectorAll(".reveal:not(.in)");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!observer) { el.classList.add("in"); continue; }
      el.style.transitionDelay = Math.min(i, 6) * 70 + "ms";
      observer.observe(el);
    }
  }

  /* ---------- projects ---------- */
  var grid = document.getElementById("projectGrid");
  var projects = null;
  var ARROWS =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function text(node, value) {
    if (value) node.textContent = value;
    return node;
  }

  var APP_MOCK =
    '<div class="mock-stage">' +
      '<div class="mock-phone">' +
        '<span class="mp-bar"></span>' +
        '<div class="mp-head">' +
          '<span class="mp-logo"></span>' +
          '<span class="mp-title" data-ar="Elkshif eFootbool" data-en="Elkshif eFootbool">Elkshif eFootbool</span>' +
        '</div>' +
        '<div class="mp-hero">' +
          '<b data-ar="بطولة الأندية" data-en="Clubs cup">بطولة الأندية</b>' +
          '<span data-ar="الجولة الأولى · ٨ مباريات" data-en="Round one · 8 matches">الجولة الأولى · ٨ مباريات</span>' +
        '</div>' +
        '<div class="mp-row"><i></i><span data-ar="مباراة ١" data-en="Match 1">مباراة ١</span><em>3 : 2</em></div>' +
        '<div class="mp-row"><i></i><span data-ar="مباراة ٢" data-en="Match 2">مباراة ٢</span><em>1 : 1</em></div>' +
        '<div class="mp-row"><i></i><span data-ar="مباراة ٣" data-en="Match 3">مباراة ٣</span><em>4 : 0</em></div>' +
        '<div class="mp-row"><i></i><span data-ar="مباراة ٤" data-en="Match 4">مباراة ٤</span><em>2 : 2</em></div>' +
        '<div class="mp-vote"><b data-ar="تصويت: أفضل لاعب" data-en="Vote: best player">تصويت: أفضل لاعب</b><i></i></div>' +
        '<div class="mp-nav"><i class="on"></i><i></i><i></i><i></i><i></i></div>' +
      '</div>' +
    '</div>';

  function renderProjects() {
    if (!grid || !projects) return;
    grid.innerHTML = "";
    projects.forEach(function (project, index) {
      var card = el("article", "project-card reveal" + (project.featured ? " featured" : "") + (project.url ? "" : " is-static"));
      var title = project.title[lang] || project.title.ar;

      var shot = el("div", "project-shot");
      if (project.preview === "efootbool") {
        shot.classList.add("has-mock");
        shot.insertAdjacentHTML("beforeend", APP_MOCK);
        applyStaticText(lang);
      } else if (project.image) {
        var img = el("img");
        img.src = project.image;
        img.alt = title;
        img.loading = index === 0 ? "eager" : "lazy";
        img.decoding = "async";
        img.addEventListener("error", function () {
          shot.classList.add("empty");
          shot.innerHTML = "";
          var ph = el("span", "ph");
          ph.textContent = (project.id || "").slice(0, 2).toUpperCase();
          shot.appendChild(ph);
        });
        shot.appendChild(img);
      } else {
        shot.classList.add("empty");
        var ph2 = el("span", "ph");
        ph2.textContent = (project.id || "").slice(0, 2).toUpperCase();
        shot.appendChild(ph2);
      }
      if (project.note && !project.preview) {
        var badge = el("span", "shot-note" + (project.dev ? " dev" : ""));
        badge.textContent = project.note[lang] || project.note.ar;
        shot.appendChild(badge);
      }

      var body = el("div", "project-body");
      var top = el("div", "project-top");
      top.appendChild(text(el("h3"), title));
      top.appendChild(text(el("span", "project-idx"), String(index + 1).padStart(2, "0")));
      body.appendChild(top);

      if (project.kicker) {
        var kicker = text(el("p", "project-kicker" + (project.dev ? " is-dev" : "")), project.kicker[lang] || project.kicker.ar);
        body.appendChild(kicker);
      }
      body.appendChild(text(el("p", "project-desc"), project.desc[lang] || project.desc.ar));

      if (project.tags && project.tags.length) {
        var tags = el("ul", "project-tags");
        project.tags.forEach(function (tag) { tags.appendChild(text(el("li"), tag)); });
        body.appendChild(tags);
      }

      if (project.url) {
        var link = el("a", "project-link");
        link.href = project.url;
        link.target = "_blank";
        link.rel = "noopener";
        var label = project.link ? (project.link[lang] || project.link.ar) : (lang === "ar" ? "زيارة الموقع" : "Visit the site");
        link.appendChild(text(el("span"), label));
        link.insertAdjacentHTML("beforeend", ARROWS);
        body.appendChild(link);
      } else if (project.note && !project.dev) {
        var note = el("p", "project-note");
        note.textContent = project.note[lang] || project.note.ar;
        body.appendChild(note);
      }

      card.appendChild(shot);
      card.appendChild(body);
      grid.appendChild(card);
    });
    watchReveals();
  }

  function loadProjects() {
    if (!grid) return;
    fetch("assets/projects.json", { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("projects.json " + response.status);
        return response.json();
      })
      .then(function (data) {
        projects = (data && data.projects) || [];
        renderProjects();
      })
      .catch(function (error) {
        grid.innerHTML = "";
        var fallback = el("p", "project-desc");
        fallback.textContent = lang === "ar"
          ? "ما قدرنا نحمّل المشاريع. جرّب تحديث الصفحة."
          : "Could not load the projects. Try refreshing the page.";
        grid.appendChild(fallback);
        if (window.console) console.warn(error);
      });
  }

  /* ---------- boot ---------- */
  var savedLang = stored(LANG_KEY);
  setLang(savedLang === "en" ? "en" : "ar", false);
  loadProjects();
  watchReveals();

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* active nav link */
  var sections = document.querySelectorAll("main section[id]");
  var navLinks = document.querySelectorAll(".nav a");
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (section) { navObserver.observe(section); });
  }
})();
