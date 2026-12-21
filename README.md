# ajak.Web · STREET-CODE

**Built Different.** This branch contains the static portfolio for owner review. The site has five main pages, ten case studies and 35 original gallery images. It uses local fonts, HTML, CSS and vanilla JavaScript. There is no application server or runtime package install.

## Preview

From the repository root, run the following with Python 3.9 or newer.

```sh
python3 scripts/preview.py
```

Open [the local preview](http://127.0.0.1:3000/). Use HTTP because the pages use root-relative URLs. The review server binds to port 3000 on all interfaces, serves the site and demo directories, and sends an HTTP header asking crawlers to skip the preview. It leaves the production metadata and sitemap intact.

## Maintain the site

| What to change | Source |
| --- | --- |
| Home, About, Services, Work, Contact, case page structure and shared footer | `scripts/build-editorial.py` |
| Navigation and enquiry fields | `templates/navigation.html` and `templates/contact-form.html` |
| Titles, descriptions, canonical URLs and social previews | `templates/*-head.html` and each case record |
| Projects, legacy anchors, gallery order, descriptions, disclosures and demo links | `data/projects.json` |
| Palette, local fonts, shared navigation, homepage and footer | `css/style.css` |
| Archive, case studies, studio pages, contact form and motion | `css/editorial.css` |
| Accessible menu and WhatsApp draft | `js/script.js` |
| Work filters, service links and image reveals | `js/editorial.js` |

Edit these sources before rebuilding. Generated HTML is checked in so a fresh copy is ready to serve.

```sh
python3 scripts/build-editorial.py
node scripts/verify-editorial.mjs
git diff --check
```

When changing a case, keep its `slug` and `legacy_id` stable. The builder uses both for links. Each original gallery image needs a path, dimensions, caption and alt text. Preserve the matching responsive files and any independent concept disclosure. The first image is the case cover. The builder also refreshes `sitemap.xml`.

The Work archive starts in Index view. Both `/work.html?view=folders` and `/work.html?view=index` work, including the `industry` filter. Old anchors such as `/work.html#oil-gas` select the matching project even when a filter would hide it. The homepage keeps `#selected-work`.

## Contact and media

The form prepares a draft locally. It opens WhatsApp for review and provides a retry link if a popup is blocked. The visitor sends the message in WhatsApp. The direct chat links also work without JavaScript. If the destination changes, update the number and its formatted label in the builder, `WHATSAPP_NUMBER` in `js/script.js`, and the associated checks.

The hero uses two compressed copies of the approved campaign still. Ajak’s own portrait appears in the studio section and on About. The [six-second Kling 4.5 brief](docs/Kling-4.5-brief.txt) is retained for a separately authorised film pass. There is no generation service or video request in this build. Local WOFF2 subsets for Anton, Inter, JetBrains Mono and Bricolage Grotesque have accompanying licences in `fonts/`.

## Browser QA

Leave the preview running. Playwright and axe-core are optional test tools. This example installs them in a temporary directory outside the site.

```sh
qa_dir="$(mktemp -d)"
npm install --prefix "$qa_dir" --no-save --no-package-lock playwright axe-core
"$qa_dir/node_modules/.bin/playwright" install chromium firefox webkit
export NODE_PATH="$qa_dir/node_modules"
node scripts/verify-playwright.cjs
BROWSER=firefox node scripts/verify-playwright.cjs
BROWSER=webkit node scripts/verify-playwright.cjs
```

For a system copy of Chromium, set `BROWSER_PATH` to its executable. To run a subset, append one or more groups such as `responsive`, `accessibility`, `flows`, `touch`, `text`, `fallback` or `motion`. The larger text checks use Chromium’s browser settings. The suite restricts page requests to the local preview and intercepts the WhatsApp handoff. It checks the external demo URL without sending data to it.

Review image contrast, the photo crops and keyboard focus visually alongside the automated checks. A browser emulator cannot establish real-device app switching or screen reader behaviour.
