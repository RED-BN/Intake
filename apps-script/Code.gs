/**
 * THE REZERVE client intake: receives a submitted brief, emails it to the team,
 * and (optionally) logs a row to a Google Sheet.
 *
 * Setup (about 5 minutes, done from the Google account that should send the email):
 * 1. Go to script.google.com > New project. Paste this file over Code.gs.
 * 2. Optional: create a Google Sheet for a running log and paste its ID into SHEET_ID
 *    (the long string between /d/ and /edit in the Sheet's URL).
 * 3. Deploy > New deployment > type "Web app".
 *    Execute as: Me. Who has access: Anyone.
 * 4. Approve the permissions Google asks for (send email; edit the Sheet if used).
 * 5. Copy the Web app URL and paste it into ENDPOINT near the top of the intake page's script.
 */

const TO = 'assistant@sellahouse.com';
const SHEET_ID = ''; // optional

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply_({ ok: false, error: 'bad_json' });
  }
  if (data.website) return reply_({ ok: true }); // spam trap: humans never fill this field

  const name = clean_(data.name, 120) || 'New client';
  const goals = (Array.isArray(data.goals) ? data.goals : []).map(g => clean_(g, 20)).join(' + ') || 'Intake';
  const sections = Array.isArray(data.sections) ? data.sections.slice(0, 20) : [];

  let html = '<div style="font-family:Georgia,serif;color:#1B0C07;max-width:640px">'
    + '<p style="letter-spacing:.2em;font-size:12px;color:#6B5A52;margin:0">THE REZERVE · NEW CLIENT BRIEF</p>'
    + '<h1 style="font-weight:400;font-size:28px;margin:8px 0 4px">' + esc_(name) + '</h1>'
    + '<p style="margin:0 0 20px;color:#6B5A52;font-family:Arial,sans-serif;font-size:14px">' + esc_(goals) + ' · submitted ' + esc_(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })) + ' ET</p>';
  let text = 'NEW CLIENT BRIEF: ' + name + '\n' + goals + '\n\n';

  sections.forEach(s => {
    const title = clean_(s.title, 60);
    const rows = Array.isArray(s.rows) ? s.rows.slice(0, 40) : [];
    html += '<h2 style="font-weight:400;font-size:18px;border-top:1px solid #E1D8CC;padding-top:14px;margin:18px 0 8px">' + esc_(title) + '</h2>'
      + '<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">';
    text += title.toUpperCase() + '\n';
    rows.forEach(r => {
      const k = clean_(r[0], 80), v = clean_(r[1], 2000);
      html += '<tr><td style="color:#6B5A52;padding:3px 18px 3px 0;vertical-align:top;white-space:nowrap">' + esc_(k) + '</td><td style="padding:3px 0">' + esc_(v).replace(/\n/g, '<br>') + '</td></tr>';
      text += '  ' + k + ': ' + v + '\n';
    });
    html += '</table>';
    text += '\n';
  });
  html += '</div>';

  const email = clean_(data.email, 200);
  const opts = { to: TO, subject: 'New client brief: ' + name + ' (' + goals + ')', body: text, htmlBody: html, name: 'THE REZERVE Intake' };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) opts.replyTo = email;
  MailApp.sendEmail(opts);

  if (SHEET_ID) {
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['Submitted', 'Name', 'Email', 'Phone', 'Working on', 'Timeline', 'Budget', 'Full brief']);
    sheet.appendRow([new Date(), name, email, clean_(data.phone, 40), goals, clean_(data.timeline, 60), clean_(data.budget, 60), text]);
  }
  return reply_({ ok: true });
}

function clean_(v, max) { return String(v == null ? '' : v).slice(0, max).trim(); }
function esc_(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function reply_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
