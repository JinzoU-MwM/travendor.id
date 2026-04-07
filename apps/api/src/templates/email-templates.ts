/**
 * Email template styles and HTML generators
 */

const baseStyles = `
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f4f4;
    }
    .email-container {
      background-color: #ffffff;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      padding-bottom: 20px;
      border-bottom: 2px solid #f0f0f0;
      margin-bottom: 20px;
    }
    .logo {
      font-size: 24px;
      font-weight: bold;
      color: #2563eb;
    }
    .content {
      margin: 20px 0;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #2563eb;
      color: #ffffff;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      margin: 20px 0;
    }
    .button:hover {
      background-color: #1d4ed8;
    }
    .info-box {
      background-color: #f8fafc;
      border-left: 4px solid #2563eb;
      padding: 15px;
      margin: 20px 0;
    }
    .alert-box {
      background-color: #fef3c7;
      border-left: 4px solid #f59e0b;
      padding: 15px;
      margin: 20px 0;
    }
    .footer {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      font-size: 12px;
      color: #6b7280;
    }
    .unsubscribe {
      color: #6b7280;
      text-decoration: underline;
    }
    .stats {
      display: flex;
      justify-content: space-around;
      margin: 20px 0;
    }
    .stat-item {
      text-align: center;
    }
    .stat-number {
      font-size: 24px;
      font-weight: bold;
      color: #2563eb;
    }
    .stat-label {
      font-size: 12px;
      color: #6b7280;
      margin-top: 5px;
    }
  </style>
`;

const footerTemplate = (appBaseUrl: string) => `
  <div class="footer">
    <p>Anda menerima email ini karena Anda memiliki akun di Travendor.</p>
    <p>
      <a href="${appBaseUrl}/account/settings" class="unsubscribe">Kelola preferensi email</a> |
      <a href="${appBaseUrl}/unsubscribe">Berhenti berlangganan</a>
    </p>
    <p>&copy; ${new Date().getFullYear()} Travendor. Semua hak dilindungi.</p>
  </div>
`;

/**
 * Draft reminder email template
 */
export const draftReminderTemplate = (params: {
  userName: string;
  draftCount: number;
  appBaseUrl: string;
}): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Inquiry Draft Anda Menunggu</title>
  ${baseStyles}
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo">Travendor</div>
    </div>

    <div class="content">
      <h2>Halo, ${params.userName}! 👋</h2>

      <p>Anda memiliki <strong>${params.draftCount} inquiry draft</strong> yang belum dikirim.</p>

      <div class="info-box">
        <p>💡 <strong>Tips:</strong> Inquiry yang lengkap akan meningkatkan peluang Anda mendapatkan respon dari vendor.</p>
      </div>

      <p>Selesaikan inquiry Anda sekarang untuk mulai mendapatkan penawaran dari vendor travel terpercaya.</p>

      <a href="${params.appBaseUrl}/buyer/inquiries?status=draft" class="button">Lihat Draft Saya</a>

      <p>Jika Anda tidak ingin melanjutkan draft ini, Anda dapat menghapusnya dari halaman inquiry.</p>
    </div>

    ${footerTemplate(params.appBaseUrl)}
  </div>
</body>
</html>
`;

/**
 * New quotes notification email template
 */
export const newQuotesNotificationTemplate = (params: {
  userName: string;
  quoteCount: number;
  inquiryTitle: string;
  appBaseUrl: string;
}): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Penawaran Baru untuk Inquiry Anda</title>
  ${baseStyles}
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo">Travendor</div>
    </div>

    <div class="content">
      <h2>Kabar Baik, ${params.userName}! 🎉</h2>

      <p>Anda mendapat <strong>${params.quoteCount} penawaran baru</strong> untuk inquiry:</p>

      <div class="info-box">
        <p><strong>${params.inquiryTitle}</strong></p>
      </div>

      <p>Vendor telah merespon inquiry Anda. Sekarang saatnya membandingkan penawaran dan memilih yang terbaik untuk kebutuhan travel Anda.</p>

      <a href="${params.appBaseUrl}/buyer/inquiries" class="button">Lihat Penawaran</a>

      <p>💡 <strong>Tips:</strong> Bandingkan harga, fasilitas, dan review vendor sebelum membuat keputusan.</p>
    </div>

    ${footerTemplate(params.appBaseUrl)}
  </div>
</body>
</html>
`;

/**
 * Weekly summary email template for buyers
 */
export const buyerWeeklySummaryTemplate = (params: {
  userName: string;
  stats: {
    newInquiries: number;
    pendingResponses: number;
    newQuotes: number;
    completedDeals: number;
  };
  period: string;
  appBaseUrl: string;
}): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ringkasan Mingguan Travendor</title>
  ${baseStyles}
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo">Travendor</div>
    </div>

    <div class="content">
      <h2>Ringkasan Mingguan Anda 📊</h2>

      <p>Halo, <strong>${params.userName}</strong>! Berikut adalah aktivitas Anda di Travendor minggu ini (${params.period}):</p>

      <div class="stats">
        <div class="stat-item">
          <div class="stat-number">${params.stats.newInquiries}</div>
          <div class="stat-label">Inquiry Baru</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${params.stats.pendingResponses}</div>
          <div class="stat-label">Menunggu Respon</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${params.stats.newQuotes}</div>
          <div class="stat-label">Penawaran Baru</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${params.stats.completedDeals}</div>
          <div class="stat-label">Deal Selesai</div>
        </div>
      </div>

      ${params.stats.pendingResponses > 0 ? `
        <div class="alert-box">
          <p>⚠️ <strong>Perhatian:</strong> Anda memiliki ${params.stats.pendingResponses} inquiry yang masih menunggu respon dari vendor.</p>
        </div>
      ` : ''}

      ${params.stats.newQuotes > 0 ? `
        <p>Anda mendapat penawaran baru! <a href="${params.appBaseUrl}/buyer/inquiries">Lihat sekarang</a> untuk membandingkan dan memilih.</p>
      ` : `
        <p>Terus kirim inquiry untuk mendapatkan lebih banyak penawaran dari vendor travel terpercaya.</p>
      `}

      <a href="${params.appBaseUrl}/buyer/inquiries" class="button">Lihat Semua Inquiry</a>
    </div>

    ${footerTemplate(params.appBaseUrl)}
  </div>
</body>
</html>
`;

/**
 * Weekly summary email template for vendors
 */
export const vendorWeeklySummaryTemplate = (params: {
  userName: string;
  stats: {
    newInquiries: number;
    respondedInquiries: number;
    pendingQuotes: number;
    responseRate: number;
  };
  period: string;
  appBaseUrl: string;
}): string => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ringkasan Mingguan Travendor</title>
  ${baseStyles}
</head>
<body>
  <div class="email-container">
    <div class="header">
      <div class="logo">Travendor</div>
    </div>

    <div class="content">
      <h2>Ringkasan Mingguan Anda 📊</h2>

      <p>Halo, <strong>${params.userName}</strong>! Berikut adalah performa Anda di Travendor minggu ini (${params.period}):</p>

      <div class="stats">
        <div class="stat-item">
          <div class="stat-number">${params.stats.newInquiries}</div>
          <div class="stat-label">Inquiry Baru</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${params.stats.respondedInquiries}</div>
          <div class="stat-label">Sudah Direspon</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${params.stats.pendingQuotes}</div>
          <div class="stat-label">Menunggu Quote</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">${params.stats.responseRate}%</div>
          <div class="stat-label">Response Rate</div>
        </div>
      </div>

      ${params.stats.newInquiries > params.stats.respondedInquiries ? `
        <div class="alert-box">
          <p>⚠️ <strong>Aksi Diperlukan:</strong> Anda memiliki ${params.stats.newInquiries - params.stats.respondedInquiries} inquiry yang belum direspon. Respon cepat meningkatkan peluang konversi!</p>
        </div>
      ` : `
        <div class="info-box">
          <p>✨ <strong>Hebat!</strong> Anda telah merespon semua inquiry minggu ini. Pertahankan performa Anda!</p>
        </div>
      `}

      <a href="${params.appBaseUrl}/vendor/inquiries" class="button">Lihat Semua Inquiry</a>

      <p>💡 <strong>Tips:</strong> Respons dalam 2 jam pertama meningkatkan peluang konversi hingga 3x lipat.</p>
    </div>

    ${footerTemplate(params.appBaseUrl)}
  </div>
</body>
</html>
`;
