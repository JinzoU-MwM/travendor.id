import type { PublicCategoryRecord } from '@travendor/contracts';

export const seedCategories: PublicCategoryRecord[] = [
  {
    slug: 'transportasi',
    name: 'Transportasi',
    marker: '01',
    description: 'Bus pariwisata, shuttle premium, dan armada operasional untuk perjalanan grup, outing, maupun event perusahaan.',
    spotlight: 'Ideal untuk buyer yang membutuhkan kapasitas jelas, kesiapan armada, dan vendor dengan SLA respons cepat.'
  },
  {
    slug: 'hotel-venue',
    name: 'Hotel & Venue',
    marker: '02',
    description: 'Hotel, resort, ruang meeting, dan venue gathering yang siap menerima kebutuhan rombongan dan corporate trip.',
    spotlight: 'Mendukung sourcing akomodasi dan venue dengan fokus pada kelengkapan fasilitas grup dan meeting setup.'
  },
  {
    slug: 'teknologi',
    name: 'Teknologi',
    marker: '03',
    description: 'Sistem registrasi, tiket, audiovisual, check-in digital, dan kebutuhan teknologi untuk operasional wisata modern.',
    spotlight: 'Cocok untuk tim travel yang membutuhkan vendor teknologi dengan implementasi cepat dan dukungan lapangan.'
  },
  {
    slug: 'perlengkapan',
    name: 'Perlengkapan',
    marker: '04',
    description: 'Tenda, panggung, perlengkapan gathering, perlengkapan lapangan, hingga kebutuhan pendukung event dan tur.',
    spotlight: 'Memudahkan buyer menutup kebutuhan produksi tanpa mengelola terlalu banyak vendor terpisah.'
  },
  {
    slug: 'tour-guide',
    name: 'Tour Guide',
    marker: '05',
    description: 'Pemandu wisata lokal dengan pengalaman rute, bahasa, tema perjalanan, dan spesialisasi segmen tamu yang jelas.',
    spotlight: 'Relevan untuk biro perjalanan yang mencari guide kredibel untuk itinerary reguler maupun custom experience.'
  }
];

export const categories = seedCategories;

export const contentFallbacks = {
  'homepage.hero': {
    title: 'Marketplace vendor wisata yang membuat sourcing buyer lebih cepat dan tindak lanjut vendor lebih rapi.',
    summary: 'Travendor menghubungkan buyer travel dengan vendor terkurasi melalui katalog publik, inquiry yang terdokumentasi, dan workspace operasional lintas peran.'
  },
  'homepage.testimonials': {
    title: 'Dipakai sebagai satu konteks kerja antara buyer, vendor, dan admin.',
    summary: 'Setiap peran mendapat surface kerja yang sesuai tanpa kehilangan jejak vendor, inquiry, dan trust signal.'
  },
  'support.faq': {
    title: 'Pertanyaan yang paling sering muncul saat buyer dan vendor mulai menggunakan platform.',
    summary: 'Menjelaskan alur akses, inquiry, verifikasi, dan handoff komunikasi dalam satu tempat.'
  }
} as const;
