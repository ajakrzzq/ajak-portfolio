import { localize, type Lang } from '../data/site';

export type WeddingDetails = {
  names: string;
  date: string;
  venue: string;
  theme: string;
  guests: string;
  packageName: string;
  services: string[];
  budget: string;
  phone: string;
  email: string;
  notes: string;
  story?: string;
};

export function enquiryMessage(info: WeddingDetails, lang: Lang) {
  const t = localize(lang);
  const locale = lang === 'ms' ? 'ms-MY' : 'en-MY';
  // Wedding dates are calendar days. Never shift them to the browser's local time zone.
  const date = info.date
    ? new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(info.date + 'T00:00:00Z'))
    : t('To be decided', 'Belum ditetapkan');
  const text = [
    t(
      'Hello SWAN LAKE! We’d like to arrange a wedding consultation and request a personalised quotation.',
      'Salam SWAN LAKE! Kami ingin mengatur sesi konsultasi perkahwinan dan memohon sebut harga khas.',
    ),
    '',
    t('*Our celebration*', '*Majlis kami*'),
    t('Couple', 'Pasangan') + ': ' + info.names,
    t('Preferred date', 'Tarikh pilihan') + ': ' + date,
    t('Location or venue', 'Lokasi atau tempat') + ': ' + info.venue,
    t('Wedding type or theme', 'Jenis atau tema') + ': ' + info.theme,
    t('Estimated guests', 'Anggaran tetamu') + ': ' + Number(info.guests).toLocaleString(locale),
  ];
  if (info.story) text.push(t('Inspiration', 'Inspirasi') + ': ' + info.story);
  text.push(
    '',
    t('*Planning & styling*', '*Perancangan & gaya*'),
    t('Preferred package', 'Pakej pilihan') + ': ' + info.packageName,
    t('Required services', 'Khidmat diperlukan') + ':',
    ...info.services.map((name) => '• ' + name),
  );
  if (info.budget) {
    const amount = Number(info.budget.replace(/,/g, '')).toLocaleString(locale, { maximumFractionDigits: 2 });
    text.push(t('Estimated budget', 'Anggaran bajet') + ': RM ' + amount);
  }
  text.push(
    '',
    t('*Contact details*', '*Butiran hubungan*'),
    t('Phone', 'Telefon') + ': ' + info.phone,
    t('Email', 'E-mel') + ': ' + info.email,
  );
  if (info.notes)
    text.push(
      '',
      t('*Additional plans or requirements*', '*Perancangan atau keperluan tambahan*'),
      info.notes,
    );
  text.push('', t('Thank you!', 'Terima kasih!'));
  return text.join('\n');
}
export function whatsappURL(message: string, recipient = '') {
  const to = /^[1-9]\d{6,14}$/.test(recipient) ? recipient : '';
  return 'https://wa.me/' + to + '?text=' + encodeURIComponent(message);
}
