/* 화면이 뜨기 전에 테마(밝은·어두운)를 적용한다. CSP(script-src 'self') 때문에 index.html 안에 두지 않고 파일로 둔다 */
(function() {
  try {
    var mode = 'dark';
    var raw = localStorage.getItem('tetra-fleet-monitor');
    if (raw) {
      var parsed = JSON.parse(raw);
      if (parsed && parsed.theme_mode) mode = parsed.theme_mode;
    }
    var resolved = mode;
    if (mode === 'system') {
      resolved = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    }
    document.documentElement.setAttribute('data-theme', resolved);
    document.getElementById('app-favicon').setAttribute('href', '/favicon-' + resolved + '.svg');
  } catch(e) {}
})();
