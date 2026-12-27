/*
 * Pod Candy — Express configurator
 * Page: Express (/express)
 * Loaded by js/loader.js with data-pc-entry="express".
 *
 * Everything the script needs is rendered by Webflow from the CMS:
 *   [data-pc="model-data"]   hidden Models list: data-pc-model, -name, -price,
 *                            child images [data-pc="inside"], [data-pc="led"]
 *   [data-pc="render-data"]  hidden Renders list: data-pc-model, -paint, -paint-name,
 *                            -paint-price, -finish, -finish-name, -finish-price,
 *                            child image [data-pc="shade"]
 *   [data-pc="swatch"]       color swatches in the native Tabs: data-pc-paint,
 *                            -color, -name; the color itself is the background of
 *                            the child [data-pc="swatch-color"] (bound in Designer)
 *
 * Price = model base price + paint surcharge + finish surcharge.
 * The URL keeps the selection: ?model=airpods-2&color=metallic-petrol&finish=gloss
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var flow = window.PodCandy && window.PodCandy.flow;

  function fail(reason) {
    if (flow) return flow.fail(reason);
    root.setAttribute('data-pc-flow', 'error');
    root.classList.remove('pc-wait', 'pc-loading', 'pc-ready');
    return false;
  }

  if (!flow || root.getAttribute('data-pc-flow') !== 'loading') {
    fail('order flow unavailable');
    return;
  }
  try {
    init();
  } catch (e) {
    fail('express initialization failed');
    throw e;
  }

  function init() {

  var DEFAULTS = { color: 'metallic-petrol', finish: 'gloss' };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var pc = function (name, root) { return $('[data-pc="' + name + '"]', root); };
  var attr = function (el, name) { return el ? el.getAttribute('data-pc-' + name) || '' : ''; };
  var src = function (img) { return img ? img.getAttribute('src') || '' : ''; };

  var preview = pc('preview');
  if (!preview) { fail('missing preview'); return; }
  function price(value) {
    return value.trim() === '' ? NaN : Number(value);
  }

  // ---- Data from the CMS ----------------------------------------------------

  var models = Object.create(null);
  var modelOrder = [];
  $$('[data-pc="model-data"]').forEach(function (el) {
    var slug = attr(el, 'model');
    if (!slug) return;
    models[slug] = {
      slug: slug,
      name: attr(el, 'name'),
      price: price(attr(el, 'price')),
      inside: src(pc('inside', el)),
      led: src(pc('led', el))
    };
    modelOrder.push(slug);
  });

  var renders = Object.create(null);
  var paints = Object.create(null);
  var finishes = Object.create(null);
  $$('[data-pc="render-data"]').forEach(function (el) {
    var key = [attr(el, 'model'), attr(el, 'paint'), attr(el, 'finish')].join('|');
    renders[key] = src(pc('shade', el));
    paints[attr(el, 'paint')] = { name: attr(el, 'paint-name'), price: price(attr(el, 'paint-price')) };
    finishes[attr(el, 'finish')] = { name: attr(el, 'finish-name'), price: price(attr(el, 'finish-price')) };
  });

  var colors = Object.create(null);
  $$('[data-pc="swatch"]').forEach(function (el) {
    var slug = attr(el, 'color');
    if (!slug) return;
    var dot = pc('swatch-color', el);
    colors[slug] = {
      slug: slug,
      name: attr(el, 'name'),
      paint: attr(el, 'paint'),
      hex: dot ? getComputedStyle(dot).backgroundColor : '',
      el: el
    };
  });

  if (!modelOrder.length || !Object.keys(colors).length) {
    console.warn('[pod-candy] express: CMS data not found on the page');
    fail('CMS data not found');
    return;
  }

  // ---- Elements -------------------------------------------------------------

  var ui = {
    model: pc('model'),
    finish: pc('finish'),
    fill: pc('fill'),
    shade: pc('layer-shade'),
    inside: pc('layer-inside'),
    led: pc('layer-led'),
    name: pc('name'),
    spec: pc('spec'),
    price: pc('price'),
    note: pc('note'),
    order: pc('order'),
    customize: pc('customize')
  };

  // In the migrated markup the links have no usable static destination.
  // These are the two approved flow routes, not URLs copied from placeholders.
  var linkBase = { order: '/checkout', customize: '/custom' };
  if (['model','finish','fill','shade','inside','led','name','spec','price','order','customize'].some(function (k) { return !ui[k]; })) {
    fail('missing configurator elements');
    return;
  }

  // Webflow may render the custom checkbox as a div next to a hidden input
  var finishLabel = ui.finish ? ui.finish.closest('label') || ui.finish.parentElement : null;
  var finishInput = ui.finish && ui.finish.matches('input') ? ui.finish
    : finishLabel ? $('input[type="checkbox"]', finishLabel) : null;
  var finishVisual = finishLabel ? $('.w-checkbox-input', finishLabel) || ui.finish : ui.finish;

  // ---- State ----------------------------------------------------------------

  var params = new URLSearchParams(location.search);
  if (['model', 'color', 'finish'].some(function (key) {
    var map = key === 'model' ? models : key === 'color' ? colors : finishes;
    return params.getAll(key).length > 1 || (params.has(key) && !map[params.get(key)]);
  })) {
    fail('invalid selection in URL');
    return;
  }
  var state = {
    model: models[params.get('model')] ? params.get('model') : modelOrder[0],
    color: colors[params.get('color')] ? params.get('color') : DEFAULTS.color,
    finish: finishes[params.get('finish')] ? params.get('finish') : DEFAULTS.finish
  };

  function current() {
    var model = models[state.model];
    var color = colors[state.color];
    if ((!model || !color || !paints[color.paint] || !finishes[state.finish])) {
      throw new Error('Invalid CMS selection');
    }
    var paint = paints[color.paint];
    var finish = finishes[state.finish];
    return {
      model: model,
      color: color,
      paint: paint,
      finish: finish,
      total: model.price + paint.price + finish.price,
      shade: renders[[model.slug, color.paint, state.finish].join('|')] || ''
    };
  }

  // ---- Rendering ------------------------------------------------------------

  // A configuration is shown only when all its layers have loaded and decoded: the fill
  // color, shading, inside and LED appear together, so a slow connection never
  // shows a bare color square or a mix of the old and new configuration.
  // While layers load, the <head> snippet dims and locks the controls
  // (class "pc-loading"); on the first load it also keeps the preview hidden
  // (class "pc-wait").
  var loaded = {};
  function preload(url, done) {
    if (!url) return done(false);
    if (loaded[url]) return done(true);
    var pre = new Image();
    pre.onload = function () { loaded[url] = true; done(true); };
    pre.onerror = function () { done(false); };
    pre.src = url;
  }

  // Wait for a layer: the image already on the page, or a new file.
  function whenReady(img, url, done) {
    if (img && url && src(img) === url && !loaded[url]) {
      if (img.complete && img.naturalWidth) { loaded[url] = true; return done(true); }
      if (img.complete && !img.naturalWidth) return done(false);
      var finish = function (e) {
        img.removeEventListener('load', finish);
        img.removeEventListener('error', finish);
        var ok = e.type === 'load';
        if (ok) loaded[url] = true;
        done(ok);
      };
      img.addEventListener('load', finish);
      img.addEventListener('error', finish);
      return;
    }
    preload(url, done);
  }

  // "Loaded" is not "ready to paint": phones (Safari above all) decode AVIF
  // after the load event, so for a few frames only the fill color would show.
  // Wait for the decode too: the picture already on the page, or a copy of the
  // new file (decoding it fills the browser's cache, so the swap paints at
  // once). Without decode(), a successful load is sufficient. A decode error
  // cannot advance a guarded order flow.
  function whenDecoded(img, url, done) {
    var target = img && url && src(img) === url ? img : null;
    if (!target && url) { target = new Image(); target.src = url; }
    if (!target) return done(false);
    if (typeof target.decode !== 'function') return done(true);
    target.decode().then(function () { done(true); }, function () { done(false); });
  }

  function setImage(img, url) {
    if (!img || !url || src(img) === url) return;
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.setAttribute('src', url);
  }

  var busy = false;
  function setBusy(on) {
    busy = on;
    document.documentElement.classList.toggle('pc-loading', on);
    preview.setAttribute('aria-busy', on ? 'true' : 'false');
  }

  var revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    document.documentElement.classList.remove('pc-wait');
    if ('requestIdleCallback' in window) requestIdleCallback(preloadModel);
    else setTimeout(preloadModel, 1500);
  }

  function money(n) {
    return '$' + n.toLocaleString('en-US');
  }

  // Ship date, Los Angeles time (the studio's city). Express orders are painted
  // within 24 hours on business days: an order placed on a business day before
  // 2 pm ships the next business day; later, or on a weekend, it ships one
  // business day after. Public holidays are not taken into account.
  var STUDIO_TZ = 'America/Los_Angeles';
  var CUTOFF_HOUR = 14;
  function shipDate() {
    var parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: STUDIO_TZ, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = Number(p.value); });
    var day = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
    var isBusiness = function (d) { var w = d.getUTCDay(); return w !== 0 && w !== 6; };
    var nextBusiness = function (d) {
      do { d.setUTCDate(d.getUTCDate() + 1); } while (!isBusiness(d));
      return d;
    };
    var ship = nextBusiness(new Date(day));
    if (!isBusiness(day) || parts.hour >= CUTOFF_HOUR) ship = nextBusiness(ship);
    return ship.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
  }

  function withSelection(base) {
    if (!base) return base;
    var url = new URL(base, location.origin);
    url.searchParams.set('from', 'express');
    url.searchParams.set('model', state.model);
    url.searchParams.set('color', state.color);
    url.searchParams.set('finish', state.finish);
    return url.pathname + url.search;
  }

  // Controls reflect the choice at once; the preview, texts and links change
  // together once the layers are ready. The latest choice wins.
  // The layers in the markup already show the default (Petrol, Gloss): on a
  // first visit with that selection keep them instead of downloading the CMS
  // copies of the same pictures.
  var token = 0;
  var first = true;
  function render() {
    if (!flow.lock()) return;
    var mine = ++token;
    var c;
    try {
      c = current();
      if ((!c.model.name || !c.color.name || !c.color.hex || !c.paint.name || !c.finish.name ||
          ![c.model.price, c.paint.price, c.finish.price, c.total].every(function (n) { return Number.isFinite(n) && n >= 0; }) ||
          c.model.price <= 0 || !c.shade || !c.model.inside || !c.model.led)) {
        return fail('incomplete CMS configuration');
      }
    } catch (e) {
      fail('invalid CMS configuration');
      return;
    }
    var keep = first && state.model === modelOrder[0] &&
      state.color === DEFAULTS.color && state.finish === DEFAULTS.finish;
    first = false;
    if (keep) {
      c.shade = src(ui.shade) || c.shade;
      c.model = Object.create(c.model);
      c.model.inside = src(ui.inside) || c.model.inside;
      c.model.led = src(ui.led) || c.model.led;
    }
    markSelection();
    setBusy(true);
    var pending = 3;
    var one = function (ok) {
      if (mine !== token || root.getAttribute('data-pc-flow') !== 'loading') return;
      if (!ok) return fail('configuration image failed to load or decode');
      if (--pending === 0) {
        try { commit(c); } catch (e) { fail('configuration update failed'); throw e; }
      }
    };
    [[ui.shade, c.shade], [ui.inside, c.model.inside], [ui.led, c.model.led]].forEach(function (layer) {
      whenReady(layer[0], layer[1], function (ok) {
        if (!ok) return one(false);
        whenDecoded(layer[0], layer[1], one);
      });
    });
  }

  function markSelection() {
    Object.keys(colors).forEach(function (slug) {
      var on = slug === state.color;
      colors[slug].el.classList.toggle('is-selected', on);
      colors[slug].el.setAttribute('aria-checked', on ? 'true' : 'false');
      colors[slug].el.tabIndex = on ? 0 : -1;
    });

    var matte = state.finish === 'matte';
    if (finishInput) finishInput.checked = matte;
    if (finishVisual) {
      finishVisual.classList.toggle('is-on', matte);
      finishVisual.classList.toggle('w--redirected-checked', matte);
    }
    if (ui.finish) ui.finish.setAttribute('aria-checked', matte ? 'true' : 'false');

    if (ui.model) ui.model.value = state.model;
  }

  function commit(c) {
    if (ui.fill && c.color.hex) ui.fill.style.backgroundColor = c.color.hex;
    setImage(ui.shade, c.shade);
    setImage(ui.inside, c.model.inside);
    setImage(ui.led, c.model.led);

    if (ui.name) ui.name.textContent = c.color.name;
    if (ui.spec) ui.spec.textContent = c.paint.name + ' · ' + c.finish.name;
    if (ui.price) ui.price.textContent = money(c.total);
    // The price in the markup is a placeholder (the CMS holds only its parts):
    // the <head> snippet keeps it hidden until the real total is in place.
    if (ui.order) ui.order.setAttribute('href', withSelection(linkBase.order));
    if (ui.customize) ui.customize.setAttribute('href', withSelection(linkBase.customize));
    preview.setAttribute('aria-label',
      c.model.name + ' in ' + c.paint.name + ' ' + c.color.name + ', ' + c.finish.name + ' finish');
    var next = new URLSearchParams(location.search);
    next.set('model', state.model);
    next.set('color', state.color);
    next.set('finish', state.finish);
    history.replaceState(null, '', location.pathname + '?' + next.toString() + location.hash);
    if (!flow.ready(2)) return;
    root.classList.add('pc-ready');
    setBusy(false);
    reveal();

    document.dispatchEvent(new CustomEvent('pc:express-change', {
      detail: {
        model: c.model.slug,
        paint: c.color.paint,
        color: c.color.slug,
        finish: state.finish,
        total: c.total
      }
    }));
  }

  // Show the tab of the selected color's paint (native Webflow Tabs)
  function openPaintTab(paint) {
    var tab = $('[data-pc="paint-tab"][data-pc-paint="' + paint + '"]');
    if (!tab || tab.classList.contains('w--current')) return;
    var previousFocus = document.activeElement;
    tab.click();
    // Native Tabs focus the selected tab even for a programmatic deep-link click.
    // Keep any real focus the visitor had; otherwise return to the normal page entry state.
    if (document.activeElement === tab && previousFocus !== tab) {
      if (previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement &&
          previousFocus.isConnected && typeof previousFocus.focus === 'function') {
        previousFocus.focus({ preventScroll: true });
      }
      if (document.activeElement === tab) tab.blur();
    }
  }

  // ---- Controls -------------------------------------------------------------

  if (ui.model) {
    ui.model.innerHTML = '';
    modelOrder.forEach(function (slug) {
      var opt = document.createElement('option');
      opt.value = slug;
      opt.textContent = models[slug].name;
      ui.model.appendChild(opt);
    });
    ui.model.addEventListener('change', function () {
      if (busy) { ui.model.value = state.model; return; }
      if (models[ui.model.value]) { state.model = ui.model.value; render(); }
    });
  }

  $$('[data-pc="palette-grid"]').forEach(function (list) {
    if (pc('swatch', list)) {
      list.setAttribute('role', 'radiogroup');
      list.setAttribute('aria-label', 'Color');
    }
  });

  Object.keys(colors).forEach(function (slug) {
    var el = colors[slug].el;
    el.setAttribute('role', 'radio');
    el.setAttribute('aria-label', colors[slug].name);
    el.addEventListener('click', function () {
      if (busy || slug === state.color) return;
      state.color = slug;
      render();
    });
    el.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 :
        e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (step) {
        e.preventDefault();
        if (busy) return;
        var group = el.closest('[role="radiogroup"]');
        if (!group) return;
        var options = $$('[data-pc="swatch"]', group).filter(function (node) {
          return node.getClientRects().length && colors[attr(node, 'color')];
        });
        var index = options.indexOf(el);
        if (index < 0 || options.length < 2) return;
        var next = options[(index + step + options.length) % options.length];
        state.color = attr(next, 'color');
        render();
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (busy) return;
        state.color = slug;
        render();
      }
    });
  });

  if (finishInput) {
    finishInput.addEventListener('change', function () {
      // Webflow's delegated checkbox handler may run after this listener.
      // Reconcile its visual class after the change event has finished bubbling.
      if (finishVisual) setTimeout(function () {
        finishVisual.classList.toggle('w--redirected-checked', state.finish === 'matte');
      }, 0);
      if (busy) { finishInput.checked = state.finish === 'matte'; return; }
      state.finish = finishInput.checked ? 'matte' : 'gloss';
      render();
    });
  }

  // Preload the shading layers of the current model in the background
  function preloadModel() {
    Object.keys(renders).forEach(function (key) {
      if (key.indexOf(state.model + '|') === 0 && renders[key] && !loaded[renders[key]]) {
        var img = new Image();
        img.onload = function () { loaded[renders[key]] = true; };
        img.src = renders[key];
      }
    });
  }

  // ---- Start ----------------------------------------------------------------

  // The markup holds a placeholder with the widest possible date ("Ships Wed,
  // May 10 · AirPods included"; it is a skeleton until the script runs), so the
  // real date is never wider, never rewraps the line and never shifts the
  // column. Only the part before the first " · " changes.
  if (ui.note) {
    var noteText = ui.note.textContent.trim();
    var rest = /^ships\b/i.test(noteText) ? noteText.split(' · ').slice(1).join(' · ') : noteText;
    ui.note.textContent = 'Ships ' + shipDate() + (rest ? ' · ' + rest : '');
  }

  render();

  // ---- Phone: crop the sticky preview ---------------------------------------
  // On phones (Webflow "tiny") the preview sticks to the top while the controls
  // scroll under it (native position: sticky). Over the next 120 px of scroll
  // the crop window rises 82 px and the case moves down 82 px, so the case stays
  // put while its bottom is cut just below the LED, and the bottom fade shows.
  // The look lives in Webflow classes; this only sets the progress. Positions
  // are read on every frame, so late fonts or pictures can't throw it off.
  // Transforms and opacity only: no layout work while scrolling.
  (function () {
    var crop = pc('preview-crop', preview);
    var shot = pc('preview-render', preview);
    var fade = pc('preview-fade', preview);
    var controls = pc('controls');
    if (!crop || !shot || !fade || !controls) return;
    var phone = window.matchMedia('(max-width: 479px)');
    var CUT = 82, RANGE = 120;
    var last = -1, queued = false;

    function apply(p) {
      if (p === last) return;
      last = p;
      var y = (CUT * p).toFixed(2);
      crop.style.transform = p ? 'translate3d(0,-' + y + 'px,0)' : '';
      shot.style.transform = p ? 'translate3d(0,' + y + 'px,0)' : '';
      fade.style.opacity = p ? p.toFixed(3) : '';
    }

    function update() {
      queued = false;
      if (!phone.matches) return apply(0);
      // The controls sit one row gap below the preview: when the preview has
      // just stuck, their top is the preview height plus that gap.
      var gap = parseFloat(getComputedStyle(preview.parentNode).rowGap) || 0;
      var start = preview.offsetHeight + gap;
      var p = (start - controls.getBoundingClientRect().top) / RANGE;
      apply(p <= 0 ? 0 : p >= 1 ? 1 : p);
    }

    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (phone.addEventListener) phone.addEventListener('change', queue);
    queue();
  })();

  // Keep scrolling native. Draw the rail outside Webflow's clipped tab content.
  function setupPaletteScrollbars() {
    if (!window.ResizeObserver || !window.CSS || !CSS.supports('scrollbar-width', 'none')) return;
    var style = document.createElement('style');
    style.textContent = [
      '.express_palette.has-rail { scrollbar-width: none; }',
      '.express_palette-scrollbar { position: absolute; z-index: 1; width: 14px; touch-action: none; cursor: pointer; }',
      '.express_palette-scrollbar::before, .express_palette-scrollbar-thumb { position: absolute; left: 6px; width: 2px; border-radius: 999px; }',
      '.express_palette-scrollbar::before { content: ""; inset-block: 0; background: rgb(255 255 255 / 12%); }',
      '.express_palette-scrollbar-thumb { top: 0; background: rgb(255 255 255 / 40%); }',
      '@media (forced-colors: active) { .express_palette.has-rail { scrollbar-width: auto; } .express_palette-scrollbar { display: none; } }'
    ].join('\n');
    document.head.appendChild(style);

    $$('[data-pc="palette"]').forEach(function (box) {
      var tabs = box.closest('.w-tabs');
      var grid = pc('palette-grid', box);
      if (!tabs || !grid) return;
      var rail = document.createElement('div');
      var thumb = document.createElement('div');
      rail.className = 'express_palette-scrollbar';
      rail.setAttribute('aria-hidden', 'true');
      rail.hidden = true;
      thumb.className = 'express_palette-scrollbar-thumb';
      rail.appendChild(thumb);
      tabs.appendChild(rail);
      box.classList.add('has-rail');

      var range, travel, grab;
      function paint() {
        if (rail.hidden) return;
        var progress = Math.max(0, Math.min(1, box.scrollTop / range));
        thumb.style.transform = 'translateY(' + travel * progress + 'px)';
      }
      function measure() {
        var height = box.clientHeight;
        range = box.scrollHeight - height;
        rail.hidden = !height || range <= 0;
        if (rail.hidden) return;
        var rect = box.getBoundingClientRect();
        var origin = tabs.getBoundingClientRect();
        rail.style.top = rect.top - origin.top - tabs.clientTop + 'px';
        // The 14px hit area starts 4px out, placing its centered 2px line at 10px.
        rail.style.left = rect.right - origin.left - tabs.clientLeft + 4 + 'px';
        rail.style.height = height + 'px';
        var size = height * height / box.scrollHeight;
        travel = height - size;
        thumb.style.height = size + 'px';
        paint();
      }
      function drag(e) {
        if (!rail.hasPointerCapture(e.pointerId) || !travel) return;
        box.scrollTop = (e.clientY - rail.getBoundingClientRect().top - grab) * range / travel;
      }
      rail.addEventListener('pointerdown', function (e) {
        if (e.button !== 0 || !e.isPrimary) return;
        var rect = thumb.getBoundingClientRect();
        grab = e.clientY >= rect.top && e.clientY <= rect.bottom ? e.clientY - rect.top : rect.height / 2;
        rail.setPointerCapture(e.pointerId);
        drag(e);
      });
      rail.addEventListener('pointermove', drag);
      box.addEventListener('scroll', paint, { passive: true });
      var observer = new ResizeObserver(measure);
      [tabs, box, grid].forEach(function (node) { observer.observe(node); });
      measure();
    });
  }

  // Tabs are wired by webflow.js, so switch the tab once Webflow is ready
  window.Webflow = window.Webflow || [];
  window.Webflow.push(function () {
    openPaintTab(colors[state.color].paint);
    setupPaletteScrollbars();
  });
  }
})();
