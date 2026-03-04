// sosManager.js — Central SOS orchestrator

import { getContacts, getSettings } from './storage.js';
import { getGoogleMapsLink, getLastPosition } from './locationTracker.js';

let sosTimer = null;
let sosActive = false;
let countdownValue = 0;
let onTick = null;
let onComplete = null;
let onCancel = null;

export function triggerSOS({ source = 'manual', tickCallback, completeCallback, cancelCallback }) {
    if (sosActive) return;

    const settings = getSettings();
    sosActive = true;
    countdownValue = settings.countdownDuration;
    onTick = tickCallback;
    onComplete = completeCallback;
    onCancel = cancelCallback;

    if (onTick) onTick(countdownValue, source);

    sosTimer = setInterval(() => {
        countdownValue--;
        if (onTick) onTick(countdownValue, source);

        if (countdownValue <= 0) {
            clearInterval(sosTimer);
            sosTimer = null;
            executeSOS(source);
        }
    }, 1000);
}

export function cancelSOS() {
    if (sosTimer) {
        clearInterval(sosTimer);
        sosTimer = null;
    }
    sosActive = false;
    if (onCancel) onCancel();
}

function executeSOS(source) {
    const contacts = getContacts();
    const settings = getSettings();
    const locationLink = getGoogleMapsLink();
    const position = getLastPosition();

    // Build message
    let message = settings.sosMessage;
    if (locationLink) {
        message = message.replace('{location}', locationLink);
    } else {
        message = message.replace('{location}', 'Location unavailable');
    }

    // Try to open SMS with pre-filled message
    if (contacts.length > 0) {
        const phones = contacts.map(c => c.phone).join(',');
        const smsUri = `sms:${phones}?body=${encodeURIComponent(message)}`;

        // Open in a small delay to ensure the UI updates first
        setTimeout(() => {
            try {
                window.open(smsUri, '_self');
            } catch (e) {
                console.warn('Could not open SMS:', e);
            }
        }, 500);
    }

    sosActive = false;

    if (onComplete) {
        onComplete({
            source,
            contacts,
            message,
            locationLink,
            position,
            timestamp: Date.now(),
        });
    }
}

export function isSOSActive() {
    return sosActive;
}

export function getCountdown() {
    return countdownValue;
}
