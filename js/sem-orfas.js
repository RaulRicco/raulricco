// Sem palavras órfãs: cola as duas últimas palavras de cada bloco de texto com um
// espaço que não quebra (U+00A0). Assim nenhuma linha termina com uma palavra sozinha,
// mesmo em navegadores sem suporte a `text-wrap: pretty`. Se a dupla não couber
// numa linha, a cola é desfeita: palavra cortada no meio é pior que órfã.
(function () {
  var SEL = 'h1, h2, h3, h4, p, li, summary, figcaption, label, small, blockquote, ' +
            '.hero-metric-label, .offer-side-label, .quiz-option, button, .btn';
  var NBSP = '\u00A0';
  var isSpace = function (c) { return c !== NBSP && /\s/.test(c); };

  var glued = [];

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
          var w = k;
          while (w > 0 && !isSpace(nodes[i].nodeValue[w - 1])) w--;
          var rec = { el: el, node: nodes[i], at: k, from: w, last: nodes[nodes.length - 1] };
          glued.push(rec);
          check(rec);
          return;
        }
      }
    }
  }

  // Nunca cortar palavra: se as duas palavras coladas não cabem juntas numa linha,
  // o navegador partiria uma delas no meio. Nesse caso desfaz a cola.
  function setChar(rec, c) {
    var v = rec.node.nodeValue;
    if (v[rec.at] !== c) rec.node.nodeValue = v.slice(0, rec.at) + c + v.slice(rec.at + 1);
  }
  function lines(rec) {
    var r = document.createRange();
    r.setStart(rec.node, rec.from);
    r.setEnd(rec.last, rec.last.nodeValue.length);
    var tops = [];
    Array.prototype.forEach.call(r.getClientRects(), function (b) {
      if (b.width < 1) return;
      if (!tops.some(function (t) { return Math.abs(t - b.top) < b.height / 2; })) tops.push(b.top);
    });
    return tops.length;
  }
  function check(rec) {
    if (!rec.node.isConnected) return;
    setChar(rec, NBSP);
    if (lines(rec) > 1) setChar(rec, ' ');
  }
  // Palavra que sozinha não cabe na largura (ex.: CERTIFICAÇÕES numa coluna estreita):
  // o título diminui só o necessário, em vez de partir a palavra.
  var HEADS = 'h1, h2, h3, h4, .caps';
  function brokenWord(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, m;
    while ((n = walker.nextNode())) {
      var re = /[^\s\u00A0]+/g;
      while ((m = re.exec(n.nodeValue))) {
        var r = document.createRange();
        r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        var tops = [];
        Array.prototype.forEach.call(r.getClientRects(), function (b) {
          if (b.width < 1) return;
          if (!tops.some(function (t) { return Math.abs(t - b.top) < b.height / 2; })) tops.push(b.top);
        });
        if (tops.length > 1) return true;
      }
    }
    return false;
  }
  function fit(el) {
    if (!el.offsetWidth || !brokenWord(el)) return;
    var base = parseFloat(getComputedStyle(el).fontSize), scale = 1;
    while (scale > 0.6 && brokenWord(el)) {
      scale -= 0.04;
      el.style.fontSize = (base * scale).toFixed(1) + 'px';
    }
    el.dataset.semOrfasFit = '1';
  }
  function fitAll(root) { (root || document).querySelectorAll(HEADS).forEach(fit); }
  function recheck() {
    document.querySelectorAll('[data-sem-orfas-fit]').forEach(function (el) {
      el.style.fontSize = ''; delete el.dataset.semOrfasFit;
    });
    glued.forEach(check);
    fitAll();
  }

  function run(root) {
    (root || document).querySelectorAll(SEL).forEach(function (el) {
      // Só o bloco mais interno: um <li> com <p> dentro é tratado pelo <p>.
      if (!el.querySelector(SEL)) glue(el);
    });
    fitAll(root);
  }

  run();
  var timer;
  window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(recheck, 120); });
  window.addEventListener('load', recheck);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(recheck);
  window.semOrfas = run; // para conteúdo inserido depois (ex.: resposta do quiz)
})();
