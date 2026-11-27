// Container units for engines without them (Safari < 16, i.e. iOS 15).
//
// style.css and controls.css carry, before every cqw/cqh/cqmin declaration, a twin written with
// calc(N * var(--cqh)) (see scripts/ios15-cq-fallback.py). Engines with container units use the original and
// never read these variables. Here each size container gets --cqw/--cqh/--cqmin/--cqmax set to 1% of its own
// box, and each inline-size container --cqw, so the twins resolve like the real units would.
// @container queries themselves are not emulated: their rules (hiding details in small widgets) just do not apply.
(function () {
  if (window.CSS && typeof CSS.supports === 'function' && CSS.supports('height', '1cqh')) return;
  if (typeof ResizeObserver !== 'function') return;

  // Kept in sync with the container-type rules in style.css / controls.css.
  var SIZE = '.w, .key.k-isz-m, .key.k-isz-l, .key.k-isz-max, .pgb, .radio-carousel';
  var INLINE = '.wc, .pgb-b';
  var ALL = SIZE + ', ' + INLINE;

  // Writing the variables inside the observer callback resizes nested containers in the same frame, which makes
  // WebKit raise "ResizeObserver loop completed with undelivered notifications" (shown by the panel as an error).
  // So sizes are collected here and written on the next animation frame, and only when they changed.
  var pending = new Map(), scheduled = false;
  function px(n) { return (Math.round(n * 100) / 100) + 'px'; }
  function set(s, name, value) { if (s.getPropertyValue(name) !== value) s.setProperty(name, value); }
  function flush() {
    scheduled = false;
    pending.forEach(function (r, el) {
      var w = r.width / 100, h = r.height / 100, s = el.style;
      set(s, '--cqw', px(w));
      if (el.matches(SIZE)) {
        set(s, '--cqh', px(h));
        set(s, '--cqmin', px(Math.min(w, h)));
        set(s, '--cqmax', px(Math.max(w, h)));
      }
    });
    pending.clear();
  }
  var ro = new ResizeObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) pending.set(entries[i].target, entries[i].contentRect);
    if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
  });
  var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
  function watch(el) {
    if (seen) { if (seen.has(el)) return; seen.add(el); }
    ro.observe(el);
  }
  function scan(root) {
    if (root.nodeType !== 1) return;
    if (root.matches(ALL)) watch(root);
    var found = root.querySelectorAll(ALL);
    for (var i = 0; i < found.length; i++) watch(found[i]);
  }
  function start() {
    scan(document.documentElement);
    new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var added = records[i].addedNodes;
        for (var j = 0; j < added.length; j++) scan(added[j]);
        if (records[i].type === 'attributes') scan(records[i].target);
      }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
