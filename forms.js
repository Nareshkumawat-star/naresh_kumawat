document.addEventListener('submit', async event => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  if (!form.reportValidity() || form.dataset.sending) return;
  const entries = [...form.elements].filter(input => input.name && input.getAttribute('aria-hidden') !== 'true' && !input.disabled);
  const fields = Object.fromEntries(entries.map(input => [input.name, input.value]));
  const kind = location.pathname === '/contact' && form.querySelector('textarea') ? 'contact' : location.pathname === '/waitlist' && !form.closest('footer') ? 'waitlist' : 'newsletter';
  let status = form.querySelector('[role=status]');
  if (!status) {
    status = document.createElement('p');
    status.setAttribute('role','status');
    form.append(status);
  }
  form.dataset.sending = 'true';
  status.textContent = 'Sending…';
  try {
    const response = await fetch('/api/forms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,fields})});
    if (!response.ok) throw new Error();
    form.reset();
    status.textContent = 'Thank you. Your submission has been received.';
  } catch {
    status.textContent = 'Your submission could not be saved. Please try again.';
  } finally { delete form.dataset.sending; }
}, true);


