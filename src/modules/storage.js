// storage.js — Thin wrapper around localStorage for contacts & settings

const CONTACTS_KEY = 'shieldher_contacts';
const SETTINGS_KEY = 'shieldher_settings';

const defaultSettings = {
  shakeSensitivity: 'medium', // low, medium, high
  voiceEnabled: true,
  shakeEnabled: true,
  countdownDuration: 5, // seconds
  sosMessage: 'I am in danger! Please help me immediately. My live location: {location}',
};

export function getContacts() {
  try {
    const data = localStorage.getItem(CONTACTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveContacts(contacts) {
  localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
}

export function addContact(contact) {
  const contacts = getContacts();
  if (contacts.length >= 5) return false;
  contact.id = Date.now().toString();
  contacts.push(contact);
  saveContacts(contacts);
  return true;
}

export function removeContact(id) {
  const contacts = getContacts().filter(c => c.id !== id);
  saveContacts(contacts);
}

export function getSettings() {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? { ...defaultSettings, ...JSON.parse(data) } : { ...defaultSettings };
  } catch {
    return { ...defaultSettings };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
