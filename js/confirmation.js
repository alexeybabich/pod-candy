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
 * carries only the choice, never an amount. Without a valid order the page keeps
 * the default Petrol order from the layout.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var done = function () { root.classList.remove('pc-wait'); };

  try {
    init();
  } catch (e) {
    done();
    throw e;
  }

  function init() {
    var cat = window.PodCandy.catalog;
    var pc = function (name) { return document.querySelector('[data-pc="' + name + '"]'); };
    var setText = function (name, text) { var el = pc(name); if (el) el.textContent = text; };
    var params = new URLSearchParams(location.search);
    var from = params.get('from');

    var custom = from === 'custom';
    var base = custom ? params.get('base') : from;
    var blank = custom && (!base || base === 'blank');
    var idea = custom ? cat.idea(params) : '';
    var sel = base === 'express' ? cat.express(params) : (blank ? cat.clear() : null);
    var look = base === 'look' ? cat.look(params) : null;
    if (!sel && !look) {
      if (from) console.warn('[pod-candy] confirmation: unknown order, keeping the default');
      done();
      return;
    }

    var summary = pc('summary');
    var deposit = Number(summary && summary.getAttribute('data-pc-deposit')) || 0;
    var taxRate = (Number(summary && summary.getAttribute('data-pc-tax')) || 0);
    var dest = custom ? null : cat.dest(params.get('dest')) || cat.dests['inside-us'] || cat.destList[0] || null;

    var name, spec, price;
    if (sel) {
      name = sel.color.name;
      spec = sel.model.name + ' · ' + sel.paint.name + ' · ' + sel.finish.name;
      price = sel.total;
      root.classList.add('pc-render');
      cat.paintRender(pc('point-render'), sel);
    } else {
      name = look.name;
      spec = 'From the gallery · Look ' + (look.order < 10 ? '0' : '') + look.order;
      price = look.price;
      var photo = pc('item-photo');
      if (photo) photo.setAttribute('alt', look.name + ' AirPods case');
      cat.setImage(photo, look.photo);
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
      total = cat.orderTotals(price, dest, taxRate).total;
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
    // Texts are in place: drop the text skeletons (pictures pulse until they load).
    done();
  }
})();
