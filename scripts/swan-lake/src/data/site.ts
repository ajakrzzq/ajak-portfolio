import images from './pictures.json' with { type: 'json' };

export const langs = ['en', 'ms'] as const;
export type Lang = (typeof langs)[number];
export type Photo = keyof typeof images;
export const txt = (en: string, ms: string) => ({ en, ms });
export const localize = (lang: Lang) => (en: string, ms: string) => (lang === 'ms' ? ms : en);
export const num = (n: number) => String(n).padStart(2, '0');

export const pages = {
  home: {
    slug: '',
    title: txt('Home', 'Utama'),
    desc: txt(
      'Discover SWAN LAKE, a Kuala Lumpur wedding planning and styling studio for garden ceremonies, family traditions and intimate celebrations across Malaysia.',
      'Kenali SWAN LAKE, studio perancang dan penggaya perkahwinan di Kuala Lumpur untuk majlis taman, adat keluarga dan keraian intim di seluruh Malaysia.',
    ),
  },
  about: {
    slug: 'our-story',
    title: txt('Our Story', 'Kisah Kami'),
    desc: txt(
      'Meet the ideas and people behind SWAN LAKE, a Malaysian wedding studio devoted to the small details that make a celebration yours.',
      'Kenali insan dan ilham di sebalik SWAN LAKE, studio perkahwinan Malaysia yang mengutamakan sentuhan peribadi dalam setiap majlis.',
    ),
  },
  services: {
    slug: 'services',
    title: txt('Services', 'Khidmat'),
    desc: txt(
      'Explore eight ways to work with our wedding planners, from venue selection and floral design to wedding day coordination.',
      'Terokai lapan khidmat perancangan kami, daripada pemilihan lokasi dan gubahan bunga hingga penyelarasan hari perkahwinan.',
    ),
  },
  packages: {
    slug: 'packages',
    title: txt('Packages', 'Pakej'),
    desc: txt(
      'Compare The Grace, The Swan and The Forever. Explore the scope of each wedding package and request a personalised quotation.',
      'Bandingkan skop pakej The Grace, The Swan dan The Forever. Mohon sebut harga khas untuk perkahwinan anda.',
    ),
  },
  stories: {
    slug: 'wedding-stories',
    title: txt('Wedding Stories', 'Kisah Cinta'),
    desc: txt(
      'Browse six wedding photo stories from lakeside gardens and hotel ballrooms to a traditional Malay nikah and a seaside portrait session.',
      'Selami enam kisah perkahwinan bergambar, daripada taman di tepi tasik dan dewan hotel hingga majlis akad nikah dan sesi potret di pantai.',
    ),
  },
  venues: {
    slug: 'venue-and-decor',
    title: txt('Venue & Décor', 'Lokasi & Hiasan'),
    desc: txt(
      'Find inspiration for a Malaysian wedding venue, from a garden by the water to a candlelit dinner or a traditional pelamin.',
      'Cari ilham untuk lokasi dan hiasan majlis anda, daripada taman di tepi tasik hingga jamuan bertemankan lilin atau pelamin tradisional.',
    ),
  },
  contact: {
    slug: 'contact',
    title: txt('Contact', 'Hubungi'),
    desc: txt(
      'Tell SWAN LAKE about your plans, choose wedding services and prepare a personal consultation request to share via WhatsApp.',
      'Kongsikan rancangan perkahwinan anda dengan SWAN LAKE, pilih khidmat dan sediakan pertanyaan peribadi melalui WhatsApp.',
    ),
  },
};

export type Page = keyof typeof pages;
export const pageKeys = Object.keys(pages) as Page[];
export const route = (lang: Lang, page: Page) =>
  (lang === 'ms' ? 'ms/' : '') + (pages[page].slug ? pages[page].slug + '/' : '');
export const asset = (path: string) => import.meta.env.BASE_URL + path;
export const href = (lang: Lang, page: Page, tail = '') => asset(route(lang, page)) + tail;
export function photoInfo(name: Photo) {
  const { width, height, variants } = images[name];
  const src = asset('images/' + name + '-');
  return {
    width,
    height,
    src: src + width + '.webp',
    srcset: variants.map((w) => src + w + '.webp ' + w + 'w').join(', '),
  };
}
