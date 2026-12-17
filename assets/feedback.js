(() => {
  'use strict';
  const endpoint = 'https://safenotarize-phase-c-premium-production.karlberryj.workers.dev/scheduled/v1/feedback';
  const params = new URLSearchParams(location.hash.slice(1));
  const match = /^([a-f0-9-]{36})\.([a-f0-9]{64})$/i.exec(params.get('request') || '');
  // Never persist the private link in analytics, browser storage, subsequent URLs, or referrers.
  history.replaceState(null, '', location.pathname);
  const access = match ? { id: match[1], token: match[2] } : null;
  const byId = id => document.getElementById(id);
  const form = byId('feedback-form'), status = byId('feedback-status'), consent = byId('feedback-consent');
  function message(text, error = false) { status.textContent = text; status.dataset.error = String(error); }
  async function call(route, values = {}) {
    const response = await fetch(endpoint + route, { method: 'POST', credentials: 'omit', cache: 'no-store',
      referrerPolicy: 'no-referrer', redirect: 'error', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...access, ...values }), signal: AbortSignal.timeout(20000) });
    const body = await response.json();
    if (!response.ok) throw Error(body.error || 'feedback_unavailable');
    return body;
  }
  function saved(value) {
    form.hidden = true; byId('feedback-received').hidden = false;
    byId('feedback-private').hidden = value.consent !== true;
    byId('feedback-saved-note').textContent = value.consent
      ? 'Your feedback is saved. You have allowed us to share it after review. You can withdraw that permission below.'
      : 'Your feedback is saved privately. It will not appear on our website.';
    message('');
  }
  function showError(error) {
    const text = error.message === 'rate_limited' ? 'Please wait a minute, then try again. Your text is still here.'
      : error.message === 'feedback_link_expired'
      ? 'This feedback link has expired. Contact info@safenotarize.com if you need help.'
      : error.message === 'invalid_feedback_link'
      ? 'Open the private feedback link in your SafeNotarize email to continue.'
      : error.message === 'invalid_feedback'
      ? 'Please check your feedback and display name. Use letters and initials for the name.'
      : 'We could not save your feedback. Please try again; your text is still here.';
    message(text, true);
  }
  consent.addEventListener('change', () => { byId('feedback-display').hidden = !consent.checked; });
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (!access || !form.reportValidity()) return;
    const submit = byId('feedback-submit'); submit.disabled = true; submit.textContent = 'Sending…'; message('');
    const rating = form.querySelector('input[name=rating]:checked');
    try { saved(await call('/submit', { feedback: byId('feedback-comment').value.trim(),
      rating: rating ? Number(rating.value) : null, consent: consent.checked,
      displayName: consent.checked ? byId('feedback-name').value.trim() : '' })); }
    catch (error) { showError(error); }
    finally { submit.disabled = false; submit.textContent = 'Send feedback'; }
  });
  byId('feedback-private').addEventListener('click', async () => {
    const button = byId('feedback-private'); button.disabled = true;
    try { saved(await call('/private')); } catch (error) { showError(error); }
    finally { button.disabled = false; }
  });
  byId('feedback-opt-out').addEventListener('click', async () => {
    const button = byId('feedback-opt-out'); button.disabled = true;
    try { await call('/opt-out'); button.hidden = true; message('Feedback emails stopped. Your booking and session emails are unchanged.'); }
    catch (error) { showError(error); }
    finally { button.disabled = false; }
  });
  if (!access) {
    message('Use the private link in your SafeNotarize email to send feedback.');
    form.hidden = false;
    for (const element of form.elements) element.disabled = true;
    return;
  }
  byId('feedback-opt-out').hidden = false;
  call('/status').then(value => {
    if (value.state === 'submitted') saved(value);
    else { message(''); form.hidden = false; }
  }).catch(error => {
    showError(error);
    if (error.message === 'feedback_link_expired') byId('feedback-private').hidden = false;
  });
})();
