# Website PPBD Palembang

Website resmi Persaudaraan Pemuda Buddhis Dharmakirti Palembang.

## Menjalankan lokal

Di folder proyek, jalankan:

```bash
py -m http.server 8000
```

Lalu buka `http://localhost:8000/`. Di Windows, bisa juga jalankan `START-WEBSITE.bat`.

## Mengubah konten

- `data/site.json` untuk identitas, navigasi, dan pengaturan umum.
- Berkas `data/*.json` untuk konten tiap halaman.
- `assets/images/` untuk gambar dan logo.

## SEO

Metadata halaman ada di berkas HTML. `robots.txt` dan `sitemap.xml` membantu mesin pencari menemukan halaman. Setelah deploy, kirim `https://ppbd.dharmakirti.or.id/sitemap.xml` ke Google Search Console.
