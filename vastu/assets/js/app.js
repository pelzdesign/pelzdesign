/* ============================================================
   Поведение страницы: шапка, меню, появление блоков,
   калькулятор, блоки по флагу, форма.
   ============================================================ */

(function () {
  "use strict";

  var CFG = window.VASTU || {};
  var BLOCKS = CFG.blocks || {};
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var BLOCK_NAMES = {
    marquee: "Бегущая строка",
    about: "О Татьяне",
    services: "Услуги и цены",
    process: "Как проходит",
    deliverables: "Что вы получаете",
    calculator: "Калькулятор",
    faq: "Вопросы",
    contact: "Запись"
  };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- toast ---------- */
  var toastEl = $("#toast");
  var toastTimer = null;
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3800);
  }

  /* ---------- шапка ---------- */
  var nav = $("#nav");
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- мобильное меню ---------- */
  var burger = $("#burger");
  var menu = $("#menu");
  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = !menu.classList.contains("open");
      menu.classList.toggle("open", open);
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      document.body.style.overflow = open ? "hidden" : "";
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- появление блоков ---------- */
  function initReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var targets = $$(".sec-head, .lead, .about-card, .tier, .service-card, .start-card, .mini, .ritual, .step, .checks, .calc, .faq__item, .deliver__media, .support-line, .note");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

    targets.forEach(function (el, i) {
      if (el.closest("[hidden]")) return;
      el.classList.add("reveal");
      el.style.transitionDelay = Math.min(i % 4, 3) * 50 + "ms";
      io.observe(el);
    });
  }

  /* ---------- калькулятор ---------- */
  var calc = { service: "express", object: "flat", rooms: "small", floors: 1 };

  var PRICES = {
    express: { flat: { studio: 3380, small: 3380, large: 3980 }, house: { 1: 6980, 2: 8480, 3: null } },
    consult: { flat: { studio: 14880, small: 16880, large: 18880 } }
  };
  var EXTRA = { express: 2980, consult: 9980 };

  function money(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  }

  function roomsLabel() {
    if (calc.rooms === "studio") return "квартиры-студии";
    if (calc.rooms === "small") return "1–2-комнатной квартиры";
    return "3-комнатной квартиры и больше";
  }

  function floorWord(f) {
    return f === 1 ? "этаж" : "этажа";
  }

  function extraLabel(f) {
    if (f === 2) return "второй этаж";
    if (f === 3) return "второй и третий этажи";
    return "";
  }

  function calcResult() {
    var s = calc.service, o = calc.object, f = calc.floors;
    var price, text;

    if (o === "house") {
      if (s === "express") {
        price = PRICES.express.house[f];
        text = "Экспресс-разбор дома с участком, " + f + " " + floorWord(f);
        if (!price) {
          text = "Экспресс-разбор дома с участком, 3 этажа и более";
          return { price: null, text: text, note: "Стоимость дома на три этажа и больше уточним после брифа." };
        }
        return { price: price, text: text, note: "" };
      }
      price = 21990 + (f - 1) * EXTRA.consult;
      text = "Полноценная консультация для дома с участком, " + f + " " + floorWord(f);
      if (f > 1) {
        text += ". Включая " + extraLabel(f) + " — " + money((f - 1) * EXTRA.consult) + " ₽";
      }
      return { price: price, text: text, note: "" };
    }

    var base = PRICES[s].flat[calc.rooms];
    price = base + (f - 1) * EXTRA[s];
    text = (s === "express" ? "Экспресс-разбор " : "Полноценная консультация для ") + roomsLabel() + ", " + f + " " + floorWord(f);
    if (f > 1) {
      text += ". Включая " + extraLabel(f) + " — " + money((f - 1) * EXTRA[s]) + " ₽";
    }
    return { price: price, text: text, note: "" };
  }

  function updateCalc() {
    var textEl = $("#calc-result-text");
    var priceEl = $("#calc-result-price");
    var ruble = priceEl ? priceEl.parentNode.querySelector("i") : null;
    var cta = $("#calc-cta");
    if (!textEl || !priceEl) return;

    var res = calcResult();
    textEl.textContent = res.text + (res.note ? ". " + res.note : "");
    if (res.price) {
      priceEl.textContent = money(res.price);
      if (ruble) ruble.hidden = false;
    } else {
      priceEl.textContent = "по запросу";
      if (ruble) ruble.hidden = true;
    }

    var fields = {
      "field-service": calc.service,
      "field-object": calc.object,
      "field-rooms": calc.rooms,
      "field-floors": calc.floors,
      "field-price": res.price ? res.price : ""
    };
    Object.keys(fields).forEach(function (id) {
      var input = document.getElementById(id);
      if (input) input.value = fields[id];
    });

    if (cta) {
      cta.dataset.summary = res.text + (res.price ? " — " + money(res.price) + " ₽" : "");
    }
  }

  function selectSeg(name, value) {
    var seg = document.querySelector('[data-seg="' + name + '"]');
    if (!seg) return;
    var btn = seg.querySelector('.seg__btn[data-value="' + value + '"]');
    if (!btn) return;
    $$(".seg__btn", seg).forEach(function (b) { b.classList.remove("is-on"); });
    btn.classList.add("is-on");
    calc[name] = (name === "floors") ? parseInt(value, 10) : value;

    if (name === "object") {
      var roomsField = document.querySelector('[data-field="rooms"]');
      if (roomsField) roomsField.hidden = (value === "house");
    }
    updateCalc();
  }

  function initCalc() {
    var root = $("#calc");
    if (!root) return;

    $$("[data-seg]", root).forEach(function (seg) {
      var key = seg.getAttribute("data-seg");
      seg.addEventListener("click", function (e) {
        var btn = e.target.closest(".seg__btn");
        if (!btn) return;
        selectSeg(key, btn.getAttribute("data-value"));
      });
    });

    $$("[data-calc]").forEach(function (link) {
      link.addEventListener("click", function () {
        selectSeg("service", link.getAttribute("data-calc"));
      });
    });

    var cta = $("#calc-cta");
    if (cta) {
      cta.addEventListener("click", function () {
        var message = $('textarea[name="message"]');
        if (message && cta.dataset.summary) {
          message.value = "Интересует " + cta.dataset.summary + ". Подскажите, что нужно для старта.";
        }
      });
    }

    updateCalc();
  }

  /* ---------- блоки по флагу ---------- */
  function blockEl(id) {
    return document.querySelector('[data-block="' + id + '"]');
  }

  function applyBlock(id, on) {
    var el = blockEl(id);
    if (!el) return;
    el.hidden = !on;
    $$('[data-nav="' + id + '"]').forEach(function (link) {
      link.hidden = !on;
    });
    if (on) {
      $$(".reveal", el).forEach(function (n) { n.classList.remove("in"); });
      setTimeout(function () {
        $$(".reveal", el).forEach(function (n) { n.classList.add("in"); });
      }, 60);
    }
  }

  function initBlocks() {
    Object.keys(BLOCKS).forEach(function (id) {
      if (BLOCKS[id] === false) {
        var el = blockEl(id);
        if (el) el.hidden = true;
        $$('[data-nav="' + id + '"]').forEach(function (link) { link.hidden = true; });
      }
    });
  }

  /* ---------- панель блоков ---------- */
  function initDevPanel() {
    if (!CFG.devPanel) return;
    var toggle = $("#dev-toggle");
    var panel = $("#dev-panel");
    var list = $("#dev-list");
    if (!toggle || !panel || !list) return;

    // панель видна локально или по ?dev=1; на публичной версии скрыта
    var isLocal = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var forced = /[?&]dev\b/.test(location.search);
    if (!isLocal && !forced) {
      toggle.hidden = true;
      panel.hidden = true;
      return;
    }

    toggle.addEventListener("click", function () {
      panel.hidden = !panel.hidden;
    });

    Object.keys(BLOCK_NAMES).forEach(function (id) {
      var el = blockEl(id);
      if (!el) return;
      var label = document.createElement("label");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !el.hidden;
      input.addEventListener("change", function () {
        applyBlock(id, input.checked);
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(BLOCK_NAMES[id]));
      list.appendChild(label);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") panel.hidden = true;
    });
  }

  /* ---------- покупка ---------- */
  function initBuy() {
    $$("[data-buy]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        var kind = btn.getAttribute("data-buy");
        var name = kind === "map" ? "васту-карту" : "доступ в Телеграм-канал";
        var url = (CFG.payments || {})[kind];

        if (url) {
          window.open(url, "_blank", "noopener");
          return;
        }

        e.preventDefault();
        var message = $('textarea[name="message"]');
        if (message) {
          message.value = "Хочу купить " + name + ". Подскажите, как оплатить и что нужно прислать.";
        }
        toast("Оплата ещё не подключена — оставил заявку в форме.");
        var contact = $("#contact");
        if (contact) contact.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });
  }

  /* ---------- фон первого экрана ---------- */
  function initHeroBackground() {
    if (!CFG.heroBackground) return;
    var hero = $(".hero");
    if (!hero) return;
    var url = new URL(CFG.heroBackground, document.baseURI).href;
    hero.style.setProperty("--hero-bg", "url(\"" + url + "\")");
    hero.classList.add("has-bg");

    // на мобильном фон показывается framed-картинкой под текстом
    var img = hero.querySelector(".hero__media img");
    if (img) img.src = url;
  }

  /* ---------- ссылки на контакты ---------- */
  function initContacts() {
    var c = CFG.contacts || {};
    if (c.telegram) {
      var tg = $('[data-contact="telegram"]');
      if (tg) tg.href = c.telegram;
    }
    if (c.max) {
      var max = $('[data-contact="max"]');
      if (max) max.href = c.max;
    }
  }

  /* ---------- форма ---------- */
  function initForm() {
    var form = $("#form");
    if (!form) return;
    var status = $("#form-status");

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = form.elements.name;
      var contact = form.elements.contact;
      var consent = form.elements.consent;

      function fail(el, message) {
        status.textContent = message;
        status.classList.add("err");
        if (el) el.focus({ preventScroll: false });
      }

      status.classList.remove("err");

      if (!name.value.trim()) return fail(name, "Напишите, как к вам обращаться.");
      if (!contact.value.trim()) return fail(contact, "Оставьте Telegram, Max или телефон для ответа.");
      if (!consent.checked) return fail(null, "Нужно согласие на обработку данных.");

      var data = {
        name: name.value.trim(),
        contact: contact.value.trim(),
        object: form.elements.object.value,
        message: form.elements.message.value.trim(),
        calc_service: form.elements.calc_service.value,
        calc_object: form.elements.calc_object.value,
        calc_rooms: form.elements.calc_rooms.value,
        calc_floors: form.elements.calc_floors.value,
        calc_price: form.elements.calc_price.value
      };

      if (CFG.formEndpoint) {
        status.textContent = "Отправляю…";
        fetch(CFG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(data)
        }).then(function (r) {
          if (!r.ok) throw new Error("fail");
          status.textContent = "Заявка отправлена. Отвечу в течение дня.";
          form.reset();
          updateCalc();
        }).catch(function () {
          status.textContent = "Не удалось отправить. Напишите в VK или Telegram.";
          status.classList.add("err");
        });
        return;
      }

      status.textContent = "Готово — в демо-версии заявка не уходит.";
      toast("Демо: заявка не отправлена. В рабочей версии уйдёт по почте.");
      form.reset();
      updateCalc();
    });
  }

  /* ---------- аккордеон ---------- */
  function initAccordions() {
    var faq = $$(".faq__item");
    faq.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        faq.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  }

  /* ---------- запуск ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initBlocks();
    initDevPanel();
    initCalc();
    initBuy();
    initHeroBackground();
    initContacts();
    initForm();
    initAccordions();
    initReveal();
    requestAnimationFrame(function () {
      document.body.classList.add("loaded");
    });
  });

  window.addEventListener("load", function () {
    document.body.classList.add("loaded");
  });
})();
