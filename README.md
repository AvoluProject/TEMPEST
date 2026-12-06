# TEMPEST
**Global Weather & Atmospheric Intelligence**

TEMPEST is a responsive, multilingual platform foundation for global weather observation, wind intelligence, storm tracking and atmospheric exploration.

## Release 0.2.0 · Earth Engine

The second build adds an interactive MapLibre globe/flat-map explorer, place search, browser geolocation, clickable coordinates and current weather inspection through Open-Meteo.

**Data integrity:** weather values are requested live from Open-Meteo and show provider timestamps and units. The base map is provided by OpenStreetMap. Radar, satellite and storm overlays are not yet connected and are never represented with simulated data.

## Stack
- Vite 8 · build and development server
- CesiumJS · planned 3D Earth engine
- MapLibre GL JS · planned 2D map engine
- Apache ECharts · planned data visualization
- i18next · interface localization
- GitHub Actions + GitHub Pages · CI and static hosting

## Languages
English, Indonesian, Spanish, French, German, Portuguese, Japanese and Chinese.

## Local development
- Node.js 26 LTS recommended (Node.js 22.12+ supported by this project).
- Install dependencies: `npm install`
- Start: `npm run dev`
- Validate: `npm run check`
- Production build: `npm run build`

## Architecture
- `src/main.js`: app shell, view rendering and Earth Engine lifecycle\n- `src/earth-engine.js`: interactive globe, geocoding and current weather adapter\n- `src/earth-engine.css`: Earth workspace layout and responsive styling
- `src/i18n.js`: localization and language preferences
- `src/routes.js`: module registry and navigation groups
- `src/router.js`: static-hosting-friendly hash router
- `src/icons.js`: local SVG icon set
- `src/styles.css`: design tokens, layout and responsive rules
- `tests/`: automated foundation checks
- `.github/workflows/`: CI and Pages deployment

## Roadmap
1. Foundation and localization
2. 3D Earth, terrain and 2D map
3. Weather adapters and data provenance
4. Wind, forecast, satellite and radar layers
5. Storm intelligence and official alerts
6. Field observations, analytics and archive

All future data modules must show provider attribution, observation/issue time, retrieval time, units, coverage and availability. Forecasts, observations, derived analyses and simulations must be labeled separately.

## License
Original TEMPEST application code: Apache-2.0. Third-party libraries and datasets retain their own licenses and terms.

## GitHub Pages deployment

The production build is verified automatically and uploaded as a workflow artifact. To publish the site for the first time, open the repository Settings → Pages and set the source to **GitHub Actions**. Then run the **Publish TEMPEST Pages** workflow from the Actions tab. This one-time repository setting requires an owner/admin permission that the automated build token does not have.

## Deployment

GitHub Pages is published automatically from the `main` branch through the `Publish TEMPEST Pages` workflow. The production build is verified before deployment.
