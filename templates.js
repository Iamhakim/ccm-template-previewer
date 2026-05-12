/**
 * templates.js
 * ─────────────────────────────────────────────────────────────
 * Each template is an object with:
 *   name        — display name shown in the badge
 *   showAmount  — whether to show the £ amount field
 *   showDueDate — whether to show the due date field
 *   fields      — list of required field IDs for validation
 *   render(d)   — function that takes a data object and returns
 *                 an HTML string for the letter preview
 *
 * The render() function uses two helpers defined in app.js:
 *   chip(value, fieldName)   — renders a blue variable chip,
 *                              or a red MISSING chip if empty
 *   raw(value, fallback)     — returns value or fallback string
 * ─────────────────────────────────────────────────────────────
 */

const TEMPLATES = {

  /* ── 1. Customer letter ──────────────────────────────────── */
  letter: {
    name: 'Customer letter',
    showAmount: false,
    showDueDate: false,
    fields: ['f-title', 'f-first', 'f-last', 'f-a1', 'f-a2', 'f-post', 'f-ref'],

    render(d) {
      return `
        <div class="letter-org">
          <div>
            <div class="letter-org-name">Department for Work &amp; Pensions</div>
            <div class="letter-org-sub">Government Communications — Direct Mail</div>
          </div>
          <div class="letter-ref-block">
            Our ref: <strong>${chip(d.ref, 'REF')}</strong><br>
            Date: ${d.today}<br>
            Page: 1 of 1
          </div>
        </div>

        <div class="letter-addr">
          ${chip(d.fullName, 'FULL NAME')}<br>
          ${chip(d.a1, 'ADDRESS LINE 1')}<br>
          ${d.a2 ? chip(d.a2, 'TOWN') + '<br>' : ''}
          ${d.a3 ? chip(d.a3, 'COUNTY') + '<br>' : ''}
          ${chip(d.post, 'POSTCODE')}
        </div>

        <div class="letter-date">${d.today}</div>

        <div class="letter-body">
          <p>Dear ${chip(d.salutation, 'SALUTATION')}</p>

          <p>We are writing to you regarding your account with reference
          <strong>${chip(d.ref, 'REF')}</strong>. Please read this letter carefully
          as it contains important information about your entitlement.</p>

          <p>Based on the information held on your record, we need to advise you of
          a change that may affect the payments you receive. You do not need to take
          any immediate action unless stated below.</p>

          <p>If you believe any of the details in this letter are incorrect, or if
          your circumstances have recently changed, please contact us as soon as
          possible using the details at the foot of this letter.</p>

          <p>When you contact us, please quote your reference number
          <strong>${chip(d.ref, 'REF')}</strong> so we can locate your records
          quickly.</p>
        </div>

        <div class="letter-closing">
          Yours sincerely,<br><br>
          <strong>DWP Customer Communications</strong><br>
          Department for Work &amp; Pensions
        </div>

        <div class="letter-footer-rule">
          DWP · Caxton House · Tothill Street · London · SW1H 9NA · dwp.gov.uk<br>
          Ref: ${chip(d.ref, 'REF')} · This letter was produced by the DWP Direct Mail system
        </div>
      `;
    }
  },

  /* ── 2. Account statement ────────────────────────────────── */
  statement: {
    name: 'Account statement',
    showAmount: true,
    showDueDate: false,
    fields: ['f-title', 'f-first', 'f-last', 'f-a1', 'f-post', 'f-ref', 'f-amount'],

    render(d) {
      const amt    = parseFloat(d.amount) || 0;
      const credit = (amt * 0.15).toFixed(2);
      const debit  = (amt * 0.08).toFixed(2);
      const total  = amt.toFixed(2);

      return `
        <div class="letter-org">
          <div>
            <div class="letter-org-name">Account Statement</div>
            <div class="letter-org-sub">Period ending ${d.today}</div>
          </div>
          <div class="letter-ref-block">
            Account: <strong>${chip(d.ref, 'ACCOUNT REF')}</strong><br>
            Generated: ${d.today}
          </div>
        </div>

        <div class="letter-addr">
          ${chip(d.fullName, 'FULL NAME')}<br>
          ${chip(d.a1, 'ADDRESS LINE 1')}<br>
          ${d.a2 ? chip(d.a2, 'TOWN') + '<br>' : ''}
          ${d.a3 ? chip(d.a3, 'COUNTY') + '<br>' : ''}
          ${chip(d.post, 'POSTCODE')}
        </div>

        <div class="letter-body">
          <p>Dear ${chip(d.salutation, 'SALUTATION')}</p>

          <p>Please find below your account summary for the period shown above.
          Your account reference is <strong>${chip(d.ref, 'REF')}</strong>.</p>
        </div>

        <table class="stmt-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Reference</th>
              <th style="text-align:right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Opening balance</td>
              <td style="font-family:'IBM Plex Mono',monospace;font-size:11px">${chip(d.ref, 'REF')}-OB</td>
              <td style="text-align:right;font-family:'IBM Plex Mono',monospace">£${total}</td>
            </tr>
            <tr>
              <td>Credit adjustment</td>
              <td style="font-family:'IBM Plex Mono',monospace;font-size:11px">${chip(d.ref, 'REF')}-CR</td>
              <td style="text-align:right;font-family:'IBM Plex Mono',monospace;color:#2e7d32">+ £${credit}</td>
            </tr>
            <tr>
              <td>Deduction</td>
              <td style="font-family:'IBM Plex Mono',monospace;font-size:11px">${chip(d.ref, 'REF')}-DR</td>
              <td style="text-align:right;font-family:'IBM Plex Mono',monospace;color:#c0392b">− £${debit}</td>
            </tr>
            <tr class="stmt-total-row">
              <td><strong>Closing balance</strong></td>
              <td></td>
              <td style="text-align:right;font-family:'IBM Plex Mono',monospace"><strong>£${(amt + parseFloat(credit) - parseFloat(debit)).toFixed(2)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="letter-body">
          <p>If you believe this statement contains an error, please contact us within
          <strong>14 days</strong> of receipt, quoting your reference
          <strong>${chip(d.ref, 'REF')}</strong>.</p>
        </div>

        <div class="letter-footer-rule">
          This statement is automatically generated · Ref: ${chip(d.ref, 'REF')} · ${d.today}<br>
          For queries call 0800 XXX XXXX Mon–Fri 8am–6pm
        </div>
      `;
    }
  },

  /* ── 3. Welcome pack ─────────────────────────────────────── */
  welcome: {
    name: 'Welcome pack',
    showAmount: false,
    showDueDate: false,
    fields: ['f-title', 'f-first', 'f-last', 'f-a1', 'f-post', 'f-ref'],

    render(d) {
      return `
        <div class="welcome-banner">
          <div class="welcome-banner-title">Welcome, ${d.firstName || '—'}</div>
          <div class="welcome-banner-sub">Account ref: ${d.ref || 'MISSING'} · ${d.today}</div>
        </div>

        <div class="letter-addr">
          ${chip(d.fullName, 'FULL NAME')}<br>
          ${chip(d.a1, 'ADDRESS LINE 1')}<br>
          ${d.a2 ? chip(d.a2, 'TOWN') + '<br>' : ''}
          ${d.a3 ? chip(d.a3, 'COUNTY') + '<br>' : ''}
          ${chip(d.post, 'POSTCODE')}
        </div>

        <div class="letter-body">
          <p>Dear ${chip(d.salutation, 'SALUTATION')}</p>

          <p>We are pleased to confirm that your account has been successfully
          created. Your unique account reference is
          <strong>${chip(d.ref, 'REF')}</strong> — please keep this safe as you
          will need it whenever you contact us.</p>

          <p>To get started, here are three simple steps:</p>
        </div>

        <div class="welcome-steps">
          <div class="welcome-step">
            <div class="step-num">1</div>
            <div class="step-text"><strong>Save your reference number</strong> — ${chip(d.ref, 'REF')} — you will need this for all correspondence with us.</div>
          </div>
          <div class="welcome-step">
            <div class="step-num">2</div>
            <div class="step-text"><strong>Read your welcome guide</strong> enclosed with this letter. It explains your rights and how to make the most of your account.</div>
          </div>
          <div class="welcome-step">
            <div class="step-num">3</div>
            <div class="step-text"><strong>Contact us</strong> if anything in this pack is unclear. Our team is available Monday to Friday, 8am to 6pm.</div>
          </div>
        </div>

        <div class="letter-body" style="margin-top:16px">
          <p>We look forward to supporting you, ${chip(d.firstName, 'FIRST NAME')}.</p>
        </div>

        <div class="letter-closing">
          Warm regards,<br><br>
          <strong>Customer Services Team</strong>
        </div>

        <div class="letter-footer-rule">
          Please retain this letter for your records · Account ref: ${chip(d.ref, 'REF')}<br>
          Correspondence address: PO Box 1234 · Sheffield · S1 2AB
        </div>
      `;
    }
  },

  /* ── 4. Renewal notice ───────────────────────────────────── */
  renewal: {
    name: 'Renewal notice',
    showAmount: true,
    showDueDate: true,
    fields: ['f-title', 'f-first', 'f-last', 'f-a1', 'f-post', 'f-ref', 'f-amount', 'f-due'],

    render(d) {
      const amt = parseFloat(d.amount) || 0;
      const due = d.due
        ? new Date(d.due).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
        : null;

      return `
        <div class="letter-org">
          <div>
            <div class="letter-org-name">Renewal Notice</div>
            <div class="letter-org-sub">Action required · Please respond before the due date</div>
          </div>
          <div class="letter-ref-block">
            Policy: <strong>${chip(d.ref, 'POLICY REF')}</strong><br>
            Issued: ${d.today}
          </div>
        </div>

        <div class="letter-addr">
          ${chip(d.fullName, 'FULL NAME')}<br>
          ${chip(d.a1, 'ADDRESS LINE 1')}<br>
          ${d.a2 ? chip(d.a2, 'TOWN') + '<br>' : ''}
          ${d.a3 ? chip(d.a3, 'COUNTY') + '<br>' : ''}
          ${chip(d.post, 'POSTCODE')}
        </div>

        <div class="letter-body">
          <p>Dear ${chip(d.salutation, 'SALUTATION')}</p>

          <p>Your policy <strong>${chip(d.ref, 'POLICY REF')}</strong> is due for
          renewal${due ? ' on <strong>' + chip(due, 'DUE DATE') + '</strong>' : ''}.
          To ensure continued coverage without interruption, please arrange payment
          before this date.</p>
        </div>

        <div class="notice-box">
          <div class="notice-box-label">Renewal amount due</div>
          <div class="notice-box-amount">${amt > 0 ? '£' + amt.toFixed(2) : chip('', 'AMOUNT')}</div>
          ${due ? '<div style="font-size:12px;color:#9a7d48;margin-top:4px;font-family:\'IBM Plex Mono\',monospace">Due by ' + chip(due, 'DUE DATE') + '</div>' : ''}
        </div>

        <div class="letter-body">
          <p>If you do not wish to renew, no action is required and your policy
          will lapse on the renewal date. If you have already arranged payment,
          please disregard this notice.</p>

          <p>For queries about this renewal, please contact us quoting policy
          reference <strong>${chip(d.ref, 'POLICY REF')}</strong>.</p>
        </div>

        <div class="letter-footer-rule">
          This is an automated communication · Policy ref: ${chip(d.ref, 'REF')} · ${d.today}<br>
          Please do not reply directly to this letter · Call 0800 XXX XXXX for assistance
        </div>
      `;
    }
  }

};
