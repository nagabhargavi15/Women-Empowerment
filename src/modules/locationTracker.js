// locationTracker.js — Live location via Geolocation API

let watchId = null;
let lastPosition = null;
let listeners = [];

export function startTracking() {
    if (!navigator.geolocation) {
        console.warn('Geolocation not supported');
        return false;
    }

    if (watchId !== null) return true; // already tracking

    watchId = navigator.geolocation.watchPosition(
        (position) => {
            lastPosition = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: position.timestamp,
            };
            listeners.forEach(fn => fn(lastPosition));
        },
        (error) => {
            console.warn('Geolocation error:', error.message);
        },
        {
            enableHighAccuracy: true,
            maximumAge: 10000,
            timeout: 15000,
        }
    );
    return true;
}

export function stopTracking() {
    if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
    }
}

export function getLastPosition() {
    return lastPosition;
}

export function getGoogleMapsLink() {
    if (!lastPosition) return null;
    return `https://maps.google.com/maps?q=${lastPosition.lat},${lastPosition.lng}`;
}

export function onPositionUpdate(fn) {
    listeners.push(fn);
    // Immediately call with last known position
    if (lastPosition) fn(lastPosition);
}

export function removePositionListener(fn) {
    listeners = listeners.filter(l => l !== fn);
}

// Try to get a one-shot position
export function getCurrentPosition() {
    return new Promise((resolve, reject) => {
        if (lastPosition) {
            resolve(lastPosition);
            return;
        }
        if (!navigator.geolocation) {
            reject(new Error('Geolocation not supported'));
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                lastPosition = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp,
                };
                resolve(lastPosition);
            },
            reject,
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });
}
