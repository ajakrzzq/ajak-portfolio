# Madani Sdn. Bhd. · Industrial Prestige

All eight pages live under `/demos/madani/`. The demo uses static HTML, local fonts and photos, one stylesheet and one deferred script. It needs no package installation to run.

## Edit and preview

Edit `scripts/madani/build.py` for copy, photos and sections, or `scripts/madani/layout.html` for the shared shell. Edit CSS and JavaScript in the demo directly. Rebuild from the portfolio root and commit the generated HTML alongside the sources.

```sh
python3 scripts/madani/build.py
python3 scripts/preview.py
```

Open [the demo](http://127.0.0.1:3000/demos/madani/). With the preview running, use the optional Playwright and axe-core setup in the [repository guide](../../README.md) and run `node scripts/madani/verify.cjs`. Set `BROWSER` or `BROWSER_PATH` to test another engine or a system install.

The Madani entry in `data/projects.json` supplies the portfolio case study. Keep `madani`, `oil-gas` and the demo path stable. Refresh its gallery under `images/projects/oilgas/` and use `python3 scripts/build-editorial.py` for the portfolio pages.

## Demo safeguards

- Keep the concept disclosure and `noindex, nofollow` on every page. Keep demo URLs out of the portfolio sitemap.
- Service scopes, regional locations, project briefs, roles and HSE principles are illustrative. Do not add live application links or present examples as completed contracts.
- The contact page uses disabled-by-default fields without names, a local preview, no storage and a CSP that blocks form destinations and connections. Its query string accepts only known service and role identifiers.
- Construction has no source project. The empty filter result is intentional.

## Assets

Open Graph uses the public, revision-pinned copies of the eight masthead photographs so social crawlers can fetch the images even while a preview requires sign-in. If a masthead image changes, update `PHOTO_REVISION` in `build.py` to a public commit containing the new file, rebuild, and verify each image URL. The pages load their visible images locally.

[Manrope](https://github.com/googlefonts/manrope) is the Latin variable WOFF2 from Fontsource, with its [OFL licence](../../demos/madani/fonts/OFL-Manrope.txt). Inter reuses the [portfolio font](../../fonts/OFL-Inter.txt). The mark and engineering icons are local SVGs.

The following [Pexels photographs](https://www.pexels.com/license/) are illustrative. They do not identify Madani personnel, facilities or contracts. The list includes higher-resolution versions of the original equipment, terminal, platform, processing and team photographs. Where present, `-small` is the responsive version of the same source.

| WebP filename stem | Photographer and source |
| --- | --- |
| `platform-sunset` | [Ganesh Ramsumair](https://www.pexels.com/photo/sunset-over-oil-platform-15973758/) |
| `engineer` | [Kateryna Babaieva](https://www.pexels.com/photo/man-wearing-orange-hard-hat-2760241/) |
| `terminal` | [Мирон Гиндин](https://www.pexels.com/photo/aerial-view-of-industrial-oil-tanks-in-desert-landscape-32357268/) |
| `marine` | [Aron Razif](https://www.pexels.com/photo/aerial-view-of-oil-rig-out-at-sea-9336586/) |
| `offshore` | [Aron Razif](https://www.pexels.com/photo/aerial-view-of-complex-platform-9336590/) |
| `petrochemical` | [Ali Mucci](https://www.pexels.com/photo/a-photo-of-an-industrial-business-4883682/) |
| `process` | [Michael Pointner](https://www.pexels.com/photo/refinery-tower-at-dusk-15893881/) |
| `refinery` | [Tom Fisk](https://www.pexels.com/photo/industrial-buildings-under-the-blue-sky-10396411/) |
| `columns` | [Jakub Pabis](https://www.pexels.com/photo/oil-refinery-plant-15970032/) |
| `team` | [Sergey Sergeev](https://www.pexels.com/photo/industrial-workers-in-safety-gear-at-steel-factory-32845683/) |
| `welder` | [喂维 王](https://www.pexels.com/photo/industrial-welder-at-work-in-factory-setting-29899505/) |
| `deck` | [Atmadeep Das](https://www.pexels.com/photo/two-men-in-orange-safety-gear-stand-on-the-deck-of-a-ship-28247164/) |
| `steel` | [Sergey Sergeev](https://www.pexels.com/photo/female-engineer-in-industrial-plant-holding-documents-32845671/) |
| `night` | [Tom Fisk](https://www.pexels.com/photo/aerial-view-of-an-industrial-plant-with-lights-turned-on-during-night-time-10407684/) |
| `inspection` | [Asep Fajar Sasmita](https://www.pexels.com/photo/pipeline-construction-inspection-by-engineers-37793901/) |
| `tanks` | [Tom Fisk](https://www.pexels.com/photo/round-metal-cylindrical-containers-at-factory-6060191/) |
