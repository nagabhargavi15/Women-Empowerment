// voiceCommand.js — Continuous voice listening via Web Speech API

const TRIGGER_WORDS = ['help', 'save me', 'emergency', 'bachao', 'help me', 'danger'];

let recognition = null;
let isListening = false;
let onCommandCallback = null;

function createRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        console.warn('Speech Recognition not supported');
        return null;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript.toLowerCase().trim();
            const matched = TRIGGER_WORDS.find(word => transcript.includes(word));
            if (matched && onCommandCallback) {
                onCommandCallback(matched, transcript);
            }
        }
    };

    rec.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        // Auto-restart on non-fatal errors
        if (event.error === 'no-speech' || event.error === 'aborted') {
            restartListening();
        }
    };

    rec.onend = () => {
        // Auto-restart if we should still be listening
        if (isListening) {
            restartListening();
        }
    };

    return rec;
}

function restartListening() {
    if (!isListening) return;
    setTimeout(() => {
        try {
            if (recognition && isListening) {
                recognition.start();
            }
        } catch (e) {
            // Already started, ignore
        }
    }, 300);
}

export function startListening(callback) {
    onCommandCallback = callback;
    recognition = createRecognition();
    if (!recognition) return false;

    try {
        recognition.start();
        isListening = true;
        return true;
    } catch (e) {
        console.warn('Could not start speech recognition:', e);
        return false;
    }
}

export function stopListening() {
    isListening = false;
    if (recognition) {
        try {
            recognition.stop();
        } catch (e) {
            // Ignore
        }
        recognition = null;
    }
}

export function isActive() {
    return isListening;
}
