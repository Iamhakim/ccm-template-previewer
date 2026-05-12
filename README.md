# CCM Template Previewer

A browser-based tool that simulates how Customer Communications Management (CCM) software — like Quadient Inspire Designer — merges variable data into document templates to produce personalised letters.

Built as a portfolio project for a Level 3 Software Development apprenticeship in a CCM/direct mail production environment.

---

## What it does

- Select from four template types: Customer Letter, Account Statement, Welcome Pack, and Renewal Notice
- Fill in variable fields (name, address, reference number, amount, due date)
- See a live, styled letter preview update on every keystroke
- Missing required fields are highlighted in red with "MISSING: FIELD NAME" error chips
- A validation panel in the sidebar shows the status of every required field
- Print the rendered letter directly from the browser

---

## Why this project is relevant

In CCM production, the same document template is used to produce thousands of personalised letters from a data file. The template defines the layout and fixed copy; the data file provides the variable content (name, address, reference, amounts). This project makes that concept visible and interactive.

This is the same principle behind:
- **Quadient Inspire Designer** — variable data publishing with conditional content blocks
- **Cygnus Data Download** — name and address parsing into variable fields (T, F, S, A1–A8, AZIP)
- **Direct mail proofing** — checking that every required field is populated before sending to print

---

## Project structure

```
ccm-template-previewer/
├── index.html      — app shell, layout, input fields
├── style.css       — all styling (IBM Plex fonts, dark sidebar, paper preview)
├── templates.js    — template definitions (name, required fields, render function)
├── app.js          — application logic (getFields, chip, render, validation)
└── README.md       — this file
```

The separation of `templates.js` from `app.js` is intentional — templates are data, the render engine is logic. Adding a new template only requires editing `templates.js`.

---

## How to run

No build tools, no dependencies, no server required.

1. Download or clone the project folder
2. Open `index.html` in any modern browser
3. That's it

---

## Key concepts demonstrated

### Variable resolution with error handling (`chip()` in app.js)

```javascript
function chip(value, fieldName) {
  if (value && String(value).trim() !== '') {
    return `<span class="v-chip">${escapeHtml(value)}</span>`;
  }
  return `<span class="v-missing">MISSING: ${fieldName}</span>`;
}
```

Every variable field in every template passes through `chip()`. If the value exists, it renders as a blue chip. If it's empty, it renders as a red "MISSING" error — exactly how a CCM system would flag incomplete data before sending to print.

### Separation of data and logic

Templates are stored as objects in `templates.js`, each with a `render(data)` function. The core engine in `app.js` doesn't know anything about what a letter looks like — it just calls `template.render(data)`. This means new templates can be added by editing one file only.

### Conditional fields

Some fields only appear for certain templates — `amount` for Statement and Renewal, `due date` for Renewal only. This mirrors how Inspire Designer uses conditional content blocks that appear or hide based on data values.

```javascript
const amountWrap = document.getElementById('amount-wrap');
amountWrap.style.display = template.showAmount ? 'block' : 'none';
```

### XSS prevention

All user input is passed through `escapeHtml()` before being inserted into the DOM via `innerHTML`. This prevents cross-site scripting attacks from malicious input — demonstrating awareness of basic web security.

---

## What I would add next

- **Load templates from a JSON file** using `fetch()` — so new templates can be added without touching JavaScript
- **localStorage** to save and reload the last-used field values
- **A Node.js + SQL back-end** with a database of saved templates and a record history — this would replicate how a real CCM system stores template versions and audit trails
- **CSV import** — paste or upload a row of data and have all fields auto-populate, simulating how Cygnus exports data that feeds into Inspire
- **Multiple records** — cycle through a simulated data file and preview each record in turn

---

## Technologies used

- HTML5
- CSS3 (custom properties, grid, flexprint)
- Vanilla JavaScript (ES6+)
- Google Fonts: IBM Plex Sans, IBM Plex Mono, Playfair Display
- No frameworks, no libraries, no build tools
