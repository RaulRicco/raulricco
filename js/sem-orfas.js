// Sem palavras órfãs: cola as duas últimas palavras de cada bloco de texto com um
// espaço que não quebra (U+00A0). Assim nenhuma linha termina com uma palavra sozinha,
// mesmo em navegadores sem suporte a `text-wrap: pretty`.
(function () {
  var SEL = 'h1, h2, h3, h4, p, li, summary, figcaption, label, small, blockquote, ' +
            '.hero-metric-label, .offer-side-label, .quiz-option, button, .btn';
  var NBSP = '\u00A0';
  var isSpace = function (c) { return c !== NBSP && /\s/.test(c); };

  function glue(el) {
    if (el.dataset.semOrfas || el.querySelector('br')) return;
    el.dataset.semOrfas = '1';
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    var inWord = false;
    // Anda de trás para frente: pula o espaço final, atravessa a última palavra
    // e troca o primeiro espaço encontrado antes dela.
    for (var i = nodes.length - 1; i >= 0; i--) {
      var t = nodes[i].nodeValue;
      for (var j = t.length - 1; j >= 0; j--) {
        if (!inWord) { if (!isSpace(t[j])) inWord = true; continue; }
        if (t[j] === NBSP) return; // já colado
        if (isSpace(t[j])) {
          var k = j;
          while (k > 0 && isSpace(t[k - 1])) k--;
          nodes[i].nodeValue = t.slice(0, k) + NBSP + t.slice(j + 1);
          return;
        }
      }
    }
  }

  function run(root) {
    (root || document).querySelectorAll(SEL).forEach(function (el) {
      // Só o bloco mais interno: um <li> com <p> dentro é tratado pelo <p>.
      if (!el.querySelector(SEL)) glue(el);
    });
  }

  run();
  window.semOrfas = run; // para conteúdo inserido depois (ex.: resposta do quiz)
})();
