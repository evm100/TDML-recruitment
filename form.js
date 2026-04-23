// Triton Droids Motor Lab — intake form + dossier dialog controller.

/* ---------- Intake form submission --------------------------------------- */

const CONFIG = {
  // TODO: set to the deployed receiver URL.
  //   Google Apps Script Web App:  https://script.google.com/macros/s/.../exec
  //   Formspree:                   https://formspree.io/f/XXXXXXX
  //
  // Google Apps Script Web App endpoint (ends in /exec).
  // Paste the deployed URL here.
  endpoint: 'https://script.google.com/macros/s/AKfycbxtJFoQNZkk4oxvnU4ZFL64fwIijthjtAAk1PDDjyLHptWEl1o2c2Isb_dfRgxssCSptA/exec',

  // Optional: shown in the error message if submission fails. Leave '' to omit.
  contactEmail: '',
};

const form = document.getElementById('intake-form');
if (form) wireForm();

function wireForm() {
  const status = document.getElementById('status');
  const submitBtn = form.querySelector('.submit');
  const submitLabel = submitBtn.querySelector('.submit__label');
  const ORIGINAL = submitLabel.textContent;

  function setStatus(text, variant) {
    status.textContent = text;
    status.classList.remove('status--success', 'status--error');
    if (variant) status.classList.add(`status--${variant}`);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatus('');

    if (!form.reportValidity()) return;

    // Ignition — white-hot flash on commit. Re-trigger each submit by
    // removing the class, forcing reflow, then re-adding.
    submitBtn.classList.remove('submit--igniting');
    void submitBtn.offsetWidth;
    submitBtn.classList.add('submit--igniting');
    setTimeout(() => submitBtn.classList.remove('submit--igniting'), 500);

    const data = Object.fromEntries(new FormData(form).entries());
    data.submittedAt = new Date().toISOString();
    data.userAgent = navigator.userAgent;

    submitBtn.disabled = true;
    submitLabel.textContent = 'Transmitting…';

    if (!CONFIG.endpoint) {
      console.log('[TDML intake] endpoint not configured. Payload:', data);
      setStatus('Endpoint not yet configured. Submission logged to console.', 'error');
      submitBtn.disabled = false;
      submitLabel.textContent = ORIGINAL;
      return;
    }

    try {
      const res = await fetch(CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      form.reset();
      setStatus('Received. Stand by. Shortlisted candidates are contacted by Fri May 8.', 'success');
      submitLabel.textContent = 'Received';
    } catch (err) {
      console.error('[TDML intake] submission failed:', err);
      const contact = CONFIG.contactEmail
        ? ` If this persists, email ${CONFIG.contactEmail}.`
        : '';
      setStatus(`Transmission failed. Try again.${contact} [${err.message}]`, 'error');
      submitBtn.disabled = false;
      submitLabel.textContent = ORIGINAL;
    }
  });
}

/* ---------- Dossier dialogs --------------------------------------------- */
/* Ribbon indices [01] [02] [04] open native <dialog>s. Backdrop click or   */
/* Esc dismisses. "Return to intake" link closes then scrolls to #apply.    */

document.querySelectorAll('[data-dossier]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const id = link.dataset.dossier;
    const dialog = document.getElementById(`dossier-${id}`);
    if (!dialog || typeof dialog.showModal !== 'function') return; // fall back to anchor behavior
    event.preventDefault();
    dialog.showModal();
  });
});

// Close dialog on backdrop click.
document.querySelectorAll('dialog.dossier').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return; // only when click lands on the dialog element itself (backdrop)
    dialog.close();
  });
});

// "Return to intake" links: close dialog, let anchor scroll handle navigation.
document.querySelectorAll('[data-close]').forEach((el) => {
  el.addEventListener('click', () => {
    const dialog = el.closest('dialog');
    if (dialog) dialog.close();
  });
});
