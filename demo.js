/* Пельц.design — интерактивный демо-сценарий «бот вместо первого звонка».
   Квиз на «сайте завода» → ответы попадают в пример мессенджера на телефоне.
   Полностью фронтовый симулятор: без бэкенда, отправки данных и CRM. */
(function () {
  "use strict";

  var quizOptions = document.getElementById("demoQuizOptions");
  var quizQuestion = document.getElementById("demoQuestion");
  var quizStep = document.getElementById("demoStep");
  var phone = document.getElementById("demoPhoneMessages");
  var phoneEl = document.querySelector(".demo-phone");
  if (!quizOptions || !quizQuestion || !quizStep || !phone) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var current = 0;
  var answers = {};
  var focusAfterRender = false;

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
  var STEPS = [
    { key: "type", question: "Что нужно изготовить?", options: TYPES, bot: "Принято. Есть чертежи или ТЗ?" },
    { key: "drawings", question: "Есть чертежи или ТЗ?", options: DRAWINGS, bot: "Ориентировочный объём или бюджет?" },
    { key: "budget", question: "Ориентировочный бюджет?", options: BUDGETS, bot: null }
  ];
  var TERMS = {
    frame: "14–21 день",
    stairs: "7–12 дней",
    custom: "10–14 дней"
  };

  function pause(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, reduceMotion ? 40 : ms); });
  }

  function scrollPhone() {
    phone.scrollTop = phone.scrollHeight;
  }

  function addPhone(text, kind, extra) {
    var el = document.createElement("div");
    el.className = "demo-msg is-" + kind + (extra ? " " + extra : "");
    if (extra === "is-typing") el.setAttribute("aria-label", "Бот печатает");
    el.textContent = text;
    phone.appendChild(el);
    if (kind === "user" && phoneEl) phoneEl.classList.add("has-messages");
    scrollPhone();
    return el;
  }

  function addTyping() {
    var el = document.createElement("div");
    el.className = "demo-msg is-bot is-typing";
    el.setAttribute("aria-label", "Бот печатает");
    el.innerHTML = "<span></span><span></span><span></span>";
    phone.appendChild(el);
    scrollPhone();
    return el;
  }

  async function botSay(text, after) {
    var typing = addTyping();
    await pause(550);
    typing.remove();
    addPhone(text, "bot");
    if (after) after();
  }

  function renderQuestion() {
    var step = STEPS[current];
    quizStep.textContent = "Шаг " + (current + 1) + " из 3";
    quizQuestion.textContent = step.question;
    quizOptions.innerHTML = "";
    step.options.forEach(function (opt) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "demo-quiz-option";
      b.textContent = opt.label;
      b.addEventListener("click", function () { choose(opt); });
      quizOptions.appendChild(b);
    });
    if (focusAfterRender) {
      focusAfterRender = false;
      var first = quizOptions.querySelector("button");
      if (first) first.focus({ preventScroll: true });
    }
  }

  function disableQuiz() {
    quizOptions.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
  }

  function resultText() {
    var term = TERMS[answers.type.value];
    return term
      ? "Предварительный срок изготовления: " + term + ". Точную смету инженер уточнит после проверки вводных."
      : "Точный срок инженер назовёт после короткого уточнения.";
  }

  function summaryText() {
    return "Заявка с сайта\n" +
      "Тип: " + answers.type.label + "\n" +
      "Чертежи: " + answers.drawings.label + "\n" +
      "Бюджет: " + answers.budget.label;
  }

  function showResult() {
    quizStep.textContent = "Готово";
    quizQuestion.textContent = "Заявка у инженера";
    quizOptions.innerHTML = "";
    var p = document.createElement("p");
    p.className = "demo-quiz-result";
    var term = TERMS[answers.type.value];
    p.innerHTML = term
      ? "Предварительный срок: <strong>" + term + "</strong>. Бриф с ответами уже в мессенджере."
      : "Точный срок инженер назовёт после уточнения. Бриф с ответами уже в мессенджере.";
    quizOptions.appendChild(p);
    var again = document.createElement("button");
    again.type = "button";
    again.className = "demo-quiz-restart";
    again.textContent = "Пройти заново";
    again.addEventListener("click", function () { start(true); });
    quizOptions.appendChild(again);
  }

  async function choose(opt) {
    var step = STEPS[current];
    answers[step.key] = opt;
    focusAfterRender = quizOptions.contains(document.activeElement);
    disableQuiz();
    addPhone(opt.label, "user");

    if (current < STEPS.length - 1) {
      current++;
      await botSay(step.bot, renderQuestion);
    } else {
      await botSay(resultText());
      addPhone(summaryText(), "bot", "is-card");
      await botSay("Передал бриф инженеру — он свяжется с вами.");
      showResult();
    }
  }

  function start(shouldFocus) {
    current = 0;
    answers = {};
    focusAfterRender = !!shouldFocus;
    phone.innerHTML = "";
    if (phoneEl) phoneEl.classList.remove("has-messages");
    addPhone("Здравствуйте! Это бот завода.", "bot");
    addPhone("Сюда попадают заявки с сайта — уточню детали.", "bot");
    addPhone("Отвечайте на вопросы слева, я соберу бриф.", "bot");
    renderQuestion();
  }

  start(false);
})();
