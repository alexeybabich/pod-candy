/*
 * Pod Candy — catalog
 * Shared by the order-flow pages (Custom, Checkout, Order Confirmation).
 * Loaded before the page script: data-pc-entry="catalog,custom".
 *
 * Reads the hidden CMS lists inside [data-pc="catalog"]:
 *   [data-pc="model-data"]   data-pc-model, -name, -price; images [data-pc="inside"], [data-pc="led"]
 *   [data-pc="render-data"]  data-pc-model, -paint, -paint-name, -paint-price,
 *                            -finish, -finish-name, -finish-price; image [data-pc="shade"]
 *   [data-pc="color-data"]   data-pc-color, -name, -paint; the color is the background
 *                            of the child [data-pc="color-hex"] (bound in Designer)
 *   [data-pc="look-data"]    data-pc-look, -name, -price, -order, -lead-time; image [data-pc="look-photo"]
 *   [data-pc="dest-data"]    data-pc-dest, -name, -price, -text, -order (Shipping Destinations; optional)
 *
 * Exposes window.PodCandy.catalog.
 */
(function () {
  'use strict';

  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var pc = function (name, root) { return (root || document).querySelector('[data-pc="' + name + '"]'); };
  var attr = function (el, name) { return el ? el.getAttribute('data-pc-' + name) || '' : ''; };
  var src = function (img) { return img ? img.getAttribute('src') || '' : ''; };
  var num = function (v) { return Number(v) || 0; };
  var priceOK = function (v) { return v.trim() !== '' && Number.isFinite(Number(v)) && Number(v) >= 0; };

  var models = Object.create(null), renders = Object.create(null), paints = Object.create(null),
    finishes = Object.create(null), colors = Object.create(null), looks = Object.create(null), dests = Object.create(null);
  var destList = [];
  var firstModel = '';

  $$('[data-pc="model-data"]').forEach(function (el) {
    var slug = attr(el, 'model');
    if (!slug) return;
    if (!firstModel) firstModel = slug;
    models[slug] = { slug: slug, name: attr(el, 'name'), price: num(attr(el, 'price')), priceOK: priceOK(attr(el, 'price')), inside: src(pc('inside', el)), led: src(pc('led', el)) };
  });

  $$('[data-pc="render-data"]').forEach(function (el) {
    renders[[attr(el, 'model'), attr(el, 'paint'), attr(el, 'finish')].join('|')] = src(pc('shade', el));
    paints[attr(el, 'paint')] = { slug: attr(el, 'paint'), name: attr(el, 'paint-name'), price: num(attr(el, 'paint-price')), priceOK: priceOK(attr(el, 'paint-price')) };
    finishes[attr(el, 'finish')] = { slug: attr(el, 'finish'), name: attr(el, 'finish-name'), price: num(attr(el, 'finish-price')), priceOK: priceOK(attr(el, 'finish-price')) };
  });

  $$('[data-pc="color-data"]').forEach(function (el) {
    var slug = attr(el, 'color');
    if (!slug) return;
    var dot = pc('color-hex', el);
    colors[slug] = { slug: slug, name: attr(el, 'name'), paint: attr(el, 'paint'), hex: dot ? getComputedStyle(dot).backgroundColor : '' };
  });

  $$('[data-pc="look-data"]').forEach(function (el) {
    var slug = attr(el, 'look');
    if (!slug) return;
    looks[slug] = { slug: slug, leadTime: attr(el, 'lead-time').trim(), name: attr(el, 'name'), price: num(attr(el, 'price')), priceOK: priceOK(attr(el, 'price')), order: num(attr(el, 'order')), photo: src(pc('look-photo', el)) };
  });

  $$('[data-pc="dest-data"]').forEach(function (el) {
    var slug = attr(el, 'dest');
    if (!slug) return;
    dests[slug] = { slug: slug, name: attr(el, 'name'), price: num(attr(el, 'price')), priceOK: priceOK(attr(el, 'price')), text: attr(el, 'text'), order: num(attr(el, 'order')) };
    destList.push(dests[slug]);
  });
  destList.sort(function (a, b) { return a.order - b.order; });

  // Find a destination by a select value: slug, name or option text.
  function dest(value) {
    if (!value) return null;
    var v = String(value).trim().toLowerCase();
    return dests[v] || destList.filter(function (d) { return d.name.toLowerCase() === v; })[0] || null;
  }

  // An Express selection, resolved against the CMS. Returns null if it isn't valid.
  function express(params) {
    var color = colors[params.get('color')];
    if (!color) return null;
    var model = models[params.get('model')] || models[firstModel];
    var finish = finishes[params.get('finish')] || finishes.gloss;
    var paint = paints[color.paint];
    if (!model || !finish || !paint) return null;
    return {
      model: model, color: color, paint: paint, finish: finish,
      total: model.price + paint.price + finish.price,
      shade: renders[[model.slug, paint.slug, finish.slug].join('|')] || ''
    };
  }

  function look(params) {
    return looks[params.get('look')] || null;
  }

  // A custom design with no starting point: the base model, unpainted, as a clear case.
  // Same render layers as Paint Express, with a transparent fill.
  function clear() {
    var model = models[firstModel];
    var finish = finishes.gloss;
    var base = colors['metallic-petrol'];
    var paint = base && paints[base.paint];
    if (!model || !finish || !paint) return null;
    return {
      model: model, finish: finish, paint: paint,
      color: { name: 'Clear case', slug: 'clear', hex: 'transparent' },
      shade: renders[[model.slug, paint.slug, finish.slug].join('|')] || ''
    };
  }

  // Opt-in strict resolvers: no substitution of missing/invalid order data.
  // The legacy helpers above remain available until the other flows are migrated.
  function validSelection(sel) {
    return !!(sel && sel.model && sel.model.name && sel.model.priceOK && sel.model.price > 0 &&
      sel.color && sel.color.name && sel.color.hex && sel.paint && sel.paint.name && sel.paint.priceOK &&
      sel.finish && sel.finish.name && sel.finish.priceOK && Number.isFinite(sel.total) &&
      sel.total > 0 && sel.shade && sel.model.inside && sel.model.led);
  }
  function oneParam(params, key) {
    var values = params.getAll(key);
    return values.length === 1 && values[0] ? values[0] : null;
  }
  function expressStrict(params) {
    var model = oneParam(params, 'model'), color = oneParam(params, 'color'), finish = oneParam(params, 'finish');
    if (!model || !color || !finish || !models[model] || !colors[color] || !finishes[finish]) return null;
    var sel = express(params);
    return validSelection(sel) ? sel : null;
  }
  function lookStrict(params) {
    var slug = oneParam(params, 'look');
    var item = slug && looks[slug];
    return item && item.name && item.photo && item.priceOK && item.price > 0 &&
      Number.isInteger(item.order) && item.order > 0 ? item : null;
  }
  function clearStrict() {
    var sel = clear();
    if (!sel) return null;
    // The clear render deliberately reuses the base model's shading layers,
    // but carries no painted color or surcharge as an order identity.
    return sel.model.name && sel.model.priceOK && sel.model.price > 0 &&
      sel.finish.name && sel.finish.priceOK && sel.paint.name && sel.paint.priceOK &&
      sel.shade && sel.model.inside && sel.model.led ? sel : null;
  }

  // The v1 demo supports these two known destination/tax policies only.
  function destStrict(slug) {
    if (slug !== 'inside-us' && slug !== 'outside-us') return null;
    var d = dests[slug];
    return d && d.name && d.text && d.priceOK && Number.isFinite(d.price) && d.price >= 0 ? d : null;
  }

  // Shared order identity contract for Checkout and Order Confirmation.
  // Only Checkout permits the destination to be omitted on initial arrival.
  function resolveOrderStrict(params, requireDestination) {
    var fields = ['from', 'base', 'model', 'color', 'finish', 'look', 'dest', 'idea'];
    if (fields.some(function (k) { return params.getAll(k).length > 1; })) return null;
    var from = oneParam(params, 'from');
    if (from !== 'express' && from !== 'look' && from !== 'custom') return null;
    var custom = from === 'custom';
    if (!custom && (params.has('base') || params.has('idea'))) return null;
    var base = custom ? oneParam(params, 'base') : from;
    var hasExpress = ['model', 'color', 'finish'].some(function (k) { return params.has(k); });
    var sel = null, look = null;
    if (base === 'express' && !params.has('look')) sel = expressStrict(params);
    else if (base === 'look' && !hasExpress) look = lookStrict(params);
    else if (custom && base === 'blank' && !hasExpress && !params.has('look')) sel = clearStrict();
    else return null;
    if (!sel && !look) return null;
    var destination = null;
    if (custom && params.has('dest')) return null;
    if (!custom && params.has('dest')) {
      destination = destStrict(oneParam(params, 'dest'));
      if (!destination) return null;
    } else if (!custom && requireDestination) return null;
    return { custom: custom, base: base, blank: custom && base === 'blank', idea: custom ? idea(params) : '',
      sel: sel, look: look, destination: destination };
  }

  function demoPricingStrict(summary) {
    if (!summary) return null;
    var rawDeposit = summary.getAttribute('data-pc-deposit') || '', rawTax = summary.getAttribute('data-pc-tax') || '';
    if (!priceOK(rawDeposit) || !priceOK(rawTax)) return null;
    var deposit = Number(rawDeposit), taxRate = Number(rawTax);
    return deposit > 0 && taxRate <= 100 ? { deposit: deposit, taxRate: taxRate } : null;
  }

  // The customer's idea from Custom, carried in the URL as ?idea=… (capped).
  var IDEA_MAX = 280;
  function idea(params) {
    return (params.get('idea') || '').replace(/\s+/g, ' ').trim().slice(0, IDEA_MAX);
  }
  // The start of the idea for a one-line label: whole words, about n characters.
  function snippet(text, n) {
    n = n || 40;
    if (text.length <= n) return '“' + text + '”';
    var cut = text.slice(0, n);
    var space = cut.lastIndexOf(' ');
    if (space > n * 0.6) cut = cut.slice(0, space);
    return '“' + cut.replace(/[\s,.;:—-]+$/, '') + '…”';
  }

  // Portfolio demo: round once per order in cents, using basis points.
  function orderTotals(price, destination, usPercent) {
    var shipping = destination ? destination.price : 0;
    var subtotal = Math.round(price * 100) + Math.round(shipping * 100);
    var bps = destination && destination.slug === 'outside-us' ? 0 : Math.round(usPercent * 100);
    var tax = Math.round(subtotal * bps / 10000);
    return { shipping: shipping, tax: tax / 100, total: (subtotal + tax) / 100 };
  }

  function orderTotalsStrict(price, destination, taxRate) {
    if (!Number.isFinite(price) || price <= 0 || !destination || destStrict(destination.slug) !== destination ||
        !Number.isFinite(taxRate) || taxRate < 0 || taxRate > 100) return null;
    var totals = orderTotals(price, destination, taxRate);
    return [totals.shipping, totals.tax, totals.total].every(function (n) { return Number.isFinite(n) && n >= 0; }) ? totals : null;
  }

  // The destination's dispatch promise is for Express. Gallery has its own lead time.
  function lookShipping(look, dest) {
    var lead = look.leadTime;
    var fast = /^within\b/i.test(lead);
    var match = /arrives in ([^·]+)/i.exec(dest.text);
    var transit = match ? match[1].trim() : '';
    var timing = !lead ? 'production time to be confirmed' :
      fast ? 'ships ' + lead.toLowerCase() : 'made to order in ' + lead;
    return {
      label: fast ? 'Dispatch' : 'Production',
      time: lead || 'To be confirmed',
      transit: transit || 'To be confirmed',
      description: 'DHL · ' + money(dest.price) + ' · ' + timing +
        (transit ? ', then ' + transit + ' in transit' : '')
    };
  }

  function money(n, cents) {
    return '$' + n.toLocaleString('en-US', cents ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
  }

  // A box marked data-pc-skeleton pulses (class "pc-busy") while its picture
  // loads; see the site-wide skeleton CSS in README.
  function busy(el, on) {
    var box = el && el.closest('[data-pc-skeleton]');
    if (box) box.classList.toggle('pc-busy', on);
  }

  // Swap an image's source after it has loaded, so it never flashes empty.
  function setImage(img, url, done) {
    var cb = done || function () {};
    if (!img || !url) return cb();
    busy(img, true);
    done = function () { busy(img, false); cb(); };
    var pre = new Image();
    pre.onload = function () {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.setAttribute('src', url);
      done();
    };
    pre.onerror = done;
    pre.src = url;
  }

  // Load a layer without the pulse of its own (the whole render pulses).
  function preloadInto(img, url, done) {
    if (!img || !url) return done();
    var pre = new Image();
    pre.onload = function () {
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.setAttribute('src', url);
      done();
    };
    pre.onerror = done;
    pre.src = url;
  }

  // Paint a layered render (fill + shade + inside + led) inside root.
  function paintRender(root, sel, done) {
    if (!root || !sel) return done && done();
    busy(root, true);
    var pending = 3;
    var one = function () {
      if (--pending) return;
      // The color goes in together with the layers: never a bare color square.
      var fill = pc('fill', root);
      if (fill && sel.color.hex) fill.style.backgroundColor = sel.color.hex;
      busy(root, false);
      if (done) done();
    };
    preloadInto(pc('layer-shade', root), sel.shade, one);
    preloadInto(pc('layer-inside', root), sel.model.inside, one);
    preloadInto(pc('layer-led', root), sel.model.led, one);
  }

  // Strict visual helpers: never reveal a stale static picture on load/decode
  // failure. All required layers must succeed before the render is committed.
  function preloadStrict(url, done) {
    if (!url) return done(false);
    var pre = new Image(), finished = false;
    function finish(ok) { if (!finished) { finished = true; done(ok); } }
    pre.onerror = function () { finish(false); };
    pre.onload = function () {
      if (typeof pre.decode !== 'function') return finish(true);
      try { pre.decode().then(function () { finish(true); }, function () { finish(false); }); }
      catch (e) { finish(false); }
    };
    pre.src = url;
  }
  function commitImage(img, url) {
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.setAttribute('src', url);
  }
  function setImageStrict(img, url, done) {
    if (!img || !url) return done(false);
    busy(img, true);
    preloadStrict(url, function (ok) {
      try { if (ok) commitImage(img, url); } catch (e) { ok = false; }
      busy(img, false);
      done(ok);
    });
  }
  function paintRenderStrict(root, sel, done) {
    if (!root || !sel) return done(false);
    var fill = pc('fill', root);
    var layers = [[pc('layer-shade', root), sel.shade], [pc('layer-inside', root), sel.model.inside],
      [pc('layer-led', root), sel.model.led]];
    if (!fill || !layers.every(function (layer) { return layer[0] && layer[1]; })) return done(false);
    busy(root, true);
    var pending = layers.length, finished = false;
    function one(ok) {
      if (finished) return;
      if (!ok) { finished = true; busy(root, false); return done(false); }
      if (--pending) return;
      finished = true;
      var committed = true;
      try {
        layers.forEach(function (layer) { commitImage(layer[0], layer[1]); });
        fill.style.backgroundColor = sel.color.hex;
      } catch (e) { committed = false; }
      busy(root, false);
      done(committed);
    }
    layers.forEach(function (layer) { preloadStrict(layer[1], one); });
  }

  window.PodCandy = window.PodCandy || {};
  window.PodCandy.catalog = {
    models: models, renders: renders, paints: paints, finishes: finishes, colors: colors, looks: looks, dests: dests, destList: destList,
    express: express, look: look, clear: clear, expressStrict: expressStrict, lookStrict: lookStrict, clearStrict: clearStrict,
    idea: idea, snippet: snippet, IDEA_MAX: IDEA_MAX,
    dest: dest, destStrict: destStrict, resolveOrderStrict: resolveOrderStrict, demoPricingStrict: demoPricingStrict,
    lookShipping: lookShipping, orderTotals: orderTotals, orderTotalsStrict: orderTotalsStrict, money: money, setImage: setImage, paintRender: paintRender, setImageStrict: setImageStrict, paintRenderStrict: paintRenderStrict
  };
})();
