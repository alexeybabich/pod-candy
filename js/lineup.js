/*
 * Pod Candy — Home lineup
 * Page: Home (/). Loaded by js/loader.js with data-pc-entry="lineup".
 *
 * The lineup ([data-pc="lineup"]) is a native horizontal scroller without a
 * visible scrollbar. Touch, trackpads and the keyboard scroll it natively; this
 * script lets a mouse wheel scroll it too: while the whole row is on screen and
 * the pointer is over it, vertical wheel movement scrolls the row sideways.
 * At either end of the row the wheel goes back to scrolling the page.
 */
(function () {
  'use strict';

  var row = document.querySelector('[data-pc="lineup"]');
  if (!row) return;

  var LINE = 16; // px per line for wheel events measured in lines

  row.addEventListener('wheel', function (e) {
    if (e.ctrlKey) return; // pinch zoom
    var dy = e.deltaY, dx = e.deltaX;
    if (Math.abs(dx) >= Math.abs(dy) || dy === 0) return; // already horizontal: native

    // Only take over once the whole row is visible, so scrolling down the
    // page past the lineup never gets stuck halfway into the section.
    var r = row.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) return;

    var max = row.scrollWidth - row.clientWidth;
    if ((dy < 0 && row.scrollLeft <= 0) || (dy > 0 && row.scrollLeft >= max - 1)) return; // hand back to the page

    e.preventDefault();
    row.scrollLeft += e.deltaMode === 1 ? dy * LINE : e.deltaMode === 2 ? dy * row.clientWidth : dy;
  }, { passive: false });
})();
