/* Lasse Music: chord view toggle for song pages.
   Detailed = chords over the words (the <pre> blocks in .lyr, chords in <i>).
   Simple   = one chord line per section, lyrics as plain text (default, same as the posts).
   The choice is remembered in the browser. */
(function () {
  var lyr = document.querySelector('.lyr');
  if (!lyr) return;
  var css = document.createElement('style');
  css.textContent =
    '.chordbar{margin:.6rem 0 0}' +
    '.chordbar label{display:inline-flex;gap:.6rem;align-items:center;cursor:pointer;color:var(--gold,#e9b949);font:600 .78rem/1 var(--mono,monospace);letter-spacing:.06em;user-select:none;border:1px solid var(--gold,#e9b949);border-radius:999px;padding:.35rem .95rem .35rem .4rem;transition:background .2s}' +
    '.chordbar label:hover{background:rgba(233,185,73,.1)}' +
    '.chordbar label:has(input:checked){background:rgba(233,185,73,.16)}' +
    '.chordbar input{position:absolute;opacity:0;width:1px;height:1px}' +
    '.chordbar .sw{position:relative;width:2.4rem;height:1.3rem;border:1px solid var(--gold,#e9b949);border-radius:999px;transition:background .2s}' +
    '.chordbar .sw::after{content:"";position:absolute;top:.15rem;left:.15rem;width:.9rem;height:.9rem;border-radius:50%;background:var(--gold,#e9b949);transition:transform .2s,background .2s}' +
    '.chordbar input:checked+.sw{background:var(--gold,#e9b949)}' +
    '.chordbar input:checked+.sw::after{transform:translateX(1.1rem);background:#111}' +
    '.chordbar input:focus-visible+.sw{outline:2px solid var(--gold,#e9b949);outline-offset:2px}' +
    '.lyr .simple{margin:0}.lyr .simple .cl{font-family:var(--mono,monospace);color:var(--gold,#e9b949);font-weight:700;font-size:min(.88rem,3.2vw);margin:0 0 .25rem}' +
    '.lyr .simple .tx{margin:0;line-height:1.7;font-size:.95rem}' +
    '.lyr.mode-simple pre.det{display:none}.lyr.mode-detailed .simple{display:none}';
  document.head.appendChild(css);

  function seqText(ch) {
    // collapse a repeated pattern: Em G Em G -> "Em G (x2)"
    for (var len = 1; len <= ch.length / 2; len++) {
      if (ch.length % len) continue;
      var ok = true;
      for (var i = len; i < ch.length; i++) if (ch[i] !== ch[i % len]) { ok = false; break; }
      if (ok) return ch.slice(0, len).join('  ') + '  (x' + ch.length / len + ')';
    }
    return ch.join('  ');
  }

  lyr.querySelectorAll('pre').forEach(function (pre) {
    var lines = pre.innerHTML.split('\n'), chords = [], text = [];
    lines.forEach(function (l) {
      var m = l.match(/^<i>(.*)<\/i>$/);
      if (m) { m[1].trim().split(/\s+/).forEach(function (c) { if (c) chords.push(c); }); }
      else if (l.trim()) text.push(l);
    });
    if (!text.length || !chords.length) return; // chord-only or chord-less blocks (intro, solo, outro) look the same in both views
    pre.classList.add('det');
    var d = document.createElement('div'); d.className = 'simple';
    if (chords.length) { var c = document.createElement('p'); c.className = 'cl'; c.textContent = seqText(chords); d.appendChild(c); }
    var t = document.createElement('p'); t.className = 'tx'; t.innerHTML = text.join('<br>'); d.appendChild(t);
    pre.parentNode.insertBefore(d, pre);
  });

  var bar = document.createElement('div'); bar.className = 'chordbar';
  bar.innerHTML = '<label><input type="checkbox" role="switch"><span class="sw"></span>Detailed chords</label>';
  lyr.parentNode.insertBefore(bar, lyr);
  var box = bar.querySelector('input');
  function set(m) {
    lyr.classList.remove('mode-simple', 'mode-detailed'); lyr.classList.add('mode-' + m);
    box.checked = m === 'detailed';
    try { localStorage.setItem('lm-chords', m); } catch (e) {}
  }
  box.addEventListener('change', function () { set(box.checked ? 'detailed' : 'simple'); });
  var saved = null; try { saved = localStorage.getItem('lm-chords'); } catch (e) {}
  set(saved === 'detailed' ? 'detailed' : 'simple');
})();
