import { localize, type Lang } from '../data/site';
import { enquiryMessage, whatsappURL } from './message';

const contactForm = document.querySelector<HTMLFormElement>('#wedding-form');
if (contactForm) enableEnquiry(contactForm);

function enableEnquiry(form: HTMLFormElement) {
  const lang = form.dataset.languageForm as Lang;
  const t = localize(lang);
  const steps = [...form.querySelectorAll<HTMLElement>('.enquiry-step')];
  const tracker = [...form.querySelectorAll<HTMLButtonElement>('[data-to]')];
  const nameField = form.querySelector<HTMLInputElement>('#names')!;
  const dateField = form.querySelector<HTMLInputElement>('#date')!;
  const flex = form.querySelector<HTMLInputElement>('#flexible')!;
  const guests = form.querySelector<HTMLInputElement>('#guests')!;
  const venue = form.querySelector<HTMLInputElement>('#venue')!;
  const theme = form.querySelector<HTMLInputElement>('#theme')!;
  const themes = [...form.querySelectorAll<HTMLOptionElement>('#theme-options option')];
  const pkg = form.querySelector<HTMLSelectElement>('#package')!;
  const services = [...form.querySelectorAll<HTMLInputElement>('input[name="service"]')];
  const budget = form.querySelector<HTMLInputElement>('#budget')!;
  const phone = form.querySelector<HTMLInputElement>('#phone')!;
  const email = form.querySelector<HTMLInputElement>('#email')!;
  const notes = form.querySelector<HTMLTextAreaElement>('#notes')!;
  const message = form.querySelector<HTMLTextAreaElement>('#message')!;
  const context = form.querySelector<HTMLElement>('.form-context')!;
  const live = form.querySelector<HTMLElement>('.form-status')!;
  const errors = form.querySelector<HTMLElement>('.error-status')!;
  const resetMessage = form.querySelector<HTMLButtonElement>('.refresh-message')!;
  const copy = form.querySelector<HTMLButtonElement>('.copy-message')!;
  let lastGenerated = '';
  let step = 0;

  function today() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'Asia/Kuala_Lumpur',
    }).formatToParts(new Date());
    return ['year', 'month', 'day'].map((unit) => parts.find((p) => p.type === unit)?.value).join('-');
  }
  dateField.min = today();

  // Read only known package, story and service identifiers from the public URL.
  const params = new URLSearchParams(location.search);
  const service = services.find((s) => s.value === params.get('service'));
  const choice = [...pkg.options].find((o) => o.value === params.get('package') && o.value);
  const story = [...document.querySelectorAll<HTMLElement>('[data-slug]')].find(
    (s) => s.dataset.slug === params.get('story'),
  );
  const chosenTheme = themes.find(
    (th) => th.dataset.theme === (story ? story.dataset.category + '-style' : params.get('setting')),
  );
  let inspiration = story?.dataset.names;
  if (service) service.checked = true;
  if (choice) pkg.value = choice.value;
  if (chosenTheme) theme.value = chosenTheme.value;
  const chosen = choice?.textContent || service?.dataset.label || inspiration || chosenTheme?.value;
  function removePreset() {
    if (pkg.value === choice?.value) pkg.value = '';
    if (service) service.checked = false;
    if (theme.value === chosenTheme?.value) theme.value = '';
    inspiration = undefined;
    context.hidden = true;
    history.replaceState(null, '', location.pathname);
    dispatchEvent(new Event('swan:route'));
  }
  if (chosen) {
    context.querySelector('span')!.textContent =
      (inspiration ? t('Inspired by ', 'Inspirasi daripada ') : t('Selected · ', 'Pilihan · ')) + chosen;
    context.querySelector('button')!.addEventListener('click', removePreset);
  }

  function report(input: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, error: string) {
    const group = input.name === 'service';
    const key = group ? 'service' : input.id;
    const errorEl = form.querySelector('#' + key + '-error');
    if (!errorEl) return;
    errorEl.textContent = error;
    const targets = group ? [form.querySelector('fieldset')!, services[0]] : [input];
    for (const target of targets) {
      if (error) target.setAttribute('aria-invalid', 'true');
      else target.removeAttribute('aria-invalid');
    }
  }
  function validate(index: number) {
    const issues: { element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement; reason: string }[] =
      [];
    const check = (element: (typeof issues)[number]['element'], valid: boolean, reason: string) => {
      report(element, valid ? '' : reason);
      if (!valid) issues.push({ element, reason });
    };
    if (index === 0) {
      check(
        nameField,
        nameField.value.trim().length > 1,
        t('Please enter your names.', 'Sila masukkan nama anda berdua.'),
      );
      check(
        dateField,
        flex.checked || (!!dateField.value && dateField.validity.valid && dateField.value >= today()),
        t(
          'Choose today or a later date, or select the undecided option.',
          'Pilih hari ini atau tarikh akan datang, atau tandakan tarikh belum ditetapkan.',
        ),
      );
      check(
        guests,
        guests.validity.valid && Number.isSafeInteger(guests.valueAsNumber) && guests.valueAsNumber > 0,
        t(
          'Enter an estimated whole number of guests.',
          'Masukkan anggaran jumlah tetamu dalam nombor bulat.',
        ),
      );
      check(
        venue,
        !!venue.value.trim(),
        t('Tell us a location or enter “Still exploring”.', 'Nyatakan lokasi atau masukkan “Masih mencari”.'),
      );
      check(
        theme,
        !!theme.value.trim(),
        t('Choose a theme or enter your idea.', 'Pilih tema atau nyatakan idea anda.'),
      );
    }
    if (index === 1) {
      check(
        pkg,
        !!pkg.value,
        t('Select a package or ask us to help you choose.', 'Pilih pakej atau minta bantuan kami memilih.'),
      );
      check(
        services[0],
        services.some((s) => s.checked),
        t('Choose a service or ask for guidance.', 'Pilih khidmat atau minta panduan.'),
      );
      const amount = budget.value.trim();
      check(
        budget,
        !amount ||
          (/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(amount) &&
            Number(amount.replace(/,/g, '')) > 0 &&
            Number(amount.replace(/,/g, '')) < Number.MAX_SAFE_INTEGER),
        t(
          'Enter a positive amount in RM or leave this blank.',
          'Masukkan jumlah positif dalam RM atau kosongkan ruangan ini.',
        ),
      );
    }
    if (index === 2) {
      const digits = phone.value.replace(/\D/g, '');
      check(
        phone,
        /^\+?[\d\s().-]+$/.test(phone.value.trim()) && digits.length >= 7 && digits.length <= 15,
        t('Enter a phone number with 7 to 15 digits.', 'Masukkan nombor telefon dengan 7 hingga 15 digit.'),
      );
      check(
        email,
        email.validity.valid && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim()),
        t('Please enter a valid email address.', 'Sila masukkan alamat e-mel yang sah.'),
      );
    }
    if (index === 3)
      check(
        message,
        !!message.value.trim(),
        t('Enter a message or restore the generated text.', 'Masukkan mesej atau pulihkan teks asal.'),
      );
    if (issues.length) {
      if (step !== index) go(index, false);
      errors.textContent = issues.map((i) => i.reason).join(' ');
      issues[0].element.focus({ preventScroll: true });
      issues[0].element.scrollIntoView({ block: 'center', behavior: 'instant' });
      return false;
    }
    errors.textContent = '';
    return true;
  }

  function generate() {
    return enquiryMessage(
      {
        names: nameField.value.trim(),
        date: flex.checked ? '' : dateField.value,
        venue: venue.value.trim(),
        theme: theme.value.trim(),
        guests: guests.value,
        packageName: pkg.selectedOptions[0]?.textContent || '',
        services: services.filter((s) => s.checked).map((s) => s.dataset.label!),
        budget: budget.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        notes: notes.value.trim(),
        story: inspiration,
      },
      lang,
    );
  }
  function updateEditedState() {
    resetMessage.hidden = lastGenerated === message.value;
    live.textContent = '';
    report(message, '');
  }
  function go(n: number, focus = true) {
    step = n;
    if (n === 3) {
      const fresh = generate();
      if (fresh !== lastGenerated) message.value = fresh;
      lastGenerated = fresh;
      updateEditedState();
      message.scrollTop = 0;
    }
    context.hidden = !(step === 0 && chosen && location.search);
    steps.forEach((section, i) => (section.hidden = step !== i));
    tracker.forEach((b, i) => {
      b.disabled = i > step;
      b.classList.toggle('done', i < step);
      if (i === step) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    if (focus) {
      steps[step].querySelector('h2')!.focus({ preventScroll: true });
      const wrapper = document.querySelector<HTMLElement>('#enquiry')!;
      const y = wrapper.getBoundingClientRect().top;
      const headerHeight = document.querySelector('#header')!.getBoundingClientRect().height;
      if (y < headerHeight || y > headerHeight + 50)
        wrapper.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  function handleFlexible() {
    dateField.disabled = flex.checked;
    dateField.required = !flex.checked;
    report(dateField, '');
  }
  const updateCounter = () => {
    form.querySelector('.note-count span')!.textContent = String(notes.value.length);
  };
  flex.addEventListener('change', handleFlexible);
  notes.addEventListener('input', updateCounter);
  message.addEventListener('input', updateEditedState);
  resetMessage.addEventListener('click', () => {
    message.value = lastGenerated;
    updateEditedState();
    message.focus();
  });
  services.forEach((s) =>
    s.addEventListener('change', () => {
      if (s.checked)
        for (const other of services)
          if (other !== s && (other.value === 'unsure' || s.value === 'unsure')) other.checked = false;
      report(services[0], '');
    }),
  );
  form.addEventListener('input', (event) => {
    const el = event.target;
    if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) report(el, '');
  });
  form
    .querySelectorAll<HTMLButtonElement>('[data-back]')
    .forEach((b) => b.addEventListener('click', () => go(step - 1)));
  tracker.forEach((b, i) =>
    b.addEventListener('click', () => {
      if (i < step) go(i);
    }),
  );
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validate(step)) return;
    if (step < 3) {
      go(step + 1);
      return;
    }
    // This is the only action that opens WhatsApp. It never sends the message.
    const url = whatsappURL(message.value.trim(), form.dataset.whatsapp);
    window.open(url, '_blank', 'noopener,noreferrer');
    live.textContent = t(
      'If WhatsApp didn’t open, copy the message above and paste it into your chat.',
      'Jika WhatsApp tidak dibuka, salin mesej di atas dan tampal dalam perbualan anda.',
    );
  });
  copy.addEventListener('click', async () => {
    if (!validate(3)) return;
    try {
      await navigator.clipboard.writeText(message.value);
      live.textContent = t('Message copied.', 'Mesej telah disalin.');
    } catch {
      message.focus();
      message.select();
      live.textContent = t(
        'Message selected. Use Copy on your device.',
        'Mesej dipilih. Gunakan fungsi Salin pada peranti anda.',
      );
    }
  });

  // Carry a draft across a language change once, in the same tab, without putting personal data in a URL.
  const cacheKey = 'swan-lake:language-switch';
  const draftFields = [nameField, dateField, venue, theme, guests, pkg, budget, phone, email, notes];
  document.querySelectorAll<HTMLAnchorElement>('[data-language]').forEach((link) =>
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.dataset.language === lang) {
        event.preventDefault();
        return;
      }
      try {
        sessionStorage.setItem(
          cacheKey,
          JSON.stringify({
            lang: link.dataset.language,
            time: Date.now(),
            step,
            query: location.search,
            data: Object.fromEntries(draftFields.map((field) => [field.id, field.value])),
            flexible: flex.checked,
            services: services.filter((s) => s.checked).map((s) => s.value),
            theme: themes.find((th) => th.value === theme.value)?.dataset.theme,
            edited: step === 3 && message.value !== lastGenerated ? message.value : undefined,
          }),
        );
      } catch {
        /* Browser storage may be disabled. The switch still works. */
      }
    }),
  );
  let customMessage: string | undefined;
  try {
    const saved = sessionStorage.getItem(cacheKey);
    sessionStorage.removeItem(cacheKey);
    if (saved) {
      const draft = JSON.parse(saved);
      if (draft.lang === lang && draft.query === location.search && Date.now() - draft.time < 120000) {
        for (const el of draftFields) if (typeof draft.data[el.id] === 'string') el.value = draft.data[el.id];
        const translated = themes.find((th) => th.dataset.theme === draft.theme);
        if (translated) theme.value = translated.value;
        flex.checked = !!draft.flexible;
        services.forEach((s) => (s.checked = draft.services.includes(s.value)));
        if (Number.isInteger(draft.step) && draft.step >= 0 && draft.step <= 3) step = draft.step;
        if (typeof draft.edited === 'string') customMessage = draft.edited;
      }
    }
  } catch {
    /* A malformed draft is ignored. */
  }
  handleFlexible();
  updateCounter();
  go(step, step > 0);
  if (customMessage !== undefined) {
    message.value = customMessage;
    updateEditedState();
  }
}
