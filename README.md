# ResepKita - Vue CDN Final Profile Artikel Jurnal

Versi ini tetap menggunakan Vue 3 CDN + Express + JSON database.

Perbaikan terbaru:
- Halaman profil dibuat lebih lengkap dan terpisah.
- Profil punya ringkasan Favorit, Artikel Saya, Jurnal Saya, dan Total Resep.
- User bisa menulis artikel dari halaman Articles dan Profile.
- User bisa menulis jurnal dari halaman Journals dan Profile.
- Artikel sekarang bisa ditambahkan oleh user login, bukan hanya admin.
- Admin tetap bisa CRUD users, recipes, articles, dan journals.
- Revisi realtime admin, notifikasi, gambar menu, remember me, show/hide password tetap digabung.

Cara menjalankan:

```bash
cd backend
npm install
node server.js
```

Buka `frontend/index.html` pakai Live Server.

Akun admin:
- email/username: admin@resepkita.com atau admin
- password: admin123

Akun user contoh:
- email: user@resepkita.com
- password: user123
