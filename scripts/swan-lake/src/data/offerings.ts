import { localize, type Lang, type Photo } from './site';

export function services(lang: Lang) {
  const t = localize(lang);
  return [
    {
      id: 'planning',
      photo: 'paper',
      focus: '50% 57%',
      name: t('Full wedding planning', 'Perancangan perkahwinan penuh'),
      short: t('Full wedding planning', 'Perancangan menyeluruh'),
      description: t(
        'We build a working budget, shortlist venues and bring the right people to your table. One lead planner keeps track of decisions, deposits and deadlines from our first conversation to your last dance.',
        'Kami merangka bajet, menyenarai pendek lokasi dan memilih pasukan yang serasi dengan anda. Seorang perancang utama memantau setiap keputusan, deposit dan tarikh akhir dari perbincangan pertama hingga majlis selesai.',
      ),
      scope: t(
        'Budget, planning calendar, supplier briefs and on-site direction',
        'Bajet, kalendar perancangan, taklimat pembekal dan pengurusan di lokasi',
      ),
    },
    {
      id: 'styling',
      photo: 'roses',
      focus: '50% 48%',
      name: t('Wedding styling and decoration', 'Penggayaan dan hiasan majlis'),
      short: t('Styling & decoration', 'Gaya & hiasan'),
      description: t(
        'A favourite flower, a piece of family silk or the colour of the evening sky can guide an entire room. We translate that first idea into a palette, floral arrangements, table settings and light.',
        'Bunga kegemaran, sutera pusaka atau warna langit senja boleh mengilhami seluruh ruang. Kami menerjemahkan ilham itu melalui pilihan warna, gubahan bunga, susunan meja dan pencahayaan.',
      ),
      scope: t(
        'Design direction, florals, tablescapes, installation and styling',
        'Konsep rekaan, bunga, hiasan meja, pemasangan dan penggayaan',
      ),
    },
    {
      id: 'coordination',
      photo: 'aisle',
      focus: '50% 64%',
      name: t('Wedding day coordination', 'Penyelarasan hari perkahwinan'),
      short: t('Wedding day coordination', 'Penyelarasan majlis'),
      description: t(
        'Already made your plans? We take over the final details, walk the space with your suppliers and cue every entrance. You and your families can sit together, eat while the food is warm and enjoy the speeches.',
        'Sudah membuat persiapan sendiri? Kami menyemak butiran akhir, meninjau lokasi bersama pembekal dan menyelaras setiap acara. Anda sekeluarga boleh duduk bersama, menjamu selera dan menikmati setiap ucapan.',
      ),
      scope: t(
        'Handover meeting, rehearsal, detailed timing and on-site coordination',
        'Sesi serah tugas, raptai, jadual terperinci dan penyelarasan di lokasi',
      ),
    },
    {
      id: 'photography',
      photo: 'ocean',
      focus: '80% 50%',
      name: t('Pre-wedding photography coordination', 'Penyelarasan fotografi praperkahwinan'),
      short: t('Pre-wedding photography', 'Fotografi praperkahwinan'),
      description: t(
        'We pair you with a photographer whose eye you love. Together we choose a place that means something to you, time the light and arrange travel, wardrobe changes and any location permits.',
        'Kami membantu memilih jurugambar yang gayanya menepati cita rasa anda. Bersama-sama kita tentukan tempat yang bermakna, masa terbaik untuk cahaya, perjalanan, pertukaran busana dan permit lokasi.',
      ),
      scope: t(
        'Photographer shortlist, location research and a shoot schedule',
        'Senarai jurugambar, tinjauan lokasi dan jadual penggambaran',
      ),
    },
    {
      id: 'venue',
      photo: 'grove',
      focus: '50% 52%',
      name: t('Venue selection', 'Pemilihan lokasi'),
      short: t('Venue selection', 'Pemilihan lokasi'),
      description: t(
        'We walk each space as a guest would, from the car park to the last seat at dinner. Alongside the view, we check accessibility, prayer spaces, menu options and a comfortable plan for rain.',
        'Kami meninjau ruang dari sudut tetamu, bermula di tempat letak kereta hingga ke meja jamuan. Selain pemandangan, kami menilai akses, ruang solat, pilihan menu dan pelan alternatif jika hujan.',
      ),
      scope: t(
        'Venue shortlist, site visits, layout review and quote comparison',
        'Senarai lokasi, lawatan tapak, semakan susun atur dan perbandingan sebut harga',
      ),
    },
    {
      id: 'traditions',
      photo: 'nikah',
      focus: '50% 38%',
      name: t('Traditional and cultural weddings', 'Perkahwinan tradisional dan adat'),
      short: t('Traditional & cultural weddings', 'Majlis tradisional & adat'),
      description: t(
        'Tell us which customs matter most to each family. From an akad nikah and bersanding to a tea ceremony or a Hindu wedding, we shape the order of events with you, your elders and your chosen celebrants.',
        'Kongsikan adat yang penting buat kedua-dua keluarga. Daripada akad nikah dan bersanding hingga upacara minum teh atau perkahwinan Hindu, kami menyusun atur cara bersama anda, keluarga dan pemimpin upacara.',
      ),
      scope: t(
        'Family consultations, ceremonial layouts and protocol coordination',
        'Perbincangan keluarga, susun atur upacara dan penyelarasan protokol',
      ),
    },
    {
      id: 'vendors',
      photo: 'atelier',
      focus: '51% 33%',
      name: t('Vendor management', 'Pengurusan pembekal'),
      short: t('Vendor management', 'Pengurusan pembekal'),
      description: t(
        'Florists, caterers, musicians and photographers each need a slightly different brief. We compare proposals, agree on arrival times and give every supplier one clear point of contact.',
        'Penggubah bunga, katerer, pemuzik dan jurugambar memerlukan taklimat yang berbeza. Kami membandingkan cadangan, menetapkan masa ketibaan dan menjadi penghubung utama bagi semua pembekal.',
      ),
      scope: t(
        'Supplier sourcing, proposals, briefing and delivery logistics',
        'Carian pembekal, cadangan, taklimat dan logistik penghantaran',
      ),
    },
    {
      id: 'destination',
      photo: 'coast',
      focus: '45% 55%',
      name: t('Intimate and destination celebrations', 'Majlis intim dan perkahwinan destinasi'),
      short: t('Intimate & destination weddings', 'Majlis intim & destinasi'),
      description: t(
        'A small table in George Town or a weekend by the sea in Langkawi calls for special care. We plan the journey for your guests, from their first welcome to a farewell breakfast.',
        'Meja kecil di George Town atau hujung minggu di tepi laut di Langkawi memerlukan perhatian istimewa. Kami merancang perjalanan tetamu, daripada sambutan ketibaan hingga sarapan perpisahan.',
      ),
      scope: t(
        'Stays, transport, welcome events and itineraries for guests',
        'Penginapan, pengangkutan, acara sambutan dan jadual tetamu',
      ),
    },
  ] satisfies {
    id: string;
    photo: Photo;
    focus: string;
    name: string;
    short: string;
    description: string;
    scope: string;
  }[];
}

export function packages(lang: Lang) {
  const t = localize(lang);
  return [
    {
      id: 'grace',
      name: 'The Grace',
      photo: 'stem',
      focus: '50% 55%',
      type: t('Intimate Celebrations', 'Majlis Intim'),
      description: t(
        'For couples who have chosen their venue and a few trusted suppliers. We bring the finishing touches together, style your table and guide the day.',
        'Untuk pasangan yang sudah memilih lokasi dan beberapa pembekal. Kami mengurus sentuhan akhir, menghias meja dan menyelaras perjalanan majlis.',
      ),
    },
    {
      id: 'swan',
      name: 'The Swan',
      photo: 'luncheon',
      focus: '50% 52%',
      type: t('Signature Celebrations', 'Majlis Istimewa'),
      description: t(
        'For couples who would like a planner by their side from the start. We find a venue, shape the design and coordinate your ceremony and reception.',
        'Untuk pasangan yang mahukan perancang sejak awal lagi. Kami mencari lokasi, mereka konsep serta menyelaras majlis pernikahan dan resepsi.',
      ),
    },
    {
      id: 'forever',
      name: 'The Forever',
      photo: 'candles',
      focus: '50% 52%',
      type: t('Bespoke Celebrations', 'Majlis Eksklusif'),
      description: t(
        'For multi-day celebrations, family traditions or a destination wedding. A dedicated team designs each gathering and plans how your guests will move between them.',
        'Untuk keraian beberapa hari, adat keluarga atau majlis destinasi. Pasukan khas mereka setiap acara dan mengatur perjalanan tetamu dari satu lokasi ke lokasi lain.',
      ),
    },
  ] as const;
}
export function comparison(lang: Lang) {
  const t = localize(lang);
  return [
    {
      label: t('Celebrations', 'Skop majlis'),
      values: [
        t('One intimate gathering', 'Satu majlis intim'),
        t('Ceremony & reception', 'Pernikahan & resepsi'),
        t('Multiple events or days', 'Beberapa acara atau hari'),
      ],
    },
    {
      label: t('Planning', 'Perancangan'),
      values: [
        t('Final preparations', 'Persiapan akhir'),
        t('Full planning & budget', 'Perancangan penuh & bajet'),
        t('Dedicated planning team', 'Pasukan perancang khas'),
      ],
    },
    {
      label: t('Venue', 'Lokasi'),
      values: [
        t('Your chosen space', 'Lokasi pilihan anda'),
        t('Shortlist & site visits', 'Senarai pilihan & lawatan'),
        t('Multiple sites & logistics', 'Pelbagai lokasi & logistik'),
      ],
    },
    {
      label: t('Design', 'Rekaan'),
      values: [
        t('Florals & table styling', 'Bunga & hiasan meja'),
        t('Full event styling', 'Penggayaan seluruh majlis'),
        t('Custom installations for each event', 'Hiasan khas setiap acara'),
      ],
    },
    {
      label: t('Suppliers', 'Pembekal'),
      values: [
        t('Liaison with booked suppliers', 'Urus pembekal sedia ada'),
        t('Sourcing & management', 'Carian & pengurusan'),
        t('Bespoke team for every event', 'Pasukan khas setiap acara'),
      ],
    },
    {
      label: t('Coordination', 'Penyelarasan'),
      values: [
        t('On the day', 'Pada hari majlis'),
        t('Rehearsal & wedding day', 'Raptai & hari majlis'),
        t('Throughout your itinerary', 'Sepanjang jadual anda'),
      ],
    },
    {
      label: t('Guest travel', 'Perjalanan tetamu'),
      values: [
        t('On request', 'Atas permintaan'),
        t('On request', 'Atas permintaan'),
        t('Stays & transfers coordinated', 'Urus penginapan & pengangkutan'),
      ],
    },
  ];
}
