# PRD — Project Requirements Document

## 1. Overview
Industri pariwisata di Indonesia seringkali menghadapi kendala dalam mempertemukan perusahaan travel (biro perjalanan, *tour operator*, *event organizer*) dengan vendor penyedia layanan yang terpercaya (bus pariwisata, hotel, *tour guide*, dll). Proses pencarian saat ini masih terfragmentasi, manual, dan kurang transparan.

**Travendor** adalah aplikasi web *B2B marketplace* yang dirancang untuk memecahkan masalah tersebut. Layaknya sebuah katalog pintar dan platform *lead generation*, Travendor menghubungkan *buyer* (perusahaan travel) dengan vendor terkurasi. Untuk fase awal (MVP), fokus utama platform ini adalah akuisisi pengguna, membangun kepercayaan (*trust building*) melalui **Verifikasi Admin (Badge Verified)** dan **Sistem Review & Rating**, serta menghasilkan prospek (*lead generation*) secara cepat. Platform ini kini dilengkapi dengan fitur **Chat In-App Real-Time** untuk memudahkan komunikasi langsung antara Buyer dan Vendor di dalam platform, selain tetap menyediakan opsi koneksi via WhatsApp.

## 2. Requirements
- **Desain & Aksesibilitas:** Desain *user interface* (UI) harus modern, profesional, bersih (*clean*), dan sangat responsif untuk pengguna peramban web maupun pengguna layar sentuh (HP/tablet).
- **Fokus MVP:** Kecepatan penemuan vendor dan kemudahan pengajuan penawaran (*inquiry*) serta komunikasi. Fitur **Chat In-App** tersedia untuk diskusi langsung, namun opsi redirect ke WhatsApp tetap ada untuk kenyamanan pengguna yang preferring eksternal.
- **Sistem Kepercayaan:** Semua vendor baru harus melalui proses persetujuan Manual Admin untuk mendapatkan **"Badge Verified"**. Buyer dapat memberikan **Review & Rating** untuk meningkatkan transparansi kualitas vendor.
- **Kesiapan Skalabilitas:** Mengingat model bisnis ke depan mencakup Komisi Transaksi, basis data (*database*) harus dirancang siap untuk mencatat transaksi, pembayaran, dan riwayat komunikasi chat di fase pengembangan selanjutnya.
- **Target Kesuksesan (Tahun 1):** 1.000 Vendor terdaftar, 500 *Buyer* aktif, 2.000 *Inquiry* per bulan, 150 Vendor Premium, dan nilai pendapatan tahunan estimasi Rp300 Juta – Rp1 Miliar.
- **Deployment:** Aplikasi akan di-*hosting* mandiri menggunakan server VPS (*Virtual Private Server*).

## 3. Core Features
- **Halaman Utama (Homepage):** *Hero section* interaktif, daftar Kategori Vendor (Transportasi, Hotel, Teknologi, Perlengkapan, *Tour Guide*), Vendor Unggulan, Alur Kerja (*How it works*), Testimoni, dan tombol Daftar (*Call to Action*).
- **Autentikasi & Manajemen Akun:** Pendaftaran dan *Login* aman dengan pembagian peran (*role*): Admin, Vendor, dan Buyer.
- **Sistem Pencarian & Filter (Buyer):** Filter cerdas tingkat lanjut yang menggabungkan kategori, lokasi (kota), harga mulai, *rating*, dan kata kunci spesifik.
- **Dashboard Vendor:** Panel pengelola untuk memasukkan profil usaha, layanan, galeri foto, estimasi harga, kontak (WhatsApp & Email), serta melihat status verifikasi dan pesan masuk.
- **Katalog & Detail Vendor:** Halaman detail yang kaya informasi, menampilkan **Badge Verified** (jika ada), galeri, fasilitas, kontak, dan ringkasan rating dari review sebelumnya.
- **Sistem *Inquiry* & Favorit (Buyer):** Tombol "Simpan Vendor Favorit" dan "Kirim Permintaan Penawaran". Form *inquiry* akan mencatat data prospek (lead) lalu memberikan opsi komunikasi lanjutan.
- **Sistem Chat Real-Time In-App:** Fitur komunikasi langsung antara Buyer dan Vendor yang terikat dengan konteks *Inquiry*. Mendukung teks real-time, status baca, dan riwayat percakapan yang tersimpan di platform.
- **Sistem Ulasan (*Review & Rating*):** Memungkinkan *buyer* untuk memberikan nilai (**1-5 Bintang**) dan ulasan teks pasca menggunakan layanan vendor. Ulasan ini akan ditampilkan di profil vendor untuk membangun *trust* bagi pengguna lain.
- **Admin Panel:** Mengelola dan memvalidasi pengguna (menyetujui **Badge Verified**), melihat rekap *inquiry* dan riwayat chat (untuk basis perhitungan komisi dan monitoring ke depannya), mengelola kategori, konten, serta memoderasi ulasan.

## 4. User Flow
1. **Registrasi & Verifikasi:** Vendor mendaftar, melengkapi profil usaha (galeri, harga, lokasi). Admin platform mereview data tersebut. Jika lolos, Admin memberikan status **"Terverifikasi"** dan **Badge Verified** muncul di profil vendor.
2. **Pencarian Vendor:** *Buyer* masuk ke aplikasi, mencari layanan (misal: "Sewa Bus di Bali") menggunakan fitur filter kategori, harga, dan *rating*.
3. **Melihat Detail:** *Buyer* mengklik salah satu profil bus, melihat foto, *rate* awal, **Badge Verified**, dan ulasan (*review*) dari perusahaan travel lain.
4. **Penyimpanan / *Inquiry*:** *Buyer* bisa menyimpan profil ini ke daftar "Favorit", atau langsung menekan tombol "Kirim Permintaan".
5. **Koneksi (Lead Generation & Chat):** *Buyer* mengisi form *inquiry* singkat. Sistem menyimpan riwayat ini di *dashboard* Admin & Vendor. Setelah itu, Buyer memiliki dua opsi: (a) Lanjutkan via WhatsApp (redirect otomatis), atau (b) **Mulai Chat In-App** untuk berkomunikasi langsung di dalam platform tanpa keluar aplikasi.
6. **Pemberian Ulasan:** Setelah transaksi atau interaksi selesai, *Buyer* dapat memberikan **Review & Rating** kepada Vendor melalui dashboard mereka.

## 5. Architecture
Sistem menggunakan pendekatan berbasis *Web Application* terpadu. *Client* (browser pengguna) berkomunikasi dengan *Server* yang memproses logika bisnis, menangani koneksi *websocket* untuk chat, dan berhubungan langsung dengan pangkalan data.

```mermaid
sequenceDiagram
    participant B as Buyer
    participant F as Frontend (UI)
    participant S as Backend API
    participant WS as WebSocket Server
    participant DB as Database
    participant V as Vendor

    B->>F: Lakukan pencarian vendor dengan filter
    F->>S: Request data vendor sesuai filter
    S->>DB: Query pencarian (kategori, kota, rating)
    DB-->>S: Return data vendor
    S-->>F: Tampilkan list vendor ke Buyer
    B->>F: Klik "Kirim Permintaan Penawaran"
    F->>S: Submit Form Inquiry
    S->>DB: Simpan log transaksi/inquiry
    DB-->>S: Sukses simpan log
    S-->>F: Return Opsi Komunikasi (WA / Chat)
    
    alt Pilih Chat In-App
        B->>F: Kirim Pesan Chat
        F->>WS: Emit Message Event
        WS->>DB: Simpan Pesan
        WS->>V: Push Message to Vendor
        V->>F: Terima Notifikasi Pesan
    else Pilih WhatsApp
        F-->>B: Redirect aplikasi ke WhatsApp
        B->>V: Lanjutkan percakapan di WhatsApp
    end
    
    opt Pasca Layanan
        B->>F: Submit Review & Rating
        F->>S: Kirim Data Review
        S->>DB: Simpan Review & Update Avg Rating Vendor
    end
```

## 6. Database Schema
Basis data didesain sedemikian rupa untuk memisahkan kepemilikan data (entitas), namun tetap terhubung untuk kelancaran *query* pencarian dan histori relasi (siap dikembangkan menjadi log transaksi di kemudian hari).

**Tabel Utama:**
- **Users**: Menyimpan kredensial (`id`, `name`, `email`, `password_hash`, `role: string (admin|buyer|vendor)`, `created_at`).
- **Vendors**: Detail spesifik dari sebuah usaha (`id`, `user_id`, `company_name`, `category_id`, `description`, `city`, `starting_price`, `wa_number`, `is_verified: boolean`, `gallery_urls`).
- **Categories**: Jenis layanan (`id`, `name`, `slug`, `icon`).
- **Inquiries**: Riwayat ketika buyer menghubungi vendor (`id`, `buyer_id`, `vendor_id`, `message`, `status`, `created_at`).
- **Messages**: Pesan detail dalam chat (`id`, `inquiry_id`, `sender_id`, `content`, `is_read`, `created_at`).
- **Reviews**: Ulasan fungsional (`id`, `buyer_id`, `vendor_id`, `rating: int`, `comment`, `created_at`).
- **Favorites**: Daftar simpanan buyer (`id`, `buyer_id`, `vendor_id`).

```mermaid
erDiagram
    USERS ||--o{ VENDORS : "owns (if role=vendor)"
    USERS ||--o{ INQUIRIES : "makes (if role=buyer)"
    USERS ||--o{ REVIEWS : "writes (if role=buyer)"
    USERS ||--o{ FAVORITES : "saves"
    USERS ||--o{ MESSAGES : "sends"
    CATEGORIES ||--o{ VENDORS : "classifies"
    VENDORS ||--o{ INQUIRIES : "receives"
    VENDORS ||--o{ REVIEWS : "gets"
    VENDORS ||--o{ FAVORITES : "marked as"
    INQUIRIES ||--o{ MESSAGES : "contains"

    USERS {
        string id PK
        string name
        string email
        string role
    }
    VENDORS {
        string id PK
        string user_id FK
        string category_id FK
        string company_name
        string city
        int starting_price
        string wa_number
        boolean is_verified
    }
    CATEGORIES {
        string id PK
        string name
    }
    INQUIRIES {
        string id PK
        string buyer_id FK
        string vendor_id FK
        text message
        string status
    }
    MESSAGES {
        string id PK
        string inquiry_id FK
        string sender_id FK
        text content
        boolean is_read
        datetime created_at
    }
    REVIEWS {
        string id PK
        string buyer_id FK
        string vendor_id FK
        int rating
        text comment
        datetime created_at
    }
```

## 7. Tech Stack
Menggunakan *stack* modern dan efisien yang sangat ideal untuk kecepatan pengembangan MVP (namun tetap *scalable*) sesuai dengan kebutuhan *deployment* langsung ke VPS mandiri:

- **Frontend:** **Next.js** (App Router) + **Tailwind CSS** untuk kecepatan *styling* dan performa SEO.
- **UI Components:** **shadcn/ui** untuk tampilan modern, bersih, profesional, dan dapat dikustomisasi dengan cepat.
- **Backend:** **Next.js API Routes / Server Actions** (Node.js) sehingga *codebase* tetap bersatu (*monorepo*) dan mempercepat proses iterasi.
- **Real-Time Engine:** **Socket.io** untuk menangani komunikasi chat real-time antara Buyer dan Vendor secara efisien pada server VPS.
- **Authentication:** **Better Auth** - ringan, aman, dan mudah diintegrasikan dalam ekosistem Next.js.
- **Database & ORM:** **SQLite** menggunakan **Drizzle ORM**. (*Catatan teknis: Penggunaan SQLite sangat cepat dan efisien untuk fase MVP awal. Drizzle ORM membuat skema database menjadi sangat adaptif, sehingga jika di masa depan data meledak dan butuh PostgreSQL di dalam VPS, migrasi dapat dilakukan dengan mengganti beberapa baris kode saja*).
- **Deployment:** **VPS Pribadi / Custom** menggunakan mesin Ubuntu, dikelola menggunakan Docker Containerisasi atau Node process manager (PM2) disertai Nginx sebagai *Reverse Proxy*. Server juga akan menampung aset file/gambar.
