# 77 SHOP — Netlify Edition

Website statis + Netlify Functions. Tidak perlu menjalankan Node.js di komputer sendiri.

## Deploy ke Netlify
1. Ekstrak ZIP.
2. Upload folder project ke repository GitHub, atau drag-and-drop folder project ke Netlify jika deploy manual didukung untuk situs dengan Functions. Untuk deploy yang konsisten, hubungkan repository GitHub.
3. Netlify membaca `netlify.toml`, menerbitkan folder `public`, dan membangun fungsi di `netlify/functions`.
4. Pada Netlify: Site configuration > Environment variables, tambahkan:
   - `DISCORD_RATING_WEBHOOK` = URL webhook Discord untuk channel rating.
   - `ADMIN_TOKEN` = token rahasia acak minimal 24 karakter.
5. Trigger deploy ulang setelah mengubah environment variables.

## Penting tentang webhook
Jangan simpan URL webhook di `public/app.js`, HTML, atau file publik. Masukkan sebagai environment variable Netlify saja. URL webhook yang pernah dibagikan sebaiknya di-regenerate di Discord karena siapa pun yang memilikinya dapat mengirim pesan ke channel.

## Admin stok
Buka bagian Admin di website. Masukkan nilai `ADMIN_TOKEN` yang sama persis dengan environment variable Netlify, lalu ubah stok username/login dan simpan. Data disimpan melalui Netlify Blobs, bukan file lokal.

## Fitur
- Robux via Username: kalkulator rate Rp148 per Robux dan pencarian profil/avatar publik Roblox.
- Robux via Login: paket harga 80–5.000 Robux. Tidak meminta password atau kode backup Roblox.
- Stok: data tersimpan di Netlify Blobs; frontend refresh setiap 5 detik.
- Pembayaran: GoPay, SeaBank, dan QRIS dari gambar yang diberikan.
- Rating: dikirim ke webhook Discord melalui fungsi server-side.

## Catatan
- Tidak perlu Node.js lokal. Netlify menjalankan Functions di infrastrukturnya sendiri.
- Netlify Functions tetap memakai runtime Node.js yang dikelola Netlify di sisi server; pengguna/pemilik tidak perlu memasang Node.js 18+ di komputer untuk membuka website.
- Stok adalah nilai yang diatur admin, bukan sinkronisasi otomatis dari inventori Roblox.
- QRIS harus dipastikan masih aktif dan cocok dengan merchant sebelum menerima pembayaran.
- Aktifkan HTTPS dan batasi akses admin dengan token yang kuat.
