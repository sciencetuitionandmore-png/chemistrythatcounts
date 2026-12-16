/* Chemistry That Counts – interaction tracking (GoatCounter events).
   No cookies, no personal data. Each event is counted once per page view. */
(function () {
  var seen = {};
  function page() { return location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/'; }
  function clean(s) { return (s || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function send(name) {
    var key = page() + ' » ' + name;
    if (seen[key]) return;
    seen[key] = 1;
    var go = function () {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: key, title: name, event: true });
        return true;
      }
    };
    if (!go()) { var n = 0, t = setInterval(function () { if (go() || ++n > 20) clearInterval(t); }, 500); }
  }

  // 1. Embedded YouTube video played (clicking into the player moves focus to the iframe)
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var f = document.activeElement;
      if (f && f.tagName === 'IFRAME' && /youtube/.test(f.src)) send('Video played');
    }, 0);
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('a, button, [role="tab"], summary') : null;
    if (!el) return;

    // 2. Links
    if (el.tagName === 'A' && el.href) {
      var u;
      try { u = new URL(el.href, location.href); } catch (x) { return; }
      if (/\.pdf$/i.test(u.pathname)) return send('Downloaded PDF');
      if (/youtube\.com|youtu\.be/.test(u.hostname)) {
        return send(/[?&]t=\d/.test(u.search) ? 'Video chapter clicked' : 'Opened on YouTube');
      }
      if (/tes\.com/.test(u.hostname)) return send('Went to TES');
      if (u.hostname && u.hostname !== location.hostname && !/chemistrythatcounts/.test(u.hostname)) {
        return send('Link out: ' + u.hostname.replace(/^www\./, ''));
      }
      return; // internal links are already counted as page views
    }

    // 3. Buttons, tabs and expandable sections (lab tabs, Show answer, Check, Practise…)
    var label = clean(el.getAttribute('aria-label') && !el.textContent.trim() ? '' : el.textContent);
    if (!label || /^\d+$/.test(label)) return; // skip unlabelled controls and step dots
    if (/print/i.test(label)) return send('Printed');
    send('Clicked: ' + label);
  }, true);

  // 4. Q&A form sent
  document.addEventListener('submit', function () { send('Question sent'); }, true);
})();
