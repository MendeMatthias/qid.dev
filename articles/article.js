/* The light and dark switch in the header. /assets/theme.js has already set the colours
   before the page was drawn; this only changes them and remembers the visitor's pick. */
(function () {
  var root = document.documentElement;
  document.getElementById('themeToggle').addEventListener('click', function () {
    var next = root.hasAttribute('data-theme') ? 'dark' : 'light';
    try { localStorage.setItem('qid.theme', next); } catch (e) {}
    if (next === 'light') root.setAttribute('data-theme', 'light');
    else root.removeAttribute('data-theme');
  });
})();

/* Moving drawings. Each one plays once when the reader reaches it and then stands still, with a
   button to stop it early or see it again. Without this script, or with motion turned off in the
   system, the drawing is there in full from the start. The motion itself is in article.css. */
(function () {
  var figures = document.querySelectorAll('.moves');
  if (!figures.length || !('IntersectionObserver' in window) || !Element.prototype.getAnimations) return;
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  function play(figure) {
    var button = figure.querySelector('.replay');
    figure.classList.remove('run', 'hold');
    void figure.offsetWidth; // the browser notices the change, so the motion starts from the beginning
    figure.classList.add('run');
    button.textContent = 'Show it all now';
    var run = figure.running = {};
    Promise.all(moving(figure).map(function (a) { return a.finished; })).then(function () {
      if (figure.running === run) { figure.running = null; button.textContent = 'Play again'; }
    }, function () {});
  }
  function moving(figure) { return figure.querySelector('svg').getAnimations({ subtree: true }); }

  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      seen.unobserve(entry.target);
      play(entry.target);
    });
  }, { threshold: 0.45 });

  figures.forEach(function (figure) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'replay';
    button.textContent = 'Play again';
    button.addEventListener('click', function () {
      if (figure.running) moving(figure).forEach(function (a) { a.finish(); });
      else play(figure);
    });
    figure.querySelector('svg').after(button);
    figure.classList.add('run', 'hold');
    seen.observe(figure);
  });
})();
