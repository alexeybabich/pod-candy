/* Pod Candy - The Craft. Home only; native modal, progressive enhancement. */
(function () {
  'use strict';
  var trigger = document.querySelector('[data-pc="film-play"]');
  var modal = document.querySelector('[data-pc="film-modal"]');
  var video = document.querySelector('[data-pc="film-video"]');
  var close = document.querySelector('[data-pc="film-close"]');
  if (!trigger || !modal || !video || !close || typeof modal.showModal !== 'function' || typeof video.play !== 'function') return;
  var prod = '/code/media/pod-candy-the-craft.mp4';
  var src = prod;
  try {
    var script = document.currentScript;
    if (script && new URL(script.src).hostname === 'localhost') {
      src = new URL('../media/pod-candy-the-craft.mp4', script.src).href;
    }
  } catch (_) {}
  var previousFocus = null;
  var playing = false;
  var fallback = document.createElement('a');
  fallback.href = trigger.href;
  fallback.textContent = 'Watch on YouTube';
  fallback.hidden = true;
  modal.appendChild(fallback);
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (modal.open) { event.preventDefault(); return; }
    previousFocus = document.activeElement;
    try { modal.showModal(); } catch (_) { return; }
    event.preventDefault();
    fallback.hidden = true;
    playing = true;
    video.muted = false;
    video.src = src;
    var promise = video.play();
    if (promise && typeof promise.catch === 'function') promise.catch(function () {
      // Autoplay policies can vary. Native controls remain reachable.
    });
  });
  close.addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (event) {
    if (event.target !== modal) return;
    var rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
  modal.addEventListener('close', function () {
    playing = false;
    video.pause();
    video.removeAttribute('src');
    video.load();
    fallback.hidden = true;
    if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  });
  video.addEventListener('error', function () {
    if (!playing || !modal.open) return;
    if (src !== prod) { src = prod; video.src = prod; var promise = video.play(); if (promise) promise.catch(function () {}); return; }
    fallback.hidden = false;
  });
})();
