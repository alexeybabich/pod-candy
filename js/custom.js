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
  var guarded = root.hasAttribute('data-pc-flow');
  var flow = window.PodCandy && window.PodCandy.flow;
  var done = function () { root.classList.remove('pc-wait'); };
  var showStart = function () { root.classList.remove('pc-from'); if (!guarded) done(); };

  function fail(reason) {
    if (guarded && flow) return flow.fail(reason);
    if (guarded) {
      root.setAttribute('data-pc-flow', 'error');
      root.classList.remove('pc-wait', 'pc-loading', 'pc-ready');
      return false;
    }
    showStart();
    return false;
  }
  if (guarded && (!flow || root.getAttribute('data-pc-flow') !== 'loading')) {
    fail('custom flow unavailable');
    return;
  }

  try {
    init();
  } catch (e) {
    fail('custom initialization failed');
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
    if (guarded && (!cat || !cat.expressStrict || !cat.lookStrict || !cat.clearStrict ||
        !ui.deposit || !ui.idea || !ui.link)) return fail('missing request data or controls');

    var next = new URLSearchParams();
    next.set('from', 'custom');
    var sel = null, look = null, pointHref = '', startVisual = null;

    if (guarded) {
      // Blank is an intentional source only when no order identity was supplied.
      // Never downgrade a malformed Express or Look request to a blank design.
      var hasExpress = ['model', 'color', 'finish'].some(function (k) { return params.has(k); });
      if (params.getAll('from').length > 1 || params.has('base')) return fail('ambiguous request source');
      if (from === 'express' && !params.has('look')) sel = cat.expressStrict(params);
      else if (from === 'look' && !hasExpress) look = cat.lookStrict(params);
      else if (!params.has('from') && !hasExpress && !params.has('look')) {
        if (!cat.clearStrict()) return fail('blank starting point unavailable');
      } else return fail('invalid request source');
      if (params.has('from') && !sel && !look) return fail('unknown or incomplete starting point');
      if ((sel || look) && ['block','name','source','linkText','price'].some(function (k) { return !ui[k]; })) {
        return fail('missing starting point UI');
      }
    } else {
      // Compatibility with the previously published markup during migration.
      sel = cat && from === 'express' ? cat.express(params) : null;
      look = cat && from === 'look' ? cat.look(params) : null;
    }

    if (sel) {
      ui.name.textContent = sel.color.name;
      ui.source.textContent = 'From Paint Express · ' + sel.paint.name + ' · ' + sel.finish.name;
      ui.linkText.textContent = 'Change';
      pointHref = '/express?' + new URLSearchParams({ model: sel.model.slug, color: sel.color.slug, finish: sel.finish.slug }).toString();
      ui.price.textContent = cat.money(sel.total, true);
      if (ui.idea) ui.idea.setAttribute('placeholder', 'Keep the ' + sel.color.name + ', add small gold initials “A.K.” on the lid.');
      if (ui.photo) ui.photo.style.display = 'none';
      if (ui.render) ui.render.style.display = '';
      next.set('base', 'express');
      next.set('model', sel.model.slug);
      next.set('color', sel.color.slug);
      next.set('finish', sel.finish.slug);
      startVisual = function (cb) {
        if (guarded) cat.paintRenderStrict(ui.render, sel, cb);
        else { cat.paintRender(ui.render, sel); cb(true); }
      };
    } else if (look) {
      ui.name.textContent = look.name;
      ui.source.textContent = 'From the gallery · Look ' + (look.order < 10 ? '0' : '') + look.order;
      ui.linkText.textContent = 'Back to look';
      pointHref = '/looks/' + encodeURIComponent(look.slug);
      ui.price.textContent = cat.money(look.price, true);
      if (ui.idea) ui.idea.setAttribute('placeholder', 'Same ' + look.name.toLowerCase() + ', but with my initials on the lid.');
      if (ui.render) ui.render.style.display = 'none';
      if (ui.photo) ui.photo.style.display = '';
      next.set('base', 'look');
      next.set('look', look.slug);
      startVisual = function (cb) {
        if (guarded) cat.setImageStrict(ui.photo, look.photo, cb);
        else { cat.setImage(ui.photo, look.photo); cb(true); }
      };
    } else {
      if (from && !guarded) console.warn('[pod-candy] custom: unknown starting point, showing the start options');
      showStart();
      next.set('base', 'blank');
      // The hidden, unused change link must never become active on blank requests.
      if (guarded) ui.link.removeAttribute('data-pc-flow-action');
    }

    var startIdea = cat ? cat.idea(params) : '';
    if (ui.idea && startIdea && !ui.idea.value) ui.idea.value = startIdea;
    if (ui.idea && cat) ui.idea.setAttribute('maxlength', String(cat.IDEA_MAX));

    function writeDeposit() {
      if (!ui.deposit) return;
      var text = ui.idea && cat ? cat.idea(new URLSearchParams({ idea: ui.idea.value })) : '';
      if (text) next.set('idea', text); else next.delete('idea');
      ui.deposit.setAttribute('href', '/checkout?' + next.toString());
    }
    if (ui.idea) ui.idea.addEventListener('input', function () {
      if (guarded && root.getAttribute('data-pc-flow') !== 'ready') return;
      try { writeDeposit(); } catch (e) { fail('request update failed'); }
    });

    function complete(ok) {
      if (guarded && root.getAttribute('data-pc-flow') !== 'loading') return;
      if (!ok) return fail('starting point image failed to load or decode');
      try {
        if (pointHref && ui.link) ui.link.setAttribute('href', pointHref);
        // Read the latest text, including any idea typed while images were loading.
        writeDeposit();
        if (guarded && !flow.ready(pointHref ? 2 : 1)) return;
        done();
      } catch (e) { fail('request preparation failed'); }
    }
    if (startVisual) startVisual(complete);
    else complete(true);
  }
})();
