# Pod Candy — custom code

Custom CSS and JavaScript for **Pod Candy**, a portfolio concept of a store for custom‑painted AirPods, built in Webflow with [Client‑First](https://finsweet.com/client-first).

Everything that can be done natively in Webflow is done natively. This repository holds only what can't: small CSS overrides and page scripts.

## How it's served

The repo is deployed to **Webflow Cloud** as a no‑framework static app (`webflow.json` → `"framework": "static"`).
Every push to `main` deploys automatically. Files are served from the site's own domain under the mount path:

```
https://pod-candy.webflow.io/code/css/lightbox.css
https://pod-candy.webflow.io/code/js/express.js
```

Deploying code doesn't require republishing the Webflow site, and publishing the site doesn't redeploy the code.

## Structure

```
css/
  lightbox.css     Look page — restyles the native Webflow lightbox
js/
  loader.js        Loads a page script from Webflow Cloud, or from localhost in dev mode
  express.js       Express page — configurator
index.html         placeholder for the mount root
webflow.json       Webflow Cloud config (static app)
```

## Where each file is linked in Webflow

| File | Webflow page | Where |
|---|---|---|
| `css/lightbox.css` | Gallery Template (`/looks/*`) | Page Settings → Custom Code → Inside `<head>` |
| `js/loader.js` → `express.js` | Express (`/express`) | Page Settings → Custom Code → Before `</body>` |

Use the **full URL**, not `/code/...`: Webflow's Designer preview runs on a different domain, so relative paths don't resolve there.

```html
<!-- Page Settings → Inside <head> -->
<link rel="stylesheet" href="https://pod-candy.webflow.io/code/css/lightbox.css">

<!-- Page Settings → Before </body> -->
<script src="https://pod-candy.webflow.io/code/js/loader.js" data-pc-entry="express"></script>
```

Page scripts are never linked directly: each page links `loader.js` and names its script in `data-pc-entry`.

### Express: no flash of the default color

Webflow serves Express with the default color (Petrol) already in the markup. When the URL carries a selection (`?color=…`), this inline snippet hides the configurable parts until `express.js` has rendered the right combination, shading layer included. It must be inline in `<head>` so it applies before the first paint. A wrong combination is never shown: the parts stay hidden until the right one is ready, and are revealed early only if the script fails to load (`loader.js`) or throws (`express.js`).

```html
<!-- Express → Page Settings → Inside <head> -->
<style>
  .pc-wait [data-pc="preview"], .pc-wait [data-pc="name"],
  .pc-wait [data-pc="spec"], .pc-wait [data-pc="price"] { opacity: 0; }
  [data-pc="preview"], [data-pc="name"], [data-pc="spec"], [data-pc="price"] { transition: opacity .25s ease; }
</style>
<script>
  if (/[?&](color|finish|model)=/.test(location.search)) {
    document.documentElement.classList.add('pc-wait');
  }
</script>
```

## Local development

Test scripts on the **published** site while serving them from your machine — no commit needed for each change.

1. In the repo folder run `npm run dev`. It serves the repo at `http://localhost:5173` with caching off.
2. Open the published page with `?pc-dev=1`, e.g. `https://pod-candy.webflow.io/express?pc-dev=1`. The browser remembers it.
3. Edit the file, refresh the page. The console shows `[pod-candy] dev mode…`.
4. Turn it off with `?pc-dev=0`.

Dev mode only affects your browser; visitors always get the Webflow Cloud version. If the local server isn't running, the loader falls back to Webflow Cloud. Works in Chrome, Edge and Firefox (they allow `http://localhost` scripts on HTTPS pages); Safari blocks it.

## Conventions

- **One file per page or feature.** Code loads only on the page that needs it.
- **Scripts find elements by `data-pc="…"` attributes, not by classes.** Client‑First classes can be renamed in Webflow without breaking scripts.
- **CSS that must be visible in the Webflow Designer canvas** lives in the site's *Global Styles* embed instead; it's noted in this README when that happens.
- Plain CSS and JavaScript, no build step.

## License

[MIT](LICENSE) © 2026 Alexey Babich
