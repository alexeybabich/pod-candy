/* Pod Candy — production Home Hero controller (29.3.13). */
(function () {
  'use strict';
  const renderer = document.getElementById('pc-hero-case');
  const el = renderer && renderer.closest('[data-pc="hero-stage"]');
  const content = el && el.closest('[data-pc="hero-content"]');
  if (!el || !content || el.dataset.pcController) return;
  el.dataset.pcController = 'true';
  renderer.setAttribute('data-autoplay','0');
  content.setAttribute('data-pc-d3','');
  el.dataset.pcState = 'loading';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'hero_case-hit';
  /* Pointer icon: Lucide (ISC).
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

  */
  button.innerHTML = '<span class="hero_case-cue" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 14a8 8 0 0 1-8 8"/><path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2"/><path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1"/><path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10"/><path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg></span>';
  button.hidden = true;
  el.appendChild(button);
  const F = { loading: 0, ready: 1, unlatched: 3, ajar: 7, openHover: 17, open: 31 };
  const pointer = matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 767px) and (orientation: portrait), (max-width: 479px)');
  let positioning = 0, activation = 0, returnScroll = null;
  // Measured from the existing 720px Lottie raster: closed y=301, open y=261.
  // Mobile case image is 119% of the stage width; keep the closed title gap.
  const lidRise = [0,0,0,3,6,10,13,17,23,28,33,37,40,43,45,47,48,48,48,48,47,45,44,42,40,40,40,40,40,40,40,40];
  const reveal = () => Math.ceil(el.clientWidth * 1.19 * 40 / 720);
  const track = document.createElement('div');
  track.className = 'hero_visual-track';
  el.parentNode.insertBefore(track,el);
  track.appendChild(el);
  const stickySupported = CSS.supports('position','sticky') && CSS.supports('clip-path','inset(0)');
  const syncSticky = () => {
    track.style.setProperty('--pc-scroll-travel', mobile.matches ? reveal()+'px' : '0px');
    if (!mobile.matches || reduced.matches || !stickySupported) {
      track.removeAttribute('data-pc-native-sticky'); return;
    }
    track.setAttribute('data-pc-native-sticky','');

    // A single layout measurement; no per-scroll JS or image transform.
    const top = track.getBoundingClientRect().top + Math.max(0,window.scrollY);
    track.style.setProperty('--pc-sticky-top',top+'px');
  };
  window.addEventListener('resize',syncSticky,{passive:true});
  window.addEventListener('load',syncSticky,{once:true});
  mobile.addEventListener('change',syncSticky);
  reduced.addEventListener('change',syncSticky);
  if (typeof ResizeObserver === 'function') new ResizeObserver(syncSticky).observe(content);
  if (document.fonts) document.fonts.ready.then(syncSticky);
  syncSticky();
  let painted = false;
  let anim, frame = F.loading, active = false, opened = false, tween, raf = 0;
  let hover = false, keyboardFocus = false, opening = false, closing = false, experiencedOpen = false, cueTimer = 0;
  const wf = window.Webflow = window.Webflow || [];
  const setState = (state) => { el.dataset.pcState = state; };
  const loadingTimeout = setTimeout(() => { if (!active) setState('failed'); },30000);
  const render = (n) => {
    frame = n;
    const i = Math.max(0,Math.min(F.open,Math.round(n)));
    anim.goToAndStop(i, true);
    // Only animate the minimum sticky offset while the lid is moving, never on scroll.
    // The slight mid-animation overshoot is within the existing closed clearance.
    el.style.setProperty('--pc-lid-progress', String(el.dataset.pcActivated ? Math.min(1,lidRise[i]/40) : 0));
  };
  const cancel = () => {
    if (tween) { tween.kill(); tween = null; }
    cancelAnimationFrame(raf);

  };
  const animate = (target, duration, state, onDone = () => {}) => {
    cancel();
    if (reduced.matches || !duration || Math.abs(target - frame) < 0.001) {
      render(target); setState(state); onDone(); return;
    }
    const start = frame, ease = state === 'ajar' ? 'power1.out' : 'power1.inOut';
    if (window.gsap && typeof window.gsap.to === 'function') {
      const value = { frame: start };
      tween = window.gsap.to(value, {
        frame: target, duration, ease, overwrite: true,
        onUpdate: () => render(value.frame),
        onComplete: () => { tween = null; render(target); setState(state); onDone(); }
      });
    } else {
      // Safe fallback if Webflow does not expose its bundled GSAP globally.
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t-t0)/(duration*1000));
        const q = state === 'ajar' ? 1-(1-p)*(1-p) : p < .5 ? 2*p*p : 1-2*(1-p)*(1-p);
        render(start+(target-start)*q);
        if (p < 1) raf = requestAnimationFrame(tick);
        else { render(target); setState(state); onDone(); }
      };
      raf = requestAnimationFrame(tick);
    }
  };
  function setOpen(value) {
    opened = value;
    button.setAttribute('aria-expanded', String(value));
    button.setAttribute('aria-label', value ? 'Close AirPods case' : 'Open AirPods case');
  }
  function moveToOpen() {
    animate(F.open, Math.max(.12,.6*Math.abs(F.open-frame)/(F.open-F.ready)), 'open', () => { if (opened) { opening = false; experiencedOpen = true; } });
  }
  // The visual cue is acknowledged once per page view, independently of lid activation.
  const acknowledgeCue = () => { el.dataset.pcCueSeen = 'true'; };
  const resting = () => (reduced.matches || el.dataset.pcActivated) ? 'ready' : 'unlatched';
  function toggle() {
    if (!active) return;

    acknowledgeCue();
    el.dataset.pcActivated = 'true';
    clearTimeout(cueTimer);
    cancel();
    cancelAnimationFrame(positioning);
    const token = ++activation;
    if (opened) {
      opening = false;
      closing = true;
      setOpen(false);
      // Always close fully (LED on), even when the mouse remains over the case.
      // Restore only scroll initiated by this interaction, after the lid closes.
      // Keep the original position if a rapid reopen interrupts the closing animation.
      animate(F[resting()], Math.max(.12,.7*Math.abs(frame-F[resting()])/(F.open-F.ready)), resting(), () => {
        if (token !== activation || opened) return;
        closing = false;
        if (experiencedOpen && !el.dataset.pcCueDismissed) {
          cueTimer = setTimeout(() => {
            if (!opened && !closing) el.dataset.pcCueDismissed = 'true';
          },650);
        }
        const origin = returnScroll;
        returnScroll = null;
        if (origin !== null && mobile.matches && !reduced.matches) {
          window.scrollTo({top: origin, behavior:'smooth'});
        }
      });
      return;
    }
    closing = false;
    opening = true;
    setOpen(true);
    // D3: only scroll forward, and only if the lid needs reveal travel.
    const target = reveal();
    if (!mobile.matches || !track.hasAttribute('data-pc-native-sticky') || reduced.matches || window.scrollY >= target - 1) {
      moveToOpen(); return;
    }
    if (returnScroll === null) returnScroll = Math.max(0, window.scrollY);
    window.scrollTo({top: target, behavior:'smooth'});
    const deadline = performance.now() + 600;
    const tick = () => {
      if (token !== activation || !opened) return;
      if (window.scrollY >= target - 2 || performance.now() >= deadline) {
        positioning = 0; moveToOpen();
      } else positioning = requestAnimationFrame(tick);
    };
    positioning = requestAnimationFrame(tick);
  }
  function preview() {
    if (!active || opening || closing || reduced.matches) return;
    if (opened) animate(F.openHover,.3,'open-hover');
    else animate(F.ajar,.3,'ajar');
  }
  function restorePreview() {
    if (!active || opening || closing || reduced.matches) return;
    if (opened) animate(F.open,.3,'open');
    else animate(F[resting()],.3,resting());
  }
  button.addEventListener('pointerenter', (e) => {
    hover = e.pointerType === 'mouse';
    if (hover && active) acknowledgeCue();
    if (pointer.matches && hover) preview();
  });
  button.addEventListener('pointerleave', () => {
    hover = false;
    if (pointer.matches && !keyboardFocus) restorePreview();
  });
  button.addEventListener('focus', () => {
    keyboardFocus = button.matches(':focus-visible');
    if (keyboardFocus) { acknowledgeCue(); preview(); }
  });
  button.addEventListener('blur', () => {
    const wasKeyboardFocus = keyboardFocus;
    keyboardFocus = false;
    if (wasKeyboardFocus && !hover) restorePreview();
  });
  button.addEventListener('click', toggle);
  button.addEventListener('keydown', (e) => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
  function reconcile() {
    if (!active || closing) return;
    cancelAnimationFrame(positioning); ++activation;
    if (!mobile.matches || reduced.matches) returnScroll = null;

    if (opened) { animate(F.open,.2,'open', () => { if (opened) { opening = false; experiencedOpen = true; } }); return; }
    const target = !reduced.matches && ((pointer.matches && hover) || keyboardFocus) ? 'ajar' : resting();
    animate(F[target],.3,target);
  }
  pointer.addEventListener('change',reconcile);
  reduced.addEventListener('change',reconcile);
  mobile.addEventListener('change',reconcile);
  function isReady(a) {
    // DOMLoaded alone does not guarantee embedded raster assets are ready.
    return a && a.isLoaded === true && a.totalFrames >= 32 &&
      a.imagePreloader && typeof a.imagePreloader.loadedImages === 'function' &&
      a.imagePreloader.loadedImages();
  }
  function boot() {
    if (active || painted) return;
    let module;
    try { module = window.Webflow.require('lottie'); } catch (_) { return; }
    const registry = module && module.lottie;
    if (!registry || typeof registry.getRegisteredAnimations !== 'function') return;
    anim = registry.getRegisteredAnimations().find(a => a.wrapper === renderer);
    if (!anim || !isReady(anim)) return;
    painted = true;
    anim.pause();
    render(F.ready);
    // Only show native renderer once painted; static image remains until then.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (active) return;
      clearTimeout(loadingTimeout);
      const activate = () => {
        active = true;
        setState('ready');
        button.hidden = false;
        hover = pointer.matches && button.matches(':hover');
        if (hover) acknowledgeCue();
        const fallback = el.querySelector('[data-pc="hero-fallback"]');
        if (fallback) fallback.setAttribute('aria-hidden','true');
        setOpen(false);
        if (!reduced.matches) reconcile();
      };
      // Crossfade the closed LED-off fallback into the LED-on native frame.
      // Keep the fallback opaque below it until the 150ms fade has painted.
      if (reduced.matches) activate();
      else { setState('revealing'); setTimeout(activate,170); }
    }));
  }
  function start() {
    const startTime = performance.now();
    const timer = setInterval(() => {
      if (active || performance.now()-startTime > 90000) clearInterval(timer);
      else boot();
    },100);
    boot();
  }
  // Start only after document assets complete; do not substitute load for Lottie readiness.
  wf.push(() => {
    if (document.readyState === 'complete') start();
    else window.addEventListener('load',start,{once:true});
  });
})();
