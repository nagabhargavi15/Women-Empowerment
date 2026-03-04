// settings.js — App settings page

import { getSettings, saveSettings } from '../modules/storage.js';
import { showToast } from '../utils/toast.js';

export function render(app, { onSettingsChange }) {
    const settings = getSettings();

    app.innerHTML = `
    <div class="slide-up">
      <div class="page-header">
        <h1>Settings</h1>
        <p>Customize your safety preferences</p>
      </div>

      <div class="settings-section">
        <h3>Detection</h3>
        <div class="card">
          <div class="setting-item">
            <div class="setting-label">
              <div class="setting-title">📳 Shake Detection</div>
              <div class="setting-desc">Trigger SOS when device is shaken violently</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="setting-shake" ${settings.shakeEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="setting-item">
            <div class="setting-label">
              <div class="setting-title">🎯 Shake Sensitivity</div>
              <div class="setting-desc">Higher = triggers more easily</div>
            </div>
            <select class="setting-select" id="setting-sensitivity">
              <option value="low" ${settings.shakeSensitivity === 'low' ? 'selected' : ''}>Low</option>
              <option value="medium" ${settings.shakeSensitivity === 'medium' ? 'selected' : ''}>Medium</option>
              <option value="high" ${settings.shakeSensitivity === 'high' ? 'selected' : ''}>High</option>
            </select>
          </div>

          <div class="setting-item">
            <div class="setting-label">
              <div class="setting-title">🎙️ Voice Commands</div>
              <div class="setting-desc">Listen for trigger words like "Help" or "Bachao"</div>
            </div>
            <label class="toggle">
              <input type="checkbox" id="setting-voice" ${settings.voiceEnabled ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
        </div>
      </div>

      <div class="settings-section">
        <h3>SOS Behavior</h3>
        <div class="card">
          <div class="setting-item">
            <div class="setting-label">
              <div class="setting-title">⏱️ Countdown Duration</div>
              <div class="setting-desc">Time before SOS is sent (to cancel false alarms)</div>
            </div>
            <select class="setting-select" id="setting-countdown">
              <option value="3" ${settings.countdownDuration === 3 ? 'selected' : ''}>3 sec</option>
              <option value="5" ${settings.countdownDuration === 5 ? 'selected' : ''}>5 sec</option>
              <option value="10" ${settings.countdownDuration === 10 ? 'selected' : ''}>10 sec</option>
            </select>
          </div>
        </div>
      </div>

      <div class="settings-section">
        <h3>SOS Message</h3>
        <div class="card">
          <div class="form-group" style="margin-bottom: 0;">
            <label for="setting-message">Custom emergency message</label>
            <textarea id="setting-message" rows="3" 
              placeholder="Use {location} to insert your live location link"
              style="resize: vertical; min-height: 70px;">${escapeHTML(settings.sosMessage)}</textarea>
            <p style="font-size: 0.72rem; color: var(--text-muted); margin-top: 4px;">
              Use <strong>{location}</strong> placeholder for your live Google Maps link.
            </p>
          </div>
        </div>
      </div>

      <button class="btn btn-primary" id="save-settings" style="width: 100%; margin-top: var(--space-md);">
        💾 Save Settings
      </button>

      <div style="margin-top: var(--space-2xl); padding: var(--space-lg); text-align: center;">
        <p style="color: var(--text-muted); font-size: 0.75rem;">
          ShieldHer v1.0 — Stay safe 💜
        </p>
      </div>
    </div>
  `;

    // Save settings
    document.getElementById('save-settings').addEventListener('click', () => {
        const newSettings = {
            shakeEnabled: document.getElementById('setting-shake').checked,
            shakeSensitivity: document.getElementById('setting-sensitivity').value,
            voiceEnabled: document.getElementById('setting-voice').checked,
            countdownDuration: parseInt(document.getElementById('setting-countdown').value),
            sosMessage: document.getElementById('setting-message').value.trim() || settings.sosMessage,
        };

        saveSettings(newSettings);
        showToast('✅ Settings saved');
        if (onSettingsChange) onSettingsChange(newSettings);
    });
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
