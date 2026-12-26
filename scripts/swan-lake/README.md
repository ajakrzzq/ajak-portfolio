# SWAN LAKE — The Art of Forever

This is the original Astro project adapted to the portfolio URL. The checked-in [demo](../../demos/swan-lake/) runs as a static site without installing packages. The [case study](../../work/swan-lake/) uses the same generator and templates as the other ajak.Web projects.

Start the portfolio server from the repository root with `python3 scripts/preview.py`. Use [the filtered Work archive](http://127.0.0.1:3000/work.html?view=folders&industry=Wedding+%26+Lifestyle) to open the case and follow **Open live demo**. The [English homepage](http://127.0.0.1:3000/demos/swan-lake/) and [Bahasa Melayu homepage](http://127.0.0.1:3000/demos/swan-lake/ms/) lead to all seven pages in each language.

## Update the demo

Use Node.js 24 LTS and Python 3.9 or newer. Run from this directory.

```sh
npm ci
npm run check
npm run build
npm test
```

The test runner starts its own copy of the portfolio server on port 4182. It uses `CHROMIUM_PATH` or the system Chromium at `/usr/bin/chromium` if available. For a Playwright-managed browser, run `npx playwright install chromium` once.

- Edit the bilingual views, scripts, styles and data in `src/`. Use `href` for internal links and `asset` for files so paths remain inside the demo.
- Keep the original optimised photography in `../../demos/swan-lake/images/`. Both languages use this single copy. The available sizes are recorded in `src/data/pictures.json`. See [credits and image licences](CREDITS.md).
- The build copies the generated HTML, bundles, fonts and favicon from `dist/` into the checked-in demo while retaining its photography. Use the portfolio server for review. The intermediate `dist/` directory alone excludes the photographs.
- Commit the source and its updated output together. The demo pages request no indexing. The public portfolio sitemap lists the case study.

## Refresh the case study

From the repository root, run `python3 scripts/build-editorial.py` after changing the SWAN LAKE record in `data/projects.json`. This regenerates the archive, navigation counts, case pages, social tags and sitemap.

To recapture the gallery, start the portfolio server in a separate terminal. In this directory, run `npm run capture` for all seven views or `npm run capture -- home mobile-home` for selected views. Set `PORT` to match the server if different from 3000. Review the full-size JPEGs and responsive WebP images in `../../images/projects/swan-lake/` before committing. The image dimensions, captions and alternative text live in the project record.

## Enquiry behaviour

The demo prepares a WhatsApp message on the visitor’s device. Switching language transfers the draft through same-tab session storage, which is cleared on retrieval. Enquiry details never go to an ajak.Web endpoint. The visitor can edit, copy or open the draft and must send it in WhatsApp.

The fictional studio has no assigned phone number. The default opens WhatsApp’s recipient picker. To use an approved number later, copy `.env.example` to `.env`, set `PUBLIC_WHATSAPP_NUMBER` to international digits and rebuild. This number becomes part of the static page. Use sample data for testing.
