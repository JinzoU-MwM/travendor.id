"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="id">
      <body>
        <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>
          <h1>Terjadi gangguan pada aplikasi.</h1>
          <p>Kami sudah mencatat error ini. Coba muat ulang halaman atau kembali beberapa saat lagi.</p>
          <button onClick={() => reset()} type="button">
            Coba lagi
          </button>
        </main>
      </body>
    </html>
  );
}
