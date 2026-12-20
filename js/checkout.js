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
 * Without a valid source the page shows the default Paint Express case (Petrol, Gloss).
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

    var deposit = Number(ui.summary && ui.summary.getAttribute('data-pc-deposit')) || 0;
    var taxRate = (Number(ui.summary && ui.summary.getAttribute('data-pc-tax')) || 0);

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
    var custom = from === 'custom';
    var base = custom ? params.get('base') : from;
    var blank = custom && (!base || base === 'blank');
    var idea = custom ? cat.idea(params) : '';
    var sel = base === 'express' ? cat.express(params) : (blank ? cat.clear() : null);
    var look = base === 'look' ? cat.look(params) : null;
    if (!sel && !look) {
      if (from) console.warn('[pod-candy] checkout: unknown item, showing the default Paint Express case');
      custom = false;
      sel = cat.express(new URLSearchParams('color=metallic-petrol&finish=gloss'));
    }

    var order = new URLSearchParams();
    var item = {};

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
      cat.paintRender(ui.render, sel);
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
      cat.setImage(ui.photo, look.photo);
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
    if (ui.link) ui.link.setAttribute('href', item.link[1]);
    setText(ui.crumb, item.crumb[0]);
    if (ui.crumb) ui.crumb.setAttribute('href', item.crumb[1]);
    setText(ui.lineLabel, item.label);
    setText(ui.linePrice, cat.money(custom ? deposit : item.price, true));
    if (custom) {
      // No delivery choice or carrier estimate until the design is quoted.
      var group = pc('shipping-group') || (ui.select && ui.select.closest('.order_group'));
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

    // Totals follow the shipping destination.
    var payBase = ui.pay ? ui.pay.getAttribute('href') || '/order-confirmation' : '/order-confirmation';
    payBase = payBase.split('?')[0];

    function update() {
      if (custom) {
        setText(ui.total, cat.money(deposit, true));
        if (ui.pay) ui.pay.setAttribute('href', payBase + '?' + order.toString());
        return;
      }
      var opt = ui.select && ui.select.selectedIndex >= 0 ? ui.select.options[ui.select.selectedIndex] : null;
      var d = (ui.select && cat.dest(ui.select.value)) || (opt && cat.dest(opt.text)) ||
        cat.dests['inside-us'] || cat.dest(Object.keys(cat.dests)[0]);

      var totals = cat.orderTotals(item.price, d, taxRate);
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
      if (ui.pay) ui.pay.setAttribute('href', payBase + '?' + order.toString());
    }

    if (!custom && ui.select && cat.destList.length) {
      ui.select.innerHTML = '';
      cat.destList.forEach(function (d) { ui.select.add(new Option(d.name, d.slug)); });
      var wanted = cat.dest(params.get('dest'));
      if (wanted) ui.select.value = wanted.slug;
    }
    if (!custom && ui.select) ui.select.addEventListener('change', update);
    update();
    // Texts are in place: drop the text skeletons (pictures pulse until they load).
    done();
  }
})();
