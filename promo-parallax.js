(function () {
  var banner = document.querySelector(".fb");
  if (!banner) return;
  if (!window.matchMedia("(min-width:821px) and (pointer:fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var frame = 0;
  var tx = 0;
  var ty = 0;

  function apply() {
    frame = 0;
    banner.style.setProperty("--mx", tx.toFixed(3));
    banner.style.setProperty("--my", ty.toFixed(3));
  }

  banner.addEventListener("pointermove", function (event) {
    var rect = banner.getBoundingClientRect();
    tx = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
    ty = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
    if (!frame) frame = requestAnimationFrame(apply);
  }, { passive: true });

  banner.addEventListener("pointerleave", function () {
    tx = 0;
    ty = 0;
    if (!frame) frame = requestAnimationFrame(apply);
  });
})();
