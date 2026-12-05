/* Пельц.design — типографика текстовых блоков.
   Правила:
   1) короткие союзы и предлоги не должны висеть в конце строки;
   2) на последней строке блока — минимум два слова.
   Скрипт расставляет неразрывные пробелы в тексте, не меняя разметку. */
(function () {
  "use strict";

  var SHORT = [
    "и", "в", "во", "не", "ни", "на", "с", "со", "к", "ко", "по", "от", "до",
    "из", "за", "над", "под", "без", "для", "при", "про", "через", "между",
    "а", "но", "или", "что", "как", "чем", "то", "же", "ли", "бы", "у", "о",
    "об", "обо", "если", "когда", "чтобы", "где", "так"
  ];
  var SHORT_RE = new RegExp(
    "(^|[\\s(\\u00AB\\u2014\\u2013])(" + SHORT.join("|") + ")([,.!?;:]?)[ \\n]+",
    "gi"
  );

  function bindShortWords(node) {
    var text = node.nodeValue;
    if (!text || !/[\s]/.test(text)) return;
    node.nodeValue = text.replace(SHORT_RE, function (match, before, word, punct) {
      return before + word + (punct || "") + "\u00A0";
    });
  }

  function textNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes;
  }

  function skipNode(node) {
    var el = node.parentElement;
    if (!el) return true;
    if (el.closest("script, style, code, pre, textarea, input, select")) return true;
    if (el.closest(".demo-quiz, .demo-phone")) return true;
    return !node.nodeValue.trim();
  }

  function bindLastTwo(el) {
    var nodes = textNodes(el).filter(function (n) { return n.nodeValue.trim(); });
    for (var i = nodes.length - 1; i >= 0; i--) {
      var node = nodes[i];
      var text = node.nodeValue;
      var trimmed = text.replace(/\s+$/, "");
      if (!trimmed) continue;
      var match = trimmed.match(/^(.*?)\s(\S+)$/);
      if (!match) continue;
      if (!/\S/.test(match[1])) continue;

      var sep = trimmed.length - match[2].length - 1;
      if (trimmed.charAt(sep) === "\u00A0") return;
      node.nodeValue = text.slice(0, sep) + "\u00A0" + text.slice(sep + 1);
      return;
    }
  }

  function run() {
    var scopes = document.querySelectorAll("main, footer");
    Array.prototype.forEach.call(scopes, function (scope) {
      textNodes(scope).forEach(function (node) {
        if (!skipNode(node)) bindShortWords(node);
      });
    });

    var blocks = document.querySelectorAll(
      "main p, main li, footer > span, .demo-caption, .demo-note, .demo-lead, .clients-note, .form-note"
    );
    Array.prototype.forEach.call(blocks, function (el) {
      if (el.closest(".demo-quiz, .demo-phone")) return;
      if (el.offsetParent !== null) bindLastTwo(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(run).catch(function () {});
  }
})();
