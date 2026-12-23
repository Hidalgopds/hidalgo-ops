{
  // The contact form saves its leads in BSynch (Marketing, sales leads). If BSynch
  // does not answer {"ok": true}, the form offers the visitor an email with the
  // request already written. It never claims a message was sent when it was not.
  const LEAD_ENDPOINT = 'https://bsynch.com/api/public/marketing/lead';
  const MAILBOX = 'info@hidalgoops.com';

  const es = document.documentElement.lang === 'es';
  const t = (en, sp) => es ? sp : en;
  const $ = id => document.getElementById(id);

  // Hero: paper / digital comparison
  const box = $('compare'), wipe = $('wipe');
  const setWipe = v => box.style.setProperty('--x', v + '%');
  let touched = false;
  const say = () => wipe.setAttribute('aria-valuetext', t(`${wipe.value}% paper`, `${wipe.value}% papel`));
  say();
  wipe.addEventListener('input', () => { touched = true; setWipe(wipe.value); say(); });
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
    // Rounded to the nearest $100 so the two parts always add up to the headline.
    const round = n => Math.round(n / 100) * 100, usdField = round(field * rate), usdOffice = round(office * rate);
    return { people: v('c-people'), field, office, hours: field + office, usdField, usdOffice, total: usdField + usdOffice };
  };
  const draw = () => {
    for (const i of calc.querySelectorAll('input')) {
      i.style.setProperty('--p', (i.value - i.min) / (i.max - i.min) * 100 + '%');
      i.parentElement.querySelector('output').textContent = (i.id === 'c-rate' ? '$' : '') + i.value;
    }
    const c = cost();
    $('total').textContent = usd(c.total);
    $('hours').textContent = num(c.hours);
    $('s-field').style.flex = c.field;
    $('s-office').style.flex = c.office;
    $('s-office').hidden = !c.office;
    $('k-field').textContent = usd(c.usdField);
    $('k-office').textContent = usd(c.usdOffice);
  };
  calc.addEventListener('input', draw);
  calc.addEventListener('click', e => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const i = b.parentElement.querySelector('input');
    b.dataset.step > 0 ? i.stepUp() : i.stepDown();
    draw();
  });
  calc.addEventListener('submit', e => e.preventDefault());
  draw();

  let added = '';
  $('use').addEventListener('click', () => {
    const c = cost(), m = $('f-msg');
    const line = t(
      `Paperwork costs us about ${usd(c.total)} a year (${c.people} ${c.people === 1 ? 'person' : 'people'}, ${num(c.hours)} hours).`,
      `El papeleo nos cuesta unos ${usd(c.total)} al año (${c.people} ${c.people === 1 ? 'persona' : 'personas'}, ${num(c.hours)} horas).`);
    m.value = added && m.value.includes(added) ? m.value.replace(added, line) : (m.value ? m.value + '\n' : '') + line + '\n';
    added = line;
    $('done').hidden = true;
    $('contact').scrollIntoView();
    $('f-name').focus({ preventScroll: true });
  });

  for (const a of document.querySelectorAll('[data-topic]'))
    a.addEventListener('click', () => { $('f-topic').value = a.dataset.topic; });

  // Contact form
  const form = $('lead'), done = $('done'), btn = $('go');
  const compose = d => [
    [t('Name', 'Nombre'), d.name], [t('Company', 'Empresa'), d.company], [t('Phone', 'Teléfono'), d.phone],
    [t('Email', 'Correo'), d.email], [t('Best time to call', 'Mejor hora para llamar'), d.time],
    [t('Topic', 'Tema'), d.topic && t('BSynch for larger crews', 'BSynch para cuadrillas grandes')],
    [t('Still on paper', 'Sigue en papel'), d.message]
  ].filter(x => x[1]).map(x => x.join(': ')).join('\n');
  const viaEmail = (d, failed) => {
    const text = compose(d), q = encodeURIComponent;
    const subject = t('Call request from ', 'Solicitud de llamada de ') + (d.company || d.name);
    $('a-mail').href = `mailto:${MAILBOX}?subject=${q(subject)}&body=${q(text)}`;
    $('a-gmail').href = `https://mail.google.com/mail/?view=cm&to=${q(MAILBOX)}&su=${q(subject)}&body=${q(text)}`;
    $('done-t').textContent = (failed ? t('We could not send it from here. ', 'No se pudo enviar desde aquí. ') : '') +
      t(`Not sent yet. Press send in your email. If it did not open, use one of these to write to ${MAILBOX}.`,
        `Todavía no se ha enviado. Presione enviar en su correo. Si no se abrió, use una de estas opciones para escribir a ${MAILBOX}.`);
    $('done-m').textContent = text;
    $('done-m').hidden = $('done-a').hidden = false;
    $('copy').textContent = t('Copy the message', 'Copiar el mensaje');
    done.hidden = false; done.focus();
    location.href = $('a-mail').href;
  };
  const mark = (id, msg) => {
    const f = $('f-' + id);
    $('e-' + id).textContent = msg;
    msg ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
  };
  const check = d => {
    const mailOk = /^\S+@\S+\.\S{2,}$/.test(d.email), none = !d.phone && !d.email;
    mark('name', d.name ? '' : t('Add your name.', 'Escriba su nombre.'));
    mark('phone', none ? t('Add a phone number or an email so we can reach you.', 'Escriba un teléfono o un correo para poder contactarle.')
      : d.phone && d.phone.replace(/\D/g, '').length < 10 ? t('Add the full number, with area code.', 'Escriba el número completo, con código de área.') : '');
    mark('email', d.email && !mailOk ? t('Check the email, like name@company.com.', 'Revise el correo, como nombre@empresa.com.') : '');
    return form.querySelector('[aria-invalid]');
  };
  const read = () => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  form.addEventListener('input', () => { done.hidden = true; if (form.querySelector('[aria-invalid]')) check(read()); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = read();
    if (d.website) return;
    done.hidden = true;
    const bad = check(d);
    if (bad) return bad.focus();
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = t('Sending', 'Enviando');
    // BSynch has no fields for the time and the topic, so they travel inside the message
    const message = [
      `${t('Best time to call', 'Mejor hora para llamar')}: ${d.time}`,
      d.topic && t('Topic: BSynch for larger crews', 'Tema: BSynch para cuadrillas grandes'),
      d.message
    ].filter(Boolean).join('\n');
    try {
      const r = await fetch(LEAD_ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ name: d.name, company: d.company, phone: d.phone, email: d.email, message, lang: es ? 'es' : 'en' })
      });
      const j = await r.json();
      if (!r.ok || !j.ok) throw 0;
      form.reset(); $('f-topic').value = '';
      $('done-t').textContent = t('We got your request. We will contact you to set the time.', 'Recibimos su solicitud. Le contactaremos para acordar la hora.');
      $('done-m').hidden = $('done-a').hidden = true;
      done.hidden = false; done.focus();
    } catch {
      viaEmail(d, true);
    }
    btn.disabled = false;
    btn.textContent = label;
  });
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('done-m').textContent); $('copy').textContent = t('Copied', 'Copiado'); }
    catch { getSelection().selectAllChildren($('done-m')); }
  });
}
