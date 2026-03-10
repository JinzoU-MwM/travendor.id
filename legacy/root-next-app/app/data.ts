export type Category = {
  slug: string;
  name: string;
  marker: string;
  description: string;
  spotlight: string;
};

export const categories: Category[] = [
  {
    slug: "transportasi",
    name: "Transportasi",
    marker: "01",
    description: "Bus pariwisata, shuttle premium, dan armada operasional untuk perjalanan grup, outing, maupun event perusahaan.",
    spotlight: "Ideal untuk buyer yang membutuhkan kapasitas jelas, kesiapan armada, dan vendor dengan SLA respons cepat.",
  },
  {
    slug: "hotel-venue",
    name: "Hotel & Venue",
    marker: "02",
    description: "Hotel, resort, ruang meeting, dan venue gathering yang siap menerima kebutuhan rombongan dan corporate trip.",
    spotlight: "Mendukung sourcing akomodasi dan venue dengan fokus pada kelengkapan fasilitas grup dan meeting setup.",
  },
  {
    slug: "teknologi",
    name: "Teknologi",
    marker: "03",
    description: "Sistem registrasi, tiket, audiovisual, check-in digital, dan kebutuhan teknologi untuk operasional wisata modern.",
    spotlight: "Cocok untuk tim travel yang membutuhkan vendor teknologi dengan implementasi cepat dan dukungan lapangan.",
  },
  {
    slug: "perlengkapan",
    name: "Perlengkapan",
    marker: "04",
    description: "Tenda, panggung, perlengkapan gathering, perlengkapan lapangan, hingga kebutuhan pendukung event dan tur.",
    spotlight: "Memudahkan buyer menutup kebutuhan produksi tanpa mengelola terlalu banyak vendor terpisah.",
  },
  {
    slug: "tour-guide",
    name: "Tour Guide",
    marker: "05",
    description: "Pemandu wisata lokal dengan pengalaman rute, bahasa, tema perjalanan, dan spesialisasi segmen tamu yang jelas.",
    spotlight: "Relevan untuk biro perjalanan yang mencari guide kredibel untuk itinerary reguler maupun custom experience.",
  },
];

export const trustSignals = [
  {
    title: "Vendor Terkurasi",
    text: "Profil vendor disusun untuk memudahkan buyer menilai kecocokan layanan, kesiapan operasional, dan bukti kualitas dalam satu halaman.",
  },
  {
    title: "Inquiry Terlacak",
    text: "Setiap permintaan penawaran menjadi titik awal yang bisa diteruskan ke thread platform atau handoff WhatsApp tanpa kehilangan konteks.",
  },
  {
    title: "Review Buyer",
    text: "Ulasan buyer dan status verifikasi membantu tim sourcing membangun shortlist dengan keyakinan yang lebih tinggi.",
  },
];

export const marketStats = [
  { value: "1.000+", label: "target vendor untuk memperluas pilihan buyer di tahun pertama" },
  { value: "2.000", label: "target inquiry bulanan agar lead flow buyer dan vendor tetap aktif" },
  { value: "24 jam", label: "sasaran waktu respons awal untuk buyer yang membutuhkan kepastian cepat" },
  { value: "3 peran", label: "buyer, vendor, dan admin yang berbagi konteks kerja sesuai otoritas masing-masing" },
];

export const workflows = [
  {
    step: "01",
    title: "Buyer menyaring vendor sesuai kebutuhan perjalanan",
    text: "Gunakan kategori, kota, harga mulai, rating, dan status verifikasi untuk mempercepat shortlist tanpa kehilangan konteks kualitas vendor.",
  },
  {
    step: "02",
    title: "Inquiry dibuat dari profil vendor",
    text: "Tim buyer mengirim brief kebutuhan agar vendor menerima konteks yang lebih jelas sejak kontak pertama.",
  },
  {
    step: "03",
    title: "Diskusi berlanjut di thread platform atau WhatsApp",
    text: "Buyer dan vendor dapat menjaga ritme komunikasi lewat thread platform, lalu berpindah ke WhatsApp bila dibutuhkan.",
  },
  {
    step: "04",
    title: "Admin menjaga kualitas katalog dan trust layer",
    text: "Verifikasi vendor, moderasi review, dan pengawasan inquiry membantu pengalaman marketplace tetap sehat untuk seluruh organisasi.",
  },
];

export const rolePanels = [
  {
    title: "Buyer workspace",
    text: "Kelola shortlist, favorit, inquiry aktif, dan peluang review dari satu workspace yang dibuat untuk tim procurement travel.",
  },
  {
    title: "Vendor workspace",
    text: "Perbarui profil, tampilkan layanan unggulan, pantau inbox inquiry, dan jaga performa respons untuk peluang baru.",
  },
  {
    title: "Admin panel",
    text: "Pantau kualitas katalog, verifikasi vendor, moderasi review, dan lihat metrik operasional platform tanpa membuka banyak tools terpisah.",
  },
];

export const faqItems = [
  {
    question: "Apakah buyer harus langsung pindah ke WhatsApp?",
    answer:
      "Tidak. Buyer bisa memulai dari inquiry dan thread platform terlebih dahulu, lalu menggunakan handoff WhatsApp ketika percakapan membutuhkan kanal eksternal.",
  },
  {
    question: "Bagaimana vendor mendapatkan status verified?",
    answer:
      "Vendor melengkapi profil usaha, layanan, dan kontak operasional, lalu admin mereview kelengkapan tersebut sebelum badge verified ditampilkan ke katalog publik.",
  },
  {
    question: "Apakah buyer bisa menyimpan shortlist vendor?",
    answer:
      "Ya. Buyer dapat menyimpan vendor favorit, kembali ke shortlist kapan saja, lalu meneruskan vendor tersebut ke inquiry saat kebutuhan sudah siap dikirim.",
  },
];

export const platformSafeguards = [
  {
    title: "Kontrol akses berbasis peran",
    text: "Buyer, vendor, dan admin hanya melihat data yang relevan dengan tugas mereka, sehingga alur kerja tetap fokus dan aman.",
  },
  {
    title: "Validasi sebelum publikasi",
    text: "Perubahan profil vendor, moderasi review, dan keputusan verifikasi dibatasi melalui proses yang menjaga kualitas katalog publik.",
  },
  {
    title: "Thread dan handoff terdokumentasi",
    text: "Percakapan buyer-vendor tetap memiliki konteks yang rapi walaupun sebagian tindak lanjut berlanjut di luar platform.",
  },
  {
    title: "Observabilitas dasar produksi",
    text: "Health check, logging, dan error tracking disiapkan agar tim platform bisa merespons gangguan sebelum berdampak lebih luas.",
  },
];

export const testimonials = [
  {
    quote:
      "Travendor membantu tim kami mempercepat sourcing vendor karena setiap profil langsung menampilkan konteks yang kami butuhkan untuk memutuskan langkah berikutnya.",
    author: "Rani Setiawan",
    role: "Operation Lead, Pionir Trip Nusantara",
  },
  {
    quote:
      "Bagi vendor, workspace inquiry membuat follow-up lebih rapi dan memudahkan kami menjaga standar respons di setiap peluang baru.",
    author: "Dimas Kurnia",
    role: "Business Development, Jelajah MICE",
  },
  {
    quote:
      "Panel admin memberi visibilitas yang lebih baik untuk menjaga kualitas katalog tanpa membuat proses verifikasi terasa lambat bagi vendor.",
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

