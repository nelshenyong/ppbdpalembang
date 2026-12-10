# PPBD Website v5 — JSON-driven

Website statis berbasis HTML, CSS, dan JavaScript Vanilla untuk GitHub Pages.

## Prinsip pengelolaan konten
Konten yang ditampilkan website dimuat dari file JSON. HTML berfungsi sebagai kerangka/layout, sedangkan teks, identitas, navigasi, aset, dan daftar konten dikelola melalui JSON.

### Satu tempat untuk identitas global
Edit `data/site.json`:
- `brand.logoPath`: satu-satunya sumber path logo. Semua logo di navbar, hero, halaman tentang, dan loading overlay mengikuti nilai ini.
- `brand.name` dan `brand.fullName`: nama organisasi di seluruh halaman.
- `navigation`: label menu, path, dan ikon navigasi.
- `footer`: teks footer global.
- `theme`: warna global website.
- `loader`: caption, durasi, dan status animasi loading.
- `pages`: title dan meta description masing-masing halaman.

Contoh mengganti logo:
```json
"brand": {
  "logoPath": "assets/images/logo-baru.png"
}
```
Simpan file logo baru di folder `assets/images/`, lalu ubah `logoPath` satu kali saja.

### File konten per halaman
- `data/home.json`: hero, intro, highlight cards, quote.
- `data/about.json`: profil, visi, misi, nilai.
- `data/organization.json`: ketua, struktur, bidang.
- `data/events.json`: agenda kegiatan dan label filter.
- `data/dhamma.json`: refleksi dan kategori edukasi.
- `data/news.json`: berita dan arsip media.
- `data/contact.json`: kanal kontak dan teks halaman.

## Cara menjalankan lokal
Jalankan dari root project:
```bash
python -m http.server 8000
```
Buka `http://localhost:8000/home/`. Jangan membuka HTML melalui `file://` karena browser perlu `fetch()` untuk membaca JSON.

## Deploy GitHub Pages
Upload isi folder project ke root repository, lalu pilih Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Batasan
GitHub Pages tidak menyediakan backend/database atau dashboard admin. Perubahan JSON dilakukan melalui commit/push ke repository, atau nanti bisa dihubungkan dengan CMS/API eksternal.

## Prinsip satu sumber data (single source of truth)
Logo tidak lagi ditulis satu per satu di HTML. Semua elemen logo memakai atribut `data-logo`, lalu JavaScript mengambil satu path dari `data/site.json → brand.logoPath`. Ganti path di satu tempat, semua logo (navbar, hero, halaman profil, dan loader) akan ikut berubah.

Hal serupa berlaku untuk nama organisasi, navigasi, footer, warna tema, metadata halaman, serta teks dan daftar konten setiap halaman. File JSON per halaman dipisah supaya mudah dirawat, tetapi semuanya tetap data JSON.


## Parallax dan penggunaan ikon
- Efek parallax ringan diterapkan pada elemen dekoratif (logo hero, seal, orbit, dan roda Dhamma), bukan pada teks agar keterbacaan tetap nyaman.
- Gerakan dibatasi agar halus, menggunakan requestAnimationFrame, dan dinonaktifkan bila perangkat memakai `prefers-reduced-motion`.
- Ikon dipakai secara selektif pada navigasi, kartu fitur, nilai organisasi, kategori Dhamma, kontak, dan tombol utilitas.
- Ikon otomatis di setiap eyebrow/kicker dihilangkan agar tampilan tidak terlalu ramai.


## Cara menjalankan di Windows (PENTING)
**Jangan klik dua kali `home/index.html` atau `index.html` dari File Explorer.** Jika dibuka dengan alamat `file:///...`, browser memblokir JavaScript `fetch()` yang diperlukan untuk membaca file JSON. Akibatnya teks dan logo dari `site.json` tidak akan tampil.

Cara termudah:
1. Ekstrak seluruh ZIP ke satu folder.
2. Pastikan Python sudah terpasang di Windows.
3. Buka folder utama `ppbd-website-v6-parallax`.
4. Klik dua kali `START-WEBSITE.bat`.
5. Browser akan membuka `http://localhost:8000/home/`.
6. Biarkan jendela Command Prompt tetap terbuka selama menggunakan website.

Alternatif manual dari terminal yang dibuka di folder utama:
```bash
py -m http.server 8000
```
Lalu buka `http://localhost:8000/home/`.

Jika port 8000 sedang digunakan, ubah angka `8000` di file `START-WEBSITE.bat` dan URL browser ke port lain, misalnya `8080`.

Jika JSON gagal dimuat, website sekarang menampilkan pesan bantuan di layar, bukan hanya halaman kosong.


## Photo hero dengan layered parallax
Homepage memakai hero foto sticky di bawah navbar. Saat pengunjung scroll, section berikutnya bergerak naik dan menutupi foto hero sehingga terasa seperti beberapa lapisan.
- Simpan foto sebagai `assets/images/hero-ppbd.jpg`.
- Path tunggal diatur melalui `data/home.json` → `page.heroImagePath`.
- Gunakan foto landscape 16:9/2:1 dengan ruang kosong di sisi kiri untuk teks.
- Jika foto belum ditambahkan, tampilan memakai warna fallback.
- Pada perangkat dengan `prefers-reduced-motion`, efek sticky dinonaktifkan.


## PPBD v8 — Cinematic Liquid Glass
- Setiap halaman mempunyai foto hero sendiri, tetapi menggunakan komposisi, tipografi, overlay, dan perilaku parallax yang konsisten.
- Path foto hero per halaman disimpan di `page.heroImagePath` pada JSON halaman terkait.
- Navbar desktop memakai strong liquid glass dan tetap mengambang di atas hero. Saat scroll, background glass menjadi lebih pekat.
- Navbar mobile menjadi floating glass pill.
- Hero memakai layered sticky positioning: konten berikutnya bergerak di atas dan menutupi hero.
- Efek parallax hanya menggunakan pergeseran kecil background agar tetap halus.
- Tambahkan foto asli ke `assets/images/heroes/` sesuai nama pada README folder tersebut.


## PPBD v9 — Layered Parallax & Surface Refinement
- Homepage intro section now spans the full viewport width; it no longer appears as a floating narrow white rectangle.
- All page content sections use full-width warm ivory/stone surfaces, with centered inner content.
- Hero photo is on its own transform layer and moves more slowly than the scroll position.
- Foreground sections have a clear higher stacking layer and slide over the sticky hero edge-to-edge.
- White cards have been replaced with muted warm glass surfaces.
- The palette is unified around warm ivory, stone, charcoal, navy and antique gold.


## PPBD v10 — Magnetic Full-Page Scroll
- Main sections snap to the start of each viewport using CSS Scroll Snap.
- Desktop uses mandatory snap; mobile uses proximity to preserve comfortable touch scrolling.
- Each section is at least one viewport high; longer content sections can grow naturally instead of clipping.
- Hero copy, logo decoration and metadata fade and lift away as the next section scrolls over the sticky hero.
- Body text and secondary labels use darker neutral colors for improved contrast.
- Reduced-motion preferences disable scroll snap and hero fade animation.


## PPBD v11 — Smooth Motion & Layout Fix
- Corrected full-width section sizing, including sections that carry `.wrap` on the section itself.
- Navbar logo and hero seal are restored to full opacity.
- Hero typography now enters with staggered fade/slide/soft-blur animation after JSON content is rendered.
- Hero copy fades away progressively as the page scrolls, and returns immediately when scrolling back upward.
- Scroll snapping changed from mandatory to proximity on desktop and mobile so visitors are not trapped or repeatedly pulled away.
- Parallax is restrained to a smooth transform on the hero photo plane.
- Improved contrast for paragraph text, captions, cards and secondary labels on all pages.


## PPBD v12 — Unified Hero Motion Across All Pages
- Hero transition logic is shared in `assets/js/main.js` and applies to every page carrying `data-page-hero`.
- The hero transition now measures the next section moving upward over the sticky hero. This fixes the previous sticky-element measurement bug that made the hero appear static.
- Whole sections are no longer hidden by reveal animation. Only their inner content animates, preventing the blank cream section seen on the About page.
- Shared animation settings live in `data/site.json` under `motion`. Adjusting these settings updates all pages together.
- The common hero entrance, fade-out, lift, photo parallax, and reveal timing are centralized in `assets/css/style.css` and `assets/js/main.js`.


## PPBD v13 — Page Content & Contrast Fix
- Fixed `fillPage()` to accept either the complete JSON document or the nested `page` object. This was the root cause of blank hero headings on Organization, Programs, Dhamma, Media and Contact.
- Added sensible text fallbacks for every inner-page hero in JSON.
- Inner-page heroes are typography-led; decorative emblem/icon/logo elements are hidden in the hero, while the shared navbar logo remains.
- Enforced high-contrast text rules for light and dark sections, cards, metadata and supporting copy across every page.


## PPBD v14 — Reference-inspired experience
- Adapted motion patterns from the supplied Wihara Dharmakirti HTML: staggered `rise` hero copy, scroll-triggered `reveal`, and a rotating reflection module.
- Added an interactive reflection carousel on the PPBD homepage with previous/next controls, 6.5-second rotation, pause on hover/focus, and reduced-motion support.
- Reflection copy is original PPBD editorial text, not quoted or attributed to Dhammapada/Sutta.
- Edit the rotating messages in `data/home.json` under `reflections`; no HTML/JS edits are needed to change the text.


## PPBD v15 — Contrast audit & current leadership
- Audited shared footer and back-to-top contrast; footer is now deep navy with readable ivory text, and the back-to-top control uses a navy surface with a white arrow on every background.
- Replaced the placeholder organization chart with the current PPBD Period XXVII, Masa Bakti 2026–2028 roster based on the user-provided official letter image.
- Current chair, two deputy chairs, and eight field coordinators are stored in `data/organization.json`.
- Added a former-presidents timeline driven by `formerPresidents` in the same JSON. It currently displays an honest empty-state note because no previous chair names/periods have been supplied; no historical names are invented.
- To add a past chair, append an object such as `{"period":"XXVI","servicePeriod":"2024–2026","name":"Nama Ketua"}` to `formerPresidents`.


## PPBD v16 — Unified design system & social links
- Unified the palette to navy, ivory and antique gold; red accent cards now use the same navy treatment.
- Fixed the About vision section and Organization division section contrast: dark text on ivory backgrounds.
- Standardized content width, horizontal gutters, section spacing, card radii, button radii and mobile spacing.
- Rebuilt the footer across all pages with high-contrast text and social links.
- Social accounts are centrally editable in `data/site.json` under `socials`.
  - Instagram: @ppbdpalembang
  - TikTok: @ppbd_palembang
  - YouTube: PPBD Palembang (opens YouTube search results for the channel name because a verified channel URL was not supplied).
- Back-to-top control uses a consistent round navy surface and white arrow.


## PPBD v17 — contact and organization fixes
- Replaced footer social icons with inline SVG brand marks for Instagram, TikTok and YouTube (not dependent on Lucide brand icon availability).
- Updated Contact page email to `ppbd.plg@gmail.com` and made it a clickable `mailto:` link.
- Made the Contact Instagram channel use the official @ppbdpalembang link.
- Fixed the coordinator names in the Organization page with a high-specificity contrast override; they remain dark on the ivory background.
- Improved the current roster card hierarchy and mobile layout.
- The former-president timeline remains an honest empty state until confirmed historical names and periods are provided; no former chair names were invented.


## PPBD v18 — mobile navbar and About contrast
- Refined mobile floating navigation into a continuous rounded capsule with circular active states and clipped horizontal overflow.
- Replaced the back-to-top Lucide placeholder with a self-contained inline SVG arrow, avoiding icon initialization timing issues.
- Raised the back-to-top button above the mobile dock so both controls remain reachable.
- Applied high-specificity dark text colors to every Vision & Mission heading, paragraph, list item, and eyebrow on the ivory background.


## PPBD v19 — photo backgrounds for every page header
Each page now has its own temporary photo background. The photo URL is still centrally controlled by that page's JSON file, using `page.heroImagePath`.
- Beranda: `data/home.json`
- Tentang: `data/about.json`
- Organisasi: `data/organization.json`
- Program: `data/events.json`
- Dhamma: `data/dhamma.json`
- Media: `data/news.json`
- Kontak: `data/contact.json`

To replace a photo later, change only the corresponding `heroImagePath` value. Both full HTTPS URLs and local paths such as `assets/images/heroes/home-hero.jpg` are supported. Hero image loading now detects absolute URLs and does not incorrectly prepend `../`.
Temporary image sources:
- Leon Beckert, Milin John, Alba Calbetó, Shan A. Rajpoot, Rowan Heuvel and Hai Nguyen via Unsplash (Unsplash License).
- Thanh Luu via Pexels (Pexels License).
These are placeholder images, not photographs of Maha Wihara Dharmakirti or PPBD members. Replace them with official PPBD photographs when available.


## PPBD v20 — mobile navbar width and footer spacing
- Mobile floating navigation now spans the usable viewport width (8px side gutters) and distributes all seven icons evenly in a seven-column grid.
- Navigation respects the iPhone safe-area inset at the bottom.
- Removed the legacy `body` bottom padding that left an empty strip after the footer.
- Removed footer minimum-height and bottom margin on mobile while retaining comfortable internal padding.


## PPBD v21 — true rounded capsule
- Reasserted full capsule radius on the mobile navbar, inner navigation rail, and active icon surface.
- Removed the old inset clip-path that could visually clip the rounded outer edge.
- Added WebKit border-radius equivalents and background clipping for mobile Safari.


## PPBD v22 — mobile navbar centered
- Centered the entire floating pill using `left: 50%` and `translateX(-50%)`.
- Made the seven navigation slots equal-width and centered each icon within its own slot.
- Kept the capsule radius and mobile safe-area bottom placement.


## PPBD v23 — consistent number/icon spacing across pages
- Added a reusable `.number-icon` inline-flex group with a 10px gap.
- Applied it to the About values cards, Dhamma topic cards, and Beranda highlight cards.
- The number and icon are now grouped structurally rather than relying on adjacent inline elements, preventing them from touching at different screen sizes.


## PPBD v24 — centered PPBD logo in navigation
- Replaced the Beranda/Home icon slot with the official PPBD logo, linked to the Beranda page.
- Arranged the other six navigation links as three links on each side of the centered logo on desktop.
- Kept the mobile floating pill layout, with three icons on each side and the logo centered.
- The logo source continues to come from `data/site.json` (`brand.logoPath`), so changing the logo path updates the navbar and other shared logo placements together.


## PPBD v25 — refined floating pill navigation
- Reworked desktop navbar into a single unbroken horizontal row: three links, centered PPBD logo, three links.
- Kept the pill floating over the hero and strengthened the liquid-glass blur/transparency.
- Reworked mobile sizing so the logo stays centered with three icons on each side in one row.
- Prevented the desktop menu groups from wrapping into multiple rows.
