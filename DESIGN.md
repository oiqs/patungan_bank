# Patungan Bank — Design Direction ("Buku Kas Komunitas Modern")

Dial: ENERGY 2 / RHYTHM 2 / MOTION 1

## 1. Identity & Positioning
- **Product:** Aplikasi keuangan gotong royong digital warga Tarunesha RT 05 (iuran wajib, kas transparan, arisan, dompet, dan pembiayaan mikro).
- **Visual Character:** Buku kas koperasi warga yang modern, hangat, jujur, dan mudah dibaca lintas usia. Bukan template fintech/e-wallet generik yang penuh efek mengilap, blur, dan shadow tebal.
- **Layout Constraint:** Tata letak, struktur grid, alur navigasi, dan posisi seksi di seluruh halaman dipertahankan sebagaimana adanya; perubahan berfokus pada sistem warna, token tema, tipografi, hirarki permukaan, aksesibilitas, dan kebersihan elemen.

## 2. Color System (2 Core + 1 Deliberate Accent)
Semua pasangan warna diverifikasi memenuhi rasio kontras WCAG AA (>= 4.5:1 teks normal, >= 3.0:1 komponen non-teks).

- **Core 1 — Kertas Buku Kas & Tinta (Neutrals):**
  - *Light:* Backdrop `#E9E5DC`, Canvas `#F6F4EF`, Surface `#FFFFFF`, Subtle `#EFECE4`, Border `#DDD8CC`, Text Primary `#16231D`, Secondary `#3D5248`, Muted `#53685E`.
  - *Dark:* Backdrop `#080D0B`, Canvas `#0E1612`, Surface `#15221C`, Subtle `#1E3028`, Border `#2A4036`, Text Primary `#EFF3F0`, Secondary `#B8C7BF`, Muted `#95ABA0`.
  - *Reason:* Latar kertas hangat mengurangi silau dan memberi kesan buku kas komunitas yang rapi, sementara dark mode menggunakan slate hijau pekat dengan kontras terjaga.
- **Core 2 — Hijau Hutan Koperasi (`--brand`):**
  - *Light:* Primary `#165B40`, Hover `#1D7351`, Deep `#104530`, Soft `#E7F2EC`, Brand Ink `#165B40`.
  - *Dark:* Primary `#165B40`, Hover `#1D7351`, Deep `#0F3B2A`, Soft `#153326`, Brand Ink `#66D49B`.
  - *Reason:* Hijau hutan pekat mencerminkan kemandirian desa/tunas Tarunesha sekaligus menjamin teks putih di atasnya lolos 8.06:1.
- **Deliberate Accent — Kuning Kuningan / Okre Hangat (`--accent`):**
  - *Light:* Fill `#E39D24` (dengan teks gelap `#16231D`, 7.05:1), Soft `#FDF3DF`, Accent Ink `#8A5300`.
  - *Dark:* Fill `#E39D24` (dengan teks gelap `#16231D`), Soft `#2D2310`, Accent Ink `#F4BC52`.
  - *Reason:* Satu aksen hangat dipakai hemat hanya untuk momen perhatian (tagihan jatuh tempo, setoran/undian arisan, highlight pengurus), bukan tersebar di setiap kontrol.
- **Semantic Danger (`--danger`):**
  - *Light:* `#C62828` (5.62:1 di putih), Soft `#FCECEC`.
  - *Dark:* `#FF8A8A` (7.24:1 di `#15221C`), Soft `#32181A`, Button Fill `#C62828`.
  - *Reason:* Merah marun pekat memastikan nominal pengeluaran dan peringatan telat tetap terbaca jelas tanpa menyilaukan.

## 3. Typography
- **Primary Typeface:** `Plus Jakarta Sans` (400, 500, 600, 700, 800) dengan fallback `'Segoe UI', system-ui, sans-serif`.
  - *Reason:* Proporsi huruf humanis yang terbuka dan ramah untuk label berbahasa Indonesia maupun Inggris di layar ponsel, menggantikan `Inter` bawaan AI.
- **Numeric Precision:** Kelas `.font-num` (`font-variant-numeric: tabular-nums`) pada seluruh angka Rupiah, skor, hitungan bulan, dan tanggal tabel.
  - *Reason:* Nominal uang dalam daftar kas dan tabel sejajar vertikal sehingga mudah diaudit sekilas.
- **Section Labels:** Ukuran minimum `11px` dengan tracking sedang (`tracking-wider` / `0.06em`) dan kontras minimal `5.0:1` (`--text-muted` / `--text-secondary`).

## 4. Shape, Elevation & Surface Rules
- **Radius Hierarchy:**
  - Kartu utama & container: `rounded-2xl` (16px).
  - Input, tab kompak, chip metode, dan tombol sekunder: `rounded-xl` (12px).
  - CTA utama penuh & pill status kecil: `rounded-xl` atau `rounded-full` hanya untuk badge status ringkas dan tombol bulat numpad.
  - *Reason:* Membedakan fungsi elemen secara visual alih-alih membuat seluruh UI berbentuk kapsul.
- **Elevation & Hairlines:**
  - Kartu duduk tenang di atas kanvas dengan border `1px` (`--border-subtle`) dan shadow minimal (`0 1px 2px rgba(22,35,29,0.04)`).
  - Shadow hanya muncul pada elemen mengambang nyata (modal, bottom bar/fab patuAI), tanpa shadow berwarna pada tombol reguler.
- **Glassmorphism & Glow:**
  - `backdrop-blur` dibatasi maksimal pada 2 elemen (tabbar bawah mengambang bergaya transparan buram di atas konten + backdrop modal saat dialog terbuka) dan tidak dipakai pada kartu/tombol di dalam halaman (R-10).
  - Tanpa orb `blur-3xl`, tanpa dot berkedip dekoratif, dan tanpa `border-l-4` aksen dekoratif.

## 5. Motion, Icons & Accessibility
- **Motion (MOTION 1 + Owner Override):** Transisi interaksi (`150ms–200ms`) dan animasi masuk halaman dibungkus `@media (prefers-reduced-motion: no-preference)`. Pengecualian eksplisit pemilik produk (R-37): maskot `NailongAvatar` / tombol melayang `patuAI` mempertahankan gaya pil & animasi pantul (`motion-safe:animate-bounce`) beserta titik indikator mengetik seperti desain sebelumnya, tetap mematuhi `prefers-reduced-motion`.
- **Owner Override — Header Beranda & Profil:** Tombol ikon header di `Beranda` (tema, notifikasi, profil) dan `Profil` (pengaturan, notifikasi) dipertahankan berbentuk lingkaran `w-9 h-9 rounded-full` sesuai arahan pemilik produk (R-37), tetap memakai `<button type="button">` dengan `aria-label`.
- **Icons:** Menggunakan `lucide-react` dengan ketebalan konsisten `stroke-[1.9]` yang fungsional (tanpa `Sparkles` untuk tombol non-AI dan tanpa panah dekoratif `→` pada label teks CTA).
- **Accessibility & Craft:**
  - `cursor: pointer` pada semua kontrol interaktif aktif di base CSS layer; `cursor: not-allowed` saat disabled.
  - `:focus-visible` ring kontras >= 3:1 pada semua kontrol dan input (tanpa `outline: none` telanjang).
  - Minimum target sentuh `44px × 44px` (`min-h-[44px] min-w-[44px]`) untuk tombol ikon dan kontrol navigasi.
  - Kontrol native `<button type="button">` menggantikan `<div onClick>`, modal mendukung `Escape` dan `role="dialog"`, dan `<label htmlFor>` terikat ke input.
  - Data simulasi/prototype ditandai jujur sebagai mode demo/simulasi dan daftar memiliki empty/loading/error state yang jelas.
