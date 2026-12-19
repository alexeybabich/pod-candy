/*
 * Pod Candy — Custom
 * Page: Custom (/custom). Loaded after catalog.js: data-pc-entry="catalog,custom".
 *
 * The right column shows one of two blocks:
 *   no source              → [data-pc="custom-start"] (+ intro, note-start): "Not sure where to start?"
 *   ?from=express&color=…  → [data-pc="custom-from"]: the Express selection, rendered in layers
 *   ?from=look&look=…      → [data-pc="custom-from"]: the gallery look's photo
 * The <head> snippet picks the block before the first paint (class "pc-from") and keeps
 * it hidden ("pc-wait") until this script has filled it in. See README.
 *
 * "Continue to deposit" passes the starting point and the typed idea on to Checkout:
 *   ?from=custom&base=express|look|blank&…&idea=<text, up to 280 characters>
 * With no starting point the base is "blank" (Checkout shows a clear case). The link is
 * kept up to date while the visitor types. ?idea=… on this page refills the field, so
 * "Change" on Checkout brings the text back. References (the upload block) are not passed.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var done = function () { root.classList.remove('pc-wait'); };
  var showStart = function () { root.classList.remove('pc-from'); done(); };

  try {
    init();
  } catch (e) {
    showStart();
    throw e;
  }

  function init() {
    var cat = window.PodCandy && window.PodCandy.catalog;
    var pc = function (name) { return document.querySelector('[data-pc="' + name + '"]'); };
    var params = new URLSearchParams(location.search);
    var from = params.get('from');

    var ui = {
      block: pc('custom-from'),
      render: pc('point-render'),
      photo: pc('point-photo'),
      name: pc('point-name'),
      source: pc('point-source'),
      link: pc('point-link'),
      linkText: pc('point-link-text'),
      price: pc('point-price'),
      idea: pc('idea'),
      deposit: pc('deposit')
    };

    var depositBase = ui.deposit ? ui.deposit.getAttribute('href') || '/checkout' : '/checkout';
    var next = new URLSearchParams();
    next.set('from', 'custom');

    var sel = cat && from === 'express' ? cat.express(params) : null;
    var look = cat && from === 'look' ? cat.look(params) : null;

    if (sel) {
      ui.name.textContent = sel.color.name;
      ui.source.textContent = 'From Paint Express · ' + sel.paint.name + ' · ' + sel.finish.name;
      ui.linkText.textContent = 'Change';
      ui.link.setAttribute('href', '/express?model=' + sel.model.slug + '&color=' + sel.color.slug + '&finish=' + sel.finish.slug);
      ui.price.textContent = cat.money(sel.total, true);
      if (ui.idea) ui.idea.setAttribute('placeholder', 'Keep the ' + sel.color.name + ', add small gold initials “A.K.” on the lid.');
      if (ui.photo) ui.photo.style.display = 'none';
      if (ui.render) ui.render.style.display = '';
      next.set('base', 'express');
      next.set('model', sel.model.slug);
      next.set('color', sel.color.slug);
      next.set('finish', sel.finish.slug);
      cat.paintRender(ui.render, sel);
    } else if (look) {
      ui.name.textContent = look.name;
      ui.source.textContent = 'From the gallery · Look ' + (look.order < 10 ? '0' : '') + look.order;
      ui.linkText.textContent = 'Back to look';
      ui.link.setAttribute('href', '/looks/' + look.slug);
      ui.price.textContent = cat.money(look.price, true);
      if (ui.idea) ui.idea.setAttribute('placeholder', 'Same ' + look.name.toLowerCase() + ', but with my initials on the lid.');
      if (ui.render) ui.render.style.display = 'none';
      if (ui.photo) ui.photo.style.display = '';
      next.set('base', 'look');
      next.set('look', look.slug);
      cat.setImage(ui.photo, look.photo);
    } else {
      if (from) console.warn('[pod-candy] custom: unknown starting point, showing the start options');
      showStart();
    }

    if (!sel && !look) next.set('base', 'blank');

    // The idea travels with the link (Checkout shows its start; Change brings it back).
    var startIdea = cat ? cat.idea(params) : '';
    if (ui.idea && startIdea && !ui.idea.value) ui.idea.value = startIdea;
    if (ui.idea && cat) ui.idea.setAttribute('maxlength', String(cat.IDEA_MAX));

    function updateDeposit() {
      if (!ui.deposit) return;
      var text = ui.idea && cat ? cat.idea(new URLSearchParams({ idea: ui.idea.value })) : '';
      if (text) next.set('idea', text); else next.delete('idea');
      ui.deposit.setAttribute('href', depositBase + '?' + next.toString());
    }
    if (ui.idea) ui.idea.addEventListener('input', updateDeposit);
    updateDeposit();
    // Texts are in place: drop the text skeletons (pictures pulse until they load).
    done();
  }
})();
