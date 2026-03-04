// toast.js — Simple toast notification utility

let toastContainer = null;
let toastTimeout = null;

function ensureContainer() {
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast';
        document.body.appendChild(toastContainer);
    }
}

export function showToast(message, duration = 2500) {
    ensureContainer();

    // Clear any existing timeout
    if (toastTimeout) clearTimeout(toastTimeout);

    toastContainer.textContent = message;
    toastContainer.classList.add('show');

    toastTimeout = setTimeout(() => {
        toastContainer.classList.remove('show');
    }, duration);
}
