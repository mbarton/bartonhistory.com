import type * as Leaflet from 'leaflet';
import type { GeoJsonObject } from 'geojson';

declare const L: typeof Leaflet;

const TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
const TILE_ATTRIBUTION = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community';
const LABEL_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
const LABEL_ATTRIBUTION = 'Esri, HERE, Garmin, &copy; OpenStreetMap contributors, and the GIS User Community';
const ROADS_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}';
const DEFAULT_ZOOM = 13;
const MAX_ZOOM = 19;

const maps = new WeakMap<HTMLElement, Leaflet.Map>();

function numberAttribute(element: HTMLElement, name: string): number | undefined {
  const raw = element.getAttribute(name);
  if (raw === null) {
    return undefined;
  }
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : undefined;
}

function showTileWarning(canvas: HTMLElement): void {
  if (canvas.querySelector('.map-tile-warning')) {
    return;
  }
  const warning = canvas.ownerDocument.createElement('div');
  warning.className = 'map-tile-warning';
  warning.textContent = 'Map background tiles could not be loaded. The Esri tile server is unreachable from this network (firewall, DNS filter, or ad blocker). Pins and map controls still work.';
  canvas.appendChild(warning);
}

function createMap(placeholder: HTMLElement, lat: number, lon: number, zoom: number): Leaflet.Map {
  const canvas = placeholder.ownerDocument.createElement('div');
  canvas.className = 'map-canvas';
  placeholder.textContent = '';
  placeholder.classList.add('map-enhanced');
  placeholder.appendChild(canvas);
  const map = L.map(canvas, { maxZoom: MAX_ZOOM }).setView([lat, lon], zoom);
  const tileLayer = L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: MAX_ZOOM }).addTo(map);
  L.tileLayer(LABEL_URL, { attribution: LABEL_ATTRIBUTION, maxZoom: MAX_ZOOM }).addTo(map);
  L.tileLayer(ROADS_URL, { maxZoom: MAX_ZOOM }).addTo(map);
  let loadedAnyTile = false;
  tileLayer.on('tileload', () => {
    loadedAnyTile = true;
  });
  tileLayer.on('tileerror', () => {
    if (!loadedAnyTile) {
      showTileWarning(canvas);
    }
  });
  return map;
}

function addGeoJson(map: Leaflet.Map, placeholder: HTMLElement, pinName: string | null): void {
  const src = placeholder.getAttribute('data-src');
  if (!src) {
    return;
  }
  fetch(src)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Failed to fetch ${src}: ${response.status}`);
      }
      return response.json() as Promise<GeoJsonObject>;
    })
    .then((data) => {
      if (maps.get(placeholder) !== map) {
        return;
      }
      let pinLayer: Leaflet.Layer | undefined;
      L.geoJSON(data, {
        onEachFeature: (feature, layer) => {
          const name = feature.properties?.name;
          if (typeof name !== 'string') {
            return;
          }
          layer.bindPopup(name);
          if (pinName && name === pinName) {
            pinLayer = layer;
          }
        },
      }).addTo(map);
      pinLayer?.openPopup();
    })
    .catch(() => {
      // Leave the base map in place when the overlay cannot be loaded.
    });
}

function enhancePlaceholder(placeholder: HTMLElement): void {
  const lat = numberAttribute(placeholder, 'data-lat');
  const lon = numberAttribute(placeholder, 'data-lon');
  if (lat === undefined || lon === undefined) {
    return;
  }
  const recordedZoom = numberAttribute(placeholder, 'data-z');
  const map = createMap(placeholder, lat, lon, recordedZoom ?? DEFAULT_ZOOM);
  maps.set(placeholder, map);
  if (placeholder.getAttribute('data-directive') === 'geojson') {
    addGeoJson(map, placeholder, placeholder.getAttribute('data-pin'));
  } else {
    L.marker([lat, lon]).addTo(map);
  }
}

export function enhanceMaps(root: ParentNode = document): void {
  if (typeof L === 'undefined') {
    return;
  }
  for (const placeholder of Array.from(root.querySelectorAll<HTMLElement>('.map-placeholder[data-directive]'))) {
    if (!maps.has(placeholder)) {
      enhancePlaceholder(placeholder);
    }
  }
}

export function destroyMaps(root: ParentNode): void {
  for (const placeholder of Array.from(root.querySelectorAll<HTMLElement>('.map-placeholder[data-directive]'))) {
    const map = maps.get(placeholder);
    if (map) {
      map.remove();
      maps.delete(placeholder);
    }
  }
}
