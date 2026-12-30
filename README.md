# Pod Candy — custom code

Custom CSS and JavaScript for **Pod Candy**, a portfolio concept of a store for custom‑painted AirPods, built in Webflow with [Client‑First](https://finsweet.com/client-first).

Everything that can be done natively in Webflow is done natively. This repository holds only what can't: small CSS overrides and page scripts.

**Live site:** [pod-candy.webflow.io](https://pod-candy.webflow.io). Pod Candy is not a real store: nothing can be bought, the contacts are fictional, and the site is kept out of search engines on purpose.

Independent concept project, not affiliated with or endorsed by Apple Inc. Apple and AirPods are trademarks of Apple Inc.

Designed and built by [Alexey Babich](https://alexeybabich.com/?utm_source=github&utm_campaign=podcandy).

## Design system and handoff

- **[Figma — Pod Candy](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2620-2):** Read me, Foundations, Components, responsive prototypes, specifications and Style Guide. `Experiments · Icons` is retained as a design archive, not a source of approved production styles.
- **Webflow:** the implementation uses Client-First with project-specific extensions. The published `webflow.io` site is the staging/demo environment, not a commercial store.
- **GitHub:** custom code and integration notes. Keep the three artifacts aligned: approve a design change in Figma, implement it in Webflow, and update the relevant Figma specifications and repository documentation. When a Webflow refinement is accepted, synchronize Figma back to the implementation.
- [Responsive layout 29.5](#responsive-layout-295) documents the current breakpoints, CSS locations and staging checks.

### Style Guide

The [Figma Style Guide](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=3317-3) and the Webflow Designer's draft `/style-guide` contain the same 15-section documentation structure. The Webflow page replaces the old Client-First sample guide; it is intentionally not published. It documents the foundations, utility classes, components, CMS specimens, motion and state behavior. Some dynamic states are documented with static specimens or preview instructions rather than running the application on the guide.

The documentation UI has its own `ab-styleguide_*` namespace and **AB Style Guide** variable collection (40 variables in both Figma and Webflow). IBM Plex Mono is used for documentation labels and explanations; Webflow hosts it as IBM Plex Mono AB (400/600, WOFF2). Product specimens retain the original Pod Candy typography and tokens. In Figma use the existing components, styles and variables for new specimens; in Webflow keep documentation-only layout and decoration separate from shared production classes. Do not change product styles to fix a specimen. The guide is accepted for v1.0.0; further visual refinements and a reusable neutral template are future work.

### Client-First structure

Use `page-wrapper` with the shared `nav_component`, a semantic `main-wrapper` (`main#main`) and shared `footer_component`. Nest section-specific content under `section_[name]`, `padding-global`, the appropriate container and section padding, as needed. Prefer native Webflow styles and variables, section/component-specific classes, and existing utility classes. Use combo classes for variants and states rather than styling JavaScript hooks. Keep the style guide's presentation namespace separate from these production conventions.

The site intentionally uses a single dark theme: the Express render assets are prepared for a black background. A second theme is not supported by this release.

## How it's served

The repo is deployed to **Webflow Cloud** as a no‑framework static app (`webflow.json` → `"framework": "static"`).
Every push to `main` deploys automatically. Files are served from the site's own domain under the mount path:

```
https://pod-candy.webflow.io/code/css/lightbox.css
https://pod-candy.webflow.io/code/js/express.js
```

Deploying code doesn't require republishing the Webflow site, and publishing the site doesn't redeploy the code.

### Performance with external scripts

PageSpeed Insights lab results on 21 December 2026, with the published Webflow Cloud setup. Each value is the median of three runs per device profile on the page URL without query parameters.

| Page | Mobile Performance | Mobile LCP | Desktop Performance | Desktop LCP |
| --- | ---: | ---: | ---: | ---: |
| Home | 99 | 2.2 s | 100 | 0.7 s |
| Express | 95 | 3.0 s | 100 | 0.8 s |
| Gallery | 93 | 2.6 s | 100 | 0.7 s |
| Checkout | 98 | 2.0 s | 100 | 0.6 s |

On Express, preloading `loader.js` and `express.js` let the browser fetch both in parallel. The mobile median rose from 89 to 95 and LCP fell from 3.8 s to 3.0 s. These are lab measurements. Field data was unavailable.

Keeping scripts separate lets us deploy changes independently and test locally. A future experiment could compare the current sequential loader on Checkout with parallel downloads of `catalog.js` and `checkout.js`, preserving execution order. Inlining a small critical snippet could also remove a request, but adds HTML bytes and prevents independent caching of that snippet. We haven't measured either alternative. Compare cold and repeat loads before changing delivery.

## Structure

```
css/
  lightbox.css     Look page — restyles the native Webflow lightbox
js/
  loader.js        Loads a page script from Webflow Cloud, or from localhost in dev mode
  express.js       Express page — configurator
  catalog.js       Shared CMS data reader for the order flow (Custom, Checkout, Order Confirmation)
  custom.js        Custom page — shows the starting point passed from Express or a gallery look
  checkout.js      Checkout page — item, shipping, tax and total from the URL and the CMS
  confirmation.js  Order Confirmation — shows the order passed from Checkout
  lineup.js        Home — colorway lineup follows the mouse, edge arrows, first-view hint
  look.js          Look page — passes the look's slug to Order and Customize
index.html         placeholder for the mount root
webflow.json       Webflow Cloud config (static app)
```

## Where each file is linked in Webflow

| File | Webflow page | Where |
|---|---|---|
| `css/lightbox.css` | Home (`/`), Gallery Template (`/looks/*`) | Page Settings → Custom Code → Inside `<head>` |
| `js/loader.js` → `express.js` | Express (`/express`) | Page Settings → Custom Code → Before `</body>` |
| `js/loader.js` → `catalog.js`, `custom.js` | Custom (`/custom`) | Page Settings → Custom Code → Before `</body>` |
| `js/loader.js` → `catalog.js`, `checkout.js` | Checkout (`/checkout`) | Page Settings → Custom Code → Before `</body>` |
| `js/loader.js` → `catalog.js`, `confirmation.js` | Order Confirmation (`/order-confirmation`) | Page Settings → Custom Code → Before `</body>` |
| `js/loader.js` → `lineup.js` | Home (`/`) | Page Settings → Custom Code → Before `</body>` |
| `js/loader.js` → `look.js` | Gallery Template (`/looks/*`) | Page Settings → Custom Code → Before `</body>` |

Use the **full URL**, not `/code/...`: Webflow's Designer preview runs on a different domain, so relative paths don't resolve there.

```html
<!-- Page Settings → Inside <head> -->
<link rel="stylesheet" href="https://pod-candy.webflow.io/code/css/lightbox.css">

<!-- Page Settings → Before </body> -->
<script defer src="https://pod-candy.webflow.io/code/js/loader.js" data-pc-entry="express"></script>
```

Use one external `loader.js` tag with `defer` in each of the six page footers listed above. The browser can finish parsing HTML while the loader downloads. The loader reads `data-pc-entry` from its own tag and loads the entries in sequence. Keep `catalog` first on Custom, Checkout and Order Confirmation. Keep the inline loading-state scripts in the head so placeholders apply before first paint.

### Webflow CSS architecture

Shared CSS lives in the **Global / Styles** component, present on every page and visible in the Designer canvas. Native Webflow styling remains the first choice.

- `global-styles_default`: unmodified Client-First baseline, including keyboard focus and the single site-wide text selection rule (with Firefox support).
- `global-styles_custom`: project-wide rules, including stable scrollbar space, current navigation label color, popover scroll locking and animation, reduced motion for hovers and loading states, and the shared customizable select UI (`appearance: base-select`, dark picker, accent highlight and checkmark, standard picker icon states). Browsers without base-select support retain native selects.
- **Express CSS**: a local Embed inside `section_express` contains the Matte-switch keyboard focus and model-select-specific native fallback and chevron styling.
- **Global / Navbar**: structure, native styles and the small local script that resets and closes the mobile popover; no CSS Embed.
- **Page head**: critical first-frame loading-state styles, when required. Home also contains the [600–767 px rules](#responsive-layout-295) and an early Hero overflow guard. Keep other section-specific CSS in its local Embed and script-generated CSS with the relevant feature in GitHub / Webflow Cloud.
- **Home small Custom work tiles**: the page-head rule is a one-off first-frame layout exception, scoped to `.custom-teaser_grid-column .photoset-card_title`. It borrows 0.5rem from the right inset and uses a 0.25rem arrow gap. At widths ≤479px it borrows 1.25rem and hides the decorative hover arrow, so that it does not reserve title width. Natural wrapping remains enabled; the featured tile, meta and Gallery are untouched. Figma: component set `photoset-card_component` description.

Finsweet Attributes v2 (one script, `@finsweet/attributes@2` with `fs-list`, in the page `<head>`) handles three
things, all set up with attributes in the Designer; no code for them lives here: Gallery pagination (List Load),
the Gallery filter chips (List Filter, see below) and Previous / Next on look pages (List Previous Next, see below).

### Order flow readiness

Loading skeletons alone do not protect a transaction. The shared fail-closed contract is documented in the Figma Read me, with the following opt-in implementation in `loader.js` and `global-styles_custom`.

- **Loading:** a synchronous page-head bootstrap sets `html[data-pc-flow="loading"]`. Script-dependent links must be harmless in the original Webflow HTML (no usable order destination, `aria-disabled="true"`, `tabindex="-1"`). Mark each with `data-pc-flow-action`. Keep pending data in skeletons where appropriate.
- **Ready:** the page validates the source and CMS data, calculates the correct amount and assigns each intended URL. It calls `PodCandy.flow.ready(expectedActionCount)` only after completing those updates. The helper verifies the action count and rejects absent, placeholder and cross-origin destinations, then removes the initial disabled attributes. Page-specific validation remains mandatory. `flow.lock()` disables and clears destinations again before a new dependent selection is processed.
- **Error:** `PodCandy.flow.fail(reason)` clears destinations, disables actions, and sets `data-pc-flow="error"`. The custom global styles hide `data-pc-flow-content` and display `data-pc-flow-error` (a page-provided, accessible error message with reload/retry). The loader also invokes this path on a failed dependent script or a 60-second readiness timeout. Errors are terminal until reload; late completion cannot re-enable actions. The page-head bootstrap must also handle failure of the loader itself, before this helper is available.

Express, Gallery Template, Custom, Checkout and Order Confirmation require this contract. Transitional permissive branches have been removed; the loader rejects an order entry if the page-head guard is missing. Home Lineup remains independent. Petrol is an intentional Express initial selection only, never a substitute for missing order data. Simulated DOM regression tests passed; final staging verification remains a release checkpoint.

### Shared preloader (site-wide)

Figma master component `preloader` (3377:3484) and `css/preloader.css` define one white loading-ring style. Paste the CSS inside a style block in Site Settings > Custom Code > Head, after the existing skeleton CSS; no extra network request. Standard 32px / 2px stroke for the film, Hero and native Gallery lightbox. Warm-white primary text token, 20% track, subtle white glow, 1.4s linear rotation and static reduced-motion appearance. Existing host selectors adapt the shared style, preserving the existing visibility, positioning, delay and accessibility behavior. Hero local embeds contain placement only; film local stylesheet contains placement and hidden state only. The order-form skeleton and preview breathing remain separate and unchanged. No browser-native video control styling.
### Loading skeletons (site-wide)

On Checkout, `dest-text` uses a text skeleton to hide the default 24-hour estimate while the selected look loads. Order Confirmation additionally withholds its entire receipt until validation and visual readiness; no success message, dispatch or delivery label is visible early. Test a fresh Copper fade checkout on a slow connection for any visible Petrol defaults or incorrect timing.

Wherever a script fills something in, the element carries `data-pc-skeleton` (`box` for pictures, `text` for
texts and amounts). While the page waits for its script (`html.pc-wait`) or a picture is loading
(`.pc-busy` on the box) these elements turn into softly pulsing placeholders. `data-pc-lock` makes a button
inactive while waiting. `stage` (the Express preview) shows a centered square instead of filling the whole
cell. On Express the preview also breathes while a new color loads (`pc-loading`). A new configuration appears only once all its layers have loaded **and decoded** (`img.decode()`): phones, Safari above all, decode AVIF after the load event, and without the wait the bare fill color would flash for a few frames. The pulse is an opacity
fade with no movement. With `prefers-reduced-motion: reduce` Global / Styles switches the pulse and the
breathing off (the placeholders stay, still and dimmed), together with the hover lifts and arrow glides.

```html
<!-- Site Settings → Custom Code → Head code -->
<style>
  @keyframes pc-pulse { 50% { opacity: .45; } }
  @keyframes pc-breathe { 50% { opacity: .7; } }
  .pc-wait [data-pc-skeleton], [data-pc-skeleton].pc-busy {
    animation: pc-pulse 1.4s ease-in-out infinite;
    background-color: rgba(244, 242, 238, .08) !important; border-color: transparent !important;
    color: transparent !important; border-radius: .375rem; pointer-events: none;
  }
  .pc-wait [data-pc-skeleton] *, [data-pc-skeleton].pc-busy * { visibility: hidden; }
  .pc-wait img[data-pc-skeleton], img[data-pc-skeleton].pc-busy { object-position: -9999px 0; }
  .pc-wait [data-pc-skeleton="text"] { width: fit-content; min-width: 3em; }
  .pc-wait [data-pc-lock] { pointer-events: none; opacity: .5; }
  .pc-wait [data-pc-skeleton="stage"] { background-color: transparent !important; animation: none; }
  .pc-wait [data-pc-skeleton="stage"]::before {
    content: ""; position: absolute; left: 50%; top: 50%; width: min(64%, 26rem); aspect-ratio: 1;
    transform: translate(-50%, -50%); border-radius: 1.5rem;
    background-color: rgba(244, 242, 238, .08); animation: pc-pulse 1.4s ease-in-out infinite;
  }
  .pc-loading:not(.pc-wait) [data-pc="preview"] { animation: pc-breathe 1.4s ease-in-out .15s infinite; }
</style>
```

### Express: no flash of the default color or price

Webflow serves Express with the default color (Petrol) and a placeholder price already in the markup.
This inline snippet keeps them from flashing:

- the **preview, name, spec and price** are skeletons (see above) on every visit until the selected combination is rendered with all its layers.

The bootstrap must be inline in `<head>` so it applies before first paint. The Express stage has `data-pc-flow-content`; a native supporting-text error block (`data-pc-flow-error`, `role="alert"`) sits beside it within the same container and asks the visitor to reload. Both action links have no configured static destination, `data-pc-flow-action`, `aria-disabled="true"` and `tabindex="-1"`. `express.js` validates the selected CMS records and prices, waits for all three images to load and decode, constructs the two explicit routes (`/checkout` and `/custom`), then calls `flow.ready(2)`. Every selection change locks both links again. Invalid explicit parameters, incomplete CMS data, image failure, script failure and readiness timeout fail closed instead of revealing a substitute configuration. Missing URL fields alone use the normal Express defaults.

```html
<!-- Express → Page Settings → Inside <head> -->
<link rel="preload" as="script" href="https://pod-candy.webflow.io/code/js/loader.js">
<link rel="preload" as="script" href="https://pod-candy.webflow.io/code/js/express.js">
<style>
  /* Prevent the native scrollbar flashing before the custom rail initializes. */
  .pc-wait [data-pc="palette"] { scrollbar-width: none; }
  @media (forced-colors: active) {
    .pc-wait [data-pc="palette"] { scrollbar-width: auto; }
  }
  .pc-loading :is([data-pc="swatch"], [data-pc="paint-tab"], [data-pc="model"], [data-pc="finish"], [data-pc="order"], [data-pc="customize"]) {
    pointer-events: none; opacity: .5; transition: opacity .2s ease .15s;
  }
</style>
<script>
(function () {
  var root = document.documentElement;
  root.setAttribute('data-pc-flow', 'loading');
  root.classList.add('pc-wait', 'pc-loading');
  function loaderFailed() {
    if (root.getAttribute('data-pc-flow') !== 'loading') return;
    if (window.PodCandy && window.PodCandy.flow) {
      window.PodCandy.flow.fail('loader unavailable');
    } else {
      root.setAttribute('data-pc-flow', 'error');
      root.classList.remove('pc-wait', 'pc-loading', 'pc-ready');
    }
  }
  document.addEventListener('error', function (e) {
    if (e.target && e.target.matches && e.target.matches('script[data-pc-entry]')) loaderFailed();
  }, true);
  setTimeout(function () {
    if (!window.PodCandy || !window.PodCandy.flow) loaderFailed();
  }, 60000);
})();
</script>
<noscript><style>
  html [data-pc-flow-content] { display: none !important; }
  html [data-pc-flow-error] { display: block !important; }
</style></noscript>
```

The two preload hints let the browser fetch the loader and configurator in parallel while parsing Express. Only the deferred footer loader starts the configurator. Keep the URLs identical to the production requests. In local development, the production express.js preload can go unused.

The preview stays hidden until every layer of the selected configuration has loaded (fill, shading, inside,
LED appear together). While a configuration loads, the controls and the Order / Customize buttons are dimmed
and locked (`pc-loading`); the dimming starts after 150 ms, so cached switches don't flicker.

### Express palette and order column

Swatches use a 4 px gap on both axes. Paint tabs use `clamp(0.875rem, 1.875vw, 1.5rem)`. The Figma `Express/paint-tab-gap` variable records reference values for the 1920, 834 and 393 px frames (24, 15.64 and 14 px). The shared picker inherits the Layout mode of its frame.

Tab focuses the selected swatch. Right/Down and Left/Up move to the next and previous visible colors, wrapping within the current paint type. The selected swatch scrolls into view. Tab continues to Matte. When entering Express via a Lineup deep link, the selected paint tab is activated through native Webflow Tabs without moving keyboard focus. `openPaintTab` restores previous focus (or blurs only the automatically focused tab if the page had no focused control). Already-selected tabs do not receive a synthetic click. Manual tab activation and keyboard focus styling are unchanged.

All three paint categories share one swatch treatment. Figma `express_swatch` variants share the `Swatch gradient` paint style; Webflow places the corresponding native linear gradient (135°, white 16% at 0%, white 12% at 49%, transparent white at 50%, black 14% at 100%) on `.express_swatch-color` above its CMS-bound background color. The gradient is a UI treatment, not a literal representation of the individual paint finishes. No per-category gradient, noise or custom script is needed.

The Matte switch restores its state from the validated `finish` URL parameter. `express.js` synchronizes the checkbox, `is-on`, `aria-checked` and Webflow's `w--redirected-checked` visual class, including reconciliation after the native change event. The native focus class is untouched.

The palette keeps three rows and native scrolling. When swatches overflow, `js/express.js` draws a draggable rail outside the clipped tab content. The 2 px rail sits 10 px from the palette. Track and thumb use white at 12% and 40%. ResizeObserver updates the rail when the grid wraps or a tab opens. Forced colors and unsupported browsers keep native scrollbars. Express page-head CSS hides the native scrollbar during `pc-wait` only, without disabling overflow; the existing `has-rail` state takes over after initialization. The native scrollbar returns when readiness ends without a custom rail or the loader fails. Forced colors opt out of the first-paint hiding rule. Verify a cold reload around 1000 px after publication. See the [overflow spec](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2591-3719).

On desktop, `.express_summary-column` has a 14rem minimum. Order Now fills the available width up to 15rem. The swatches and preview retain their 233 px and 439 px minima.

### Express on phones: sticky, cropping preview

On phones (Webflow "tiny", up to 479 px) the preview sticks to the top while the controls scroll under it. The
look is native Webflow: `express_preview-wrapper` is `position: sticky`, `express_preview-crop` inside it carries
the black band (Background/primary, carried to the screen edges by a box-shadow) and `express_preview-fade`, a
72 px fade at its bottom (opacity 0 at rest, so the case shows whole). Once the preview sticks, `express.js`
turns the next 120 px of scroll into progress: the crop window rises 82 px while the case moves down 82 px, so
the case stays put and its bottom is cut just below the LED (372 → 290 px), and the fade comes in. Only
transforms and opacity change, read fresh on every frame. The preview lets go where the configurator ends. Taps follow what is visible: the wrapper is `pointer-events: none`
and only `express_preview-crop` takes them, so once the window rises the controls in the cut-away band (the
model select first) can be tapped, while the case itself still covers the controls behind it.

**Why a script and not IX3.** The site builds natively wherever it can, and this started as an IX3 scroll
interaction (scrubbed height, later transforms). On real phones it fell short in three ways:

- **It missed the crop at times.** IX3 starts after all of Webflow's scripts and measures its scroll range once,
  while the preview, fonts and pictures are still settling, so the range ended up in the wrong place.
- **It slowed the first paint on phones.** An interaction with a start state makes Webflow hide its target
  (`visibility: hidden` until IX3 is running) on the breakpoints where it plays, and the target held the whole
  case. A To-only tween avoided that, but the next point remained.
- **It made the page heavier.** A scroll interaction adds GSAP ScrollTrigger to the page.

The script reads positions on every frame, so it can't drift, adds no library, and leaves the look in Webflow
classes. Safari on older iPhones still renders the fade less smoothly than Chrome; that is the device, not the
setup, and was accepted.

### Gallery content

Gallery cards keep 8 px from the image to the caption and 4 px from the title to the details.

The Gallery holds 42 looks, all AirPods 2, sorted by **Gallery Order** and shown 12 per page (Finsweet List
Load), so the fourth page is shorter by design.

- **Looks 1–3 are complete reference looks** with four photos each: they show the full photoset and lightbox.
- **The other 39 have a single photo by design:** enough for the grid, filters and pager, without padding
  the demo.

Looks 13–42 were generated in Figma (Figma AI images, one photo each) and filled in through the Webflow API:
name, description, price, paint, finish, design, colors (solid looks), lead time, caption and Filter Tags. Their source photos sit on the Figma
page **Assets › Source photos** (frame `gallery-singles`), and their share images on **Assets › OG images ·
looks** (component `og-look`, exported as JPG into the item's OG Image field).

The Coming soon placeholders that once filled the grid were deleted. The **Demo Placeholder** switch stays in
the collection, unused, in case a placeholder card is needed again.

### Gallery pagination

`visible-count-from` and `visible-count-to` show the page range. Use `fs-list-element="results-count"` for the filtered total, including after reset.

In Webflow, `Sizes → Gallery/page-link-size` defines the preferred square size of `.gallery_page-link`. At the default 16 px root, controls are 40 px at 320–374 px and 48 px from 375 px when space allows. The [Gallery list](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2516-7500) keeps six controls centered in one row. On Mobile Landscape and below, `.gallery_component` is an inline-size query container; `.gallery_pagination` and `.gallery_page-links` share an adaptive column gap (0.25–0.5rem), then `.gallery_page-link` reduces its square size if necessary to fit all six controls and five gaps inside the content width. See the [Figma responsive specification](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=3314-5607) for 320/375 px at 16/18/20 px root sizes. No JavaScript is required. This rule does not apply to individual Look pages.

### Gallery cover priority

Gallery only (`/gallery`) · Page Settings → Inside `<head>`, before the existing Finsweet script.

Keep the CMS image set to lazy in Designer. During HTML parsing, this snippet promotes only the first `main img.gallery_photo` to eager loading with high priority. It follows the initial CMS order and disconnects after finding the image or at DOMContentLoaded for an empty list. Filtering and pagination do not rerun it. If the selector changes, update it here and in Webflow.

```html
<script>
(() => {
  const observer = new MutationObserver(() => {
    const cover = document.querySelector('main img.gallery_photo');
    if (!cover) return;
    observer.disconnect();
    cover.fetchPriority = 'high';
    cover.loading = 'eager';
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => observer.disconnect(), { once: true });
})();
</script>
```

### Gallery filters (Finsweet List Filter)

Keep 8 px between chips on both axes. From 480 px, `.filter_chip` supplies the horizontal margin and `.gallery_filters-form` offsets the first chip. Use only a row gap on the form at those widths. Below 480 px, reset those margins and use six equal grid tracks with 8 px gaps. The first three chips span two tracks each and the last two span three each. Each chip is at least 40 px tall. From the last filter row to the cards, `.gallery_component` uses 4rem on desktop, 3rem on tablet and landscape phones, and 2.5rem on portrait phones.

The Gallery heading content uses a responsive grid: from 992 px, the filters sit at the lower right of the text area with a 48 px gap; at 991 px and below, the description uses the full width and filters move beneath it with a 24 px gap. The section eyebrow remains outside the content grid.

The chips above the Gallery grid (All, Standard, Metallic, Candy, Custom) are a native Webflow form with radio
inputs that share one `name`, wired with `fs-list-element="filters"`, `fs-list-field="tags"` and
`fs-list-operator="contain"` (radios default to "equal", which would miss looks with several tags). Each card
carries a hidden text bound to the CMS field **Filter Tags** (space-separated: Standard, Metallic, Candy, Custom).
To add a look to a filter, fill in its Filter Tags.

### Look pages: order actions

Gallery Template's native `photoset_actions` holds the two guarded links with no configured destination, `data-pc-flow-action`, `aria-disabled="true"` and `tabindex="-1"`. The row has `data-pc-flow-content`; a sibling supporting-text error message has `data-pc-flow-error` and `role="alert"`. The page head uses the Express readiness bootstrap (without the `pc-wait` or `pc-loading` classes) after the existing lightbox stylesheet and Finsweet script; it handles loader failure and no-JavaScript states. The page footer retains the deferred loader.

`look.js` accepts only a valid published `/looks/<slug>` route (optional trailing slash), constructs `/checkout?from=look&look=<slug>` and `/custom?from=look&look=<slug>`, then calls `flow.ready(2)`. Invalid paths, missing actions and script errors never unlock the links. If the order script fails, only the action row is replaced. CMS images and Previous / Next links remain available. The lightbox requires the Webflow runtime. Checkout and Custom validate the slug against their own CMS data before advancing.

### Look pages: Previous / Next (Finsweet List Previous Next)

`look-pager_component` at the bottom of the look template links the previous and next looks, in Gallery order.

- **Source:** a hidden Collection List (`.look-pager_source`, `fs-list-element="list"`) of the Gallery,
  sorted by Gallery Order. Finsweet finds the current look in it and copies its neighbours into the
  `previous-item` / `next-item` slots. Each item is a link to its look page (`collectionPage`) with the name;
  an empty `.look-pager_hit` stretched over the side makes the whole side clickable.
- **Looping:** Finsweet stops at the ends, so the `previous-empty` / `next-empty` slots each hold a one-item
  Collection List: the last look (Gallery Order descending) and the first look (ascending). No custom JS.
- **No filters needed:** every Gallery item is a real look, so the lists are unfiltered. If placeholders ever
  come back, filter all three lists by *Demo Placeholder is Off* in the Designer (the API can't set Collection
  List filters).
- **Links must be set in the Designer:** each `.look-pager_link` uses Link settings → Collection page →
  *Current Look*. Finsweet matches the current look by comparing these hrefs with the page URL. The same setting
  written through the Webflow API publishes as `href="#"` on the template page (it works on static pages), and
  then Finsweet always falls back to the first and last looks.
- **Accessible names:** bind `aria-label` on each of the three `.look-pager_link` templates (including the hidden source) to the Look name. Finsweet copies the populated links. Published-site inspection confirmed a meaningful computed accessible name, link role, focusability and the correct destination. Webflow Designer still flags three non-descriptive-link warnings; these are marked ignored following the published-site check.
- **Hover:** IX3 "Pager previous hover" / "Pager next hover" glide the arrow 6 px outward, the site's arrow-link
  rule; reduced motion skips it.

Limits we accept: the pager does not remember a Gallery filter (Finsweet keeps that on the Gallery page; carrying
it over would need our own code), and it follows Gallery Order only. The source list shows at most 100 items (Webflow's Collection List limit),
plenty for this gallery.

### Custom: starting point

`/custom` shows "Not sure where to start?". With `?from=express&model=…&color=…&finish=…` or `?from=look&look=<slug>`
it shows the chosen starting point instead (render or look photo, base price, Change / Back to look).
The data comes from the hidden `[data-pc="catalog"]` block on the page (Models, Renders, Colors, Gallery lists).

**The idea text travels with the order.** *Continue to deposit* carries the starting point and what the visitor
typed in the idea field (`[data-pc="idea"]`) to Checkout: `?from=custom&base=express|look|blank&…&idea=…`.
The link updates as they type; the text is trimmed and capped at 280 characters (also the field's
`maxlength`). With no starting point the base is `blank`. `?idea=…` on `/custom` refills the field, which is
how *Change* on Checkout brings the text back. The references block is not part of it (it is disabled, see
below). The text sits in the page address, which is fine for a demo where nothing is paid or sent.

**Fail-closed request preparation.** The deposit link and the selected starting point's Change / Back to look link have no usable static destinations and start with `data-pc-flow-action`, `aria-disabled="true"` and `tabindex="-1"`. The right summary has `data-pc-flow-content`, with a native sibling error summary (`data-pc-flow-error`, `role="alert"`). The visitor can still read or copy the idea on error. A blank request is permitted only when no starting-point identity was supplied; invalid, ambiguous or incomplete Express/Look selections do not become blank requests. `catalog.js` now exposes `expressStrict`, `lookStrict`, `clearStrict`, `setImageStrict` and `paintRenderStrict`. They validate the CMS identity and price fields and require successful image loads/decodes before enabling actions. Permissive catalog methods are no longer exposed. For Custom with a starting point, both URLs are assigned only after the correct visual is ready, then `flow.ready(2)`; for intentional blank, the hidden Change link remains inactive and `flow.ready(1)`. The current idea is read at readiness and updated on input without losing text entered during loading. The page-head CSS hides only the idea field’s example placeholder before readiness; the textarea and entered text remain available. Once ready, the existing context-specific example is shown.

```html
<!-- Custom → Page Settings → Inside <head> -->
<style>
  html:not([data-pc-flow="ready"]) [data-pc="idea"]::placeholder { opacity: 0; }
  [data-pc="custom-from"], [data-pc="note-from"] { display: none; }
  .pc-from [data-pc="custom-from"] { display: flex; }
  .pc-from [data-pc="note-from"] { display: block; }
  .pc-from [data-pc="custom-start"], .pc-from [data-pc="custom-start-intro"], .pc-from [data-pc="note-start"] { display: none; }
</style>
<script>
(function () {
  var root = document.documentElement;
  root.setAttribute('data-pc-flow', 'loading');
  var from = new URLSearchParams(location.search).get('from');
  if (from === 'express' || from === 'look') root.classList.add('pc-from', 'pc-wait');
  function loaderFailed() {
    if (root.getAttribute('data-pc-flow') !== 'loading') return;
    if (window.PodCandy && window.PodCandy.flow) {
      window.PodCandy.flow.fail('loader unavailable');
    } else {
      root.setAttribute('data-pc-flow', 'error');
      root.classList.remove('pc-wait', 'pc-loading', 'pc-ready');
    }
  }
  document.addEventListener('error', function (e) {
    if (e.target && e.target.matches && e.target.matches('script[data-pc-entry]')) loaderFailed();
  }, true);
  setTimeout(function () {
    if (!window.PodCandy || !window.PodCandy.flow) loaderFailed();
  }, 60000);
})();
</script>
<noscript><style>
  html [data-pc-flow-content] { display: none !important; }
  html [data-pc-flow-error] { display: block !important; }
</style></noscript>

<!-- Custom → Page Settings → Before </body> -->
<script defer src="https://pod-candy.webflow.io/code/js/loader.js" data-pc-entry="catalog,custom"></script>
```


**References upload is a picture of one, on purpose.** The Custom page sits inside a Webflow Form block only for
its native fields (the idea textarea); nothing is submitted to Webflow — the deposit button is a link that carries the choice to
Checkout in the URL. The "Drop your images here" block is plain divs, not a file field: a portfolio concept has
nowhere to send customer photos, and Webflow's file upload field needs a paid site plan. So it ships in its
disabled state, matching `form_upload` State=Disabled in Figma: `.custom_dropzone.is-disabled` (opacity 0.5,
`cursor: not-allowed`, `aria-disabled="true"`, title "Uploads are off in this demo"). Phones show three tiles
(`.custom_drop-tile.is-extra` hides the last two below 768 px), as in the mobile prototype.

### Checkout layout

Adjacent form fields use a 12 px column gap. Stacked rows use a 16 px vertical gap. On Mobile Portrait (≤479 px), `.order_row.is-card` uses two equal columns and `.order_field.is-card-number` spans both; Card number sits above Valid by and CVV. This matches the existing Figma mobile Checkout layouts. Larger breakpoints retain the three-column payment row.

In Figma and Webflow, `Checkout/form-gap` sets the spacing between the heading and form groups on `.order_main` to 56 px on desktop and tablet and 40 px below 768 px. When stacked, the summary follows the form after 64 px on tablet and 48 px below 768 px.

The [desktop frame](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=359-3494) shows the Webflow proportions at a 1280 px container width. `.order_main` uses 55.7% and `.order_summary` uses 31.6%. The parent distributes remaining space between them with a 3rem minimum gap. At tablet and below, the form fills the container and the summary aligns left with a 32rem maximum width.

### Checkout: what is being ordered

`/checkout?from=express&model=…&color=…&finish=…`, `?from=look&look=<slug>` or
`?from=custom&base=express|look|blank&…&idea=…` (custom: only the deposit is due now). Without a valid
source it shows an error; there is no default order in the migrated Checkout.

**Custom with an explicitly blank starting point (`base=blank`) shows a clear case:** the same AirPods 2
Standard Gloss render layers as Paint Express with a neutral white fill (`#ffffff`), independent of the default Express selection. This represents a blank Custom starting point, not a chosen paint color. The title is *Custom design*, the line under it is the start of the visitor's idea in
quotes (about 40 characters, cut at a word, so it stays within two lines like the other specs), or *Clear case · Details to follow* when they wrote nothing.
*Edit request* and the breadcrumb go back to `/custom?idea=…`. Custom orders based on a color or a look keep their
render or photo; their *Edit request* link also carries the idea back. Helpers: `catalog.clear()`, `catalog.idea()`,
`catalog.snippet()` in `catalog.js`. Shipping comes from the destination select (Shipping Destinations); the deposit and
the tax rate are attributes on the summary block: `data-pc-deposit="199"`, `data-pc-tax="10.25"` (illustrative U.S. rate).

Checkout and confirmation share `catalog.orderTotals()`. For `inside-us`, the demo applies 10.25% to the item plus shipping. For `outside-us`, it collects zero tax and warns that local taxes and import duties may apply on delivery. Shipping prices come from the CMS. Round tax once in cents using basis points. Keep both summary attributes in sync. Custom deposits exclude shipping and tax.
"Pay & order now" carries the order and `dest=<slug>` on to Order Confirmation for Express and Gallery.

Custom hides `data-pc="shipping-group"` and disables its select. The request carries the starting point and idea without a destination. The deposit counts toward the final price and is refundable if the quote is declined. The customer chooses a destination during the quote discussion. No money or message is sent by this demo.

**Fail-closed Checkout.** The native Pay, Change/Edit request and breadcrumb links are configured with no static destination and start with `data-pc-flow-action`, `aria-disabled="true"` and `tabindex="-1"`. The order component has `data-pc-flow-content`; its native sibling error message has `data-pc-flow-error` and `role="alert"`. The head always starts the skeletons and hides shipping for Custom before first paint. It also cancels all native `checkout-form` submit events, and the form has no static redirect; this demo never submits card details or processes payment.

`catalog.resolveOrderStrict(params, false)` accepts only a complete, unambiguous Express, Look or explicit Custom order identity and validates CMS data. `demoPricingStrict`, `destStrict` and `orderTotalsStrict` validate the deposit, tax, supported destination (Inside/Outside U.S.) and amount. Ordinary orders default to Inside U.S. only when the destination parameter is absent; an invalid supplied destination is an error. Custom requests must not carry a destination. The current visual must load and decode successfully before Checkout assigns any of the three URLs and calls `flow.ready(3)`. A shipping change recomputes and validates totals and destinations atomically. Confirmation will use the same order identity contract with the destination required for ordinary orders.

```html
<!-- Checkout → Page Settings → Inside <head> -->
<meta name="robots" content="noindex, nofollow">
<style>
  [data-pc="item-render"] { display: none; }
  .pc-render [data-pc="item-render"] { display: block; }
  .pc-render [data-pc="item-photo"] { display: none; }
  .pc-custom [data-pc="shipping-group"] { display: none; }
</style>
<script>
(function () {
  var root = document.documentElement;
  root.setAttribute('data-pc-flow', 'loading');
  root.classList.add('pc-wait');
  if (new URLSearchParams(location.search).get('from') === 'custom') root.classList.add('pc-custom');
  // Portfolio demo: never submit the native form or transmit its fields.
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'checkout-form') {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
  function loaderFailed() {
    if (root.getAttribute('data-pc-flow') !== 'loading') return;
    if (window.PodCandy && window.PodCandy.flow) {
      window.PodCandy.flow.fail('loader unavailable');
    } else {
      root.setAttribute('data-pc-flow', 'error');
      root.classList.remove('pc-wait', 'pc-loading', 'pc-ready');
    }
  }
  document.addEventListener('error', function (e) {
    if (e.target && e.target.matches && e.target.matches('script[data-pc-entry]')) loaderFailed();
  }, true);
  setTimeout(function () {
    if (!window.PodCandy || !window.PodCandy.flow) loaderFailed();
  }, 60000);
})();
</script>
<noscript><style>
  html [data-pc-flow-content] { display: none !important; }
  html [data-pc-flow-error] { display: block !important; }
</style></noscript>

<!-- Checkout → Page Settings → Before </body> -->
<script defer src="https://pod-candy.webflow.io/code/js/loader.js" data-pc-entry="catalog,checkout"></script>
```


### Order Confirmation: orders and requests

Reads the same parameters Checkout passes (`from`, the selection, `idea`, `dest`) and recalculates the amount
from the CMS — the URL never carries a price. A custom order with no starting point shows the clear case,
*Custom design* and the start of the idea, with *Deposit paid*. Order number is derived from the order, so a reload keeps it.
Checkout and Order Confirmation bind Gallery → Lead Time to `data-pc-lead-time` on each `look-data` item.
For direct Gallery orders, the look controls production time. Shipping Destinations supplies the price and transit window after “arrives in”.
Express retains its dispatch estimate. Test Copper fade with both destinations and a 24-hour look after changes.

Custom requests show review, quote and approval steps instead of dispatch and transit times. Regular orders describe tracking via WhatsApp only.

Deposit and tax rate: `data-pc-deposit`, `data-pc-tax` on the summary block, as on Checkout.

**Fail-closed Confirmation.** The entire `page-content_wrapper` has `data-pc-flow-content`; page-head CSS prevents it from rendering until `html[data-pc-flow="ready"]`. Native supporting-text siblings display a neutral “One moment, please…” (`data-pc-flow-loading`, `role="status"`) or an error message (`data-pc-flow-error`, `role="alert"`). Neither the ordinary order title, shipping promise nor placeholder Petrol can flash on a Custom request. `catalog.resolveOrderStrict(params, true)` requires the explicit destination for regular orders and rejects it for Custom, and the same strict pricing and totals methods as Checkout are used. The receipt is populated and the correct photo or layered visual loaded and decoded before calling `flow.ready(0)` (no dynamic receipt links). An invalid URL, incorrect CMS data, unavailable script or failed image leaves the receipt hidden. The existing Home and Gallery links remain native.

```html
<!-- Order Confirmation → Page Settings → Inside <head> -->
<meta name="robots" content="noindex, nofollow">
<style>
  [data-pc="item-render"] { display: none; }
  .pc-render [data-pc="item-render"] { display: block; }
  .pc-render [data-pc="item-photo"] { display: none; }
  /* Never expose the static receipt, even before the loader runs. */
  html:not([data-pc-flow="ready"]) [data-pc-flow-content] { display: none !important; }
  [data-pc-flow-loading] { display: none !important; }
  html[data-pc-flow="loading"] [data-pc-flow-loading] { display: block !important; }
</style>
<script>
(function () {
  var root = document.documentElement;
  root.setAttribute('data-pc-flow', 'loading');
  root.classList.add('pc-wait');
  function loaderFailed() {
    if (root.getAttribute('data-pc-flow') !== 'loading') return;
    if (window.PodCandy && window.PodCandy.flow) {
      window.PodCandy.flow.fail('loader unavailable');
    } else {
      root.setAttribute('data-pc-flow', 'error');
      root.classList.remove('pc-wait', 'pc-loading', 'pc-ready');
    }
  }
  document.addEventListener('error', function (e) {
    if (e.target && e.target.matches && e.target.matches('script[data-pc-entry]')) loaderFailed();
  }, true);
  setTimeout(function () {
    if (!window.PodCandy || !window.PodCandy.flow) loaderFailed();
  }, 60000);
})();
</script>
<noscript><style>
  html [data-pc-flow-content] { display: none !important; }
  html [data-pc-flow-error] { display: block !important; }
</style></noscript>

<!-- Order Confirmation → Page Settings → Before </body> -->
<script defer src="https://pod-candy.webflow.io/code/js/loader.js" data-pc-entry="catalog,confirmation"></script>
```


## Express: how to add a color, model or paint type

Express reads everything from the CMS, so most additions need no code and no Designer work.

**Price** = model *Base Price USD* + paint type *Surcharge USD* + finish *Surcharge USD*.
**Preview** = color fill (the color's *Swatch Color*) + the shading layer from *Renders* for this model × paint type × finish + the model's *Inside Render* and *LED Render*.

### New color — CMS only
1. **Colors** → new item: *Name*, *Slug*, *Swatch Color*, *Paint Type*, *Swatch Order*.
2. Set *Express Gloss URL* and *Express Matte URL* to `/express?color=<slug>&finish=gloss` and `/express?color=<slug>&finish=matte`.
3. Fill *ARIA Label Gloss* and *ARIA Label Matte* with the color name, paint type and finish, e.g. “Ruby — Metallic Gloss” and “Ruby — Metallic Matte”. Update both labels when renaming the color or changing its paint type.
4. Publish. Check the swatch order in Express and the two links in Home → Lineup. Each of the six link templates binds its `aria-label` to the matching finish field in Colors. The images are decorative.

**Lineup image loading:** all 18 `lineup_layer` image elements in the six CMS templates use native Eager loading (no high fetch priority or preload JavaScript added). The rendered 108 cards reuse eight original layer assets; responsive variants may be requested. This prevents unloaded color/lighting layers from flashing during rapid horizontal scrolling. Staging manual tests on desktop/mobile, including 3G, were accepted on 27 December 2026; one mobile PageSpeed Insights lab run reported Performance 99, Accessibility 100, Best Practices 100. This is a single lab result, not a field-data claim.

### New model — CMS only
1. **Models** → new item: *Name*, *Slug*, *Base Price USD*, *Inside Render*, *LED Render*.
2. **Renders** → one item per paint type × finish for this model (6 today), each with its transparent shading layer in *Image*.
3. Publish. The model appears in the Model select.

All layers of one model share the same canvas size and position, so they stack exactly.

### New finish — CMS only
1. **Finishes** → new item with *Surcharge USD*.
2. **Renders** → one item per model × paint type for this finish.
3. The Matte switch is an on/off control, so a third finish also needs a different control — that's a design change.

### New paint type — CMS + one Designer step
1. **Paint Types** → new item with *Surcharge USD*.
2. **Renders** → one item per model × finish for this paint type.
3. **Designer, Express page** — the paint tabs are native Webflow Tabs and can't be generated from the CMS:
   duplicate a tab and its pane, rename the tab, set the tab link's `data-pc-paint` attribute to the new paint slug,
   and in the pane's Collection List change the filter to *Paint Type = new paint* and the swatch item's
   `data-pc-paint` attribute to the same slug.

### URL
Express keeps its state in the URL: `/express?model=airpods-2&color=metallic-petrol&finish=gloss`.
*Order now* and *Customize* pass the same selection on: `/checkout?from=express&model=…&color=…&finish=…`.
The ship date under the price is calculated in Los Angeles time, where the (fictional) studio is: before 2 pm on a business day it's the next business day, otherwise one more. Public holidays are ignored.

## Local development

Test scripts on the **published** site while serving them from your machine — no commit needed for each change.

1. In the repo folder run `npm run dev`. It serves the repo at `http://localhost:5173` with caching off.
2. Open the published page with `?pc-dev=1`, e.g. `https://pod-candy.webflow.io/express?pc-dev=1`. The browser remembers it.
3. Edit the file, refresh the page. The console shows `[pod-candy] dev mode…`.
4. Turn it off with `?pc-dev=0`.

Dev mode only affects your browser; visitors always get the Webflow Cloud version. If the local server isn't running, the loader falls back to Webflow Cloud. Works in Chrome, Edge and Firefox (they allow `http://localhost` scripts on HTTPS pages); Safari blocks it.

### Craft playback and static photography

Home (`.craft_film-image`) and About (`.about_image`) share `pod-candy-craft-poster.avif` (1792 × 768, 24 KB). Keep **Disable responsiveness** checked on these two Webflow images. Smaller variants looked soft when cropped to fill the tall mobile frames. The layout stays responsive. About uses `object-position: 65% 50%` on tablet and below.

*Watch the film* in The Craft uses a single Link Block (`.craft_play`) for the button, title and runtime (0:16). It opens the local video in a native dialog with a YouTube fallback. The separate YouTube link stays available below the poster.

*Contact us* intentionally opens `/contact` to showcase the “A little off track” 404 page for this concept store.

The 404 visual uses a content-driven native `515 / 480` aspect ratio, `object-fit: cover` and `object-position: 50% 25%`. This crops the original 515 × 560 composition by approximately 20 px above and 60 px below at reference scale, primarily shortening the reflection. The top/bottom fades occupy 8% of the cropped height; the side fades remain unchanged. Shared section padding, width and image asset stay unchanged. Figma mirrors the crop at desktop, tablet and mobile; no viewport-height sizing or additional CSS/JS is needed.
In the footer, Instagram and YouTube are currently display-only icons. Navbar and Footer WhatsApp links use the demo number
+1 310 555 0194 (`https://wa.me/13105550194`). Set the URL in Webflow link settings only to avoid duplicate hrefs.

#### Portfolio contact update · 29 December 2026

After the v1.0.0 release, the [shared footer](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=3573-2) gained a native `footer_link` on the name “Alexey Babich”. The credit links to the author's public Upwork profile. The [Privacy Policy](https://pod-candy.webflow.io/privacy-policy) directs enquiries and data requests to that profile. The [Terms of Service](https://pod-candy.webflow.io/terms-of-service) identify `hello@podcandy.example` as a fictional address and direct project enquiries to the footer. Keep the demo address as plain text. It cannot receive mail.

Checked the HTML of 59 published URLs, including 42 CMS looks. All 57 pages with a footer contained the profile link, and none of the 59 exposed the operator's email. The other two URLs were standalone experiments. Local Chrome checks of the published markup and styles covered Home, Terms, Privacy and the 404 page at eight widths from 320 to 1440 px. No new CSS or JavaScript was added.

### Hover, click and tap 29.7

The [Home facts](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=3550-3565) and [photo viewer](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=3556-3527) show the three states side by side. This section supersedes the earlier C3 hover experiments.

| Target | Pointer hover | Press and tap |
| --- | --- | --- |
| Navigation | Brighten the label. The current page keeps a light label without a line. | Dim the link until release. |
| Footer text links, phone and breadcrumbs | Match the white Home highlight hover over 200 ms. | Use 76% Ivory until release. Keep the target and label fixed. |
| Text links with arrows and Look pager | Move only the arrow 6 px in the direction of travel over 200 ms. | Dim the link. The label and hit area stay put. |
| Five Home highlights | The whole row is a link. Lighten the text and icon without underlining or moving either. | Use the primary button’s 76% tone. Only the icon shrinks to 90% over 250 ms. |
| Play, film close and photo controls | Brighten the outline and raise the fill from 6% to about 12%. | Shrink only the glyph to 90%. Keep the target and ring at full size. |
| Express swatches | Add a 1 px inset ring at 40% white. | Strengthen the ring. Keep a separate 1.5 px ivory ring on the selected swatch. |
| Gallery filters and pagination | Keep the existing hover treatment. | Briefly raise the fill. Selected items retain their solid fill and contrast. |
| Gallery and Custom work cards | Zoom the linked photo to 103% over 300 ms. Reveal the arrow and glide it 6 px. | Dim the arrow while pressed. |
| The Craft | The film poster, Paint, Lacquer and Polish frames and dividers stay still. | Only the actual controls respond. |

Primary and secondary buttons keep their existing states. The hand on the interactive case is the only pulsing hint. Lineup retains its full carousel motion, card response and original arrows. Press feedback is transient and independent of selection. Keyboard and focus verification stays in the accessibility pass.

**Where to edit**

- [Text links](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=3564-3527) use color without underlines. The native All Links tag and `text-style-link` remove default decoration. The current menu item retains its primary text color and `aria-current`. Footer links and breadcrumbs keep their secondary resting tone. The phone keeps its original light tone. Use the same hover and pressed color variables as `hero_benefit-link`. On touch, revert to the resting color when the press ends. Keyboard focus and form-control borders are unchanged.
- Use Webflow native states, variables and IX3 for direct styling, Play hover, Home Custom work cards and previous/next links. Avoid changing the gap or padding to move an arrow.
- The original Webflow IX3 trigger does not attach to cards inserted later by Finsweet List. Restrict the native card interaction to Home and its Hero Scroll test page. Scope the shared card CSS to `.gallery_cards` for the dynamic grid. This covers the first and subsequent pages without rebinding scripts.
- Keep shared parent-to-child rules, touch exceptions and selected-state protection in the existing Global / Styles component. The Home Hero / Styles Embed owns the fact icons and is mirrored in [css/hero-home.css](css/hero-home.css).
- [css/lightbox.css](css/lightbox.css) is already served on the film and photo pages. It separates the Play triangle visually from the original circle and handles controls created by the Webflow Lightbox at runtime. It adds no script, font, image request or stylesheet request.
- Reduced motion keeps color feedback and suppresses new travel and scale. On a touch screen test a quick tap, a cancelled gesture and selection persistence. Test both ends of a photo set and close the viewer before checking the page again.

<details>
<summary>Global / Styles → global-styles_custom · 29.7 states</summary>

```css
/* 29.7 · Shared descendant states. The leading text and target never move.
   Only scope arrows inside text links. Lineup has its own controls. */
:is(.button.is-link, .express-info_link, .craft_youtube) { transition: opacity .2s ease; }
:is(.button.is-link, .express-info_link, .craft_youtube) > :is(.link-arrow_icon, .hero_arrow) {
  transition: transform .2s ease-out;
}
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
  :is(.button.is-link, .express-info_link, .craft_youtube):hover:not(:active):not([aria-disabled="true"]) > :is(.link-arrow_icon, .hero_arrow) {
    transform: translateX(.375rem);
  }
}
.footer_social-icon[role="img"]:hover { color: var(--_theme---text--secondary); cursor: default; }
a.footer_social-icon:active { opacity: .6; }
/* Shared look cards. IX3 writes the Home arrow opacity inline.
   The CMS grid also needs hover after Finsweet inserts a new page. */
.photoset_card-link:active .link-arrow_icon.is-reveal { opacity: .6 !important; }
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) {
  .gallery_cards .gallery_photo { transition: transform .3s ease-out; }
  .gallery_cards .link-arrow_icon.is-reveal {
    transform: translateX(-.375rem);
    transition: transform .2s ease-out, opacity .2s ease-out;
  }
  .gallery_cards .photoset_card-link:hover .gallery_photo { transform: scale(1.03); }
  .gallery_cards .photoset_card-link:hover .link-arrow_icon.is-reveal {
    transform: translateX(0);
    opacity: 1;
  }
}
@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion:reduce) {
  .gallery_cards .photoset_card-link:hover .link-arrow_icon.is-reveal { opacity: 1; }
}
.express_swatch.is-selected:is(:hover, :active) { box-shadow: inset 0 0 0 1.5px var(--neutral--ivory); }
:is(.filter_chip.is-list-active, .gallery_page-link.w--current):is(:hover, :active) {
  color: var(--_theme---text--alternate);
  background-color: var(--neutral--ivory);
}
@media (hover:none) {
  .express_swatch:not(.is-selected):hover:not(:active) { box-shadow: none; }
  :is(.footer_link, .breadcrumb_item):hover:not(:active) { color: var(--_theme---text--secondary); }
  :is(.footer_phone, .text-style-link):hover:not(:active) { color: var(--_theme---link--primary); }
}
@media (prefers-reduced-motion:reduce) {
  :is(.footer_link, .footer_phone, .breadcrumb_item, .text-style-link),
  :is(.button.is-link, .express-info_link, .craft_youtube) > :is(.link-arrow_icon, .hero_arrow) { transition: none; }
}
```

</details>

### Page load and scroll 29.8

Keep initial content visible. Preserve the existing case demonstration, Lineup behavior and functional loading states. Skip page-wide reveals, parallax and decorative scroll triggers in this pass. No new authored JavaScript, libraries, external stylesheets or assets were added. Webflow changed how it splits its own scripts when the scope of the card interaction changed.

### Published checks · 29 December 2026

On [the published site](https://pod-candy.webflow.io/), the first and fifth Hero links brightened without an underline or translation. The YouTube arrow and the Next Look arrow each moved 6 px. Express showed separate hover and selected rings. Switching Petrol to Sapphire updated the checkout URL.

Gallery had 42 items over four pages. The first version of the native hover worked on the original cards but missed dynamically loaded ones. After scoping the grid rules, Copper fade, Mint, Emerald and Titanium split all showed a 1.03 image scale and a visible arrow. The Standard filter returned 16 results. Both filtered pages passed, including Berry & cream on the last page. Home Custom work retained its native 1.03 zoom. The Copper fade viewer opened, advanced from photo 1 to 2 and closed. Its 48 px circles stayed fixed.

**Text-link follow-up.** A published desktop check found no underlines on 193 links across Home, Express and Copper fade. The footer links, phone, breadcrumb and Hero highlight all reached white over 200 ms. The current Express menu label stayed light without a shadow. A local Chromium fixture using the saved Webflow states checked press and release at 1280 px and emulated taps at 393 px. The Lighthouse series below predates this color-only follow-up.

Local Chromium checks covered Play dimensions at 11 widths (320–1920 px), mouse presses, emulated quick taps, cancellation, swipe, replacing an item in the list and reduced motion. Physical iPhone and keyboard checks remain separate. The saved-script Webflow audit reported zero issues. This check does not cover third-party runtime behavior.

**PageSpeed Insights** · Each cell shows the median before and after publication, calculated per metric across three runs on the same route. LCP is in seconds and total blocking time is in milliseconds. These are lab measurements. No field data was available.

| Page | Device | Performance | LCP (s) | TBT (ms) | CLS |
| --- | --- | ---: | ---: | ---: | ---: |
| Home | Mobile | 99 → 99 | 2.0 → 2.0 | 20 → 0 | 0.003 → 0.003 |
| Home | Desktop | 100 → 100 | 0.5 → 0.5 | 10 → 20 | 0.001 → 0.000 |
| Express | Mobile | 87 → 93 | 3.3 → 3.2 | 0 → 0 | 0.003 → 0.003 |
| Express | Desktop | 100 → 99 | 0.8 → 0.9 | 0 → 0 | 0.001 → 0.001 |
| Gallery | Mobile | 91 → 95 | 3.0 → 2.6 | 130 → 100 | 0.007 → 0.007 |
| Gallery | Desktop | 99 → 99 | 0.7 → 0.6 | 50 → 80 | 0.001 → 0.001 |
| Checkout | Mobile | 52 → 55 | 6.4 → 5.9 | 0 → 0 | 0.586 → 0.586 |
| Checkout | Desktop | 85 → 85 | 0.6 → 0.5 | 0 → 0 | 0.299 → 0.299 |

| Route | Before | After | Critical chain entries |
| --- | --- | --- | ---: |
| Home | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io/qku8erhmkfxflvhpb7bvt1) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io/dfwy7s419poh1tgi89amk3) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io/0bpe5gh1efhf1acglgza6x) | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io/wsvsu6tuhf0jvwppctmk0f) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io/kykaxiazyvjuqvz2szjxr1) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io/dvjqfexfnroqayiajk2t3e) | 9 → 10 |
| Express | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-express/m619j1bw51egkwit3bud98) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-express/2xca0xd0tsvqlwb6zyhkcg) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-express/k2xjzcqu9ddne8z4u94nhx) | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-express/3skcyeplb531wqegsko76w) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-express/gijgdkaqgxtrh3n4ene9ma) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-express/62jp9ac1as3ujza5yomm62) | 6 → 4 |
| Gallery | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-gallery/semyufcvw7eafsai96ih76) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-gallery/6zb1jz3xdwi36otesq0amq) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-gallery/s188iwiu4qyas3po61p6uo) | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-gallery/zo8ec9z45qwhrhyihcmrxe) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-gallery/zg9hb2xjc9b37nhg6200ax) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-gallery/qe8nheujheo6zedp0nnmdv) | 30 → 28 |
| Checkout | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-checkout/klat64qu34xvd0v01m2hfv) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-checkout/z9trwfcczp41339qtx0kvg) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-checkout/rucp0e7wkvydq6tnr2s62r) | [1](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-checkout/ajuum4ej5yalgd0ymybf8k) · [2](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-checkout/r81vzp3fyxafumq3qtcdc7) · [3](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-checkout/iwl1ppe1dknaopazinzemu) | 6 → 4 |

Critical chain counts include initial navigation in the third matching pair of Lighthouse dependency trees. Mobile and desktop counts matched. These counts cover only the critical tree. Home gained one generated Webflow script chunk. The other three routes dropped GSAP and CustomEase from the critical tree. Express desktop moved by one point with zero median TBT and stable CLS. The three final Gallery mobile scores were 95, 95 and 85, with 450 ms of blocking time in the slowest run. Recheck that variance before release.

**Checkout follow-up.** Direct `/checkout` already had a large shift before the changes. A [separate check with the Express order parameters](https://pagespeed.web.dev/analysis/https-pod-candy-webflow-io-checkout/z332oio24exifqxmji4qp6) during this pass scored 74 mobile and 100 desktop. CLS was 0.003 and 0.001 respectively. Mobile LCP was still 6.3 s. Investigate the empty route and the speed of the configured route separately.

### Home hero photo (static layout history)

The interactive Home Hero now uses the [29.5 layout](#responsive-layout-295). The following measurements describe the earlier static composition.

Home uses one 1672 × 941 Petrol AVIF (7,294 bytes) for the closed case and its mirrored reflection. The case has a recessed lid notch and a green status light. The [Figma desktop](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=288-1622) places the case to the right. Tablet and phone center it.

The case and reflection share the same image URL. Both `.hero_visual-image` elements use `loading="eager"` and `fetchpriority="high"` so the first screen does not wait for lazy loading. Keep the two sources identical to allow reuse of the same request.

Webflow crops `.hero_visual-image` at 164.58766% width and −2.72157% top. Left is −53.0862% on desktop and −67.8298% from tablet down. Keep the case base aligned with `.hero_reflection` at 93.04% of the visual height. The black backing hides the reflection baked into the image. The fade extends past the clipped edge and reaches solid black before it, preventing a hairline at fractional scales.

### Structured data

Webflow stores JSON-LD in each page’s native Schema markup field. Home links a WebPage to the Pod Candy WebSite and credits Alexey Babich as its creator. About uses AboutPage, Gallery uses CollectionPage and Checkout uses CheckoutPage. Express, Custom, Shipping & Handling, Privacy Policy, Terms of Service and Order Confirmation use WebPage.

The Gallery template describes each look as an ItemPage with a CreativeWork as its main entity. It uses the CMS name, description and slug. After publishing, check that two different looks render distinct names and URLs in valid JSON-LD with no unresolved Webflow tokens.

Keep the portfolio disclaimer and omit commercial offers. When changing SEO copy or the staging domain, update the corresponding schema values in Webflow. Only the Gallery CMS template is published; supporting CMS templates are intentionally unpublished. The Designer's audit may still show the three ignored look-pager warnings described above, even when the published links have valid accessible names.

### Open Graph artwork

The 11 static pages with social previews, including the Gallery index, share [og-image](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2965-38) (1200 × 630 PNG). Use the Home Petrol photo and Newsreader Light for Pod Candy, with “Candy” in Light Italic. Keep the portfolio disclaimer visible.

Each of the 42 Gallery items has a separate 1200 × 630 JPG from [og-look](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2983-5614). Use Newsreader Light for the title, Hanken Grotesk Light for the description and Medium for the caption and footer. Match the cover, caption, name and description to the CMS item. Export at 1× under 300 KB, match by slug and update only the OG Image field. The Gallery template reads this field.

Changes to Home, fonts or CMS copy require fresh exports of the affected previews. Custom thumbnails are maintained separately.

### Units

- **Sizes, spacing, type and radii are in rem** (1rem = 16px), as Client-First expects, so the layout scales
  with the visitor's font size. Values come straight from the Figma pixels, which are mostly on a 4px grid
  (0.25rem steps). Some exact pixel sizes from the design, like swatches, the Matte switch and text widths,
  give finer steps such as 2.375rem (38px); all are whole pixels.
- **A few things stay in px on purpose**, because they must not grow with the font size: 1px borders and
  hairlines, focus outlines (2px, offset 2–4px), the pill radius (999px) and the 1.5px ring on the selected
  swatch. At larger font sizes these would just turn thick and blurry.
- **Buttons and inputs use 15px padding (0.9375rem), not 16px.** With the 1px border the box still lands on
  the grid: 16px vertically, 32px horizontally on buttons.
- Radius/medium is 6px (0.375rem), the one radius off the 4px grid. Kept on purpose.

### Section spacing

In Craft from 768 px, keep 24 px between the step number and the `craft_step-body` wrapper. The heading and description share a `craft_step-content` wrapper with a 16 px gap. Leave 32 px between steps.

On Express, keep 3rem below the configurator at all breakpoints. Good to know adds the responsive small section padding, giving a combined gap of 96 / 88 / 80 px on desktop / tablet / mobile. In Figma, `express_layout` uses `Spacing/large` for the fixed part.

Home keeps the Hero composition. Lineup and Custom size to their content. Adjacent sections each contribute one small padding, giving Craft → Lineup and Lineup → Custom gaps of 96 / 80 / 64 px on desktop / tablet / mobile at the default font size.

Use `padding-section-page` on the last section of Home, Express, Gallery, Gallery Template and Checkout. Gallery Template uses the same wrapper and tokens as the Figma look pages, replacing the duplicate `photoset_spacing` class. It leaves 128 / 96 / 80 px before the footer divider. Keep the Checkout form wrapper (`order_form-block`) at zero bottom margin so the Webflow form default adds no extra space.

Bind fixed component gaps to the existing Layout `Spacing/*` variables rather than repeated rem literals. From 768 px, Craft uses `Spacing/xlarge` (64 px) between the poster and steps and `Spacing/medium` (32 px) between steps. Below 768 px, leave 36 px between the poster and steps, with 24 px between stacked steps or 16 px between columns. Custom option text retains its 4 px internal gap and separate button spacing. Use `Checkout/form-gap` for `.order_main` (56/56/40/40 px). `Gallery/section-gap` controls `.gallery_component` row gap and `.gallery_pagination` top margin (64/48/48/40 px in Desktop / Tablet / Mobile landscape / Mobile portrait). These are shared Figma and Webflow Layout tokens; keep the existing responsive geometry, sticky behavior and filter compensation unchanged.

**Section eyebrows:** use Layout `Section/eyebrow-gap` (24 px in all four modes) between a section identifier and the first element of its content. This token is independent of the content's own heading, copy and card spacing. Apply to Home Craft, Lineup and Custom work; Express Good to know; Gallery page header; page-leading section labels, About story and details, Custom starting-point blocks, confirmation steps and the shared Newsletter. In Webflow the native content wrappers preserve the original internal gaps; the Gallery content grid remains responsive with the label outside it. Home Hero and navigation breadcrumbs (including the absolutely positioned Express breadcrumb), step numbers, card metadata and look-pager direction labels are separate roles and keep their existing spacing.

### Typography

Webflow hosts Newsreader (300, 300 italic, 400) and Hanken Grotesk (300, 400, 500, 700). The Custom Fonts settings use Times as the available fallback for Newsreader and Arial for Hanken Grotesk and IBM Plex Mono AB; the Webflow fallback selector does not offer a monospace option. The Base collection controls three font roles. Use `Font Family/heading` for Display and H1–H6, `Font Family/body` for reading text and `Font Family/ui` for controls, captions and prices. The corresponding Figma roles live in Font families. Change the family in both tools and check wrapping after the fonts load.

Use Newsreader Light Italic (300) for “by hand.”, “lacquer.”, “One day.” and “more personal?” on [Home](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=91-486). On [About](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=106-927), emphasize “steady hands.” and “matters.” only. Keep “Ready when you are.” upright. In the shared Footer, italicize “first.” in “New colors, first.” on every page. Apply the style to the text range in each Figma Footer master (desktop, tablet and mobile). In Webflow, these accents use `span.text-style-italic` and inherit family, weight, size and spacing from the heading. When changing the heading family, include a genuine 300 italic face.

Reading paragraphs use Light (300), including Terms and Privacy. The body default stays at 400. Footer links, contact details and credits use UI Light (300). The shared footer credits the author as “Designed & built by Alexey Babich”. Mobile menu links use the UI family and independent Menu variables in Figma and Webflow (40/36/32/28 px, Light 300, 110%, −1.5%). Recalculate the pixel intervals in Figma when resizing menu text. Keep `.text-style-supporting.is-ui` for regular UI copy. The Home hero keeps its responsive size override.

Price, Amount and Pager sizes are independent of H2–H4. In Figma, use `UI size/price`, `UI size/amount` and `UI size/pager` with the corresponding text styles. In Webflow, use `Price/font-size` (56/48/40/36 px), `Amount/font-size` (40/36/32/28 px) and `Pager/font-size` (28/24/24/22 px) in Typography. Price is used by `.text-style-price` and `.photoset_price`; Amount by `.order-summary_amount`; Pager by `.text-style-pager` (all three look-pager link templates). Values are in Desktop / Tablet / Mobile landscape / Mobile portrait order; changing a heading no longer changes these UI sizes.

Use `.text-style-eyebrow` for section labels and look-pager labels: Hanken Grotesk UI, 12 px, Medium 500, 175% line-height, 14% letter-spacing, uppercase. `.is-hero` retains the 1.5rem bottom margin; `.is-flush` retains zero top and bottom margins in Express. Figma has the corresponding `Typography/text-style-eyebrow` style. See [Text styles in Figma](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2026-2) for the type scale.

## Conventions

- **One file per page or feature.** Code loads only on the page that needs it.
- **Scripts locate project elements through `data-pc="…"` attributes, not Client‑First styling classes.** Express uses `controls`, `preview-crop`, `preview-render`, `preview-fade`, and the three `palette` / `palette-grid` pairs for sticky preview, native scrolling, scrollbar rails and radio groups. Checkout uses `shipping-group` for the delivery block. Keep these hooks on the corresponding elements; publish Webflow markup before deploying script changes that require new hooks. Native Webflow classes (e.g. `.w-tabs`, `.w-checkbox-input`, `w--current`), explicit state classes (`is-selected`, `is-on`, `is-visible`, `pc-*`, `has-rail`), and dynamically created scrollbar styling classes remain intentional contracts, not general DOM lookup hooks. Rename those only with the corresponding integration or CSS update.
- **CSS that must be visible in the Webflow Designer canvas** lives in the Global / Styles or closest relevant local Embed (see *Webflow CSS architecture* above).
- Plain CSS and JavaScript, no build step.

## Responsive layout 29.5

[Staging](https://pod-candy.webflow.io/) · [Figma changelog](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2660-4) · [Mobile Home](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2036-1595)

Webflow published this pass to the staging subdomain on 29 December 2026 at 00:42 UTC+5. The 23 Atlas decisions cover 12 page layouts and shared components. The comparison in `/code/experiments/atlas-29-5/` is a design reference. The staging site runs the native Webflow layout and existing interactions. The Style Guide stays in draft.

### Layout rules

Use the existing Client-First wrappers and Webflow components. Values below assume a 16 px root. The Figma and Webflow Layout collections use the same four modes.

| Layout variable | Desktop | Tablet | Mobile landscape | Mobile portrait |
| --- | ---: | ---: | ---: | ---: |
| `Page/intro-top` | 48 | 40 | 40 | 32 |
| `Checkout/form-gap` | 56 | 56 | 40 | 40 |

Bind the first standard section to `.padding-section-page.is-page-intro`. Express uses the same top offset for its separate breadcrumb and accounts for it in the stage. Keep Home section spacing independent.

- **Home Hero.** The native `hero_layout` grid puts five linked product facts on the right from 992 px. From 648 to 991 px they sit in a row below the main composition. Below 648 px, five links fill a two-column grid in reading order. [Delivery](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=3476-3631) occupies the left cell of the last row. Leave the right cell empty. Each link uses the same native classes and a 32 px icon above its label with a 12 px gap. Break the delivery label after “24-hour Express”. [Hero CSS](css/hero-home.css) mirrors the Designer **Hero / Styles** embed. Keep a single copy in the page.
- **The Craft.** Below 600 px the photograph sits between copy and actions, with a vertical fade. From 600 to 767 px it fills the right column to both borders. The 28 px top and 24 px bottom insets belong to `craft_text` and `craft_film-actions` respectively. Keep Play at 56 px on both layouts. The numbered steps switch from rows to three columns at 600 px.
- **Lineup and Custom work.** On phones, keep “One day.” together on its own line. Leave 36 px before the examples on mobile. The actions share a row at 600–767 px. The featured image still leads the pair of smaller images.
- **Express and Looks.** Align the two actions on mobile and give the secondary link a 44 px minimum height. On Express, the number and title in Good to know share a baseline, with the answer below. Keep the model, swatches and finish controls intact.
- **Gallery and Looks.** Phone filters use a 3 + 2 grid. The CMS contains 39 single-photo looks and three four-photo looks. On phones, a 4∶5 cover sits over three square details with 8 px gaps. At 480–767 px the details stack on the right. Native first/last item styles let a single photo fill the width. Leave 28 px before the information on both mobile layouts.
- **Custom, Checkout and Confirmation.** The order breadcrumb leaves one 24 px gap. Keep 40 px between mobile form groups and 48 px before the summary. Keep the amounts, deposit labels and order logic intact. Below 768 px, stack confirmation steps with the explanation spanning both columns.
- **About, policies and 404.** The studio image uses a 1.8∶1 tablet crop and a 1.35∶1 mobile crop. Three detail columns become one on phones. On mobile, Shipping, Terms and Privacy leave 32 px before each divider and 24 px after it. The phone 404 uses 32 px between actions and illustration.
- **Menu and footer.** Short landscape screens use 60 px menu rows with scrollable contacts. Mobile footer groups use 48 px spacing. On phones, Shop and Studio share the first row. Help spans the second, with Shipping above the two policies. Preserve the space before Newsletter.

### CSS maintained in Webflow

The 600 px split falls inside Mobile Landscape. Short landscape windows also require a height condition. The following snippets document the two additional rules in Webflow. Updating this README does not update the embeds. No JavaScript changed in this pass.

<details>
<summary>Home → Page settings → Head, inside the existing style block for 600–767 px</summary>

```css
/* Home only. The 600 px change falls inside Webflow's Mobile Landscape range. */
@media (min-width: 600px) and (max-width: 767px) {
  .craft_film { grid-template-columns: minmax(0, 1.24fr) minmax(0, 1fr); row-gap: var(--_layout---spacing--small); }
  .craft_text, .craft_film-actions { padding-right: 0; padding-left: 1.375rem; }
  .craft_film-image {
    object-position: 69% 50%;
    -webkit-mask-image: linear-gradient(to right, transparent, black 18%);
    mask-image: linear-gradient(to right, transparent, black 18%);
  }
  .craft_steps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    column-gap: var(--_layout---spacing--xxsmall);
  }
  .craft_step {
    grid-template-columns: max-content minmax(0, 1fr);
    grid-template-rows: auto max-content 1fr;
    padding-top: var(--_layout---spacing--xxsmall);
    gap: var(--_layout---spacing--tiny) var(--_layout---spacing--xtiny);
  }
  .craft_step-image-wrap { grid-column-end: -1; grid-row-end: 2; aspect-ratio: 7 / 5; }
  .text-style-eyebrow.is-craft-number, .text-style-supporting.is-craft-description { margin-left: 0; }
  .text-style-supporting.is-craft-description { grid-column-start: 1; }
  .custom-teaser_actions { flex-direction: row; align-items: center; column-gap: var(--_layout---spacing--small); }
}
```

</details>

<details>
<summary>Global / Styles → global-styles_custom, inside the shared style block</summary>

```css
/* Short landscape windows share a Webflow breakpoint with tall tablets. */
@media (max-width: 991px) and (max-height: 600px) and (orientation: landscape) {
  .nav_menu-link { height: 3.75rem; }
  .nav_menu-links { padding-block: var(--_layout---spacing--xxsmall) var(--_layout---spacing--small); }
  .nav_panel-inner { padding-bottom: var(--_layout---spacing--small); }
}
```

</details>

### Verification on 29 December 2026

- **Published site in Windows Chrome.** Checked the targets of all five Hero links and the case toggle by click and Enter. At a narrow landscape size, scrolled the menu to its contacts and dismissed it with Escape. Rechecked the poster after moving the insets, including the top and bottom edges at about 610 CSS px and the stacked image at about 384 CSS px. These narrow views used browser zoom.
- **Published CMS and order handoff.** Compared [Copper fade](https://pod-candy.webflow.io/looks/copper-fade) with [Cobalt](https://pod-candy.webflow.io/looks/cobalt) and followed the Gallery links. Advanced the lightbox by keyboard and verified focus returned after Escape. Express passed AirPods 2, Metallic Petrol, Gloss and $349 to Checkout. No order was submitted.
- **Local Chrome.** Tested 19 page and URL states at 30 widths from 320 to 1920 px using saved markup, scripts and the updated Designer styles. All 570 combinations passed the layout checks, including horizontal overflow. Physical iPhone Safari and its reload behavior still need a device check.

## Release verification

### v1.0.0 · 29 December 2026

[Demo](https://pod-candy.webflow.io/) · [Figma 1.0.0](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2620-2&version-id=2438451916029212615) · [Releases](https://github.com/alexeybabich/pod-candy/releases)

Pod Candy is a portfolio demo. Checkout uses fictional customer details, including Max Cherry. The demo takes no payment and places no real order. Webflow Designer owns the page structure, CMS bindings and native interactions. This repository contains the custom code and integration instructions. The local server supplies those assets to Webflow.

The nine JavaScript files used by the demo under `/code/js/` and `/code/css/lightbox.css` matched the repository byte for byte. The embedded preloader and Home Hero styles matched after normalizing line endings. The embedded Hero controller differed only in the punctuation of its opening comment. The Hero regression tests passed.

#### With JavaScript disabled

Chrome rendered saved HTML and styles from the public demo at 320, 375, 393, 834 and 1366 px. The 14 URL cases included two CMS looks, Checkout with and without an Express selection, and the intentional Contact 404. None of the 70 renders had horizontal page overflow. This check used local replay, so it does not measure network behavior.

- Home showed the static case and linked the film to YouTube. The mobile menu opened and closed at 393 px. Gallery displayed 12 linked cards and a next-page link.
- Express, both looks, Custom, both Checkout URLs and Confirmation showed an error. Links to the next order step stayed disabled. Payment controls and the receipt stayed hidden.
- JavaScript is required to filter Gallery, open the photo viewer or configure an order. Choosing a filter can check the radio button without changing the cards. Custom still accepts draft text locally, with no active deposit button. The Checkout breadcrumb remains visible but has no product destination. Reloading cannot help while scripting is disabled.

#### Follow-up for v1.1.0

Revisit the no-script messages and inactive controls. Repeat the Express, Gallery and Custom flows through Confirmation. Compare direct Checkout with an Express handoff for layout shifts and mobile loading time. Include slow connections, partial script failures, keyboard focus and physical iPhone gestures. The dated lab results above describe the runs shown and do not guarantee future scores.

## License

Code: [MIT](LICENSE) © 2026 Alexey Babich. Images and video: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), credit "Pod Candy by Alexey Babich". Embedded fonts and Lucide icons keep their own licenses.

### The Craft film

The published [Pod Candy — The Craft](https://youtu.be/ZANFqlXs6zo) is also served as a local MP4 at `/code/media/pod-candy-the-craft.mp4` (16:9, 1280 × 720, approximately 15 seconds of actual playback; YouTube displays 0:16). The Home Craft section retains its static poster. Its native Webflow Modal (`craft_modal`) contains a semantic HTML5 video (`craft_video`) and Close button (`craft_modal-close`). Base geometry is native Webflow; `css/lightbox.css` shares the Gallery close control styles without assigning Webflow runtime `w-lightbox-*` classes to the film dialog. `js/film.js` is the progressive-enhancement controller.

Home's existing deferred loader uses `data-pc-entry="lineup,film"`. The hooks are `data-pc="film-play"`, `film-modal`, `film-video`, and `film-close`. The trigger's normal href is the public YouTube film; without JavaScript it works as a link. The video has no src until activation, preload none, playsinline and native controls. No hover, viewport, or page-load video prefetch. A single click opens the modal and calls video.play() immediately with sound, allowing the native browser media pipeline to manage buffering exactly as for direct video navigation. The black loading state hides the browser surface and controls and uses a centered 32 px Petrol spinner (2 px stroke, reduced-motion supported). Native controls appear when playback begins, or if autoplay is denied. If initial playback takes more than five seconds, Watch on YouTube appears, reusing the existing craft_youtube, craft_action-label and hero_arrow CTA markup and styles; media errors reveal it immediately. A previous four-second explicit buffer threshold was unreliable on the published Cloud endpoint and was removed. Once playback begins, subsequent buffering remains browser-native. Close, Escape and backdrop click stop playback, detach the source and restore focus. If media fails, a YouTube fallback appears. The controller also respects the loader's localhost dev mode.

The desktop and mobile component variants in Figma specify this behavior and the displayed 0:16 duration. Local Chromium regression checks verified zero video requests before activation, one-click playback with sound, close/Escape, pause/unload and focus restoration at 1440 and 375 px. Webflow Designer markup is updated. The film modal is full viewport, black, with a centered 16:9 video using the available width or height, and the shared 48 px outlined close control (40 px from the top/right on desktop and tablet, 16 px on mobile). Desktop (1920 x 912), tablet (834 x 1112) and mobile (393 x 852) overlays are in Figma; the poster represents the video and the browser supplies native playback controls. Local Chromium fixture checks passed at these three sizes for geometry, no early MP4 request, one-click playback, Escape, close button, empty backdrop click, and focus restoration. Gallery runtime and existing gallery CSS declarations are unchanged. On 27 December 2026 Alexey confirmed that the published lightbox styling looked correct. The loading-state overlays (Desktop, Tablet and Mobile) reuse lightbox_close and the craft_loader Figma component. Local Chromium regression tests confirmed the loading state, no video request even on hover, native start, close and focus behavior with a delayed Range-capable fixture on all three sizes. Figma loading states show the five-second fallback using the existing text CTA. Live verification of the new loading behavior, especially iOS Safari autoplay, remains pending. The loading-state controller and CSS live in Webflow Cloud; no new Designer markup or page-head changes are needed.

Web delivery optimization: replace the original 8.07 MB master with a 3.29 MB conventional H.264 High Profile / AAC MP4 (1280 × 720, 30 fps CFR, 451 frames, 15.033 s, FFmpeg libx264 slow CRF 22, original full-range BT.709/sRGB color metadata, +faststart). The earlier 2.07 MB MediaRecorder encode had a 1.567 s gap between presented video frames even when fully buffered and is superseded. The replacement uses the original audio stream without re-encoding; SHA-256 of the compressed audio packets matches the original. SSIM against the frame-rate-normalized master was 0.990351; side-by-side visual checks at five moments passed. FFprobe found 451 frames at uniform ~33.33 ms intervals, FFmpeg decoded all frames without errors, and local Chrome played the full 15 seconds without waiting events or frame presentation gaps. The public YouTube original, Figma layout and Webflow player markup are unchanged. Verify the replacement after Cloud deployment on a fresh and repeat play.

### Open issue: Webflow Cloud MP4 delivery

Observed 27 December 2026 on the superseded web encode (before the FFmpeg replacement): the 2,072,671-byte, 1280 x 720 fragmented MP4 already has its moov metadata at byte 36 (before all mdat fragments). A request with Range: bytes=0-31 to the public /code/media/pod-candy-the-craft.mp4 endpoint returned HTTP 200 OK, Content-Length: 2072671, no Content-Range or Accept-Ranges header, Cache-Control: private, no-cache and CF-Cache-Status: BYPASS. Only 344,596 bytes arrived within the 10-second measurement timeout. This is one observation from the test environment, not a proven platform-wide defect. Reproduce with a direct browser Network capture and a repeat Range request; note actual connection, TTFB, request/response headers and transfer time. Cloud delivery performance remains an open issue; consider a Webflow forum report after verification. No forum post has been submitted.

### Craft process thumbnails

Home's Paint, Lacquer and Polish highlights use three actual film frames as native Webflow Image elements (Paint is cropped to a 528 x 297 close-up to match the scale of Lacquer and Polish, which are 1280 x 720; WebP, 156,862 bytes total). `craft_step-body` wraps each thumbnail and the original `craft_step-content`. Desktop and tablet use a vertical body, full-width 16:9 thumbnails above the copy, a 1rem gap and Radius/medium (0.375rem). The native `craft_step-image-wrap` clips the absolutely positioned `craft_step-image` without changing size or aspect ratio. At 600–767 px the steps form three columns with 7∶5 crops above the labels. Below 600 px the 7∶6 image sits to the left of each number, heading and paragraph. At 393 px the thumbnail is approximately 120 × 103 px. The images are decorative and lazy-loaded. The film poster, all three frames and their dividers remain still. The three Figma Craft variants match the native Webflow structure. Verify the published layout at 320/375px, tablet and desktop before release. On 27 December 2026 Alexey confirmed the published film plays smoothly on repeat playback; first playback may buffer on a slow connection. Cloud delivery remains a separate open issue.


### Home Hero interaction history (29.3)

The following entries describe earlier iterations. See [Responsive layout 29.5](#responsive-layout-295) for the published layout, link structure and verification scope.

Canonical Figma Hero states: [Desktop Ready](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=288-1622), [Tablet Ajar](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2447-7618), [Mobile Ajar](https://www.figma.com/design/E1LmjfQAaayxJQpOYliTXl/Pod-Candy?node-id=2036-1596). The production Home draft reuses the native Webflow Lottie from Experiments: Hero and a high-priority closed-case WebP, with the original reflection baked in. The 720 x 1280 layered Lottie is 1,194,417 bytes; closed fallback is 25,048 bytes. Both actual source assets are retained in media/. Existing Hero heading, description and CTA links remain intact; mobile DOM order aligns with the D3 composition.

The Home-only CSS in css/hero-home.css mirrors the local Designer Hero / Styles embed. The controller in js/hero-home.js mirrors the initial Home footer script; relocate it into the established deferred Cloud loader only after published verification and deployment. Native Lottie renders frame 0 (closed), 1 (ready LED), 7 (ajar), 31 (open). The fallback stays visible until renderer and raster readiness and window load. Desktop pointer and keyboard focus preview Ajar; activation toggles open/closed. Touch automatically previews Ajar when ready; mobile activation reveals additional lid space with forward-only scroll and a sticky CTA. Reduced motion suppresses automatic movement and uses immediate frame changes. No sound. No-JS leaves a usable static Hero. No other page interactions changed.

Run node tests/hero-home.test.cjs for mocked readiness, desktop hover/focus/keyboard, touch, forward-only scroll, tablet and reduced-motion regression. Designer static composition checked at 1237, 969 and 393 px before final ratio/spacing refinement. Actual published Lottie integration, mobile scroll/sticky behavior, cold-cache/3G, no-JS, reduced-motion and Lighthouse QA remain pending. No staging publish or GitHub push performed during this phase.

Mobile D3 refinement: closing to Ready smoothly restores the exact pre-open scroll position after lid closure, but only when the opening interaction initiated auto-scroll. Existing manual scroll positions and reduced-motion behavior are preserved. Figma motion specification and Home footer synchronized; mock regression passes starting at zero, partial scroll and no auto-scroll. Await staged real-device confirmation.

Hero loading polish: reuse the visual treatment of the Craft loader (16 px Petrol ring, 2 px stroke, 800 ms rotation) centered at the cue location raised 1rem. Show only when JS sets loading and after 180 ms; reduced motion uses static ring. After 30 s with no readiness, hide spinner and leave static closed case, while allowing late readiness. Figma responsive Loading previews (3426:3820) reuse craft_loader; canonical cues and motion spec updated. Mock tests cover timeout and late recovery plus previous regressions. Staging QA and remote push pending.

Hero reveal refinement supersedes the shared spinner/cue center: the 16 px indicator is independently anchored at 1.04 image widths below the image top. Once native Ready is painted, stop the spinner and crossfade its LED-on frame over the opaque Closed fallback for 150 ms. At 170 ms activate the case, fade the cue in over 300 ms, and start auto-Ajar on touch. Reduced motion skips both fades and auto-Ajar. Existing optimized assets are unchanged. Figma previews and motion spec, Webflow draft and local source/tests synchronized; stage QA pending.

Open Hero QA: real iPhone manual scroll lag under JS-driven D3 translation. Figma landscape two-column variant and desktop reflection mask designed. Isolated noindex /experiments-hero-scroll clone tests native CSS Sticky with fixed clipping track; no scroll event listener for visual position, only geometry updates on resize/load/fonts. Landscape 480–767 px two-column with no D3 travel; desktop mask fades final 64 px. Await user Safari verification before promoting to Home. Desktop composition review remains required.

Hero Scroll experiment refinement: native Sticky confirmed smooth on real iPhone by Alexey. Motion uses existing Lottie frames 0 (loading), 1 (LED ready), 3 (unlatched), 7 (desktop hover / keyboard focus), 31 (open). The initial resting state is frame 3; after first activation the resting/close target is frame 1 (fully closed, LED on); touch skips hover. Cue gently brightens twice over 4 seconds, stops at first activation, and is static with reduced motion. No new asset or motion payload. Experiment CSS/JS/test archived under experiments/hero-scroll; Home and remote unchanged pending staging QA and layout review.

Mobile clearance refinement: real lid geometry measured in layered 720px Lottie (ready y=301, open y=261, peak y=253). Native Sticky travel = ceil(40/720 * 119% of stage width), 24px for 353px stage; frame-dependent minimum sticky offset prevents clipping even at scroll top, without scroll listeners. Reduced motion/non-sticky fallback uses static clearance. Desktop and landscape unchanged; QA pending.

Portrait composition refinement: early Head overflow-x:clip guard prevents oversized case descendants increasing page width while retaining native Sticky; see experiments/hero-scroll/hero-scroll-head.html. Description overlaps fading reflection via responsive negative margin (clamp 3.5rem,19vw,5.25rem; ~75px at 393px); stage dimensions and 24px Sticky travel unchanged. Figma portrait variant 2456:9012 updated. Actual cold-cache Safari QA pending.

Hero interaction target refinement: actual case width measured at approx. 550/720 of image; native button overlays a rounded 77%-wide case hit area, y=253..960 of source (stable envelope for lid motion), excluding reflected image and empty side margins. Circular 32px + / minus cue uses existing UI visual treatment, two brightness pulses before first action, focus and hover styles, accessible action label and aria-expanded, native Enter/Space. Figma all four device cues updated, local sources synced, runtime QA pending.

Cue revision: user approved case-sized hit area; replaced typographic plus/minus with existing 12px Select chevron, centered geometrically in 32px ring. CSS rotates 180deg on aria-expanded; reduced motion disables rotation transition. Figma cue variants reuse icon_chevron-down instances; JS unchanged. Staging QA pending.

Cue rendering QA refinement: replaced rotating pseudo-element/background SVG with a centered inline Select SVG in fixed 32px ring; rotate SVG only. Native button has local -webkit-tap-highlight-color:transparent and transparent active background; visual hover limited to fine pointers, keyboard focus preserved. Suspected iOS tap-highlight flash; physical device verification pending. Figma geometry unchanged.

Cue final refinement: +0.5px optical upward adjustment in both states (Figma/CSS). After first fully completed open-close cycle, wait 650ms then fade entire ring/arrow over 350ms; only visual cue dismissed, accessible button retained. Rapid reopening cancels pending dismissal until next completed close; hover/focus cannot interrupt closing. Reduced motion skips fade. Regression covers cue lifecycle and continued activation. Staging QA pending.


Hero Scroll experiment 29.3.06: reciprocal desktop hover/focus previews existing frame 17 when open (31), restores full open on leave/blur, and retains closed hover frame 7. First activation completes opening before any new hover preview; click from either preview toggles to the full target. Hand pointer (Lucide ISC, 18px, upright in both cue variants) replaces chevron; 32px ring brightens when expanded, with original pulse and 650ms + 350ms dismissal unchanged. Touch and D3 scroll unaffected, no new Lottie assets. Figma cue set 3436:3499 and annotations 3418:2529-2532, Webflow experiment draft, local CSS/JS/tests synchronized; mock regression passed. Published QA pending; Home and remote unchanged.


29.3.07 · Desktop composition B: Alexey favored B but preferred original scale at typical laptop widths. Figma study 3447:2700 (A 470px; B 530px at 1920, equal CTA/body baseline and 48px eyebrow offset). Webflow isolated Hero Scroll experiment desktop-only CSS removes vertical centering, uses the 48px page rhythm, right-edge case anchor shared by image, renderer, hit area and loader; responsive cap 470px at 1440, 530px at 1920, geometry-based fit to available stage height. CSS-only; tablet/landscape/portrait and controller unchanged. Local Chrome geometry fixture passed 992/1024/1280/1440/1920 with 4px interactive edge clearance and full lid clearance; existing mocked controller regression passed. Fixture is not live-site QA. Await user publish/visual acceptance before Home promotion and final Figma sync. No remote push.


29.3.08 · Hero experiment C3: Alexey chose original compact horizontal benefit rows with five facts (Brand-new AirPods included; Painted by hand in our studio; 54 colors, 2 finishes; Custom designs made to order; 24-hour Express on business days). Facts sourced from existing Figma Home/Express/About/Custom copy. New supporting text: Make the things you carry every day unmistakably yours. Figma C3 3464:2711 updated; actual responsive variants to be synchronized after live QA. Webflow draft /experiments-hero-scroll: native paragraph text and separate semantic list HtmlEmbed #pc-hero-benefits (Lucide ISC inline SVG) as sibling after hero_content, desktop C3 grid from 1280px, five-column fact strip below CTA at 768–1279px, three-column 480–767px and two-column <=479px. Outside sticky container and unchanged controller. Scoped desktop H1 sizing addresses previous ineffective display utility override. Local Chrome fixture tests passed at 320,375,393,479,568,767,834,991,992,1024,1279,1280,1440,1920 with no horizontal overflow and all facts visible; desktop fit/clearance and controller mocked regression passed. Live Webflow and real iPhone QA pending; Home untouched, no publish or GitHub push.

29.3.09 - C3 navigation refinement: Alexey chose facts after sticky CTA on mobile. Five native anchors (Express, About, Express, Custom, Shipping & Handling) link to verified published page paths. Whole fact clickable, 44px minimum target, original Petrol hover (superseded by 29.7), visible keyboard focus, reduced-motion support. Desktop stage center shifted left independently of the stationary fact rail, preserving lid clearance and the two-line heading. Removed portrait sticky CTA top gradient that could cover the description; retained reflection, native sticky and controller. Figma C3 3464:2711 prototype links and geometry updated; D3 sticky-fade study layers 3412:2426/2515 hidden. Webflow experiment CSS/HTML saved and verified exact; 14-width Chrome layout, link/focus/fade and mocked controller regressions passed. Published staging visual QA and final responsive Figma reconciliation pending; main Home unchanged, no publish or remote push.
29.3.10-11 - Final C3 polish: Gallery lightbox-sized 48px hand cue (24px glyph), two 1.6s scale/glow pulses, existing dismissal and reduced motion preserved. Highlight labels used Hanken Grotesk Light 300. The experiment used Petrol on hover (superseded by 29.7). Compressed the desktop rail and adjusted vertical anchor. Alexey requested a subtle desktop headline increase (6.25vw to 6.4vw, 72-120px limits retained) and case slightly left (up to 10px additional shift, constrained by hit-area clearance). Figma C3 and cue set updated, Webflow experiment CSS saved and verified exact, local GitHub sync copy updated. 14-width layout fixture and link/accessibility/controller regression passed; actual published visual QA and final responsive Figma reconciliation pending. Home unchanged, no publication or remote push. See 29.7 for the final interaction rules.

29.3.12 - Alexey approved the 48px hand cue and requested a last micro-increase to the desktop H1: 6.5vw (72-120px cap). Promoted approved Hero Scroll experiment to Home draft: identical scoped CSS, semantic highlights embed, native existing Lottie, current controller, mobile head guard; retained Craft/Lineup loader, other Home sections and SEO, without experiment noindex. Canonical Figma section_hero variants Desktop/Tablet/Mobile/Landscape updated; facts use 1280+ right rail, 768-1279 five columns below CTA, 480-767 three columns, <=479 two columns with final full-width item. Layout fixture passed at 14 widths, link and controller tests passed. Published Home QA still required on real devices; final Hero-to-Craft spacing and breakpoint transition review remains on release checklist. New cross-site task: unify preloaders in style guide (reuse refined cue motion vocabulary, reduced motion, no layout jump); global hover review remains separate. No new files required by runtime besides existing Hero assets. Production CSS/JS mirror Designer embeds, not additional external loads.

29.3.13 - Alexey approved continuous gentle 1.6s Hero hand-cue pulse while unacknowledged. Stop permanently for the page view on first mouse entry, keyboard focus, or activation (tap on touch); no restart after pointer leave. Separate data-pc-cue-seen state leaves all lid/scroll behavior unchanged. Existing 650ms delay + 350ms fade after completed open-close and reduced-motion static behavior retained. Home and Hero Scroll experiment updated together; Figma motion spec synced. Browser computed-animation fixture verified infinite iteration beyond two cycles, acknowledgement, dismissal and reduced motion; mocked controller tests passed. Await published visual QA.
