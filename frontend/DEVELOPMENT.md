# Local dashboard

The application uses React, TypeScript, Vite, Recharts, React Leaflet and Tailwind CSS. There is no Python server and no model training in the frontend.

## Run locally

Vite requires a recent Node version (22.12 or newer). This workspace has a portable Node 24 runtime under `.tools/node-runtime/`; the system Node installation is unchanged. On this Windows machine, run from the repository root:

```powershell
.\frontend\start-dev.cmd
```

It starts the dashboard at the URL printed by Vite, normally `http://127.0.0.1:5173/`. Press Ctrl+C to stop it. With a supported Node installation on your PATH, ordinary commands work from `frontend/`:

```text
npm install
npm run dev
npm test
npm run build
```

`npm run build` runs prediction/data tests, checks TypeScript, and produces `frontend/dist/`. No Python installation is needed for the build because the Python reference cases are already in `tests/fixtures/`.

## Files and model calculations

- `src/App.tsx` owns the selected station, civil date and hour and loads the three JSON files.
- `src/components/` contains controls, prediction cards, map, charts and station table.
- `src/lib/predictions.ts` follows Notebook 04's category order, dropped categories and tree thresholds. Both methods receive identical inputs.
- `src/lib/history.ts` keeps missing observations as missing and calculates historical means from matching eligible rows.
- `public/data/models.json` and `historical_2025.json` are the original notebook exports. They are not generated or changed by the frontend build.

Raw predictions are retained. Cards and forecast lines show nonnegative rounded display values. Actual chart means retain their measured precision. MAE/RMSE/R-squared in the model exports are unmodified scores from raw predictions. Historical time-series lines do not connect across missing observations. Recorded flagged values remain visible for the selected day; historical pattern averages use eligible observations only.

UTC date methods are used only to calculate the selected calendar date's weekday consistently across computers. The supplied local clock labels and chosen hour are not shifted to UTC. The source timezone remains unconfirmed.

## Station coordinates

The source CSV has `piste;x;y` columns, Windows-1252 text, semicolon separators and decimal commas. In this file, x is easting and y is northing in metres. Helsinki documents its projected system as [ETRS-GK25, EPSG:3879](https://www.hel.fi/en/decision-making/information-on-helsinki/maps-and-geospatial-data/make-better-use-of-geospatial-data). The [National Land Survey's CRS list](https://www.maanmittauslaitos.fi/kartat-ja-paikkatieto/koordinaatit-ja-paikannus/epsg-koodit-ja-proj-muunnosohjelma) describes this zone, with central meridian 25° and false easting 25,500,000 metres.

`npm run export:stations` converts the supplied coordinates to latitude/longitude using proj4. It matches the model station names exactly, including trailing spaces, verifies the projection round trip, and writes `public/data/stations.json`. No missing coordinates are invented. All 19 modelled stations have matching source coordinates. The map needs an internet connection for OpenStreetMap tiles, but station selection does not depend on successful tile loading.

## Prediction reference tests

`npm test` checks 801 inputs against the pure JSON prediction functions from Notebook 04: 798 representative historical inputs across all 19 stations and the notebook's three future-date examples, including a leap day. The tolerance is 1e-7. Tests also cover Monday/Sunday numbering, missing hours, true zeros, historical aggregates and coordinate/name matches. The build fails when a comparison fails.

If the Python model exports intentionally change, regenerate the expected cases with the project's existing Python environment, then review and rerun the tests:

```powershell
.\.venv\Scripts\python.exe frontend/scripts/generate-python-examples.py
```

This reads only the two prediction-function definitions from the trusted Notebook 04 and existing exported models. It never executes training cells or changes notebook/data files. It requires the existing pandas/nbformat environment, not additional Python packages.

## Vercel deployment

Production: https://cycling-exlorer-helsinki.vercel.app

The frontend is deployed with Vercel CLI to the `cycling-exlorer-helsinki` project. GitHub deployment integration is not configured, so Git pushes do not automatically update the website.

`vercel.json` selects Vite, `npm run build`, and `dist`. The ignored `.vercel/` directory stores this machine's project link. `.vercelignore` excludes dependencies, local build output and development-only files from source uploads. Tests, their Python reference fixtures, and public JSON files remain included because the build needs them.

For later updates, use a supported Node runtime, run `npm run build` from `frontend`, then run `npx vercel deploy --prod --scope whitesheepa-9532` from the same directory. On this Windows workspace, the portable Node runtime described above can be added to PATH first. This publishes the current local frontend without a Git push.

If GitHub integration is added later, use `frontend` as the repository root directory for Vercel. The production deployment is publicly accessible without a Vercel account. The historical file is about 40 MB uncompressed; reducing this transfer is a possible future improvement. Map tiles are supplied by OpenStreetMap.

## Styling and icons

Component layout and responsive rules use Tailwind utilities in `src/App.tsx` and `src/components/`. For example, `grid grid-cols-2 gap-5` creates two columns with a gap. Breakpoint prefixes change the layout on larger or smaller screens.

`src/styles.css` contains Tailwind imports, shared colours/fonts, a few repeated panel/text patterns using `@apply`, and Leaflet overrides. Change the `@theme` colours to adjust the palette. Tailwind is compiled by the Vite plugin; no CDN or separate configuration file is needed.

The bicycle logo and sidebar snowflake use the supplied Icons8 PNG files in `public/icons/`. Both are decorative images with empty alt text; the logo link has its own accessible name. Navigation icons also use PNG files from `public/icons/`, with the same green tint as the bicycle logo. Leaflet supplies its own map controls and Recharts supplies chart legend markers.
