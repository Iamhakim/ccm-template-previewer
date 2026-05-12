/**
 * app.js
 * ─────────────────────────────────────────────────────────────
 * Core application logic for the CCM Template Previewer.
 *
 * Architecture:
 *   1. getFields()     — reads all input values into a plain object
 *   2. chip()          — renders a variable chip or a MISSING error
 *   3. render()        — calls the active template's render() with
 *                        the current field data and updates the DOM
 *   4. setTemplate()   — switches the active template and re-renders
 *   5. updateValidation() — checks required fields and updates the
 *                        sidebar validation panel
 *
 * Data flow:
 *   User types → oninput fires → render() runs → DOM updates
 *   No frameworks, no build tools — plain JS, runs in any browser.
 * ─────────────────────────────────────────────────────────────
 */

/* ── State ─────────────────────────────────────────────────── */
let currentTemplateKey = 'letter';

/* ── Helpers ───────────────────────────────────────────────── */

/**
 * chip(value, fieldName)
 * Returns a styled HTML span.
 * - If value is non-empty: blue "variable chip" showing the value
 * - If value is empty:     red "MISSING" error chip
 */
function chip(value, fieldName) {
  if (value && String(value).trim() !== '') {
    return `<span class="v-chip">${escapeHtml(value)}</span>`;
  }
  return `<span class="v-missing">MISSING: ${fieldName}</span>`;
}

/**
 * escapeHtml(str)
 * Prevents XSS by escaping user input before inserting into innerHTML.
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * val(id)
 * Reads the trimmed value of an input/select by its element ID.
 * Returns empty string if the element doesn't exist.
 */
function val(id) {
  const el = document.getElementById(id);
  return el ? el.value.trim() : '';
}

/**
 * today()
 * Returns today's date formatted as "7 May 2026".
 */
function today() {
  return new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/* ── Field reading ─────────────────────────────────────────── */

/**
 * getFields()
 * Reads all variable inputs and builds a flat data object.
 * The templates receive this object and use it to build their HTML.
 */
function getFields() {
  const title     = val('f-title');
  const firstName = val('f-first');
  const lastName  = val('f-last');
  const a1        = val('f-a1');
  const a2        = val('f-a2');
  const a3        = val('f-a3');
  const post      = val('f-post');
  const ref       = val('f-ref');
  const amount    = val('f-amount');
  const due       = val('f-due');

  // Derived fields — computed from the raw inputs
  const salutation = lastName  ? `${title} ${lastName}`               : '';
  const fullName   = firstName ? `${title} ${firstName} ${lastName}`  : '';

  return {
    title, firstName, lastName,
    salutation, fullName,
    a1, a2, a3, post,
    ref, amount, due,
    today: today()
  };
}

/* ── Render ────────────────────────────────────────────────── */

/**
 * render()
 * Main render function — called on every input change.
 * 1. Reads current field values
 * 2. Calls the active template's render() to build the HTML
 * 3. Updates the preview, variable count, and validation panel
 */
function render() {
  const template = TEMPLATES[currentTemplateKey];
  if (!template) return;

  const data = getFields();

  // Update the letter preview
  const output = document.getElementById('letter-output');
  if (output) {
    output.innerHTML = template.render(data);
  }

  // Update stats in the toolbar
  updateVariableCount(data);

  // Update the validation panel in the sidebar
  updateValidation(template);

  // Update the status bar below the paper
  updateStatusBar(data);
}

/* ── Variable count ────────────────────────────────────────── */

/**
 * updateVariableCount(data)
 * Counts how many variable fields have been filled in and
 * displays e.g. "6 / 7 fields populated" in the toolbar.
 */
function updateVariableCount(data) {
  const allValues = [
    data.title, data.firstName, data.lastName,
    data.a1, data.post, data.ref
  ];
  const filled = allValues.filter(v => v && v.trim() !== '').length;
  const total  = allValues.length;

  const el = document.getElementById('var-count');
  if (el) {
    el.textContent = `${filled} / ${total} fields`;
    el.style.color = filled === total ? 'var(--green)' : 'var(--ink-faint)';
  }
}

/* ── Validation panel ──────────────────────────────────────── */

/**
 * FIELD_LABELS
 * Human-readable names for each field ID — used in the
 * validation panel so the user knows which fields are missing.
 */
const FIELD_LABELS = {
  'f-title':  'Title',
  'f-first':  'First name',
  'f-last':   'Surname',
  'f-a1':     'Address line 1',
  'f-a2':     'Town',
  'f-a3':     'County',
  'f-post':   'Postcode',
  'f-ref':    'Reference number',
  'f-amount': 'Amount (£)',
  'f-due':    'Due date'
};

/**
 * updateValidation(template)
 * Checks each of the template's required fields.
 * Shows a green tick or red dot next to each field name
 * in the sidebar validation panel.
 * Also highlights empty required fields in red.
 */
function updateValidation(template) {
  const list = document.getElementById('val-list');
  if (!list) return;

  let html = '';
  let allOk = true;

  template.fields.forEach(fieldId => {
    const value  = val(fieldId);
    const label  = FIELD_LABELS[fieldId] || fieldId;
    const isOk   = value && value.trim() !== '';
    const cls    = isOk ? 'ok' : 'err';

    if (!isOk) allOk = false;

    html += `
      <div class="val-item ${cls}">
        <div class="val-dot ${cls}"></div>
        <span>${label}</span>
      </div>`;

    // Highlight the input field itself if it's empty
    const inputEl = document.getElementById(fieldId);
    if (inputEl && inputEl.tagName === 'INPUT') {
      if (!isOk) {
        inputEl.classList.add('field-error');
      } else {
        inputEl.classList.remove('field-error');
      }
    }
  });

  list.innerHTML = html;

  // Change the validation box border when all fields are filled
  const box = document.getElementById('validation-box');
  if (box) {
    box.style.borderColor = allOk ? '#3a5c3c' : 'var(--sidebar-bd)';
  }
}

/* ── Status bar ────────────────────────────────────────────── */

/**
 * updateStatusBar(data)
 * Updates the small text below the paper with a summary of
 * what's rendered — useful for the portfolio demo.
 */
function updateStatusBar(data) {
  const bar = document.getElementById('field-status-bar');
  if (!bar) return;

  const name = data.fullName || '—';
  const ref  = data.ref || '—';
  bar.textContent = `Rendering: ${name} · Ref: ${ref} · Template: ${TEMPLATES[currentTemplateKey].name}`;
}

/* ── Template switching ────────────────────────────────────── */

/**
 * setTemplate(key, btnElement)
 * Switches to a different template type.
 * - Updates the active button in the sidebar
 * - Shows/hides fields that are only relevant to some templates
 * - Re-renders the preview
 */
function setTemplate(key, btnElement) {
  if (!TEMPLATES[key]) return;

  currentTemplateKey = key;
  const template = TEMPLATES[key];

  // Update active state on sidebar buttons
  document.querySelectorAll('.tpl-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  if (btnElement) btnElement.classList.add('active');

  // Show/hide the amount field (only for statement & renewal)
  const amountWrap = document.getElementById('amount-wrap');
  if (amountWrap) {
    amountWrap.style.display = template.showAmount ? 'block' : 'none';
  }

  // Show/hide the due date field (only for renewal)
  const dueDateWrap = document.getElementById('date-due-wrap');
  if (dueDateWrap) {
    dueDateWrap.style.display = template.showDueDate ? 'block' : 'none';
  }

  // Update the badge in the toolbar
  const badge = document.getElementById('tpl-badge');
  if (badge) badge.textContent = template.name;

  // Re-render the preview with the new template
  render();
}

/* ── Utility actions ───────────────────────────────────────── */

/**
 * clearAllFields()
 * Clears all text input fields so the user can see
 * what the MISSING error states look like — useful
 * for demonstrating validation in a portfolio demo.
 */
function clearAllFields() {
  const ids = ['f-first', 'f-last', 'f-a1', 'f-a2', 'f-a3', 'f-post', 'f-ref', 'f-amount', 'f-due'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  render();
}

/**
 * resetFields()
 * Resets all fields back to the default sample values.
 * Uses a real example from your Cygnus work (the DWP record
 * visible in the screenshot you shared).
 */
function resetFields() {
  const defaults = {
    'f-title':  'Mrs',
    'f-first':  'Catherine',
    'f-last':   'Milsom',
    'f-a1':     '3 Naishes Avenue',
    'f-a2':     'Peasedown St John',
    'f-a3':     'Bath',
    'f-post':   'BA2 8TF',
    'f-ref':    'DWP-2026-83511',
    'f-amount': '247.50',
    'f-due':    ''
  };

  Object.entries(defaults).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.value = value;
  });

  // Reset title select
  const titleEl = document.getElementById('f-title');
  if (titleEl) titleEl.value = 'Mrs';

  render();
}

/* ── Init ──────────────────────────────────────────────────── */

/**
 * Runs once when the page loads.
 * Sets up the default template and renders the initial preview.
 */
(function init() {
  // Set today's date as default for the due date field
  const dueEl = document.getElementById('f-due');
  if (dueEl) {
    const future = new Date();
    future.setDate(future.getDate() + 30);
    dueEl.value = future.toISOString().split('T')[0];
  }

  // Render the initial state
  render();
})();
