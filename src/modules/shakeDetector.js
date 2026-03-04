// shakeDetector.js — Shake & fall detection via DeviceMotion API

import { getSettings } from './storage.js';

const THRESHOLDS = {
    low: 35,
    medium: 25,
    high: 15,
};

let isListening = false;
let onShakeCallback = null;
let lastTriggerTime = 0;
const COOLDOWN_MS = 3000; // prevent rapid re-triggers

// Track acceleration history for fall detection
let accelHistory = [];
const HISTORY_SIZE = 10;

function handleMotion(event) {
    const acc = event.accelerationIncludingGravity;
    if (!acc || acc.x === null) return;

    const magnitude = Math.sqrt(acc.x ** 2 + acc.y ** 2 + acc.z ** 2);

    // Keep history for pattern analysis
    accelHistory.push(magnitude);
    if (accelHistory.length > HISTORY_SIZE) accelHistory.shift();

    const settings = getSettings();
    const threshold = THRESHOLDS[settings.shakeSensitivity] || THRESHOLDS.medium;

    const now = Date.now();
    if (now - lastTriggerTime < COOLDOWN_MS) return;

    // Detect sudden shake: magnitude spike above threshold
    if (magnitude > threshold) {
        lastTriggerTime = now;
        if (onShakeCallback) onShakeCallback('shake');
        return;
    }

    // Detect free-fall: very low magnitude followed by spike (impact)
    if (accelHistory.length >= 5) {
        const recentLow = accelHistory.slice(-5, -1).some(m => m < 3);
        const impact = magnitude > 20;
        if (recentLow && impact) {
            lastTriggerTime = now;
            if (onShakeCallback) onShakeCallback('fall');
        }
    }
}

export async function startListening(callback) {
    onShakeCallback = callback;

    // iOS 13+ requires permission
    if (typeof DeviceMotionEvent !== 'undefined' &&
        typeof DeviceMotionEvent.requestPermission === 'function') {
        try {
            const permission = await DeviceMotionEvent.requestPermission();
            if (permission !== 'granted') {
                console.warn('DeviceMotion permission denied');
                return false;
            }
        } catch (err) {
            console.warn('DeviceMotion permission error:', err);
            return false;
        }
    }

    if (!('DeviceMotionEvent' in window)) {
        console.warn('DeviceMotion not supported');
        return false;
    }

    window.addEventListener('devicemotion', handleMotion);
    isListening = true;
    return true;
}

export function stopListening() {
    window.removeEventListener('devicemotion', handleMotion);
    isListening = false;
    accelHistory = [];
}

export function isActive() {
    return isListening;
}
