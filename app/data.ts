export type Category = {
  slug: string;
  name: string;
  marker: string;
  description: string;
  spotlight: string;
};

export type Review = {
  author: string;
  company: string;
  rating: number;
  comment: string;
};

export type ChatMessage = {
  sender: "buyer" | "vendor";
  time: string;
  content: string;
};

export type Vendor = {
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  city: string;
  province: string;
  waNumber: string;
  verified: boolean;
  premium: boolean;
  rating: number;
  reviewCount: number;
  responseTime: string;
  startingPrice: number;
  capacity: string;
  summary: string;
  description: string;
  highlights: string[];
  services: string[];
  gallery: { label: string; tone: string }[];
  reviews: Review[];
  recentChat: ChatMessage[];
};

export const categories: Category[] = [
  {
    slug: "transportasi",
    name: "Transportasi",
    marker: "01",
    description: "Bus pariwisata, shuttle premium, dan armada event yang siap dikurasi.",
    spotlight: "Cocok untuk perjalanan rombongan, outing, dan MICE lintas kota.",
  },
  {
    slug: "hotel-venue",
    name: "Hotel & Venue",
    marker: "02",
    description: "Hotel, resort, ruang meeting, hingga venue outing untuk grup besar.",
    spotlight: "Fokus pada properti yang punya kesiapan grup, meeting, dan banquet.",
  },
  {
    slug: "teknologi",
    name: "Teknologi",
    marker: "03",
    description: "Sistem tiket, check-in digital, audiovisual, dan operasional tur modern.",
    spotlight: "Mendukung travel company yang perlu alur registrasi dan event lebih rapi.",
  },
  {
    slug: "perlengkapan",
    name: "Perlengkapan",
    marker: "04",
    description: "Tenda, panggung, perlengkapan gathering, hingga peralatan lapangan.",
    spotlight: "Menutup kebutuhan produksi lapangan tanpa sourcing vendor tambahan.",
  },
  {
    slug: "tour-guide",
    name: "Tour Guide",
    marker: "05",
    description: "Pemandu lokal berpengalaman dengan bahasa, tema tur, dan lisensi jelas.",
    spotlight: "Membantu buyer menemukan guide yang relevan untuk segmen tamu berbeda.",
  },
];

export const vendors: Vendor[] = [
  {
    slug: "bali-trans-nusa",
    name: "Bali Trans Nusa",
    categorySlug: "transportasi",
    categoryName: "Transportasi",
    city: "Denpasar",
    province: "Bali",
    waNumber: "628113330001",
    verified: true,
    premium: true,
    rating: 4.9,
    reviewCount: 38,
    responseTime: "< 10 menit",
    startingPrice: 1800000,
    capacity: "12-59 seat",
    summary: "Fleet pariwisata 12-59 seat dengan SLA respons cepat untuk rombongan korporat.",
    description:
      "Operator transportasi untuk grup wisata, incentive trip, dan perjalanan perusahaan dengan armada hi-deck, medium bus, serta shuttle premium.",
    highlights: [
      "Driver berpengalaman untuk rute wisata dan corporate event.",
      "Dokumen kendaraan dan jadwal perawatan diperiksa saat verifikasi admin.",
      "Tersedia koordinasi trip sheet, point of contact lapangan, dan support 24/7.",
    ],
    services: ["Hi-deck bus", "Medium bus", "Airport transfer", "Event shuttle", "City tour"],
    gallery: [
      { label: "Armada hi-deck", tone: "sunset" },
      { label: "Interior premium", tone: "cocoa" },
      { label: "Support crew", tone: "sage" },
    ],
    reviews: [
      {
        author: "Rani Setiawan",
        company: "Pionir Trip Nusantara",
        rating: 5,
        comment: "Respons cepat, unit bersih, dan koordinasi driver sangat membantu saat itinerary berubah mendadak.",
      },
      {
        author: "Imam Cakra",
        company: "Kelana MICE",
        rating: 5,
        comment: "Estimasi harga transparan dari awal dan update posisi armada rapi sampai peserta pulang.",
      },
    ],
    recentChat: [
      {
        sender: "buyer",
        time: "09.10 WIB",
        content: "Butuh 3 hi-deck untuk outing kantor 14 Mei, titik jemput Jakarta dan bandara.",
      },
      {
        sender: "vendor",
        time: "09.14 WIB",
        content: "Siap, kami bisa kirim draft penawaran dan opsi layout kursi dalam 15 menit.",
      },
      {
        sender: "buyer",
        time: "09.18 WIB",
        content: "Tolong sertakan opsi branding seat headrest dan kebutuhan bagasi peserta.",
      },
    ],
  },
  {
    slug: "laras-ubud-retreat",
    name: "Laras Ubud Retreat",
    categorySlug: "hotel-venue",
    categoryName: "Hotel & Venue",
    city: "Ubud",
    province: "Bali",
    waNumber: "628113330002",
    verified: true,
    premium: true,
    rating: 4.8,
    reviewCount: 24,
    responseTime: "< 30 menit",
    startingPrice: 780000,
    capacity: "180 pax",
    summary: "Resort untuk incentive trip dengan paket meeting, wellness, dan aktivitas budaya.",
    description:
      "Properti retreat untuk buyer yang memerlukan kamar grup, ruang meeting, serta pengalaman lokal yang tetap rapi untuk klien perusahaan.",
    highlights: [
      "Ballroom, breakout room, dan paket F&B group rate.",
      "Tim sales terbiasa menangani corporate trip dan perjalanan insentif.",
      "Foto kamar, meeting room, dan legalitas usaha telah dicek manual oleh admin.",
    ],
    services: ["Room block", "Meeting package", "Gala dinner", "Wellness session", "Cultural dinner"],
    gallery: [
      { label: "Pool and retreat lawn", tone: "sage" },
      { label: "Meeting pavilion", tone: "stone" },
      { label: "Guest suite", tone: "amber" },
    ],
    reviews: [
      {
        author: "Dimas Kurnia",
        company: "Jelajah MICE",
        rating: 5,
        comment: "Venue kuat untuk incentive trip. Sales team sigap menyesuaikan rundown dan kebutuhan branding.",
      },
      {
        author: "Sarah Permata",
        company: "Ruang Trip Indonesia",
        rating: 4,
        comment: "Pengalaman tamu bagus, hanya perlu lead time lebih panjang saat peak season.",
      },
    ],
    recentChat: [
      {
        sender: "buyer",
        time: "11.05 WIB",
        content: "Apakah tersedia 45 kamar twin untuk grup 3D2N di minggu terakhir Juli?",
      },
      {
        sender: "vendor",
        time: "11.19 WIB",
        content: "Tersedia, kami siapkan dua skenario rooming list dan paket dinner tematik.",
      },
    ],
  },
  {
    slug: "atlas-event-support",
    name: "Atlas Event Support",
    categorySlug: "perlengkapan",
    categoryName: "Perlengkapan",
    city: "Yogyakarta",
    province: "DI Yogyakarta",
    waNumber: "628113330003",
    verified: true,
    premium: false,
    rating: 4.7,
    reviewCount: 19,
    responseTime: "< 20 menit",
    startingPrice: 950000,
    capacity: "Up to 1.000 pax setup",
    summary: "Partner perlengkapan outing dan festival dengan opsi custom branding di lokasi.",
    description:
      "Vendor perlengkapan untuk outing, gathering, dan event lapangan yang membutuhkan setup cepat, branding, dan backup equipment.",
    highlights: [
      "Inventori panggung, tenda, kursi, genset, dan branding kit.",
      "Menyediakan survey lokasi dan simulasi kebutuhan logistik.",
      "Riwayat kepatuhan timeline setup terekam dalam review buyer sebelumnya.",
    ],
    services: ["Tenda", "Panggung", "Sound system", "Genset", "Branding kit"],
    gallery: [
      { label: "Outdoor setup", tone: "terracotta" },
      { label: "Branded tent", tone: "clay" },
      { label: "Night stage", tone: "ink" },
    ],
    reviews: [
      {
        author: "Meyta Pramono",
        company: "Svara Event Logistics",
        rating: 5,
        comment: "Produksi lapangan sangat rapi. Tim loading datang lebih cepat dari jadwal dan koordinasinya enak.",
      },
      {
        author: "Galang Putra",
        company: "Travelmate EO",
        rating: 4,
        comment: "Bagus untuk kebutuhan outing skala besar, opsi custom cukup fleksibel.",
      },
    ],
    recentChat: [
      {
        sender: "buyer",
        time: "08.42 WIB",
        content: "Kami perlu layout tenda, kursi, dan stage untuk 600 peserta di area pantai.",
      },
      {
        sender: "vendor",
        time: "08.55 WIB",
        content: "Bisa, kami kirim checklist kebutuhan angin, power, dan timeline setup hari ini.",
      },
    ],
  },
  {
    slug: "sagara-tour-guide-bali",
    name: "Sagara Tour Guide Bali",
    categorySlug: "tour-guide",
    categoryName: "Tour Guide",
    city: "Denpasar",
    province: "Bali",
    waNumber: "628113330004",
    verified: true,
    premium: false,
    rating: 4.8,
    reviewCount: 31,
    responseTime: "< 15 menit",
    startingPrice: 650000,
    capacity: "Guide team 2-25 orang",
    summary: "Tim guide multibahasa untuk corporate leisure, educational trip, dan private handling tamu VIP.",
    description:
      "Penyedia guide lokal dengan spesialisasi English, Mandarin, dan thematic storytelling untuk buyer yang butuh pengalaman tamu lebih terarah.",
    highlights: [
      "Guide bersertifikat dan berpengalaman untuk wisata grup.",
      "Bisa menyusun narasi tur sesuai profil tamu korporat atau incentive.",
      "Mendukung koordinasi lapangan bersama transport dan venue.",
    ],
    services: ["English guide", "Mandarin guide", "VIP handling", "Thematic tours", "Airport meet and greet"],
    gallery: [
      { label: "Cultural tour", tone: "sage" },
      { label: "VIP greeting", tone: "sunset" },
      { label: "Group briefing", tone: "stone" },
    ],
    reviews: [
      {
        author: "Wulan Prasetyo",
        company: "Nusa Explorer",
        rating: 5,
        comment: "Guide komunikatif dan sangat menguasai dinamika grup incentive yang jadwalnya padat.",
      },
      {
        author: "Rifky Yudhistira",
        company: "Arunika Travel",
        rating: 4,
        comment: "Sangat membantu saat handling tamu asing dan perubahan rundown mendadak.",
      },
    ],
    recentChat: [
      {
        sender: "buyer",
        time: "13.22 WIB",
        content: "Apakah ada Mandarin speaking guide untuk grup 18 pax dan site visit Ubud?",
      },
      {
        sender: "vendor",
        time: "13.28 WIB",
        content: "Ada dua opsi guide. Kami kirim profil dan pengalaman handling grup serupa.",
      },
    ],
  },
  {
    slug: "nusa-ticketing-lab",
    name: "Nusa Ticketing Lab",
    categorySlug: "teknologi",
    categoryName: "Teknologi",
    city: "Jakarta",
    province: "DKI Jakarta",
    waNumber: "628113330005",
    verified: false,
    premium: false,
    rating: 4.5,
    reviewCount: 12,
    responseTime: "< 1 jam",
    startingPrice: 2500000,
    capacity: "Unlimited registrants",
    summary: "Platform check-in digital dan ticketing untuk tour, event, dan registrasi peserta grup.",
    description:
      "Vendor teknologi yang membantu travel company mengelola registrasi, QR pass, manifest, dan laporan kehadiran secara digital.",
    highlights: [
      "Sesuai untuk gathering, excursion, dan event dengan data peserta tinggi.",
      "Mendukung ekspor manifest dan reminder otomatis.",
      "Saat ini masih menunggu verifikasi admin final untuk badge publik.",
    ],
    services: ["QR check-in", "Manifest export", "Attendance report", "Badge printing", "API integration"],
    gallery: [
      { label: "Check-in dashboard", tone: "ink" },
      { label: "Badge print desk", tone: "cocoa" },
      { label: "Attendance report", tone: "amber" },
    ],
    reviews: [
      {
        author: "Kevin Raharja",
        company: "Vast Journey",
        rating: 5,
        comment: "Pekerjaan registrasi peserta jadi jauh lebih rapi, terutama saat onsite check-in.",
      },
      {
        author: "Nadia Firdaus",
        company: "Summit Travelworks",
        rating: 4,
        comment: "Produk kuat, kami menunggu status verified untuk tambah rasa aman saat pitching ke klien.",
      },
    ],
    recentChat: [
      {
        sender: "buyer",
        time: "15.02 WIB",
        content: "Apakah sistem bisa ekspor manifest per bus dan attendance onsite?",
      },
      {
        sender: "vendor",
        time: "15.30 WIB",
        content: "Bisa, kami punya template manifest per group dan export CSV real-time.",
      },
    ],
  },
  {
    slug: "java-venue-collective",
    name: "Java Venue Collective",
    categorySlug: "hotel-venue",
    categoryName: "Hotel & Venue",
    city: "Bandung",
    province: "Jawa Barat",
    waNumber: "628113330006",
    verified: true,
    premium: true,
    rating: 4.9,
    reviewCount: 16,
    responseTime: "< 25 menit",
    startingPrice: 1250000,
    capacity: "220 pax",
    summary: "Kurasi venue outing, workshop, dan gala dinner di Bandung dengan paket grup yang jelas.",
    description:
      "Konsorsium venue dan properti pilihan untuk buyer yang membutuhkan beberapa opsi lokasi dengan negosiasi harga awal lebih cepat.",
    highlights: [
      "Mempercepat shortlist venue tanpa kontak ke banyak PIC berbeda.",
      "Ringkasan harga awal, kapasitas, dan fasilitas tampil jelas di katalog.",
      "Sudah terbukti menangani permintaan proposal dengan deadline ketat.",
    ],
    services: ["Venue shortlist", "Group package", "Site visit assist", "Banquet coordination", "Contract support"],
    gallery: [
      { label: "Banquet hall", tone: "stone" },
      { label: "Garden venue", tone: "sage" },
      { label: "Workshop room", tone: "sunset" },
    ],
    reviews: [
      {
        author: "Hana Wicaksana",
        company: "Bumi Trip Planner",
        rating: 5,
        comment: "Bisa menyiapkan shortlist venue dalam satu hari dengan rincian yang mudah dibandingkan.",
      },
      {
        author: "Arya Bintang",
        company: "Korporasi Wisata",
        rating: 5,
        comment: "Sangat membantu untuk proposal cepat karena PIC-nya satu pintu.",
      },
    ],
    recentChat: [
      {
        sender: "buyer",
        time: "10.40 WIB",
        content: "Kami butuh 3 opsi venue workshop untuk 120 pax di Bandung minggu depan.",
      },
      {
        sender: "vendor",
        time: "10.58 WIB",
        content: "Siap, kami kirim shortlist venue verified dengan kapasitas dan harga awal sebelum jam 13.00.",
      },
    ],
  },
];

export const trustSignals = [
  {
    title: "Badge Verified",
    text: "Vendor baru melewati persetujuan manual admin sebelum status terverifikasi muncul di publik.",
  },
  {
    title: "Review Buyer Nyata",
    text: "Skor 1-5 bintang dan ulasan pasca layanan membuat kualitas vendor lebih transparan.",
  },
  {
    title: "Inquiry Tercatat",
    text: "Setiap prospek dan percakapan tersimpan sebagai fondasi follow up, monitoring, dan komisi di fase berikutnya.",
  },
];

export const marketStats = [
  { value: "1.000", label: "Vendor terdaftar target tahun pertama" },
  { value: "500", label: "Buyer aktif yang dituju" },
  { value: "2.000", label: "Inquiry bulanan untuk menggerakkan lead" },
  { value: "150", label: "Vendor premium sebagai sumber monetisasi" },
];

export const workflows = [
  {
    step: "01",
    title: "Buyer mencari vendor",
    text: "Filter kategori, kota, harga mulai, rating, dan keyword mempercepat pencarian dibanding sourcing manual.",
  },
  {
    step: "02",
    title: "Validasi kualitas vendor",
    text: "Profile menampilkan badge verified, ringkasan review, galeri, layanan, dan estimasi harga awal.",
  },
  {
    step: "03",
    title: "Kirim inquiry terarah",
    text: "Buyer mengirim kebutuhan singkat dan sistem menautkan lead itu ke vendor dan admin.",
  },
  {
    step: "04",
    title: "Lanjutkan komunikasi",
    text: "Tim dapat memilih chat in-app real-time atau handoff ke WhatsApp untuk penyelesaian cepat.",
  },
];

export const rolePanels = [
  {
    title: "Buyer cockpit",
    text: "Shortlist vendor, lihat bukti trust, kirim inquiry, dan simpan favorit untuk proposal klien yang bergerak cepat.",
  },
  {
    title: "Vendor workspace",
    text: "Kelola profil usaha, status verifikasi, estimasi harga, galeri, serta respons lead masuk dalam satu panel.",
  },
  {
    title: "Admin trust desk",
    text: "Verifikasi vendor, moderasi review, memantau inquiry, dan menjaga kualitas supply marketplace.",
  },
];

export const faqItems = [
  {
    question: "Apa yang membuat Travendor berbeda dari direktori vendor biasa?",
    answer:
      "Travendor tidak hanya menampilkan listing. Setiap vendor diposisikan dengan konteks trust: verifikasi admin, review buyer, inquiry log, dan jalur komunikasi yang lebih tertata.",
  },
  {
    question: "Apakah buyer tetap bisa lanjut lewat WhatsApp?",
    answer:
      "Ya. Setelah inquiry masuk, buyer dapat memilih tetap berdiskusi di chat in-app atau berpindah ke WhatsApp untuk finalisasi yang lebih nyaman bagi tim mereka.",
  },
  {
    question: "Bagaimana sistem trust dibangun di fase MVP?",
    answer:
      "Fokus MVP ada di badge verified, review & rating, dan visibilitas riwayat inquiry. Tiga hal ini memperkecil risiko buyer saat memilih vendor baru.",
  },
];

export const adminSignals = [
  { label: "Vendor pending verification", value: "7" },
  { label: "Inquiry baru hari ini", value: "12" },
  { label: "Chat aktif", value: "18" },
  { label: "Review perlu moderasi", value: "3" },
];

export const testimonials = [
  {
    quote:
      "Kami biasanya butuh 2-3 hari untuk cari bus dan venue. Dengan alur Travendor, shortlist bisa jadi dalam satu sesi.",
    author: "Rani Setiawan",
    role: "Operation Lead, Pionir Trip Nusantara",
  },
  {
    quote:
      "Badge verified dan review buyer lain bikin tim sales kami jauh lebih pede sebelum kirim proposal ke klien korporat.",
    author: "Dimas Kurnia",
    role: "Business Development, Jelajah MICE",
  },
  {
    quote:
      "Chat in-app enak buat negosiasi awal, tapi tetap fleksibel kalau buyer mau pindah ke WhatsApp untuk finalisasi cepat.",
    author: "Meyta Pramono",
    role: "Vendor Partner, Svara Event Logistics",
  },
];

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function getVendorBySlug(slug: string) {
  return vendors.find((vendor) => vendor.slug === slug);
}

export function getRelatedVendors(slug: string, categorySlug: string) {
  return vendors.filter((vendor) => vendor.slug !== slug && vendor.categorySlug === categorySlug).slice(0, 3);
}

export function buildWhatsAppLink(vendorName: string, waNumber: string) {
  const message = encodeURIComponent(`Halo ${vendorName}, saya ingin mendiskusikan kebutuhan vendor dari Travendor.`);
  return `https://wa.me/${waNumber}?text=${message}`;
}

function tokenizeSearchTerms(value: string) {
  return value
    .split(/\s+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function filterVendors(filters: {
  query?: string;
  category?: string;
  city?: string;
  verified?: boolean;
}) {
  const query = filters.query?.trim().toLowerCase() ?? "";
  const category = filters.category?.trim().toLowerCase() ?? "";
  const city = filters.city?.trim().toLowerCase() ?? "";

  return vendors.filter((vendor) => {
    const haystack = [
      vendor.name,
      vendor.summary,
      vendor.description,
      vendor.city,
      vendor.province,
      vendor.categoryName,
      vendor.services.join(" "),
      vendor.highlights.join(" "),
    ]
      .join(" ")
      .toLowerCase();

    const queryTerms = tokenizeSearchTerms(query);
    const matchesQuery = queryTerms.length === 0 || queryTerms.every((term) => haystack.includes(term));

    const matchesCategory = category.length === 0 || vendor.categorySlug === category;
    const matchesCity =
      city.length === 0 ||
      vendor.city.toLowerCase() === city ||
      vendor.province.toLowerCase() === city;
    const matchesVerified = !filters.verified || vendor.verified;

    return matchesQuery && matchesCategory && matchesCity && matchesVerified;
  });
}

export const cityOptions = Array.from(new Set(vendors.map((vendor) => vendor.city))).sort((left, right) =>
  left.localeCompare(right, "id-ID"),
);

export const featuredVendors = vendors.filter((vendor) => vendor.premium).slice(0, 3);
