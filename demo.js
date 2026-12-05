/* Пельц.design — интерактивный демо-сценарий «бот вместо первого звонка».
   Полностью фронтовый симулятор: без бэкенда, заявок и внешних сервисов.
   Ответы не отправляются — по кнопке «Оставить контакт» они подставляются
   в сообщение обычной формы на этой же странице. */
(function () {
  "use strict";

  var messages = document.getElementById("demoMessages");
  var options = document.getElementById("demoOptions");
  if (!messages || !options) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = {};

  var TYPES = [
    { label: "Каркасные сооружения и ангары", value: "frame" },
    { label: "Лестницы, площадки, ограждения", value: "stairs" },
    { label: "Нестандартные детали по чертежам", value: "custom" },
    { label: "Пока не знаю — нужна консультация", value: "unknown" }
  ];
  var DRAWINGS = [
    { label: "Да, PDF/DWG", value: "yes" },
    { label: "Частично", value: "partial" },
    { label: "Нет, нужна помощь инженера", value: "no" }
  ];
  var BUDGETS = [
    { label: "До 500 000 ₽", value: "low" },
    { label: "500 000 – 2 000 000 ₽", value: "mid" },
    { label: "Свыше 2 000 000 ₽", value: "high" },
    { label: "Пока не определён", value: "unknown" }
  ];
  var TERMS = {
    frame: "14–21 день",
    stairs: "7–12 дней",
    custom: "10–14 дней"
  };

  function pause(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, reduceMotion ? 40 : ms); });
  }

  function scrollChat() {
    messages.scrollTop = messages.scrollHeight;
  }

  function addMessage(text, kind) {
    var el = document.createElement("div");
    el.className = "demo-msg is-" + kind;
    el.textContent = text;
    messages.appendChild(el);
    scrollChat();
    return el;
  }

  function addTyping() {
    var el = document.createElement("div");
    el.className = "demo-msg is-bot is-typing";
    el.setAttribute("aria-label", "Бот печатает");
    el.innerHTML = "<span></span><span></span><span></span>";
    messages.appendChild(el);
    scrollChat();
    return el;
  }

  function disableOptions(except) {
    options.querySelectorAll("button").forEach(function (b) {
      if (b !== except) b.disabled = true;
    });
  }

  function renderOptions(list, handler) {
    options.innerHTML = "";
    list.forEach(function (item) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "demo-option" + (item.primary ? " is-primary" : "") + (item.quiet ? " is-quiet" : "");
      b.textContent = item.label;
      b.addEventListener("click", function () {
        disableOptions(b);
        handler(item);
      });
      options.appendChild(b);
    });
  }

  function focusFirstOption() {
    var first = options.querySelector("button");
    if (first) first.focus({ preventScroll: true });
  }

  async function reply(text, next) {
    var typing = addTyping();
    await pause(650);
    typing.remove();
    addMessage(text, "bot");
    if (next) next();
    focusFirstOption();
  }

  function resultText() {
    var head = TERMS[state.type]
      ? "Спасибо! Предварительный срок изготовления: " + TERMS[state.type] + "."
      : "Спасибо! Для такой задачи точный срок инженер назовёт после короткого уточнения.";
    var docs = state.drawings === "yes"
      ? "Точную смету подготовит инженер после проверки чертежей."
      : "Инженер поможет с расчётом — чертежи не обязательны.";
    return head + " " + docs + " Оставьте контакт — передам ему ваш бриф.";
  }

  function goToForm() {
    var message = document.getElementById("fMsg");
    if (message && !message.value.trim()) {
      message.value =
        "Демо-бот: нужен расчёт металлоконструкций.\n" +
        "Тип: " + state.typeLabel + ".\n" +
        "Чертежи: " + state.drawingsLabel + ".\n" +
        "Бюджет: " + state.budgetLabel + ".";
      message.dispatchEvent(new Event("input", { bubbles: true }));
    }
    addMessage("Бриф собран — форма ниже уже заполнена.", "system");
    var contact = document.getElementById("contact");
    if (contact) contact.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    var name = document.getElementById("fName");
    if (name) setTimeout(function () { name.focus({ preventScroll: true }); }, reduceMotion ? 0 : 450);
  }

  function chooseType(item) {
    state.type = item.value;
    state.typeLabel = item.label;
    addMessage(item.label, "user");
    reply("Принято. Есть чертежи или ТЗ?", function () {
      renderOptions(DRAWINGS, chooseDrawings);
    });
  }

  function chooseDrawings(item) {
    state.drawings = item.value;
    state.drawingsLabel = item.label;
    addMessage(item.label, "user");
    reply("Ориентировочный объём или бюджет — чтобы дать реалистичную вилку.", function () {
      renderOptions(BUDGETS, chooseBudget);
    });
  }

  function chooseBudget(item) {
    state.budget = item.value;
    state.budgetLabel = item.label;
    addMessage(item.label, "user");
    var status = addMessage("⏳ Анализирую параметры…", "system");
    setTimeout(function () {
      status.remove();
      addMessage(resultText(), "bot");
      renderOptions([
        { label: "Оставить контакт", value: "lead", primary: true },
        { label: "Пройти заново", value: "restart", quiet: true }
      ], function (choice) {
        if (choice.value === "restart") start();
        else goToForm();
      });
      focusFirstOption();
    }, reduceMotion ? 150 : 900);
  }

  function start() {
    state = {};
    messages.innerHTML = "";
    options.innerHTML = "";
    addMessage("Здравствуйте! Помогу собрать данные для расчёта металлоконструкций. Что нужно изготовить?", "bot");
    addMessage("Это демо: 4 шага, меньше минуты. Ответы никуда не отправляются.", "system");
    renderOptions(TYPES, chooseType);
  }

  var generic = document.querySelector("[data-demo-generic]");
  if (generic) {
    generic.addEventListener("click", function () {
      var message = document.getElementById("fMsg");
      if (message && !message.value.trim()) {
        message.value = "Интересует бот для приёма заявок — хочу обсудить сценарий под свой бизнес.";
      }
    });
  }

  start();
})();
