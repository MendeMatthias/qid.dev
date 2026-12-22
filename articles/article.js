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
