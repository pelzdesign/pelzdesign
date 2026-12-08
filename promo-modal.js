(function () {
  var modal = document.getElementById("messenger-modal");
  if (!modal) return;

  // Preview before the campaign start date: index.html?promo-preview=1
  if (new URLSearchParams(window.location.search).has("promo-preview")) {
    document.querySelectorAll('[data-block="new-year"]').forEach(function (block) {
      block.hidden = false;
    });
  }

  var box = modal.querySelector(".pm-box");
  var closeButton = modal.querySelector(".pm-close");
  var lastFocused = null;

  function open(event) {
    if (event) event.preventDefault();
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.documentElement.style.overflow = "hidden";
    if (closeButton) closeButton.focus();
  }

  function close() {
    modal.hidden = true;
    document.documentElement.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  document.querySelectorAll("[data-open-messengers]").forEach(function (trigger) {
    trigger.addEventListener("click", open);
  });

  if (closeButton) closeButton.addEventListener("click", close);
  modal.addEventListener("click", function (event) {
    if (event.target === modal) close();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) close();
  });

  modal.querySelectorAll(".pm-link").forEach(function (link) {
    link.addEventListener("click", function () {
      window.setTimeout(close, 120);
    });
  });
})();
