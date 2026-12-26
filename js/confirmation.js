/*
 * Pod Candy — Order Confirmation
 * Page: Order Confirmation (/order-confirmation). Loaded after catalog.js:
 * data-pc-entry="catalog,confirmation".
 *
 * Shows the order passed from Checkout ("Pay & order now"):
 *   ?from=express&model=…&color=…&finish=…&dest=…
 *   ?from=look&look=…&dest=…
 *   ?from=custom&base=express|look|blank&…&idea=…   (only the deposit was paid;
 *                                                     "blank" shows the clear case and the
 *                                                     start of the idea)
 * Prices are recalculated from the CMS the same way Checkout does, so the URL
 * carries only the choice, never an amount. The migrated receipt stays hidden
 * until the exact order, totals, text and visual have been validated.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var guarded = root.hasAttribute('data-pc-flow');
  var flow = window.PodCandy && window.PodCandy.flow;
  var done = function () { root.classList.remove('pc-wait'); };
  function fail(reason) {
    if (guarded && flow) return flow.fail(reason);
    if (guarded) root.setAttribute('data-pc-flow', 'error');
    done();
    return false;
  }
  if (guarded && (!flow || root.getAttribute('data-pc-flow') !== 'loading')) {
    fail('confirmation flow unavailable');
    return;
  }

  try {
    init();
  } catch (e) {
    fail('confirmation initialization failed');
    throw e;
  }

  function init() {
    var cat = window.PodCandy && window.PodCandy.catalog;
    var pc = function (name) { return document.querySelector('[data-pc="' + name + '"]'); };
    var setText = function (name, text) { var el = pc(name); if (el) el.textContent = text; };
    var params = new URLSearchParams(location.search);
    var from = params.get('from');

    if (guarded && (!cat || !cat.resolveOrderStrict || !cat.demoPricingStrict || !cat.orderTotalsStrict ||
        ['summary','status','confirmation-title','confirmation-intro','order-no','item-name','item-spec',
         'step-one','step-one-text','step-two','step-two-text','step-three','step-three-text',
         'dispatch-label','delivery-label','ship-to-label','dispatch','delivery','ship-to',
         'help','total-label','total'].some(function (k) { return !pc(k); }))) {
      return fail('missing confirmation data or fields');
    }
    // Unlike Checkout, a regular confirmation must carry an explicit destination.
    var resolved = guarded ? cat.resolveOrderStrict(params, true) : null;
    if (guarded && !resolved) return fail('missing or invalid confirmation identity');
    var custom = guarded ? resolved.custom : from === 'custom';
    var base = guarded ? resolved.base : (custom ? params.get('base') : from);
    var blank = guarded ? resolved.blank : custom && (!base || base === 'blank');
    var idea = guarded ? resolved.idea : (custom ? cat.idea(params) : '');
    var sel = guarded ? resolved.sel : (base === 'express' ? cat.express(params) : (blank ? cat.clear() : null));
    var look = guarded ? resolved.look : (base === 'look' ? cat.look(params) : null);
    // Compatibility with the previously published template until migration.
    if (!sel && !look) {
      if (from) console.warn('[pod-candy] confirmation: unknown order, keeping the default');
      done();
      return;
    }

    var summary = pc('summary');
    var pricing = guarded ? cat.demoPricingStrict(summary) : null;
    if (guarded && !pricing) return fail('invalid deposit or tax rate');
    var deposit = guarded ? pricing.deposit : (Number(summary && summary.getAttribute('data-pc-deposit')) || 0);
    var taxRate = guarded ? pricing.taxRate : (Number(summary && summary.getAttribute('data-pc-tax')) || 0);
    var dest = guarded ? resolved.destination : (custom ? null : cat.dest(params.get('dest')) || cat.dests['inside-us'] || cat.destList[0] || null);

    var name, spec, price, startVisual;
    if (sel) {
      name = sel.color.name;
      spec = sel.model.name + ' · ' + sel.paint.name + ' · ' + sel.finish.name;
      price = sel.total;
      root.classList.add('pc-render');
      startVisual = function (cb) {
        if (guarded) cat.paintRenderStrict(pc('point-render'), sel, cb);
        else { cat.paintRender(pc('point-render'), sel); cb(true); }
      };
    } else {
      name = look.name;
      spec = 'From the gallery · Look ' + (look.order < 10 ? '0' : '') + look.order;
      price = look.price;
      var photo = pc('item-photo');
      if (photo) photo.setAttribute('alt', look.name + ' AirPods case');
      startVisual = function (cb) {
        if (guarded) cat.setImageStrict(photo, look.photo, cb);
        else { cat.setImage(photo, look.photo); cb(true); }
      };
    }
    if (blank) {
      name = 'Custom design';
      spec = idea ? cat.snippet(idea) : 'Clear case · Details to follow';
    } else if (custom) {
      spec = 'Custom design · ' + spec;
    }

    var total;
    if (custom) {
      total = deposit;
    } else {
      var totals = guarded ? cat.orderTotalsStrict(price, dest, taxRate) : cat.orderTotals(price, dest, taxRate);
      if (!totals) return fail('invalid confirmation totals');
      total = totals.total;
    }

    // A stable order number for the same order, so a reload doesn't change it.
    var key = location.search, hash = 0;
    for (var i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    setText('order-no', (custom ? 'Request #PC-' : 'Order #PC-') + (10000 + hash % 90000));

    setText('item-name', name);
    setText('item-spec', spec);
    if (dest) {
      setText('ship-to', dest.name);
      if (look) {
        var shipping = cat.lookShipping(look, dest);
        setText('dispatch-label', shipping.label);
        setText('dispatch', shipping.time);
        setText('delivery-label', 'In transit');
        setText('delivery', shipping.transit);
      } else {
        var arrives = /arrives in ([^·]+)/i.exec(dest.text);
        if (guarded && (!arrives || !arrives[1].trim())) return fail('missing transit estimate');
        if (arrives) setText('delivery', arrives[1].trim().replace(/^./, function (c) { return c.toUpperCase(); }));
      }
    }
    if (custom) {
      setText('status', "Request received");
      setText('confirmation-title', "Thank you.\nLet’s talk design.");
      setText('confirmation-intro', "We’ll review your idea and contact you on WhatsApp before any work begins.");
      setText('step-one', "Review");
      setText('step-one-text', "We’ll go over your idea together on WhatsApp and agree on the details.");
      setText('step-two', "Quote");
      setText('step-two-text', "Choose your delivery destination when we discuss the quote. We’ll confirm the full price, including shipping and taxes, before you decide.");
      setText('step-three', "Your decision");
      setText('step-three-text', "Approve the quote and your deposit goes toward the total. If you decline, we’ll refund the deposit.");
      setText('dispatch-label', "Design review");
      setText('delivery-label', "Final price");
      setText('ship-to-label', "Shipping & taxes");
      setText('help', "Questions about your request? Write to us on WhatsApp — +1 310 555 0194, 9 am–6 pm, Monday to Friday.");
      setText('dispatch', 'Via WhatsApp');
      setText('delivery', 'After review');
      setText('ship-to', 'With final price');
    }
    setText('total-label', custom ? 'Deposit paid' : 'Paid');
    setText('total', cat.money(total, true));
    // There are no dynamic links on the receipt. Reveal its full content
    // only after the correct visual is ready and every text has been set.
    startVisual(function (ok) {
      if (guarded && root.getAttribute('data-pc-flow') !== 'loading') return;
      if (!ok) return fail('confirmation image failed to load or decode');
      try {
        if (guarded && !flow.ready(0)) return;
        done();
      } catch (e) { fail('confirmation reveal failed'); }
    });
  }
})();
