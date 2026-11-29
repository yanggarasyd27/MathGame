# MathKids — GitHub Pages Edition

Versi statis dari proyek MathKids yang sebelumnya menggunakan PHP dan MySQL. Versi ini dibuat agar dapat ditayangkan melalui GitHub Pages tanpa server PHP.

## Fitur yang tersedia
- Halaman beranda MathKids.
- Daftar akun dan login demo.
- Dashboard siswa dengan kelas, jumlah kuis, nilai terbaik, dan poin.
- Materi matematika kelas 1–6.
- Kuis pilihan ganda dengan penilaian otomatis.
- Game berhitung.
- Riwayat hasil kuis.
- Panel admin demonstrasi untuk melihat akun dan menambah/menghapus materi lokal.

## Batasan penting
GitHub Pages hanya melayani file statis. Karena itu:
- Tidak ada PHP, MySQL, API server, atau autentikasi server.
- Akun demo, kata sandi, materi yang diedit, dan hasil kuis disimpan di `localStorage` browser.
- Data hanya tersedia di browser/perangkat yang sama. Pengunjung lain tidak berbagi data.
- Penyimpanan password di localStorage hanya untuk demonstrasi, bukan keamanan akun sungguhan. Jangan gunakan password penting.
- Menghapus data situs/browser dapat menghapus akun dan riwayat lokal.
- Panel admin bukan sistem admin aman dan bukan untuk pengelolaan multi-pengguna.

## Akun admin demo
- Email: `admin@mathkids.local`
- Password: `mathkids123`

Akun admin demo dibuat otomatis pada browser ketika situs pertama kali dibuka. Kredensial ini hanya untuk demonstrasi lokal dan tidak aman untuk penggunaan nyata.

## Menjalankan secara lokal
Buka `index.html` langsung di browser, atau jalankan Live Server dari VS Code.

## Mengaktifkan GitHub Pages
1. Buat repository baru di GitHub.
2. Unggah seluruh isi folder ini ke root repository (file `index.html` harus berada di root).
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/(root)`, lalu tekan **Save**.
6. Tunggu proses deployment selesai. URL situs akan muncul di halaman Settings → Pages.

## Struktur
```text
MathKids-GitHub-Pages/
├── index.html
├── .nojekyll
├── README.md
└── assets/
    ├── css/
    │   ├── style.css
    │   └── static-app.css
    └── js/
        └── app.js
```
