/*
 * Pod Candy — Look
 * Page: Gallery Template (/looks/<slug>). Loaded by js/loader.js with data-pc-entry="look".
 *
 * Webflow can't build a link from a CMS field, so the look's slug is taken from the
 * page URL and passed on: "Order this look" → /checkout?from=look&look=<slug>,
 * "Customize this look" → /custom?from=look&look=<slug>.
 */
(function () {
  'use strict';

  var slug = location.pathname.split('/').filter(Boolean).pop();
  if (!slug) return;

  ['order', 'customize'].forEach(function (name) {
    var link = document.querySelector('[data-pc="' + name + '"]');
    if (!link) return;
    var url = new URL(link.getAttribute('href') || '/', location.origin);
    url.searchParams.set('from', 'look');
    url.searchParams.set('look', slug);
    link.setAttribute('href', url.pathname + url.search);
  });
})();
