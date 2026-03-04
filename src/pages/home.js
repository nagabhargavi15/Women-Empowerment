// home.js — SOS Dashboard / Home page

import { getContacts, getSettings } from '../modules/storage.js';
import * as shakeDetector from '../modules/shakeDetector.js';
import * as voiceCommand from '../modules/voiceCommand.js';
import { getLastPosition, getGoogleMapsLink } from '../modules/locationTracker.js';

export function render(app, onSOS) {
    const settings = getSettings();
    const contacts = getContacts();
    const position = getLastPosition();
    const shakeActive = settings.shakeEnabled && shakeDetector.isActive();
    const voiceActive = settings.voiceEnabled && voiceCommand.isActive();

    app.innerHTML = `
    <div class="slide-up">
      <div class="page-header">
        <h1>🛡️ ShieldHer</h1>
        <p>Your safety companion — always watching</p>
      </div>

      <div class="sos-container">
        <div class="sos-ring"></div>
        <div class="sos-ring"></div>
        <div class="sos-ring"></div>
        <svg class="sos-progress-ring" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="95" />
        </svg>
        <button class="sos-btn" id="sos-button" aria-label="SOS Emergency Button">
          SOS
        </button>
      </div>

      <p style="text-align: center; color: var(--text-muted); font-size: 0.78rem; margin-top: -0.5rem;">
        Hold for 2 seconds to activate emergency SOS
      </p>

      <div class="status-grid stagger">
        <div class="card status-card" id="status-shake">
          <div class="status-icon ${shakeActive ? 'active' : 'inactive'}">📳</div>
          <div class="status-label">Shake Detect</div>
          <div class="status-value ${shakeActive ? 'on' : 'off'}">${shakeActive ? 'Active' : 'Off'}</div>
        </div>
        <div class="card status-card" id="status-voice">
          <div class="status-icon ${voiceActive ? 'active' : 'inactive'}">🎙️</div>
          <div class="status-label">Voice Detect</div>
          <div class="status-value ${voiceActive ? 'on' : 'off'}">${voiceActive ? 'Listening' : 'Off'}</div>
        </div>
        <div class="card status-card" id="status-location">
          <div class="status-icon ${position ? 'active' : 'inactive'}">📍</div>
          <div class="status-label">Location</div>
          <div class="status-value ${position ? 'on' : 'off'}">${position ? 'Tracking' : 'Waiting'}</div>
        </div>
        <div class="card status-card" id="status-contacts">
          <div class="status-icon ${contacts.length > 0 ? 'active' : 'inactive'}">👥</div>
          <div class="status-label">Contacts</div>
          <div class="status-value ${contacts.length > 0 ? 'on' : 'off'}">${contacts.length}/5</div>
        </div>
      </div>

      ${voiceActive ? `
      <div class="listening-indicator">
        <span class="listening-dot"></span>
        Listening for: "Help", "Save me", "Emergency", "Bachao"
      </div>
      ` : ''}

      ${position ? `
      <div class="location-info">
        📍 Location locked — <a href="${getGoogleMapsLink()}" target="_blank">View on Map</a>
      </div>
      ` : ''}

      ${contacts.length > 0 ? `
      <div class="quick-contacts">
        <h3>Emergency Contacts</h3>
        <div class="quick-contacts-list">
          ${contacts.map(c => `
            <div class="quick-contact-chip">
              <div class="quick-contact-avatar">${c.name.charAt(0).toUpperCase()}</div>
              <span class="quick-contact-name">${c.name}</span>
            </div>
          `).join('')}
        </div>
      </div>
      ` : `
      <div class="quick-contacts" style="margin-top: var(--space-xl);">
        <div class="card" style="text-align: center; padding: var(--space-lg);">
          <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: var(--space-sm);">
            ⚠️ No emergency contacts added yet
          </p>
          <a href="#/contacts" class="btn btn-primary" style="display: inline-flex; font-size: 0.8rem; padding: 0.4rem 1rem;">
            Add Contacts
          </a>
        </div>
      </div>
      `}
    </div>
  `;

    // SOS button hold interaction
    const sosBtn = document.getElementById('sos-button');
    const progressCircle = document.querySelector('.sos-progress-ring circle');
    const circumference = 2 * Math.PI * 95;
    let holdTimer = null;
    let holdStart = 0;
    const HOLD_DURATION = 2000; // 2 seconds

    function startHold(e) {
        e.preventDefault();
        holdStart = Date.now();
        sosBtn.classList.add('holding');

        holdTimer = requestAnimationFrame(function tick() {
            const elapsed = Date.now() - holdStart;
            const progress = Math.min(elapsed / HOLD_DURATION, 1);
            const offset = circumference - (progress * circumference);
            progressCircle.style.strokeDashoffset = offset;

            if (progress >= 1) {
                // Trigger SOS
                sosBtn.classList.remove('holding');
                progressCircle.style.strokeDashoffset = circumference;
                onSOS('manual');
                return;
            }
            holdTimer = requestAnimationFrame(tick);
        });
    }

    function endHold(e) {
        e.preventDefault();
        sosBtn.classList.remove('holding');
        if (holdTimer) cancelAnimationFrame(holdTimer);
        progressCircle.style.strokeDashoffset = circumference;
    }

    sosBtn.addEventListener('mousedown', startHold);
    sosBtn.addEventListener('mouseup', endHold);
    sosBtn.addEventListener('mouseleave', endHold);
    sosBtn.addEventListener('touchstart', startHold, { passive: false });
    sosBtn.addEventListener('touchend', endHold);
    sosBtn.addEventListener('touchcancel', endHold);
}
