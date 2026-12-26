/*
 * Pod Candy — Checkout
 * Page: Checkout (/checkout). Loaded after catalog.js: data-pc-entry="catalog,checkout".
 *
 * What is being ordered comes from the URL:
 *   ?from=express&model=…&color=…&finish=…   a Paint Express case (price from the CMS formula)
 *   ?from=look&look=<slug>                     a gallery look (price from Gallery)
 *   ?from=custom&base=express&…  or  &base=look&look=…  or  &base=blank
 *                                              a custom design: only the deposit is due now;
 *                                              "blank" (no starting point) shows a clear case.
 *                                              &idea=… is the visitor's text from Custom: its
 *                                              start is shown and it rides along to Change.
 * A migrated page rejects an absent or invalid source; it never substitutes Petrol.
 *
 * Shipping comes from the destination select. Webflow can't fill a select from the CMS,
 * so its options are rebuilt here from Shipping Destinations (by Sort Order); changing
 * it updates the totals. Deposit amount and tax rate are attributes on the summary block
 * (data-pc-deposit, data-pc-tax in %), editable in the Designer.
 *
 * "Pay & order now" passes the order on to Order Confirmation.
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
    fail('checkout flow unavailable');
    return;
  }
  try {
    init();
  } catch (e) {
    fail('checkout initialization failed');
    throw e;
  }

  function init() {
    var cat = window.PodCandy && window.PodCandy.catalog;
    var pc = function (name) { return document.querySelector('[data-pc="' + name + '"]'); };
    var setText = function (el, text) { if (el) el.textContent = text; };
    var params = new URLSearchParams(location.search);
    var from = params.get('from');

    var ui = {
      summary: pc('summary'),
      render: pc('point-render'),
      photo: pc('item-photo'),
      name: pc('item-name'),
      spec: pc('item-spec'),
      link: pc('item-link'),
      crumb: pc('crumb'),
      lineLabel: pc('line-label'),
      linePrice: pc('line-price'),
      shipLabel: pc('ship-label'),
      shipPrice: pc('ship-price'),
      tax: pc('tax'),
      total: pc('total'),
      pay: pc('pay'),
      select: pc('destination'),
      destText: pc('dest-text')
    };

    if (guarded && (!cat || !cat.resolveOrderStrict || !cat.demoPricingStrict || !cat.orderTotalsStrict ||
        ['summary','name','spec','link','crumb','lineLabel','linePrice','shipLabel','shipPrice','tax','total','pay','select','destText']
          .some(function (k) { return !ui[k]; }))) return fail('missing checkout data or controls');
    var pricing = guarded ? cat.demoPricingStrict(ui.summary) : null;
    if (guarded && !pricing) return fail('invalid deposit or tax rate');
    var deposit = guarded ? pricing.deposit : (Number(ui.summary && ui.summary.getAttribute('data-pc-deposit')) || 0);
    var taxRate = guarded ? pricing.taxRate : (Number(ui.summary && ui.summary.getAttribute('data-pc-tax')) || 0);

    // Link text sits next to the arrow image: replace only the text.
    function setLinkText(link, text) {
      if (!link) return;
      for (var n = link.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3 && n.nodeValue.trim()) { n.nodeValue = text; return; }
        if (n.nodeType === 1 && n.tagName !== 'IMG' && n.textContent.trim()) { n.textContent = text; return; }
      }
      link.insertBefore(document.createTextNode(text), link.firstChild);
    }

    // Resolve the item. "custom" wraps an Express selection or a look.
    var resolved = guarded ? cat.resolveOrderStrict(params, false) : null;
    if (guarded && !resolved) return fail('missing or invalid order identity');
    var custom = guarded ? resolved.custom : from === 'custom';
    var base = guarded ? resolved.base : (custom ? params.get('base') : from);
    var blank = guarded ? resolved.blank : custom && (!base || base === 'blank');
    var idea = guarded ? resolved.idea : (custom ? cat.idea(params) : '');
    var sel = guarded ? resolved.sel : (base === 'express' ? cat.express(params) : (blank ? cat.clear() : null));
    var look = guarded ? resolved.look : (base === 'look' ? cat.look(params) : null);
    // Legacy staging markup remains compatible until the new draft is published.
    if (!guarded && !sel && !look) {
      if (from) console.warn('[pod-candy] checkout: unknown item, showing the default Paint Express case');
      custom = false;
      sel = cat.express(new URLSearchParams('color=metallic-petrol&finish=gloss'));
    }

    var order = new URLSearchParams();
    var item = {};
    var startVisual;

    if (sel) {
      var expressQuery = 'model=' + sel.model.slug + '&color=' + sel.color.slug + '&finish=' + sel.finish.slug;
      item = {
        name: sel.color.name,
        spec: sel.model.name + ' · ' + sel.paint.name + ' · ' + sel.finish.name,
        price: sel.total,
        label: 'Paint Express, AirPods included',
        link: ['Change', '/express?' + expressQuery],
        crumb: ['Paint Express', '/express?' + expressQuery],
        customLink: '/custom?from=express&' + expressQuery
      };
      order.set('base', 'express');
      order.set('model', sel.model.slug);
      order.set('color', sel.color.slug);
      order.set('finish', sel.finish.slug);
      root.classList.add('pc-render');
      startVisual = function (cb) {
        if (guarded) cat.paintRenderStrict(ui.render, sel, cb);
        else { cat.paintRender(ui.render, sel); cb(true); }
      };
    } else {
      item = {
        name: look.name,
        spec: 'From the gallery · Look ' + (look.order < 10 ? '0' : '') + look.order,
        price: look.price,
        label: 'Gallery look, AirPods included',
        link: ['Back to look', '/looks/' + look.slug],
        crumb: ['Gallery', '/gallery'],
        customLink: '/custom?from=look&look=' + look.slug
      };
      order.set('base', 'look');
      order.set('look', look.slug);
      if (ui.photo) ui.photo.setAttribute('alt', look.name + ' AirPods case');
      startVisual = function (cb) {
        if (guarded) cat.setImageStrict(ui.photo, look.photo, cb);
        else { cat.setImage(ui.photo, look.photo); cb(true); }
      };
    }

    if (custom) {
      if (blank) {
        item.name = 'Custom design';
        item.spec = idea ? cat.snippet(idea) : 'Clear case · Details to follow';
        item.customLink = '/custom';
        order.set('base', 'blank');
        ['model', 'color', 'finish'].forEach(function (k) { order.delete(k); });
      } else {
        item.spec = 'Custom design · ' + item.spec;
      }
      if (idea) {
        item.customLink += (item.customLink.indexOf('?') < 0 ? '?' : '&') + 'idea=' + encodeURIComponent(idea);
        order.set('idea', idea);
      }
      item.label = 'Deposit for custom paint';
      item.link = ['Edit request', item.customLink];
      item.crumb = ['Custom', item.customLink];
    }
    order.set('from', custom ? 'custom' : order.get('base'));
    if (!custom) order.delete('base');

    setText(ui.name, item.name);
    setText(ui.spec, item.spec);
    setLinkText(ui.link, item.link[0]);
    if (!guarded && ui.link) ui.link.setAttribute('href', item.link[1]);
    setText(ui.crumb, item.crumb[0]);
    if (!guarded && ui.crumb) ui.crumb.setAttribute('href', item.crumb[1]);
    setText(ui.lineLabel, item.label);
    setText(ui.linePrice, cat.money(custom ? deposit : item.price, true));
    if (custom) {
      // No delivery choice or carrier estimate until the design is quoted.
      var group = pc('shipping-group');
      if (guarded && !group) return fail('missing shipping group');
      if (group) group.style.display = 'none';
      if (ui.select) ui.select.disabled = true;
      setText(pc('checkout-crumb'), 'Deposit');
      setText(pc('checkout-title'), 'Send your request');
      setText(ui.shipLabel, 'Final price');
      setText(ui.shipPrice, 'After review');
      setText(pc('tax-label'), 'Shipping & taxes');
      setText(ui.tax, 'With final price');
      setText(pc('due-label'), 'Due now');
      setLinkText(ui.pay, 'Pay deposit & send request');
      setText(pc('order-note'), 'Your deposit reserves a slot and counts toward the final price. If you decline the quote, we’ll refund it.');
      setText(pc('shipping-note'), 'We’ll review your idea on WhatsApp. Choose delivery when we discuss the quote. Shipping and taxes will be included in the final price.');
      setText(pc('demo-notice'), 'This is a portfolio demo. No payment will be taken and no request will be sent.');
      var taxNote = pc('tax-note');
      if (taxNote) taxNote.style.display = 'none';
    }

    // The confirmation route is constructed from the validated order only.
    var payBase = '/order-confirmation';

    function updateTotals() {
      if (custom) {
        setText(ui.total, cat.money(deposit, true));
        return true;
      }
      var opt = ui.select && ui.select.selectedIndex >= 0 ? ui.select.options[ui.select.selectedIndex] : null;
      var d = guarded ? cat.destStrict(ui.select.value) :
        ((ui.select && cat.dest(ui.select.value)) || (opt && cat.dest(opt.text)) ||
        cat.dests['inside-us'] || cat.dest(Object.keys(cat.dests)[0]));

      var totals = guarded ? cat.orderTotalsStrict(item.price, d, taxRate) : cat.orderTotals(item.price, d, taxRate);
      if (!totals) return false;
      var total = totals.total;
      if (d) setText(ui.shipLabel, 'Shipping · ' + d.name);
      setText(ui.shipPrice, cat.money(totals.shipping, true));
      setText(ui.tax, cat.money(totals.tax, true));
      if (d) {
        var notice = d.slug === 'outside-us'
          ? ' Local taxes and import duties may apply on delivery.' : '';
        setText(ui.destText, (look ? cat.lookShipping(look, d).description + (notice ? '.' : '') : d.text) + notice);
      }
      setText(ui.total, cat.money(total, true));
      if (d) order.set('dest', d.slug); else order.delete('dest');
      return true;
    }

    function writeActions() {
      if (ui.link) ui.link.setAttribute('href', item.link[1]);
      if (ui.crumb) ui.crumb.setAttribute('href', item.crumb[1]);
      if (ui.pay) ui.pay.setAttribute('href', payBase + '?' + order.toString());
    }

    if (guarded && !custom) {
      // The native select is populated exclusively from supported CMS records.
      var choices = cat.destList.filter(function (d) { return cat.destStrict(d.slug) === d; });
      var wanted = resolved.destination || cat.destStrict('inside-us');
      if (!wanted || choices.length !== 2 || choices.length !== cat.destList.length ||
          !cat.destStrict('inside-us') || !cat.destStrict('outside-us')) return fail('invalid shipping destinations');
      ui.select.innerHTML = '';
      choices.forEach(function (d) { ui.select.add(new Option(d.name, d.slug)); });
      ui.select.value = wanted.slug;
    } else if (!custom && ui.select && cat.destList.length) {
      ui.select.innerHTML = '';
      cat.destList.forEach(function (d) { ui.select.add(new Option(d.name, d.slug)); });
      var legacyWanted = cat.dest(params.get('dest'));
      if (legacyWanted) ui.select.value = legacyWanted.slug;
    }

    if (!custom && ui.select) ui.select.addEventListener('change', function () {
      // A change before readiness is applied when the visual finishes; until
      // then the links have no href. A ready flow updates atomically.
      if (guarded && root.getAttribute('data-pc-flow') !== 'ready') return;
      try {
        if (guarded && !flow.lock()) return;
        if (!updateTotals()) return fail('invalid shipping selection');
        writeActions();
        if (guarded) flow.ready(3);
      } catch (e) { fail('shipping update failed'); }
    });

    function complete(ok) {
      if (guarded && root.getAttribute('data-pc-flow') !== 'loading') return;
      if (!ok) return fail('order image failed to load or decode');
      try {
        if (!updateTotals()) return fail('invalid order total or destination');
        writeActions();
        if (guarded && !flow.ready(3)) return;
        done();
      } catch (e) { fail('order preparation failed'); }
    }
    startVisual(complete);
  }
})();
