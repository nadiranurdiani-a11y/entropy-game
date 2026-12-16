Simpan gambar untuk puzzle mencocokkan di folder ini.

Gambar contoh:
  circle.webp
  square.webp
  sun.webp
  moon.webp

Gunakan path relatif dari folder utama proyek pada properti image:
  mini_games/matching/circle.webp
  mini_games/matching/square.webp

File WebP transparan disarankan. Saat memakai gambar sendiri, unggah file ke
folder ini lalu sesuaikan daftar pasangan pada story/ending_adventure.js dan
story/ending_normal.js. Untuk menambah atau mengurangi gambar, tambahkan atau
hapus objek pasangan pada kedua file tersebut. Setiap pasangan harus punya id
unik, label, dan path gambar.

Tampilan menempatkan gambar yang bisa dipindah di kiri dan kotak teks di kanan.
Jika cocok, gambar mengisi kotak teks. Jika salah, popup dalam game akan muncul.
Jumlah pasangan mengikuti daftar di kedua file ending. Susunan kolom dan baris
diatur oleh aturan .matching-items di index.html. Setiap pasangan tambahan
menambah satu gambar di kiri dan satu kotak teks di kanan.
