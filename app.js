/* Пельц.design — общий скрипт страниц.
   Подключается как <script src="app.js" defer></script>.
   Страницы: index.html (главная), works.html (черновик блока «Работы»). */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- тема ----------
     Начальная тема уже выставлена маленьким inline-скриптом в <head>,
     чтобы не было вспышки. Здесь только иконки, aria и переключатель. */
  var THEME_KEY = "pelz-theme";
  var toggle = document.getElementById("themeToggle");
  var iconSun = document.getElementById("iconSun");
  var iconMoon = document.getElementById("iconMoon");

  function applyTheme(t) {
    root.dataset.theme = t;
    if (iconSun) iconSun.style.display = t === "dark" ? "" : "none";
    if (iconMoon) iconMoon.style.display = t === "light" ? "" : "none";
    if (toggle) {
      toggle.setAttribute("aria-label", t === "dark" ? "Включить светлую тему" : "Включить тёмную тему");
    }
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }

  applyTheme(root.dataset.theme === "light" ? "light" : "dark");
  if (toggle) {
    toggle.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  /* ---------- блоки страницы ----------
     Блок отключается атрибутом hidden на его <section data-block="…">.
     Пункт меню, ведущий на отключённый блок, убирается автоматически,
     а номера блоков пересчитывает CSS (см. styles.css, counter-reset). */
  document.querySelectorAll("[data-nav]").forEach(function (el) {
    var id = el.getAttribute("data-nav");
    var target = id ? document.getElementById(id) : null;
    if (!target || target.hidden) el.remove();
  });

  /* ---------- сезонные блоки ----------
     data-from / data-until в формате YYYY-MM-DD: блок скрывается вне периода.
     Атрибут hidden остаётся ручным выключателем и работает независимо. */
  var now = new Date();
  document.querySelectorAll("[data-from], [data-until]").forEach(function (el) {
    var from = el.getAttribute("data-from");
    var until = el.getAttribute("data-until");
    if (from && now < new Date(from + "T00:00:00")) el.hidden = true;
    if (until && now > new Date(until + "T23:59:59")) el.hidden = true;
  });

  /* ---------- прелоадер ---------- */
  function finishLoading() {
    var loader = document.getElementById("loader");
    if (loader) loader.classList.add("done");
    document.body.classList.add("loaded");
  }
  if (document.readyState === "complete") {
    setTimeout(finishLoading, reduceMotion ? 50 : 400);
  } else {
    window.addEventListener("load", function () {
      setTimeout(finishLoading, reduceMotion ? 50 : 400);
    });
  }

  /* ---------- шапка ---------- */
  var nav = document.getElementById("nav");
  if (nav) {
    window.addEventListener("scroll", function () {
      nav.classList.toggle("scrolled", window.scrollY > 40);
    }, { passive: true });
  }

  /* ---------- параллакс портрета в «О себе» ---------- */
  var about = document.getElementById("about");
  var aboutPhoto = about ? about.querySelector(".about-photo") : null;
  if (about && aboutPhoto && !reduceMotion) {
    var aboutTick = false;
    var paintAbout = function () {
      aboutTick = false;
      var rect = about.getBoundingClientRect();
      var center = rect.top + rect.height / 2;
      var half = (window.innerHeight + rect.height) / 2;
      var progress = Math.max(-1, Math.min(1, (window.innerHeight / 2 - center) / half));
      var shift = progress < 0 ? progress * 24 : progress * 56;
      aboutPhoto.style.setProperty("--about-shift", shift.toFixed(1) + "px");
    };
    var onAboutScroll = function () {
      if (!aboutTick) {
        aboutTick = true;
        requestAnimationFrame(paintAbout);
      }
    };
    window.addEventListener("scroll", onAboutScroll, { passive: true });
    window.addEventListener("resize", onAboutScroll);
    paintAbout();
  }

  /* ---------- полоса прогресса прокрутки ---------- */
  var scrollBar = document.getElementById("scrollBar");
  function paintScrollBar() {
    if (!scrollBar) return;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var value = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
    scrollBar.style.width = value + "%";
  }
  if (scrollBar) {
    paintScrollBar();
    window.addEventListener("scroll", paintScrollBar, { passive: true });
    window.addEventListener("resize", paintScrollBar);
    window.addEventListener("load", paintScrollBar);
  }

  /* ---------- плавные якоря на той же странице ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", id);
    });
  });

  /* ---------- мобильное меню ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobileMenu");
  if (burger && menu) {
    var toggleMenu = function (force) {
      var open = typeof force === "boolean" ? force : !menu.classList.contains("open");
      menu.classList.toggle("open", open);
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      menu.setAttribute("aria-hidden", !open);
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", function () { toggleMenu(); });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { toggleMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") toggleMenu(false);
    });
  }

  /* ---------- фон hero (только на главной) ---------- */
  var canvas = document.getElementById("hero-canvas");
  if (canvas) {
    var ctx = canvas.getContext("2d");
    var W, H, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mouse = { x: .5, y: .4, tx: .5, ty: .4 };

    var resize = function () {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    canvas.parentElement.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = (e.clientY - r.top) / r.height;
    });

    var blobs = [
      { c: "rgba(124,116,255,.16)", r: .55, sx: .00022, sy: .00017, px: 0,   py: 0 },
      { c: "rgba(168,85,247,.12)", r: .6,  sx: .00017, sy: .00023, px: 2.1, py: 1.3 },
      { c: "rgba(56,189,248,.08)", r: .5,  sx: .0002,  sy: .00015, px: 4.2, py: 3.1 }
    ];

    var paintFrame = function (t) {
      ctx.clearRect(0, 0, W, H);
      blobs.forEach(function (b, i) {
        var bx = W * (.5 + .32 * Math.cos(t * b.sx + b.px) * (i % 2 ? -1 : 1)) + (mouse.x - .5) * W * (.18 + .08 * i);
        var by = H * (.42 + .3 * Math.sin(t * b.sy + b.py)) + (mouse.y - .5) * H * (.18 + .08 * i);
        var rad = Math.max(W, H) * b.r;
        var g = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
        g.addColorStop(0, b.c); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(bx, by, rad, 0, Math.PI * 2); ctx.fill();
      });
    };

    if (!reduceMotion) {
      (function draw(t) {
        mouse.x += (mouse.tx - mouse.x) * .05;
        mouse.y += (mouse.ty - mouse.y) * .05;
        paintFrame(t);
        requestAnimationFrame(draw);
      })(0);
    } else {
      paintFrame(0);
    }
  }

  /* ---------- появление при прокрутке ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: .15, rootMargin: "0px 0px -40px 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- бегущая строка ---------- */
  var track = document.getElementById("mqTrack");
  if (track) track.innerHTML += track.innerHTML;

  /* ---------- форма ---------- */
  var form = document.getElementById("contactForm");
  var msg = document.getElementById("formMsg");
  if (form && msg) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        msg.textContent = "Пожалуйста, заполните все поля.";
        msg.classList.add("err");
        form.reportValidity();
        return;
      }
      msg.classList.remove("err");
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.style.opacity = ".6";
      msg.textContent = "Отправляем…";
      fetch("https://formspree.io/f/meaobjgd", {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: new FormData(form)
      }).then(function (r) {
        btn.disabled = false;
        btn.style.opacity = "";
        if (r.ok) {
          msg.textContent = "Заявка отправлена! Я свяжусь с вами в ближайшее время.";
          form.reset();
        } else {
          msg.classList.add("err");
          msg.textContent = "Что-то пошло не так. Напишите мне напрямую: pelzdesign@mail.ru";
        }
      }).catch(function () {
        btn.disabled = false;
        btn.style.opacity = "";
        msg.classList.add("err");
        msg.textContent = "Нет соединения. Напишите мне напрямую: pelzdesign@mail.ru";
      });
    });
  }

  /* ---------- год в подвале ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
