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
  var bufferTimer = null;
  var fallbackTimer = null;
  var attempt = 0;
  var starting = false;
  var minBuffer = 4;
  var loader = document.createElement('div');
  loader.className = 'craft_loader';
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-label', 'Loading film');
  loader.hidden = true;
  modal.appendChild(loader);
  var fallback = document.createElement('a');
  fallback.href = trigger.href;
  fallback.textContent = 'Watch on YouTube';
  fallback.hidden = true;
  modal.appendChild(fallback);
  function setState(state) {
    modal.setAttribute('data-pc-film-state', state);
    loader.hidden = state !== 'loading';
  }
  function stopTimers() {
    clearInterval(bufferTimer);
    clearTimeout(fallbackTimer);
    bufferTimer = fallbackTimer = null;
  }
  function checkBuffer() {
    if (!playing || !modal.open || starting || video.readyState < 2) return;
    var target = Number.isFinite(video.duration) ? Math.min(minBuffer, Math.max(0, video.duration - 0.1)) : minBuffer;
    var buffered = video.buffered;
    for (var i = 0; i < buffered.length; i++) {
      if (buffered.start(i) <= 0.25 && buffered.end(i) >= target) {
        var currentAttempt = attempt;
        starting = true;
        stopTimers();
        fallback.hidden = true;
        // Start from the first frame only after a continuous initial buffer exists.
        function showVideo() {
          if (!playing || !modal.open || currentAttempt !== attempt) return;
          clearTimeout(fallbackTimer);
          fallbackTimer = null;
          setState('ready');
        }
        // A pending autoplay promise must never leave the loader on indefinitely.
        fallbackTimer = setTimeout(showVideo, 5000);
        var promise = video.play();
        if (promise && typeof promise.then === 'function') {
          promise.then(showVideo).catch(function () {
            // Safari and other autoplay policies may require a second gesture.
            // The buffered video and its native Play control remain accessible.
            showVideo();
          });
        } else showVideo();
        return;
      }
    }
  }
  function loadFilm() {
    stopTimers();
    starting = false;
    setState('loading');
    fallback.hidden = true;
    video.preload = 'auto';
    video.src = src;
    video.load();
    bufferTimer = setInterval(checkBuffer, 150);
    // Do not force premature playback on very slow connections; offer escape.
    fallbackTimer = setTimeout(function () {
      if (playing && modal.open && !starting) fallback.hidden = false;
    }, 20000);
  }
  ['progress', 'loadeddata', 'canplay', 'durationchange'].forEach(function (eventName) {
    video.addEventListener(eventName, checkBuffer);
  });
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
    starting = false;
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
