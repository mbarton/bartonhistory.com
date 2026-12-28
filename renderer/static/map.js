/*
 * Renders :::location and :::geojson map directives as interactive Leaflet
 * maps on Esri World Imagery tiles. The server-rendered .map-placeholder
 * stays in place as the no-JavaScript fallback ("Maps require JavaScript");
 * when Leaflet loads, each placeholder is replaced with a map.
 *
 * Directive data attributes (rendered by src/render/directives.ts):
 *   data-directive="location" data-lat="…" data-lon="…"
 *   data-directive="geojson" data-src="files/geo-json/…" data-lat="…"
 *     data-lon="…" data-z="…" [data-pin="Pin name"]
 */
(function () {
  'use strict';

  if (typeof L === 'undefined') {
    return;
  }

  var TILE_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  var TILE_ATTRIBUTION = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community';
  var LABEL_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}';
  var LABEL_ATTRIBUTION = 'Esri, HERE, Garmin, &copy; OpenStreetMap contributors, and the GIS User Community';
  var ROADS_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}';
  var DEFAULT_ZOOM = 13;
  var MAX_ZOOM = 19;

  function numberAttribute(element, name) {
    if (!element.hasAttribute(name)) {
      return undefined;
    }
    var value = parseFloat(element.getAttribute(name));
    return isFinite(value) ? value : undefined;
  }

  function showTileWarning(canvas) {
    if (canvas.querySelector('.map-tile-warning')) {
      return;
    }
    var warning = document.createElement('div');
    warning.className = 'map-tile-warning';
    warning.textContent = 'Map background tiles could not be loaded. The Esri tile server is unreachable from this network (firewall, DNS filter, or ad blocker). Pins and map controls still work.';
    canvas.appendChild(warning);
  }

  function createMap(placeholder, lat, lon, zoom) {
    var canvas = document.createElement('div');
    canvas.className = 'map-canvas';
    placeholder.textContent = '';
    placeholder.classList.add('map-enhanced');
    placeholder.appendChild(canvas);
    var map = L.map(canvas, { maxZoom: MAX_ZOOM }).setView([lat, lon], zoom);
    var tileLayer = L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: MAX_ZOOM }).addTo(map);
    // Transparent reference overlays: place names/boundaries and roads, so the
    // satellite view reads like a standard satellite map rather than bare imagery.
    // The roads layer shares the labels layer's data credits, so it needs no
    // separate attribution string.
    L.tileLayer(LABEL_URL, { attribution: LABEL_ATTRIBUTION, maxZoom: MAX_ZOOM }).addTo(map);
    L.tileLayer(ROADS_URL, { maxZoom: MAX_ZOOM }).addTo(map);
    var loadedAnyTile = false;
    tileLayer.on('tileload', function () {
      loadedAnyTile = true;
    });
    tileLayer.on('tileerror', function () {
      if (!loadedAnyTile) {
        showTileWarning(canvas);
      }
    });
    return map;
  }

  function addGeoJson(map, placeholder, pinName) {
    var src = placeholder.getAttribute('data-src');
    if (!src) {
      return;
    }
    fetch(src)
      .then(function (response) {
        if (!response.ok) {
          throw new Error('Failed to fetch ' + src + ': ' + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        var pinLayer = null;
        L.geoJSON(data, {
          onEachFeature: function (feature, layer) {
            var name = feature.properties && feature.properties.name;
            if (!name) {
              return;
            }
            layer.bindPopup(name);
            if (pinName && name === pinName) {
              pinLayer = layer;
            }
          },
        }).addTo(map);
        if (pinLayer) {
          pinLayer.openPopup();
        }
      })
      .catch(function () {
        // Leave the base map in place when the overlay cannot be loaded.
      });
  }

  function enhance(placeholder) {
    var lat = numberAttribute(placeholder, 'data-lat');
    var lon = numberAttribute(placeholder, 'data-lon');
    if (lat === undefined || lon === undefined) {
      return;
    }
    var recordedZoom = numberAttribute(placeholder, 'data-z');
    var zoom = recordedZoom === undefined ? DEFAULT_ZOOM : recordedZoom;
    var map = createMap(placeholder, lat, lon, zoom);
    if (placeholder.getAttribute('data-directive') === 'geojson') {
      addGeoJson(map, placeholder, placeholder.getAttribute('data-pin'));
    } else {
      L.marker([lat, lon]).addTo(map);
    }
  }

  var placeholders = document.querySelectorAll('.map-placeholder[data-directive]');
  for (var i = 0; i < placeholders.length; i += 1) {
    enhance(placeholders[i]);
  }
})();
