/* Конфигурация прототипа. В рабочей версии — единственное место,
   где включаются и выключаются блоки, оплата и контакты. */

window.VASTU = {
  // панель «Блоки» — только для прототипа
  devPanel: true,

  // включённые блоки страницы
  blocks: {
    marquee: false,
    about: true,
    services: true,
    process: true,
    deliverables: true,
    calculator: true,
    faq: true,
    contact: true
  },

  // ссылки на оплату: пока пусто — кнопки ведут в заявку
  payments: {
    map: "",
    channel: ""
  },

  contacts: {
    vk: "https://vk.ru/pelts_tatyana_vastu",
    telegram: "",
    max: "",
    email: "mail@pelz.design"
  },

  // фон первого экрана: путь к изображению, например "assets/img/hero-bg.webp".
  // Пусто — используется оформленная пластина справа.
  heroBackground: "assets/img/hero-bg.webp",

  // эндпоинт формы: пусто — демо-режим; Formspree: https://formspree.io/f/xxxxxx
  formEndpoint: ""
};
