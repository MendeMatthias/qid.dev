/* Light or dark, for pages without a theme switch.
   The visitor's own pick wins (the switch on the main pages saves it as "qid.theme");
   otherwise the page follows the system setting, and changes with it.
   Loaded in <head>, before the page draws, so there is no flash of the wrong colours. */
(function () {
  var root = document.documentElement;
  var light = window.matchMedia('(prefers-color-scheme: light)');
  function saved() { try { return localStorage.getItem('qid.theme'); } catch (e) { return null; } }
  function apply() {
    var theme = saved() || (light.matches ? 'light' : 'dark');
    if (theme === 'light') root.setAttribute('data-theme', 'light');
    else root.removeAttribute('data-theme');
  }
  apply();
  if (light.addEventListener) light.addEventListener('change', apply);
})();
