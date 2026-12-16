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
  (page scripts, coming next)
index.html         placeholder for the mount root
webflow.json       Webflow Cloud config (static app)
```

## Where each file is linked in Webflow

| File | Webflow page | Where |
|---|---|---|
| `css/lightbox.css` | Gallery Template (`/looks/*`) | Page Settings → Custom Code → Inside `<head>` |

Example tags. Use the **full URL**, not `/code/...`: Webflow's Designer preview runs on a different domain, so relative paths don't resolve there.

```html
<!-- Page Settings → Inside <head> -->
<link rel="stylesheet" href="https://pod-candy.webflow.io/code/css/lightbox.css">

<!-- Page Settings → Before </body> -->
<script defer src="https://pod-candy.webflow.io/code/js/express.js"></script>
```

## Conventions

- **One file per page or feature.** Code loads only on the page that needs it.
- **Scripts find elements by `data-pc="…"` attributes, not by classes.** Client‑First classes can be renamed in Webflow without breaking scripts.
- **CSS that must be visible in the Webflow Designer canvas** lives in the site's *Global Styles* embed instead; it's noted in this README when that happens.
- Plain CSS and JavaScript, no build step.

## License

[MIT](LICENSE) © 2026 Alexey Babich
