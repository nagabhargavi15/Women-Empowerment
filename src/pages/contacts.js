// contacts.js — Emergency contacts management page

import { getContacts, addContact, removeContact } from '../modules/storage.js';
import { showToast } from '../utils/toast.js';

export function render(app) {
    const contacts = getContacts();

    app.innerHTML = `
    <div class="slide-up">
      <div class="page-header">
        <h1>Emergency Contacts</h1>
        <p>Add up to 5 trusted contacts for SOS alerts</p>
      </div>

      ${contacts.length < 5 ? `
      <div class="card" style="margin-bottom: var(--space-xl);">
        <form id="contact-form" class="contact-form">
          <div class="form-group">
            <label for="contact-name">Name</label>
            <input type="text" id="contact-name" placeholder="e.g. Mom" required maxlength="30" />
          </div>
          <div class="form-group">
            <label for="contact-phone">Phone Number</label>
            <input type="tel" id="contact-phone" placeholder="e.g. +91 98765 43210" required />
          </div>
          <div class="form-group">
            <label for="contact-relation">Relationship</label>
            <select id="contact-relation">
              <option value="Family">Family</option>
              <option value="Friend">Friend</option>
              <option value="Partner">Partner</option>
              <option value="Colleague">Colleague</option>
              <option value="Neighbor">Neighbor</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">
            <span>＋</span> Add Contact
          </button>
        </form>
      </div>
      ` : `
      <div class="card" style="text-align: center; margin-bottom: var(--space-xl); padding: var(--space-md);">
        <p style="color: var(--warning); font-size: 0.85rem;">⚠️ Maximum 5 contacts reached. Remove one to add more.</p>
      </div>
      `}

      <div class="contact-list stagger">
        ${contacts.length > 0 ? contacts.map(c => `
          <div class="card contact-item" data-id="${c.id}">
            <div class="contact-avatar">${c.name.charAt(0).toUpperCase()}</div>
            <div class="contact-info">
              <div class="contact-name">${escapeHTML(c.name)}</div>
              <div class="contact-phone">${escapeHTML(c.phone)}</div>
              <div class="contact-relation">${escapeHTML(c.relation)}</div>
            </div>
            <button class="contact-delete" data-delete="${c.id}" aria-label="Delete contact ${escapeHTML(c.name)}">
              ✕
            </button>
          </div>
        `).join('') : `
          <div class="empty-state">
            <div class="empty-icon">👥</div>
            <h3>No contacts yet</h3>
            <p>Add your trusted contacts above so SOS alerts can reach them instantly.</p>
          </div>
        `}
      </div>
    </div>
  `;

    // Form submission
    const form = document.getElementById('contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('contact-name').value.trim();
            const phone = document.getElementById('contact-phone').value.trim();
            const relation = document.getElementById('contact-relation').value;

            if (!name || !phone) {
                showToast('Please fill in all fields');
                return;
            }

            const success = addContact({ name, phone, relation });
            if (success) {
                showToast(`✅ ${name} added as emergency contact`);
                render(app); // Re-render
            } else {
                showToast('❌ Maximum 5 contacts reached');
            }
        });
    }

    // Delete buttons
    document.querySelectorAll('[data-delete]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-delete');
            removeContact(id);
            showToast('Contact removed');
            render(app);
        });
    });
}

function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
