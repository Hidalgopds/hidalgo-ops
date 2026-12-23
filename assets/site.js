{
  // Where the contact form posts its JSON. While this is empty, the form opens
  // the visitor's email app instead. It never claims a message was sent unless
  // the server answered {"ok": true}.
  const LEAD_ENDPOINT = '';
  const MAILBOX = 'daniel@hidalgoops.com';

  const es = document.documentElement.lang === 'es';
  const t = (en, sp) => es ? sp : en;
  const $ = id => document.getElementById(id);

  // Hero: paper / digital comparison
  const box = $('compare'), wipe = $('wipe');
  const setWipe = v => box.style.setProperty('--x', v + '%');
  let touched = false;
  wipe.addEventListener('input', () => { touched = true; setWipe(wipe.value); });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const from = 100, to = +wipe.value, wait = 700, dur = 1300;
    let t0;
    setWipe(from);
    const step = now => {
      if (touched) return;
      t0 ??= now;
      const k = Math.min(1, Math.max(0, (now - t0 - wait) / dur));
      setWipe(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // Cost calculator
  const FIELD_DAYS = 250, OFFICE_WEEKS = 50;
  const num = n => Math.round(n).toLocaleString('en-US'), usd = n => '$' + num(n);
  const calc = $('calc');
  const cost = () => {
    const v = id => +$(id).value, rate = v('c-rate');
    const field = v('c-people') * v('c-min') / 60 * FIELD_DAYS, office = v('c-office') * OFFICE_WEEKS;
    return { people: v('c-people'), field, office, rate, hours: field + office, total: (field + office) * rate };
  };
  const draw = () => {
    for (const i of calc.querySelectorAll('input')) {
      i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%');
      i.previousElementSibling.textContent = (i.id === 'c-rate' ? '$' : '') + i.value;
    }
    const c = cost();
    $('total').textContent = usd(c.total);
    $('hours').textContent = num(c.hours);
    $('s-field').style.flex = c.field;
    $('s-office').style.flex = c.office;
    $('s-office').hidden = !c.office;
    $('k-field').textContent = usd(c.field * c.rate);
    $('k-office').textContent = usd(c.office * c.rate);
  };
  calc.addEventListener('input', draw);
  calc.addEventListener('submit', e => e.preventDefault());
  draw();

  let added = '';
  $('use').addEventListener('click', () => {
    const c = cost(), m = $('f-msg');
    const line = t(
      `Paperwork costs us about ${usd(c.total)} a year (${c.people} people, ${num(c.hours)} hours).`,
      `El papeleo nos cuesta unos ${usd(c.total)} al año (${c.people} personas, ${num(c.hours)} horas).`);
    m.value = added && m.value.includes(added) ? m.value.replace(added, line) : (m.value ? m.value + '\n' : '') + line + '\n';
    added = line;
    $('contact').scrollIntoView();
    $('f-name').focus({ preventScroll: true });
  });

  for (const a of document.querySelectorAll('[data-topic]'))
    a.addEventListener('click', () => { $('f-topic').value = a.dataset.topic; });

  // Contact form
  const form = $('lead'), err = $('err'), done = $('done'), btn = form.querySelector('[type=submit]');
  const compose = d => [
    `${t('Name', 'Nombre')}: ${d.name}`,
    d.company && `${t('Company', 'Empresa')}: ${d.company}`,
    `${t('Email', 'Correo')}: ${d.email}`,
    d.phone && `${t('Phone', 'Teléfono')}: ${d.phone}`,
    `${t('Topic', 'Tema')}: ${$('f-topic').selectedOptions[0].text}`,
    '', d.message
  ].filter(x => x !== '' || x === d.message).filter(Boolean).join('\n');
  let last = '';
  const finish = text => { $('done-t').textContent = text; done.hidden = false; done.focus(); };
  const viaEmail = d => {
    const s = t('Website message from ', 'Mensaje de la web de ') + (d.company || d.name);
    location.href = `mailto:${MAILBOX}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(last)}`;
    finish(t(`Your email app should open with the message ready. Press send there to reach us. If nothing opened, copy the message and email it to ${MAILBOX}.`,
             `Se debe abrir su correo con el mensaje listo. Presione enviar ahí para que nos llegue. Si no se abrió, copie el mensaje y mándelo a ${MAILBOX}.`));
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    if (d.website) return;
    err.textContent = ''; done.hidden = true;
    const bad = !d.name ? 'f-name' : !d.email || !$('f-email').checkValidity() ? 'f-email' : '';
    for (const id of ['f-name', 'f-email']) $(id).toggleAttribute('aria-invalid', false);
    if (bad) {
      $(bad).setAttribute('aria-invalid', 'true');
      err.textContent = bad === 'f-name' ? t('Add your name.', 'Escriba su nombre.') : t('Add an email address we can answer, like name@company.com.', 'Escriba un correo al que podamos responder, como nombre@empresa.com.');
      $(bad).focus();
      return;
    }
    last = compose(d);
    if (!LEAD_ENDPOINT) return viaEmail(d);
    btn.disabled = true;
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...d, lang: es ? 'es' : 'en', source: 'hidalgoops.com' }) });
      const j = await r.json();
      if (!r.ok || !j.ok) throw 0;
      form.reset();
      finish(t('We got your message and will answer by email.', 'Recibimos su mensaje y le respondemos por correo.'));
    } catch {
      viaEmail(d);
    }
    btn.disabled = false;
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(last); $('copy').textContent = t('Copied', 'Copiado'); }
    catch { $('done-t').textContent = last; $('done-t').style.whiteSpace = 'pre-wrap'; }
  });
}
