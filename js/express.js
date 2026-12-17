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
  try {
    init();
  } catch (e) {
    // A broken script must not leave the configurator hidden
    document.documentElement.classList.remove('pc-wait');
    document.documentElement.classList.add('pc-ready');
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
  if (!preview) return;

  // ---- Data from the CMS ----------------------------------------------------

  var models = {};
  var modelOrder = [];
  $$('[data-pc="model-data"]').forEach(function (el) {
    var slug = attr(el, 'model');
    if (!slug) return;
    models[slug] = {
      slug: slug,
      name: attr(el, 'name'),
      price: Number(attr(el, 'price')) || 0,
      inside: src(pc('inside', el)),
      led: src(pc('led', el))
    };
    modelOrder.push(slug);
  });

  var renders = {};
  var paints = {};
  var finishes = {};
  $$('[data-pc="render-data"]').forEach(function (el) {
    var key = [attr(el, 'model'), attr(el, 'paint'), attr(el, 'finish')].join('|');
    renders[key] = src(pc('shade', el));
    paints[attr(el, 'paint')] = { name: attr(el, 'paint-name'), price: Number(attr(el, 'paint-price')) || 0 };
    finishes[attr(el, 'finish')] = { name: attr(el, 'finish-name'), price: Number(attr(el, 'finish-price')) || 0 };
  });

  var colors = {};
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
    document.documentElement.classList.remove('pc-wait');
    document.documentElement.classList.add('pc-ready');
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

  // Base targets of the two buttons as set in Webflow (/checkout, /custom)
  var linkBase = {};
  ['order', 'customize'].forEach(function (k) {
    if (ui[k]) linkBase[k] = ui[k].getAttribute('href') || '';
  });

  // Webflow may render the custom checkbox as a div next to a hidden input
  var finishLabel = ui.finish ? ui.finish.closest('label') || ui.finish.parentElement : null;
  var finishInput = ui.finish && ui.finish.matches('input') ? ui.finish
    : finishLabel ? $('input[type="checkbox"]', finishLabel) : null;
  var finishVisual = finishLabel ? $('.w-checkbox-input', finishLabel) || ui.finish : ui.finish;

  // ---- State ----------------------------------------------------------------

  var params = new URLSearchParams(location.search);
  var state = {
    model: models[params.get('model')] ? params.get('model') : modelOrder[0],
    color: colors[params.get('color')] ? params.get('color') : (colors[DEFAULTS.color] ? DEFAULTS.color : Object.keys(colors)[0]),
    finish: finishes[params.get('finish')] ? params.get('finish') : DEFAULTS.finish
  };

  function current() {
    var model = models[state.model];
    var color = colors[state.color];
    var paint = paints[color.paint] || { name: color.paint, price: 0 };
    var finish = finishes[state.finish] || { name: state.finish, price: 0 };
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

  var loaded = {};
  function swapImage(img, url, done) {
    done = done || function () {};
    if (!img || !url || src(img) === url) return done();
    var apply = function () {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.setAttribute('src', url);
      done();
    };
    if (loaded[url]) return apply();
    var pre = new Image();
    pre.onload = function () { loaded[url] = true; apply(); };
    pre.onerror = done;
    pre.src = url;
  }

  // The <head> snippet hides the configurable parts (class "pc-wait") when the
  // URL carries a selection, so the default Petrol never flashes. Reveal them
  // only once the first render, including the shading layer, is in place:
  // never show a wrong combination, however slow the image is.
  var revealed = false;
  function reveal() {
    if (revealed) return;
    revealed = true;
    document.documentElement.classList.remove('pc-wait');
  }

  function money(n) {
    return '$' + n.toLocaleString('en-US');
  }

  // Ship date, Austin time. Express orders are painted within 24 hours on
  // business days: an order placed on a business day before 2 pm ships the
  // next business day; later, or on a weekend, it ships one business day after.
  // Public holidays are not taken into account.
  var STUDIO_TZ = 'America/Chicago';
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

  function render() {
    var c = current();

    if (ui.fill && c.color.hex) ui.fill.style.backgroundColor = c.color.hex;
    swapImage(ui.shade, c.shade, reveal);
    swapImage(ui.inside, c.model.inside);
    swapImage(ui.led, c.model.led);

    if (ui.name) ui.name.textContent = c.color.name;
    if (ui.spec) ui.spec.textContent = c.paint.name + ' · ' + c.finish.name;
    if (ui.price) ui.price.textContent = money(c.total);
    // The price in the markup is a placeholder (the CMS holds only its parts):
    // the <head> snippet keeps it hidden until the real total is in place.
    document.documentElement.classList.add('pc-ready');
    if (ui.order) ui.order.setAttribute('href', withSelection(linkBase.order));
    if (ui.customize) ui.customize.setAttribute('href', withSelection(linkBase.customize));
    preview.setAttribute('aria-label',
      c.model.name + ' in ' + c.paint.name + ' ' + c.color.name + ', ' + c.finish.name + ' finish');

    Object.keys(colors).forEach(function (slug) {
      var on = slug === state.color;
      colors[slug].el.classList.toggle('is-selected', on);
      colors[slug].el.setAttribute('aria-checked', on ? 'true' : 'false');
      colors[slug].el.tabIndex = on ? 0 : -1;
    });

    var matte = state.finish === 'matte';
    if (finishInput) finishInput.checked = matte;
    if (finishVisual) finishVisual.classList.toggle('is-on', matte);
    if (ui.finish) ui.finish.setAttribute('aria-checked', matte ? 'true' : 'false');

    if (ui.model) ui.model.value = state.model;

    var next = new URLSearchParams(location.search);
    next.set('model', state.model);
    next.set('color', state.color);
    next.set('finish', state.finish);
    history.replaceState(null, '', location.pathname + '?' + next.toString() + location.hash);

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
    if (tab && !tab.classList.contains('w--current')) tab.click();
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
      if (models[ui.model.value]) { state.model = ui.model.value; render(); }
    });
  }

  $$('.w-dyn-items').forEach(function (list) {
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
      state.color = slug;
      render();
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        state.color = slug;
        render();
      }
    });
  });

  if (finishInput) {
    finishInput.addEventListener('change', function () {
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

  if (ui.note) {
    var noteBase = ui.note.textContent.trim();
    ui.note.textContent = 'Ships ' + shipDate() + (noteBase ? ' · ' + noteBase : '');
  }

  render();

  // Tabs are wired by webflow.js, so switch the tab once Webflow is ready
  window.Webflow = window.Webflow || [];
  window.Webflow.push(function () {
    openPaintTab(colors[state.color].paint);
  });

  if ('requestIdleCallback' in window) requestIdleCallback(preloadModel);
  else setTimeout(preloadModel, 1500);
  }
})();
