/* Simple MCQ engine.
   Each quiz is window.QUIZ[id] = [ [question, [options...], correctIndex, explanation], ... ]
   Markup: <div class="quiz" data-quiz="id" data-title="Quiz title"></div> */
(function () {
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function render(box) {
    var id = box.getAttribute('data-quiz');
    var qs = (window.QUIZ || {})[id];
    if (!qs) { box.textContent = 'Quiz not found: ' + id; return; }
    var total = qs.length, answered = 0, correct = 0;
    box.innerHTML = '';

    var head = el('div', 'quiz-head');
    head.appendChild(el('h3', '', box.getAttribute('data-title') || ('Quiz · ' + total + ' questions')));
    var score = el('span', 'quiz-score', '0 / ' + total + ' answered');
    head.appendChild(score);
    box.appendChild(head);

    var result = el('div', 'result');
    result.style.display = 'none';

    function update() {
      score.textContent = 'Score: ' + correct + ' / ' + answered + ' · ' + answered + ' of ' + total + ' answered';
      if (answered === total) {
        var pct = Math.round(correct / total * 100);
        var msg = pct >= 90 ? 'Excellent!' : pct >= 75 ? 'Great job!' : pct >= 50 ? 'Good. Review the ones you missed.' : 'Keep studying, then try again.';
        result.textContent = 'Final score: ' + correct + ' / ' + total + ' (' + pct + '%). ' + msg;
        result.style.display = 'block';
      }
    }

    qs.forEach(function (q, i) {
      var text = q[0], opts = q[1], ans = q[2], why = q[3];
      var card = el('div', 'q');
      card.appendChild(el('p', 'q-text', (i + 1) + '. ' + text));
      var list = el('div', 'opts');
      var buttons = [];
      shuffle(opts.map(function (_, k) { return k; })).forEach(function (k) {
        var b = el('button', 'opt', opts[k]);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (card.getAttribute('data-done')) return;
          card.setAttribute('data-done', '1');
          answered++;
          if (k === ans) { correct++; b.classList.add('right'); }
          else {
            b.classList.add('wrong');
            buttons.forEach(function (o) { if (o._k === ans) o.classList.add('right'); });
          }
          buttons.forEach(function (o) { o.disabled = true; });
          if (why) {
            var w = el('p', 'why');
            var lab = el('b', '', k === ans ? 'Correct. ' : 'Not quite. ');
            w.appendChild(lab);
            w.appendChild(document.createTextNode(why));
            card.appendChild(w);
          }
          update();
        });
        b._k = k;
        buttons.push(b);
        list.appendChild(b);
      });
      card.appendChild(list);
      box.appendChild(card);
    });

    var foot = el('div', 'quiz-foot');
    var reset = el('button', '', 'Restart this quiz');
    reset.type = 'button';
    reset.addEventListener('click', function () {
      render(box);
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    foot.appendChild(reset);
    box.appendChild(result);
    box.appendChild(foot);
  }

  document.querySelectorAll('.quiz').forEach(render);
})();
