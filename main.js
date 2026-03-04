// main.js — App entry point with hash router and sensor initialisation

import './style.css';
import { render as renderHome } from './src/pages/home.js';
import { render as renderContacts } from './src/pages/contacts.js';
import { render as renderSettings } from './src/pages/settings.js';
import { render as renderSOSActive, updateCountdown, renderSent } from './src/pages/sosActive.js';
import { getSettings } from './src/modules/storage.js';
import * as shakeDetector from './src/modules/shakeDetector.js';
import * as voiceCommand from './src/modules/voiceCommand.js';
import * as locationTracker from './src/modules/locationTracker.js';
import * as sosManager from './src/modules/sosManager.js';
import { showToast } from './src/utils/toast.js';

const app = document.getElementById('app');
let currentPage = '';

// ===== ROUTER =====
function getRoute() {
    return window.location.hash || '#/';
}

function navigate(hash) {
    window.location.hash = hash;
}

function updateNav(route) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const routeMap = {
        '#/': 'nav-home',
        '#/contacts': 'nav-contacts',
        '#/settings': 'nav-settings',
    };

    const activeId = routeMap[route];
    if (activeId) {
        document.getElementById(activeId)?.classList.add('active');
    }
}

function showNav() {
    document.getElementById('bottom-nav').style.display = '';
}

function hideNav() {
    document.getElementById('bottom-nav').style.display = 'none';
}

function router() {
    const route = getRoute();

    // Don't re-render same page
    if (route === currentPage && !sosManager.isSOSActive()) return;
    currentPage = route;

    switch (route) {
        case '#/':
            showNav();
            renderHome(app, handleSOSTrigger);
            updateNav(route);
            break;

        case '#/contacts':
            showNav();
            renderContacts(app);
            updateNav(route);
            break;

        case '#/settings':
            showNav();
            renderSettings(app, {
                onSettingsChange: handleSettingsChange,
            });
            updateNav(route);
            break;

        case '#/sos-active':
            // Don't navigate here directly, only via SOS trigger
            if (!sosManager.isSOSActive()) {
                navigate('#/');
                return;
            }
            hideNav();
            break;

        default:
            navigate('#/');
            break;
    }
}

// ===== SOS HANDLING =====
function handleSOSTrigger(source = 'manual') {
    if (sosManager.isSOSActive()) return;

    currentPage = '#/sos-active';
    window.location.hash = '#/sos-active';
    hideNav();

    sosManager.triggerSOS({
        source,
        tickCallback: (count, src) => {
            if (count === getSettings().countdownDuration) {
                // First tick — render the SOS page
                renderSOSActive(app, {
                    countdown: count,
                    source: src,
                    onCancel: handleSOSCancel,
                });
            } else {
                updateCountdown(count);
            }
        },
        completeCallback: (data) => {
            renderSent(app, {
                data,
                onDone: () => {
                    navigate('#/');
                },
            });
        },
        cancelCallback: () => {
            // handled in handleSOSCancel already
        },
    });
}

function handleSOSCancel() {
    sosManager.cancelSOS();
    showToast('SOS cancelled');
    navigate('#/');
}

// ===== SENSOR INIT =====
function initSensors() {
    const settings = getSettings();

    // Location — always try to track
    locationTracker.startTracking();

    // Shake detection
    if (settings.shakeEnabled) {
        shakeDetector.startListening((type) => {
            showToast(`⚠️ ${type === 'fall' ? 'Fall' : 'Shake'} detected — triggering SOS!`);
            handleSOSTrigger(type);
        });
    }

    // Voice commands
    if (settings.voiceEnabled) {
        voiceCommand.startListening((keyword, transcript) => {
            showToast(`🎙️ Heard "${keyword}" — triggering SOS!`);
            handleSOSTrigger('voice');
        });
    }
}

function handleSettingsChange(newSettings) {
    // Restart sensors with new settings
    shakeDetector.stopListening();
    voiceCommand.stopListening();

    if (newSettings.shakeEnabled) {
        shakeDetector.startListening((type) => {
            showToast(`⚠️ ${type === 'fall' ? 'Fall' : 'Shake'} detected — triggering SOS!`);
            handleSOSTrigger(type);
        });
    }

    if (newSettings.voiceEnabled) {
        voiceCommand.startListening((keyword) => {
            showToast(`🎙️ Heard "${keyword}" — triggering SOS!`);
            handleSOSTrigger('voice');
        });
    }
}

// ===== INIT =====
window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
    initSensors();
    router();
});

// Handle initial load
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    initSensors();
    router();
}
