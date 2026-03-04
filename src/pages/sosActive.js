// sosActive.js — Fullscreen SOS alert page with countdown + map

import { getLastPosition, onPositionUpdate, removePositionListener } from '../modules/locationTracker.js';

let mapInstance = null;
let marker = null;
let posListener = null;

export function render(app, { countdown, source, onCancel }) {
    const sourceLabel = {
        manual: 'Manual Trigger',
        shake: 'Shake Detected',
        fall: 'Fall Detected',
        voice: 'Voice Command',
    }[source] || 'Emergency';

    app.innerHTML = `
    <div class="sos-active-page" id="sos-active-overlay">
      <div class="sos-countdown" id="sos-countdown-display">${countdown}</div>
      <div class="sos-status-text">🚨 ${sourceLabel}</div>
      <div class="sos-message">SOS will be sent to your emergency contacts when countdown reaches zero</div>
      <button class="sos-cancel-btn" id="sos-cancel-btn">✕ Cancel SOS</button>
      <div class="sos-map" id="sos-map" style="margin-top: 24px; width: 280px;"></div>
    </div>
  `;

    document.getElementById('sos-cancel-btn').addEventListener('click', () => {
        cleanup();
        if (onCancel) onCancel();
    });

    // Initialize map
    initMap();
}

export function updateCountdown(value) {
    const el = document.getElementById('sos-countdown-display');
    if (el) el.textContent = value;
}

export function renderSent(app, { data, onDone }) {
    cleanup();

    app.innerHTML = `
    <div class="sos-active-page" style="animation: none; background: var(--bg-primary);">
      <div class="sos-sent">
        <div class="check-icon">✓</div>
        <h2>SOS Sent!</h2>
        <p>Emergency alert has been triggered.</p>
        ${data.contacts.length > 0 ? `
          <p style="color: var(--text-muted); font-size: 0.85rem;">
            Alerting: ${data.contacts.map(c => c.name).join(', ')}
          </p>
        ` : `
          <p style="color: var(--warning); font-size: 0.85rem;">
            ⚠️ No emergency contacts configured
          </p>
        `}
        ${data.locationLink ? `
          <a href="${data.locationLink}" target="_blank" class="btn btn-ghost" style="margin-top: var(--space-md);">
            📍 View Location on Map
          </a>
        ` : ''}
        <button class="btn btn-primary" id="sos-done-btn" style="margin-top: var(--space-lg); width: 200px;">
          Return to Home
        </button>
      </div>
    </div>
  `;

    document.getElementById('sos-done-btn').addEventListener('click', () => {
        if (onDone) onDone();
    });
}

function initMap() {
    const mapContainer = document.getElementById('sos-map');
    if (!mapContainer || typeof L === 'undefined') return;

    const pos = getLastPosition();
    const center = pos ? [pos.lat, pos.lng] : [28.6139, 77.209]; // default Delhi

    mapInstance = L.map('sos-map', {
        zoomControl: false,
        attributionControl: false,
        dragging: false,
    }).setView(center, 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
    }).addTo(mapInstance);

    if (pos) {
        marker = L.circleMarker([pos.lat, pos.lng], {
            radius: 10,
            fillColor: '#ef4444',
            color: '#ef4444',
            weight: 2,
            fillOpacity: 0.8,
        }).addTo(mapInstance);
    }

    // Update map with live position
    posListener = (position) => {
        if (mapInstance) {
            mapInstance.setView([position.lat, position.lng], 15);
            if (marker) {
                marker.setLatLng([position.lat, position.lng]);
            } else {
                marker = L.circleMarker([position.lat, position.lng], {
                    radius: 10,
                    fillColor: '#ef4444',
                    color: '#ef4444',
                    weight: 2,
                    fillOpacity: 0.8,
                }).addTo(mapInstance);
            }
        }
    };
    onPositionUpdate(posListener);
}

function cleanup() {
    if (posListener) {
        removePositionListener(posListener);
        posListener = null;
    }
    if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
        marker = null;
    }
}
