/*
 * Pod Candy — Home lineup
 * Page: Home (/). Loaded by js/loader.js with data-pc-entry="lineup".
 *
 * The lineup ([data-pc="lineup"]) is a native horizontal scroller without a
 * visible scrollbar. The page wheel is never taken over: scrolling down simply
 * passes the section. Instead, with a mouse, the row follows the pointer:
 *   - pointer in the middle fifth of the screen: the row stands still;
 *   - towards the right edge: it glides right, faster the closer to the edge;
 *   - towards the left edge: it glides left;
 *   speed is capped at a calm pace and eases in and out.
 * Edge arrows ([data-pc="lineup-prev"], [data-pc="lineup-next"]) appear while
 * the pointer is over the row, only towards the side that can still move, and
 * scroll by most of a screen on click. The first time the row comes into view
 * it glides a little to show that it moves.
 * Touch, trackpads and the keyboard keep native scrolling. The arrows are
 * mouse-only (keyboard users move through the cards, which scroll into view),
 * so they are kept out of the tab order and hidden from screen readers.
 * With prefers-reduced-motion the row never moves by itself: no glide after the
 * pointer, no hint, and the arrows jump instead of scrolling smoothly.
 */
(function () {
  'use strict';

  var row = document.querySelector('[data-pc="lineup"]');
  if (!row) return;
  var stage = row.parentElement;
  var prev = document.querySelector('[data-pc="lineup-prev"]');
  var next = document.querySelector('[data-pc="lineup-next"]');

  var MAX_SPEED = 720;   // px per second at the very edge
  var DEAD_ZONE = 0.2;   // middle share of the screen where the row stands still
  var FULL_AT = 0.85;    // share of each side zone after which the speed is at its max
  var CURVE = 1.2;       // >1 starts gently, 1 is linear
  var EASE = 0.08;       // how quickly speed follows the pointer (per frame)

  var mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  [prev, next].forEach(function (a) {
    if (!a) return;
    a.setAttribute('tabindex', '-1');
    a.setAttribute('aria-hidden', 'true');
  });

  var hovering = false;
  var target = 0;   // wanted speed, px/s (negative = left)
  var speed = 0;    // current speed
  var last = 0;
  var running = false;
  var pos = 0;      // sub-pixel scroll position while gliding

  function maxScroll() { return row.scrollWidth - row.clientWidth; }

  function updateArrows() {
    var x = row.scrollLeft;
    if (prev) prev.classList.toggle('is-visible', hovering && x > 2);
    if (next) next.classList.toggle('is-visible', hovering && x < maxScroll() - 2);
  }

  function frame(now) {
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    speed += (target - speed) * EASE;
    if (Math.abs(speed) < 1 && target === 0) {
      speed = 0;
      running = false;
      return;
    }
    pos = Math.max(0, Math.min(maxScroll(), pos + speed * dt));
    row.scrollLeft = pos;
    if ((pos <= 0 && speed < 0) || (pos >= maxScroll() && speed > 0)) speed = 0;
    updateArrows();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    pos = row.scrollLeft;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  if (mouse) {
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      hovering = true;
      var x = e.clientX / window.innerWidth;            // 0 … 1 across the screen
      var edge = (1 - DEAD_ZONE) / 2;                   // width of each active zone
      var t = 0;
      if (x < edge) t = -(edge - x) / edge;             // -1 … 0
      else if (x > 1 - edge) t = (x - (1 - edge)) / edge; // 0 … 1
      var k = Math.min(Math.abs(t) / FULL_AT, 1);       // reach full speed a bit before the edge
      target = calm ? 0 : Math.sign(t) * Math.pow(k, CURVE) * MAX_SPEED;
      if (target) start();
      updateArrows();
    });
    stage.addEventListener('pointerleave', function () {
      hovering = false;
      target = 0;
      updateArrows();
    });
  }

  function page(dir, e) {
    e.preventDefault();
    target = 0;
    speed = 0;
    row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: calm ? 'auto' : 'smooth' });
  }
  if (prev) prev.addEventListener('click', function (e) { page(-1, e); });
  if (next) next.addEventListener('click', function (e) { page(1, e); });

  row.addEventListener('scroll', function () { if (!running) updateArrows(); }, { passive: true });

  // A one-time hint that the row moves: when it first comes into view, glide a
  // little to the right and show the arrows for a moment.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      if (!mouse) return;
      if (next) next.classList.add('is-visible');
      setTimeout(function () { if (!hovering) updateArrows(); }, 2200);
      if (calm || row.scrollLeft > 0) return; // reduced motion: the arrow alone is the hint
      var from = row.scrollLeft, dist = 280, dur = 1400, t0 = performance.now();
      (function glide(now) {
        if (hovering) return; // the visitor took over
        var p = Math.min((now - t0) / dur, 1);
        var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        row.scrollLeft = from + dist * e;
        if (p < 1) requestAnimationFrame(glide);
      })(t0);
    }, { threshold: 0.6 });
    io.observe(row);
  }
})();
