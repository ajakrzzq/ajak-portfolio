import { localize, type Lang, type Photo } from './site';

export function stories(lang: Lang) {
  const t = localize(lang);
  const frame = (id: Photo, en: string, ms: string) => ({ id, caption: t(en, ms) });
  return [
    {
      slug: 'isabelle-and-jian',
      category: 'garden',
      names: 'Isabelle & Jian',
      place: 'Kuala Lumpur',
      title: t('Garden wedding', 'Majlis taman'),
      filter: t('Garden', 'Taman'),
      focus: '80% 28%',
      note: t(
        'Their favourite Sunday walk became the setting for their vows. A late lunch under the trees left just enough time for a quiet moment by the lake.',
        'Tempat mereka berjalan pada hari Ahad menjadi pilihan untuk melafazkan janji. Selepas makan tengah hari di bawah pepohon, mereka meluangkan masa berdua di tepi tasik.',
      ),
      frames: [
        frame(
          'lake',
          'A moment together in the last light by the lake.',
          'Detik berdua dalam sinar petang di tepi tasik.',
        ),
        frame('grove', 'The garden before the guests arrived.', 'Suasana taman sebelum tetamu tiba.'),
        frame(
          'bouquet',
          'A single variety of flower, gathered close.',
          'Sejenis bunga putih dalam genggaman pengantin.',
        ),
        frame('aisle', 'Vows beneath a canopy of palms.', 'Lafaz janji di bawah rimbunan palma.'),
        frame(
          'luncheon',
          'A long lunch surrounded by greenery and white blooms.',
          'Jamuan dikelilingi dedaunan dan bunga putih.',
        ),
      ],
    },
    {
      slug: 'nadia-and-irfan',
      category: 'malay',
      names: 'Nadia & Irfan',
      place: 'Shah Alam',
      title: t('Traditional Malay wedding', 'Perkahwinan Melayu tradisional'),
      filter: t('Traditional Malay', 'Adat Melayu'),
      focus: '50% 35%',
      note: t(
        'Nadia chose ivory for the nikah, just as her mother had. Sage drapery framed the pelamin, and the first row was kept for the grandparents who brought the two families together.',
        'Nadia memilih warna gading untuk akad nikah, sama seperti ibunya dahulu. Kain hijau lembut menghiasi pelamin. Barisan hadapan dikhaskan buat datuk dan nenek yang mempertemukan kedua-dua keluarga.',
      ),
      frames: [
        frame('nikah', 'An embrace just after the akad nikah.', 'Detik mesra sejurus selepas akad nikah.'),
        frame(
          'blossoms',
          'The nikah table set with small clusters of flowers.',
          'Meja akad nikah dihiasi kuntuman bunga halus.',
        ),
        frame(
          'signing',
          'A quiet signature, witnessed by family.',
          'Menurunkan tandatangan disaksikan keluarga.',
        ),
        frame(
          'pelamin',
          'A traditional pelamin in sage and ivory.',
          'Pelamin tradisional dalam rona hijau lembut dan gading.',
        ),
        frame(
          'supper',
          'Gathering for the wedding feast.',
          'Ruang untuk jamuan meraikan kedua-dua keluarga.',
        ),
      ],
    },
    {
      slug: 'claire-and-ethan',
      category: 'ballroom',
      names: 'Claire & Ethan',
      place: 'Kuala Lumpur',
      title: t('Ballroom wedding', 'Majlis di dewan hotel'),
      filter: t('Ballroom', 'Dewan hotel'),
      focus: '50% 27%',
      note: t(
        'They met at a dance class. For their wedding, we left the centre of the ballroom open and moved the flowers overhead. The floor filled up before dessert.',
        'Mereka bertemu di kelas tarian. Kami mengosongkan ruang tengah dewan dan menggantung hiasan bunga di atas. Sebelum pencuci mulut tiba, lantai tari sudah penuh.',
      ),
      frames: [
        frame('toast', 'The newlyweds open the evening together.', 'Pengantin membuka tirai malam bersama.'),
        frame(
          'ballroom',
          'A ballroom of mirrored doors and crystal.',
          'Dewan dengan pintu bercermin dan candelier kristal.',
        ),
        frame('vows', 'An exchange of rings before the banquet.', 'Acara menyarung cincin sebelum jamuan.'),
        frame(
          'chandeliers',
          'Candlelight beneath a ceiling of flowers.',
          'Cahaya lilin di bawah rimbunan bunga.',
        ),
        frame('dance', 'One more song on the dance floor.', 'Satu lagi lagu di lantai tari.'),
      ],
    },
    {
      slug: 'meera-and-arjun',
      category: 'intimate',
      names: 'Meera & Arjun',
      place: 'George Town, Penang',
      title: t('Intimate wedding', 'Majlis intim'),
      filter: t('Intimate', 'Intim'),
      focus: '48% 50%',
      note: t(
        'Meera and Arjun wanted to hear every conversation. A morning ceremony with jasmine garlands gave way to dinner at one long table, with handwritten notes at every place.',
        'Meera dan Arjun mahu berbual dengan setiap tetamu. Upacara pagi dengan kalungan melur diikuti jamuan semeja dengan nota tulisan tangan untuk setiap insan tersayang.',
      ),
      frames: [
        frame(
          'jasmine',
          'Jasmine garlands and a moment of stillness.',
          'Kalungan melur dalam detik penuh ketenangan.',
        ),
        frame('courtyard', 'Arches framing a courtyard table.', 'Lengkungan di sisi meja halaman.'),
        frame(
          'ritual',
          'Hands joined during the family ceremony.',
          'Tangan disatukan dalam upacara keluarga.',
        ),
        frame(
          'peonies',
          'Reds and pinks borrowed from the bridal silk.',
          'Merah dan merah jambu diilhamkan daripada sutera pengantin.',
        ),
        frame(
          'dinner',
          'A private dinner lit by warm pools of light.',
          'Makan malam peribadi dalam suasana cahaya hangat.',
        ),
      ],
    },
    {
      slug: 'maya-and-kenji',
      category: 'pre-wedding',
      names: 'Maya & Kenji',
      place: 'Langkawi, Kedah',
      title: t('Pre-wedding photoshoot', 'Sesi foto praperkahwinan'),
      filter: t('Pre-wedding', 'Praperkahwinan'),
      focus: '81% 50%',
      note: t(
        'The two of them came back to the coast where they got engaged. We planned their portraits for a quiet stretch of low tide and returned for the wedding a few months later.',
        'Mereka kembali ke pantai tempat mereka bertunang. Sesi potret dirancang ketika air surut dan kami kembali beberapa bulan kemudian untuk hari perkahwinan mereka.',
      ),
      frames: [
        frame(
          'ocean',
          'A pre-wedding portrait, between waves.',
          'Potret praperkahwinan di celah deru ombak.',
        ),
        frame(
          'rocks',
          'The rocky shore chosen for the morning shoot.',
          'Persisiran berbatu untuk sesi foto pagi.',
        ),
        frame('coast', 'An open floral arch on the sand.', 'Gerbang bunga di atas pasir.'),
        frame(
          'canopy',
          'A return to the sea for the ceremony.',
          'Kembali ke tepi laut untuk upacara perkahwinan.',
        ),
        frame('table', 'An evening table beneath the lights.', 'Meja jamuan malam di bawah untaian lampu.'),
      ],
    },
    {
      slug: 'li-wen-and-marcus',
      category: 'reception',
      names: 'Li Wen & Marcus',
      place: 'Ipoh, Perak',
      title: t('Reception celebration', 'Majlis resepsi'),
      filter: t('Reception', 'Resepsi'),
      focus: '65% 44%',
      note: t(
        'Crimson thread ran from the embroidery on Li Wen’s dress to the flowers at dinner. The morning tea ceremony gave both families time together before the doors opened for a lively banquet.',
        'Benang merah pada sulaman busana Li Wen mengilhami bunga di meja jamuan. Upacara minum teh pada waktu pagi memberi kedua-dua keluarga masa bersama sebelum jamuan meriah bermula.',
      ),
      frames: [
        frame(
          'letters',
          'A playful portrait among the red packets.',
          'Potret ceria di celah taburan angpau.',
        ),
        frame(
          'silk',
          'Gold embroidery laid out for the morning.',
          'Sulaman emas disediakan untuk upacara pagi.',
        ),
        frame(
          'double-happiness',
          'A family embrace at the tea ceremony.',
          'Pelukan keluarga ketika upacara minum teh.',
        ),
        frame(
          'tea',
          'The double happiness symbol at the entrance.',
          'Lambang kebahagiaan berganda di pintu masuk.',
        ),
        frame(
          'banquet',
          'Round tables set for a family banquet.',
          'Meja bulat tersedia untuk jamuan keluarga.',
        ),
      ],
    },
  ];
}
