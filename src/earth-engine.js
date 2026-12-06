import { Map as MapLibreMap, Marker, NavigationControl } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODE_URL = 'https://nominatim.openstreetmap.org/search';

const weatherLabels = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Depositing rime fog', 51: 'Light drizzle', 53: 'Drizzle',
  55: 'Dense drizzle', 56: 'Freezing drizzle', 57: 'Heavy freezing drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain',
  67: 'Heavy freezing rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
  77: 'Snow grains', 80: 'Rain showers', 81: 'Showers', 82: 'Violent showers',
  85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm',
  96: 'Thunderstorm with hail', 99: 'Severe thunderstorm with hail'
};

const number = (value, digits = 1) => Number.isFinite(value) ? value.toFixed(digits) : '—';
const coordinates = (lat, lon) => `${number(lat, 3)}°, ${number(lon, 3)}°`;

export function mountEarthEngine(root, { units = 'metric' } = {}) {
  if (!root) return () => {};
  root.innerHTML = `
    <section class="earth-workspace" aria-label="Interactive Earth observatory">
      <div class="earth-toolbar">
        <form class="earth-search" id="earth-search">
          <span aria-hidden="true">⌕</span>
          <input id="earth-query" type="search" autocomplete="off" placeholder="Search a city, region or coordinates…" aria-label="Search a place">
          <button type="submit">Find</button>
        </form>
        <div class="earth-toolbar-actions">
          <button type="button" class="earth-control" id="earth-locate">◎ <span>My location</span></button>
          <button type="button" class="earth-control active" id="earth-globe">3D Globe</button>
          <button type="button" class="earth-control" id="earth-flat">2D Map</button>
        </div>
      </div>
      <div class="earth-search-results" id="earth-results" hidden></div>
      <div class="earth-layout">
        <div class="earth-map-frame">
          <div id="earth-map" class="earth-map" role="application" aria-label="Interactive world map"></div>
          <div class="earth-map-badge"><i></i> GLOBAL MAP <span>·</span> OPEN DATA</div>
          <div class="earth-map-coords" id="earth-coords">Select a point on the map</div>
          <div class="earth-map-legend"><span><i class="legend-dot"></i> Selected location</span><span>Map: OpenStreetMap</span></div>
        </div>
        <aside class="earth-inspector">
          <div class="inspector-heading"><div><span class="eyebrow">LOCATION INTELLIGENCE</span><h2 id="earth-place">World overview</h2></div><span class="live-chip">LIVE API</span></div>
          <p class="earth-coordinate" id="earth-coordinate">Choose a place to inspect current conditions.</p>
          <div class="weather-state" id="earth-weather">
            <div class="weather-icon">◎</div><div><strong>Ready to explore</strong><small>Weather appears after selecting a location.</small></div>
          </div>
          <div class="weather-grid" id="earth-weather-grid">
            <div><small>Temperature</small><b>—</b></div><div><small>Feels like</small><b>—</b></div>
            <div><small>Wind</small><b>—</b></div><div><small>Humidity</small><b>—</b></div>
            <div><small>Precipitation</small><b>—</b></div><div><small>Wind gusts</small><b>—</b></div>
          </div>
          <div class="earth-data-foot" id="earth-data-foot">Weather source: Open-Meteo · Current conditions</div>
          <div class="earth-layer-card"><div><b>Map layers</b><small>Base map and projection</small></div><label><input type="checkbox" id="earth-labels" checked> Place labels</label><p>Radar, satellite and live storm overlays will be connected in their dedicated engine phases. No simulated live data is shown.</p></div>
          <div class="earth-source"><span>DATA SOURCES</span><b>OpenStreetMap</b><b>Open-Meteo</b></div>
        </aside>
      </div>
    </section>`;

  const mapNode = root.querySelector('#earth-map');
  const map = new MapLibreMap({
    container: mapNode,
    style: {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          attribution: '© OpenStreetMap contributors'
        }
      },
      layers: [{ id: 'osm-raster', type: 'raster', source: 'osm', paint: { 'raster-saturation': -0.35, 'raster-contrast': 0.08 } }]
    },
    center: [12, 20],
    zoom: 1.55,
    minZoom: 1,
    maxZoom: 18,
    projection: 'globe',
    attributionControl: true
  });
  map.addControl(new NavigationControl({ visualizePitch: true }), 'top-right');

  let marker = null;
  let destroyed = false;
  let requestNumber = 0;
  const $ = (selector) => root.querySelector(selector);
  const setText = (selector, value) => { const node = $(selector); if (node) node.textContent = value; };

  function setProjection(projection) {
    map.setProjection(projection);
    $('#earth-globe').classList.toggle('active', projection === 'globe');
    $('#earth-flat').classList.toggle('active', projection === 'mercator');
  }

  function showWeather(data, locationName, lat, lon) {
    if (destroyed) return;
    const current = data.current || {};
    const tempUnit = data.current_units?.temperature_2m || (units === 'imperial' ? '°F' : '°C');
    const speedUnit = data.current_units?.wind_speed_10m || (units === 'imperial' ? 'mph' : 'km/h');
    const wind = number(current.wind_speed_10m);
    const direction = Number.isFinite(current.wind_direction_10m) ? ` · ${Math.round(current.wind_direction_10m)}°` : '';
    const code = current.weather_code;
    const description = weatherLabels[code] || 'Conditions reported';
    const values = [
      [`Temperature`, `${number(current.temperature_2m)} ${tempUnit}`],
      ['Feels like', `${number(current.apparent_temperature)} ${tempUnit}`],
      ['Wind', `${wind} ${speedUnit}${direction}`],
      ['Humidity', `${number(current.relative_humidity_2m, 0)}%`],
      ['Precipitation', `${number(current.precipitation)} ${data.current_units?.precipitation || 'mm'}`],
      ['Wind gusts', `${number(current.wind_gusts_10m)} ${data.current_units?.wind_speed_10m || speedUnit}`]
    ];
    setText('#earth-place', locationName);
    setText('#earth-coordinate', coordinates(lat, lon));
    setText('#earth-weather', `${description} · Updated ${current.time || 'now'}`);
    const state = $('#earth-weather');
    state.innerHTML = '<div class="weather-icon">☁</div><div><strong></strong><small></small></div>';
    state.querySelector('strong').textContent = description;
    state.querySelector('small').textContent = `Current conditions · ${current.time || 'latest available'}`;
    const grid = $('#earth-weather-grid');
    grid.replaceChildren();
    for (const [label, value] of values) {
      const cell = document.createElement('div');
      const caption = document.createElement('small');
      const strong = document.createElement('b');
      caption.textContent = label;
      strong.textContent = value;
      cell.append(caption, strong);
      grid.append(cell);
    }
    setText('#earth-data-foot', `Open-Meteo · ${current.time || 'Current conditions'} · ${data.timezone || 'Local time'}`);
  }

  async function inspect(lat, lon, name = 'Selected location') {
    const sequence = ++requestNumber;
    setText('#earth-coords', coordinates(lat, lon));
    setText('#earth-coordinate', coordinates(lat, lon));
    setText('#earth-place', name);
    const loading = $('#earth-weather');
    loading.innerHTML = '<div class="weather-icon">…</div><div><strong>Loading conditions</strong><small>Requesting current weather data.</small></div>';
    if (marker) marker.remove();
    marker = new Marker({ color: '#54c7ed' }).setLngLat([lon, lat]).addTo(map);
    try {
      const params = new URLSearchParams({
        latitude: String(lat), longitude: String(lon), current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
        timezone: 'auto', temperature_unit: units === 'imperial' ? 'fahrenheit' : 'celsius',
        wind_speed_unit: units === 'imperial' ? 'mph' : 'kmh'
      });
      const response = await fetch(`${WEATHER_URL}?${params}`);
      if (!response.ok) throw new Error(`Weather service returned ${response.status}`);
      const data = await response.json();
      if (sequence === requestNumber) showWeather(data, name, lat, lon);
    } catch (error) {
      if (sequence !== requestNumber) return;
      loading.innerHTML = '<div class="weather-icon">!</div><div><strong>Weather unavailable</strong><small></small></div>';
      loading.querySelector('small').textContent = error.message || 'Please try again later.';
      setText('#earth-data-foot', 'Weather provider temporarily unavailable. Map remains usable.');
    }
  }

  function addResult(result) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'earth-result';
    const title = document.createElement('b');
    const detail = document.createElement('small');
    title.textContent = result.display_name.split(',').slice(0, 2).join(',');
    detail.textContent = result.display_name;
    button.append(title, detail);
    button.addEventListener('click', () => {
      const lat = Number(result.lat), lon = Number(result.lon);
      $('#earth-results').hidden = true;
      $('#earth-query').value = title.textContent;
      map.flyTo({ center: [lon, lat], zoom: 8, speed: 1.25 });
      inspect(lat, lon, title.textContent);
    });
    $('#earth-results').append(button);
  }

  async function searchPlace(query) {
    const results = $('#earth-results');
    results.replaceChildren();
    results.hidden = false;
    const status = document.createElement('p');
    status.className = 'earth-search-status';
    status.textContent = 'Searching place index…';
    results.append(status);
    try {
      const params = new URLSearchParams({ q: query, format: 'jsonv2', limit: '5' });
      const response = await fetch(`${GEOCODE_URL}?${params}`);
      if (!response.ok) throw new Error('Place search is temporarily unavailable.');
      const places = await response.json();
      results.replaceChildren();
      if (!places.length) {
        status.textContent = 'No matching places found.';
        results.append(status);
        return;
      }
      places.forEach(addResult);
    } catch (error) {
      status.textContent = error.message;
    }
  }

  $('#earth-search').addEventListener('submit', (event) => {
    event.preventDefault();
    const query = $('#earth-query').value.trim();
    if (query) searchPlace(query);
  });
  $('#earth-globe').addEventListener('click', () => setProjection('globe'));
  $('#earth-flat').addEventListener('click', () => setProjection('mercator'));
  $('#earth-locate').addEventListener('click', () => {
    if (!navigator.geolocation) {
      setText('#earth-data-foot', 'Location is not supported by this browser.');
      return;
    }
    setText('#earth-data-foot', 'Waiting for location permission…');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      const { latitude, longitude } = coords;
      map.flyTo({ center: [longitude, latitude], zoom: 8, speed: 1.2 });
      inspect(latitude, longitude, 'My location');
    }, (error) => setText('#earth-data-foot', error.message || 'Location permission was not granted.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
  $('#earth-labels').addEventListener('change', (event) => {
    const visibility = event.target.checked ? 'visible' : 'none';
    for (const layer of map.getStyle().layers || []) {
      if (layer.type === 'symbol') map.setLayoutProperty(layer.id, 'visibility', visibility);
    }
  });
  map.on('click', (event) => {
    const { lat, lng } = event.lngLat;
    map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 5), speed: 1 });
    inspect(lat, lng, 'Selected location');
  });
  map.on('load', () => {
    map.resize();
    setText('#earth-data-foot', 'Map ready · Select a point or search for a place.');
  });
  const resize = () => map.resize();
  window.addEventListener('resize', resize);

  return () => {
    destroyed = true;
    requestNumber += 1;
    window.removeEventListener('resize', resize);
    map.remove();
  };
}
