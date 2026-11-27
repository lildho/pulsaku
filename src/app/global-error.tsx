"use client";

// Replaces the root layout when it fails, so it has its own <html> and uses
// inline styles (globals.css is not loaded here).
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, fontFamily: "Inter, system-ui, sans-serif", background: "#f8fafc", color: "#0b1c30" }}>
        <title>Terjadi kesalahan | PulsaKu</title>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}>
          <h1 style={{ fontSize: 24, margin: 0 }}>Terjadi kesalahan</h1>
          <p style={{ margin: 0, color: "#434655" }}>Aplikasi gagal dimuat. Coba muat ulang beberapa saat lagi.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ marginTop: 8, padding: "10px 20px", border: 0, borderRadius: 12, background: "#1d4ed8", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
          >
            Coba Lagi
          </button>
        </main>
      </body>
    </html>
  );
}
