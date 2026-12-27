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
  var fallbackTimer = null;
  var attempt = 0;
  var loader = document.createElement('div');
  loader.className = 'craft_loader';
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-label', 'Loading film');
  loader.hidden = true;
  modal.appendChild(loader);
  // Reuse the actual Webflow CTA and arrow already present in The Craft.
  var youtube = document.querySelector('a.craft_youtube');
  var fallback = youtube ? youtube.cloneNode(true) : document.createElement('a');
  fallback.href = trigger.href;
  fallback.removeAttribute('id');
  fallback.classList.add('craft_youtube');
  fallback.setAttribute('data-pc', 'film-fallback');
  var fallbackLabel = fallback.querySelector('.craft_action-label');
  if (!fallbackLabel) {
    fallbackLabel = document.createElement('span');
    fallbackLabel.className = 'craft_action-label';
    fallback.prepend(fallbackLabel);
  }
  fallbackLabel.textContent = 'Watch on YouTube';
  fallback.hidden = true;
  modal.appendChild(fallback);
  function setState(state) {
    modal.setAttribute('data-pc-film-state', state);
    loader.hidden = state !== 'loading';
  }
  function stopTimers() {
    clearTimeout(fallbackTimer);
    fallbackTimer = null;
  }
  function showVideo() {
    if (!playing || !modal.open) return;
    stopTimers();
    fallback.hidden = true;
    setState('ready');
  }
  function loadFilm() {
    stopTimers();
    setState('loading');
    fallback.hidden = true;
    var currentAttempt = attempt;
    video.src = src;
    // Let the native browser player decide when enough data is ready.
    // Calling play synchronously on click also preserves the user gesture.
    fallbackTimer = setTimeout(function () {
      if (playing && modal.open && currentAttempt === attempt) fallback.hidden = false;
    }, 5000);
    var promise = video.play();
    if (promise && typeof promise.then === 'function') {
      promise.then(function () {
        if (currentAttempt === attempt) showVideo();
      }).catch(function () {
        if (!playing || !modal.open || currentAttempt !== attempt) return;
        // If autoplay is blocked, reveal the native Play control.
        // A media error is handled separately below.
        if (!video.error) showVideo();
      });
    }
  }
  video.addEventListener('playing', showVideo);
  trigger.setAttribute('aria-haspopup', 'dialog');
  setState('idle');
  trigger.addEventListener('click', function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (modal.open) { event.preventDefault(); return; }
    previousFocus = document.activeElement;
    setState('loading');
    try { modal.showModal(); } catch (_) { return; }
    event.preventDefault();
    playing = true;
    attempt++;
    video.muted = false;
    loadFilm();
  });
  close.addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (event) {
    // The full-viewport dialog itself is now the backdrop around the video.
    if (event.target === modal) modal.close();
  });
  modal.addEventListener('close', function () {
    playing = false;
    attempt++;
    stopTimers();
    video.pause();
    video.preload = 'none';
    video.removeAttribute('src');
    video.load();
    fallback.hidden = true;
    setState('idle');
    if (previousFocus && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    previousFocus = null;
  });
  video.addEventListener('error', function () {
    if (!playing || !modal.open) return;
    if (src !== prod) { src = prod; attempt++; loadFilm(); return; }
    stopTimers();
    attempt++;
    setState('error');
    fallback.hidden = false;
  });
})();
