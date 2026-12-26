import { localize, type Lang, type Photo } from './site';

export function settings(lang: Lang) {
  const t = localize(lang);
  return [
    {
      id: 'garden',
      photo: 'meadow',
      detail: 'grove',
      focus: '50% 47%',
      name: t('Gardens & lakesides', 'Taman & tepi tasik'),
      mood: t('Garden and lakeside ceremonies', 'Majlis taman dan tepi tasik'),
      caption: t('A garden canopy, open to the water.', 'Kanopi taman menghadap ke air.'),
      text: t(
        'We follow the shade as it moves across the lawn. A sheltered aisle, low flowers and an open view of the water keep the ceremony close to nature, with a rain plan just a few steps away.',
        'Kami mengikut pergerakan teduh di taman. Laluan berbumbung, gubahan bunga rendah dan pemandangan air mendekatkan majlis kepada alam, dengan ruang alternatif berhampiran jika hujan.',
      ),
    },
    {
      id: 'ballroom',
      photo: 'ballroom',
      detail: 'chandeliers',
      focus: '55% 46%',
      name: t('Under the chandeliers', 'Di bawah candelier'),
      mood: t('Luxury hotel ballrooms', 'Dewan hotel mewah'),
      caption: t(
        'Candlelight reflected in crystal and polished wood.',
        'Pantulan cahaya lilin pada kristal dan lantai kayu.',
      ),
      text: t(
        'In a grand room, we begin at eye level. Tables sit close enough for conversation, the entrance has a clear sightline and the lighting softens as dinner gives way to dancing.',
        'Di dewan besar, kami bermula dengan pandangan tetamu. Jarak meja memudahkan perbualan, laluan masuk jelas kelihatan dan pencahayaan dilembutkan apabila acara tari bermula.',
      ),
    },
    {
      id: 'floral',
      photo: 'bouquet',
      detail: 'linen',
      focus: '50% 44%',
      name: t('A single bloom', 'Sekuntum bunga'),
      mood: t('Minimalist florals', 'Gubahan bunga minimalis'),
      caption: t('One flower repeated, with room to breathe.', 'Satu jenis bunga, disusun ringkas.'),
      text: t(
        'A small palette draws attention to texture. A single flower in abundance, folded linen and clear glass let the natural colours of a room come through.',
        'Pilihan warna terhad menonjolkan tekstur. Sejenis bunga dalam jumlah yang banyak, lipatan linen dan kaca jernih menyerlahkan warna semula jadi ruang.',
      ),
    },
    {
      id: 'pelamin',
      photo: 'pelamin',
      detail: 'blossoms',
      focus: '50% 53%',
      name: t('The pelamin', 'Seri pelamin'),
      mood: t('Traditional pelamin arrangements', 'Pelamin tradisional'),
      caption: t(
        'Soft drapery and fresh flowers framing the dais.',
        'Kain lembut dan bunga segar membingkai pelamin.',
      ),
      text: t(
        'From the height of the dais to the space for a family photograph, every choice starts with the way you celebrate. Draped fabrics and fresh flowers frame the bersanding ceremony.',
        'Daripada ketinggian pelamin hingga ruang untuk foto keluarga, setiap pilihan bermula dengan adat anda. Kain beralun dan bunga segar menyerikan majlis bersanding.',
      ),
    },
    {
      id: 'evening',
      photo: 'evening',
      detail: 'candlelight',
      focus: '50% 45%',
      name: t('After the sun sets', 'Menjelang senja'),
      mood: t('Outdoor evening receptions', 'Resepsi malam terbuka'),
      caption: t(
        'One long table from golden hour to nightfall.',
        'Satu meja panjang dari senja hingga malam.',
      ),
      text: t(
        'We set the table while the sun is still on the lawn. As the trees turn to silhouettes, candlelight and small pools of light along the paths guide guests from dinner to the dance floor.',
        'Meja disediakan ketika cahaya petang masih menyinari taman. Apabila malam menjelma, nyalaan lilin dan lampu di laluan memandu tetamu dari meja jamuan ke lantai tari.',
      ),
    },
    {
      id: 'indoor',
      photo: 'dinner',
      detail: 'accord',
      focus: '50% 45%',
      name: t('A private table', 'Jamuan peribadi'),
      mood: t('Intimate indoor celebrations', 'Majlis intim di ruang tertutup'),
      caption: t('A small room, set for the people closest to you.', 'Ruang kecil untuk insan paling rapat.'),
      text: t(
        'A heritage dining room or a private salon can feel like home for an evening. We keep the flowers low, leave space for shared dishes and set a handwritten note at each seat.',
        'Ruang makan bersejarah atau ruang peribadi boleh terasa seperti di rumah sendiri. Kami memilih gubahan rendah, menyediakan tempat untuk juadah bersama dan meletakkan nota tulisan tangan di setiap tempat duduk.',
      ),
    },
  ] satisfies {
    id: string;
    photo: Photo;
    detail: Photo;
    focus: string;
    name: string;
    mood: string;
    caption: string;
    text: string;
  }[];
}
