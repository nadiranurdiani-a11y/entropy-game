# Kisah Satya

Visual novel sederhana yang dapat dijalankan sebagai situs statis di GitHub Pages.
Versi web tidak membutuhkan Python, server backend, atau instalasi paket.
Game hanya ditampilkan dalam orientasi landscape. Jika ponsel sedang portrait,
game meminta pemain memutar perangkat; tombol di layar mencoba mengunci
orientasi landscape jika browser mendukungnya.

## Menjalankan di komputer

Buka `index.html` di browser. Untuk hasil yang sama dengan GitHub Pages, Anda juga
bisa membuka folder proyek di VS Code dan menjalankan `index.html` dengan ekstensi
Live Server.

## Save dan load scene (web)

Saat permainan berlangsung, tombol **Simpan** menyimpan titik awal scene dan
gambar latarnya ke slot browser. Ada empat slot; tombol **Load Scene** pada menu
menampilkan scene tersimpan untuk dimulai kembali. Gunakan tombol **×** pada slot
untuk menghapus save tersebut. Save bertahan setelah halaman ditutup selama dibuka
dengan browser dan alamat yang sama. Jika semua slot terisi, pemain dapat memilih
slot yang akan diganti. Mini-game yang disimpan akan dimulai kembali dari awal
scene, bukan dari progres mini-game.

Tombol **Auto** memajukan narasi dan dialog setelah waktu baca yang dihitung dari
jumlah kata dengan kecepatan 160 kata per menit. Klik **Auto** lagi untuk
mematikannya. Mode ini berhenti saat mencapai pilihan, mini-game, atau scene lain
yang memerlukan interaksi.

## Mengunggah ke GitHub Pages

1. Buat repository GitHub dan unggah seluruh isi folder proyek.
2. Pastikan `index.html` berada di folder utama repository.
3. Buka **Settings → Pages** pada repository.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/(root)`, lalu tekan **Save**.
6. Tunggu proses deployment selesai. Alamat situs akan ditampilkan di halaman
   pengaturan Pages.

Semua alamat aset web menggunakan path relatif, jadi game tetap berfungsi saat
repository dipublikasikan di alamat GitHub Pages dengan nama repository.

## Menambah scene dan percakapan

Cerita terdiri dari dua bagian:

1. **Scene pembuka** menampilkan background dan narasi di sisi kiri, tanpa
   karakter atau textbox. Daftarnya ada di `openingScenes` pada `index.html`
   dan `OPENING_SCENES` pada `main.py`.
2. **Scene percakapan** menampilkan background, karakter, ekspresi, dan dialog.
   Data web dipisah ke file-file dalam folder `story/`; data desktop ada di
   `story.json`.

### Menambah scene pembuka

Salin object/dictionary dalam daftar scene pembuka, tambahkan koma setelah
object sebelumnya, lalu ubah background dan narasinya.

```js
{
  bg: "scene3.webp",
  text: "Narasi pembuka scene ketiga."
}
```

```python
{
    "bg": "scene3.webp",
    "text": "Narasi pembuka scene ketiga.",
},
```

Simpan gambar di `backgrounds/`. Untuk scene pembuka berikutnya, tambahkan
object baru di akhir daftar; urutan object menentukan urutan tampil.

### Menambah percakapan karakter

Salin satu object percakapan berikut ke array jalur yang sesuai dalam folder
`story/` untuk web, atau array `start` di `story.json` untuk desktop. Di
JavaScript gunakan koma setelah nama field; di JSON contoh ini bisa langsung
ditempel.

```json
{
  "speaker": "Satya",
  "text": "Tulis ucapan karakter di sini.",
  "bg": "scene3.webp",
  "char": "satya.webp",
  "expression": "senyum",
  "typing_speed": 35
}
```

- `speaker`: nama yang ditampilkan sebagai pembicara.
- `text`: isi ucapan; satu object menghasilkan satu langkah dialog.
- `bg`: nama file background di folder `backgrounds/`.
- `char`: nama gambar dasar karakter di folder `characters/`.
- `expression`: akhiran nama file ekspresi yang akan dicari.
- `typing_speed`: kecepatan ketik dalam karakter per detik.

Semua aset gambar proyek disimpan dalam format WebP. Versi karakter yang telah
diperbesar berada langsung di `characters/` dan menggantikan gambar sebelumnya.

### Menyesuaikan textbox per karakter

Web: buka `story/character-textbox-styles.js` dan tambahkan nilai pada profil
karakter. Kunci profil harus sama dengan nilai `char` pada dialog; misalnya
`char: "satyabatik.webp"` memakai profil `"satyabatik.webp"`. Contoh:

```js
"satyabatik.webp": {
  image: "gui/textbox-satyabatik.webp",
  speakerColor: "#7c3aed",
  speakerFont: "Montserrat, sans-serif",
  speakerSize: "clamp(0.7rem, 1.6vw, 1.2rem)",
  speakerWeight: "700",
  dialogColor: "#21152d",
  dialogFont: "Open Sans, sans-serif",
  dialogSize: "clamp(0.7rem, 1.5vw, 1.1rem)",
  dialogLineHeight: "1.42"
}
```

Letakkan gambar textbox WebP di path yang dipilih, misalnya
`gui/textbox-satyabatik.webp`. Gunakan rasio gambar yang sama dengan textbox
default agar posisi teks tetap pas. Properti yang tidak diisi mengikuti profil
`default`.

Desktop Python: tambahkan profil dengan kunci yang sama ke
`CHARACTER_TEXTBOX_STYLES` di `main.py`. Gunakan `image`, `speaker_color`,
`speaker_font`, `speaker_size`, `dialog_color`, `dialog_font`, dan `dialog_size`.
Font desktop harus terpasang di sistem operasi; versi web memakai font lokal
Open Sans dan Montserrat.

### Memanggil gambar textbox pada dialog tertentu

Tambahkan properti `textbox` langsung ke object dialog. Path dihitung dari folder
utama proyek dan menggantikan gambar pada profil karakter hanya untuk dialog itu.
Jika properti tidak ada atau bernilai `null`, gambar dari profil karakter/default
tetap dipakai.

```js
{
  speaker: "Satya",
  text: "Teks dialog dengan panel khusus.",
  bg: "bgschool.webp",
  char: "satyabatik.webp",
  expression: "senang",
  textbox: "gui/textbox-satyabatik.webp"
},
```

Pastikan file `gui/textbox-satyabatik.webp` tersedia. Properti `textbox` ini
digunakan pada alur web di `story/*.js`; `story.json` berisi alur versi desktop
Python dan tidak digunakan oleh situs web.

### Menyelipkan narasi di antara percakapan

Tambahkan satu object narasi di antara dua object dialog pada array alur yang
sesuai. Untuk web, gunakan `narration` untuk background diam atau
`narration_slide` agar gambar bergerak perlahan dari kanan ke kiri lalu kembali
berulang. Keduanya menampilkan teks di kiri tanpa textbox atau karakter dan
dapat dilanjutkan dengan klik. Versi desktop di `story.json` menggunakan
`narration`.

```js
{
  type: "narration_slide",
  bg: "scene3.webp",
  text: "Narasi singkat yang menghubungkan dua percakapan."
},
```

Animasi `narration_slide` berulang secara default. Untuk menggeser gambar
sekali saja dari kanan ke kiri, tambahkan `slide_loop: false`:

```js
{
  type: "narration_slide",
  bg: "scene3.webp",
  text: "Narasi dengan gambar yang hanya bergeser sekali.",
  slide_loop: false
},
```

Untuk cutscene web tanpa teks, gunakan `narration_video` dan nama file video di
properti `video`. Video diputar tanpa suara sebagai background; scene berlanjut
ketika video selesai atau pemain mengekliknya untuk melewati.

```js
{
  type: "narration_video",
  video: "cutscene.mp4"
},
```

Simpan `cutscene.mp4` di folder `backgrounds/`.

Scene video tidak menampilkan teks. Video dibisukan agar browser dapat memutarnya
otomatis; klik pada area video untuk melewati dan menuju scene berikutnya.

```json
{
  "type": "narration",
  "bg": "scene3.webp",
  "text": "Narasi singkat yang menghubungkan dua percakapan."
},
```

Letakkan object ini setelah dialog yang mendahului narasi dan sebelum dialog
yang mengikutinya. Simpan `scene3.webp` di folder `backgrounds/`.

### Menambahkan musik latar dan efek suara (web)

Simpan file musik di `audio/music/` dan efek suara di `audio/sfx/`. Contoh:

```text
audio/
├── music/
│   ├── menu.mp3
│   └── perjalanan.mp3
└── sfx/
    └── bus-tiba.mp3
```

Tambahkan properti suara ke object scene di salah satu file alur dalam `story/`:

```js
{
  speaker: "Satya",
  text: "Bisnya sudah tiba!",
  bg: "bgschool.webp",
  char: "satya.webp",
  expression: "bahagia",
  bgm: "audio/music/perjalanan.mp3",
  sfx: "audio/sfx/bus-tiba.mp3"
}
```

- `bgm`: musik latar yang diulang. Scene berikutnya tanpa `bgm` meneruskan
  musik yang sedang diputar. Gunakan `"bgm": null` untuk menghentikannya.
- Menu utama menggunakan `audio/music/menu.mp3` dan mengulang musik sampai
  pemain mulai cerita. Klik tombol ♫ di menu untuk memulai musik; browser
  membatasi autoplay sebelum ada interaksi pengguna. Saat cerita selesai dan
  kembali ke menu, musik menu diputar lagi jika audio tidak di-mute.
- `sfx`: efek suara yang diputar saat scene tampil dan dihentikan ketika berpindah
  scene. Scene tanpa `sfx` tidak memutar efek suara baru.
- Path ditulis relatif dari folder utama, tempat `index.html` berada.
- Tombol ♫ di kanan atas menu dan scene dapat menyalakan atau mematikan audio.

Folder `audio/music/` dan `audio/sfx/` berisi petunjuk awal. Tambahkan
`menu.mp3` untuk musik menu, lalu ganti atau lengkapi file audio dengan milik
Anda dan unggah file tersebut ke repository; membuat folder saja belum
menyediakan suara untuk dimainkan. Jika file tidak ditemukan
atau tidak dapat diputar, game menampilkan pesan dan mencatat kesalahan di
console browser. Fitur ini berlaku untuk versi web; versi desktop Python belum
memutar audio.

### Mengembangkan dua jalur cerita web

Scene bersama sampai pilihan ada di `story/common.js`. Pilihan mengarahkan
pemain ke salah satu array yang terpisah:

- `story/adventure.js`: jalur **Ambil** (`adventure`).
- `story/normal.js`: jalur **Jangan hiraukan** (`normal`).

Tambahkan scene baru ke array jalur yang ingin dikembangkan. Urutan object
menentukan urutan tampil. Untuk menambah atau mengubah pilihan, edit `options`
di akhir `story/common.js`; nilai `route` harus sama dengan nama jalur pada
`window.storyRoutes` di file tujuan. Setelah jalur petualangan selesai, game
menjalankan `story/ending_adventure.js`; jalur biasa menjalankan
`story/ending_normal.js`.
Kedua file berisi mini-game yang sama dan dapat diedit secara terpisah.
Setelah mini-game selesai, keduanya menuju dialog penutup di `story/akhir.js`.

### Mini-game mencocokkan bentuk

Pemain menyeret gambar dari kolom kiri ke kotak teks di kanan, atau memilih
gambar lalu memilih kotak teks. Jika cocok, kotak terisi oleh gambar; jika
salah, popup dalam game akan muncul. Tidak ada batas jumlah pasangan di kode;
setiap kolom dapat digulir jika item melebihi ruang yang tersedia. Isi
`speaker` dan `text` untuk menampilkan dialog. Simpan aset gambar puzzle di `mini_games/matching/`.
Contoh gambar lingkaran dan kotak sudah tersedia dalam format WebP. Di
`story/adventure.js`, gunakan helper `matchingScene`:

```js
matchingScene("Susun bentuk", [
  { id: "lingkaran", label: "Lingkaran", image: "mini_games/matching/circle.webp" },
  { id: "kotak", label: "Kotak", image: "mini_games/matching/square.webp" }
]),
```

Letakkan file gambar di `mini_games/matching/`, lalu sesuaikan setiap path
`image`. Path dihitung dari folder yang berisi `index.html`. Tambahkan satu
object untuk setiap pasangan; `id` harus unik. Pastikan gambar yang ingin
dicocokkan memakai `id` yang sama. Untuk bentuk bawaan tanpa gambar, gunakan
`shape: "circle"` atau `shape: "square"` sebagai pengganti `image`.

Untuk menampilkan dialog, tambahkan teks sebagai argumen ketiga. Hilangkan
argumen itu untuk scene tanpa dialog:

```js
matchingScene("Buka jalan", [
  { id: "lingkaran", label: "Lingkaran", image: "mini_games/matching/circle.webp" },
  { id: "kotak", label: "Kotak", image: "mini_games/matching/square.webp" }
], "Pasangkan bentuk yang sama."),
```

### Mini-game ending

Data jalur petualangan ada langsung di `story/ending_adventure.js`, sedangkan
data jalur biasa ada di `story/ending_normal.js`. Kedua file berdiri sendiri;
edit atau tambahkan object mini-game pada file jalur yang ingin diubah. Tidak
ada file helper gabungan.

Pilihan ganda disimpan sebagai object dengan `type: "multiple-choice"` dan
data di dalam `quiz`. `answerId` harus sama dengan `id` jawaban yang benar:

```js
{
  type: "multiple-choice",
  bg: "bgschool.webp",
  quiz: {
    title: "Kuis",
    question: "Pertanyaannya ditulis di sini?",
    options: [
      { id: "a", label: "Jawaban A" },
      { id: "b", label: "Jawaban B" }
    ],
    answerId: "b"
  }
}
```

Puzzle gambar menggunakan `type: "matching"` dan daftar `pairs`. Gambar yang
bisa dipindah berada di kiri, kotak teks di kanan; pasangan benar mengisi kotak
dengan gambar dan pasangan salah memunculkan popup game:

```js
{
  type: "matching",
  bg: "bgschool.webp",
  matching: {
    title: "Cocokkan gambar",
    pairs: [
      { id: "apel", label: "Apel", image: "mini_games/matching/apel.webp" },
      { id: "buku", label: "Buku", image: "mini_games/matching/buku.webp" }
    ]
  }
}
```

Setiap `id` pasangan harus unik. Simpan gambar di folder `mini_games/` dan
gunakan path relatif dari folder utama.

Game penghubung menggunakan `type: "connect"`. `left` berisi tepat empat nama,
`right` berisi tepat empat gambar, dan `answers` memetakan setiap `id` kiri ke
`id` gambar kanan yang benar. Jika semua garis sudah dibuat tetapi ada pasangan
yang salah, popup dalam game akan muncul.

Scene mini-game tanpa properti `speaker`, `text`, dan `char` memakai panel penuh.
Tambahkan properti tersebut di object scene untuk menampilkan karakter dan
kotak dialog. Contoh scene kuis dan penghubung pada kedua file ending memakai
Satya; puzzle mencocokkan memakai panel penuh.

Gambar contoh game menghubungkan berada di `mini_games/connect/`. Ganti file di
folder itu dengan gambar sendiri, lalu sesuaikan properti `image` dan pemetaan
`answers` di file ending yang diinginkan.

Setelah mini-game dari kedua jalur selesai, percakapan penutup dan credit roll
bersama dijalankan dari `story/akhir.js`. Edit scene dialog seperti di
`story/common.js`. Untuk mengganti tulisan credit, edit `credits.text`.

Gambar WebP di folder `gambar_slide/` didaftarkan pada `credits.images` di
`story/akhir.js`. Gambar ditampilkan dalam panel persegi dengan sudut membulat,
berganti setiap 12 detik dengan fade 5 detik, dan berulang sampai credit selesai.
Tombol **Lewati** langsung mengembalikan pemain ke menu utama. Jika daftar
gambar kosong, panel akan menampilkan petunjuk pengisian.
Kecepatan gulir diatur oleh `credits.speed` dalam piksel per detik; angka yang
lebih kecil membuat teks bergerak lebih lambat (nilai awal `18`). Tombol
**Lewati** dapat digunakan untuk langsung kembali ke menu.

Pilihan bercabang, mini-game ending, dan credit roll ini berlaku pada versi web.
Versi desktop menggunakan `story.json` dengan alur terpisahnya sendiri.

Scene dialog saat ini, sesuai urutan tampil:

- Satya tiba dan bersiap untuk study tour — `senyum`.
- Satya menunggu bus — `bingung`.
- Bus tiba — `bahagia`.
- Satya merasa khawatir — `sedih`.
- Satya bertekad mencari pelaku — `marah`.
- Satya menyemangati diri — `semangat`.
- Pemain memilih jalur petualangan atau jalur biasa.
- Jalur biasa berlanjut ke scene 7 — `bahagia`.

### Ekspresi karakter

Nilai `expression` harus cocok dengan akhiran nama file gambar ekspresi.
Contohnya, `char: "satya.webp"` dan `expression: "senyum"` akan mencari
`characters/satya_senyum.webp`. Ekspresi yang tersedia:

| Nilai `expression` | Arti / kapan digunakan | Nama file contoh |
|---|---|---|
| `senyum` | Senang atau ramah | `satya_senyum.webp` |
| `bingung` | Tidak mengerti atau ragu | `satya_bingung.webp` |
| `kaget` | Terkejut mendadak | `satya_kaget.webp` |
| `sedih` | Sedih atau khawatir | `satya_sedih.webp` |
| `marah` | Kesal atau marah | `satya_marah.webp` |
| `semangat` | Bertekad atau menyemangati | `satya_semangat.webp` |
| `malu` | Gugup atau tersipu | `satya_malu.webp` |
| `bahagia` | Sangat senang atau lega | `satya_bahagia.webp` |

Scene dengan `expression: "marah"` akan membuat layar bergetar singkat saat
dimulai.

Ganti `satya` dengan nama dasar karakter lain jika menggunakan karakter
berbeda. Jika file ekspresi khusus tidak ditemukan, game mencoba gambar dasar
karakter, misalnya `characters/satya.webp`.

### Memasukkan gambar sendiri

- Latar: simpan gambar WebP di `backgrounds/`, lalu sesuaikan nama `bg` pada
  dialog cerita. Latar scene web memakai `cover` dengan posisi tengah. Gambar
  menu disesuaikan ke lebar layar dan ditambatkan ke atas agar sisi kiri-kanan
  serta bagian atasnya tetap terlihat. Gerakan zoom scene pembuka dinonaktifkan
  pada ponsel agar sisi gambar tidak ikut terpotong.
- Karakter: simpan gambar WebP dasar, misalnya `characters/satya.webp`. Untuk
  ekspresi khusus gunakan nama seperti `characters/satya_senyum.webp` dan
  `characters/satya_sedih.webp`. Jika gambar ekspresi tidak ada, game mencoba
  gambar dasar lalu menampilkan placeholder bila keduanya tidak tersedia.
- Tombol menu: simpan gambar sebagai `gui/start_button.webp`. Bila belum ada,
  tombol play berbentuk simbol akan digunakan.
- Tombol keluar: simpan gambar sebagai `gui/exit.webp`.
- Panel dialog web: gambar default ada di `textbox/textbox.webp`. Versi desktop
  Python menggunakan `gui/textbox.webp`.
- Font dialog: Open Sans disimpan di `gui/OpenSans-Regular.ttf`; nama karakter
  menggunakan Montserrat Bold di `gui/Montserrat-Bold.ttf`. Sertakan file
  lisensi OFL masing-masing saat mengunggah font ini.

Scene pembuka web berada di `openingScenes` pada `index.html`; dialog web berada
di folder `story/`. `OPENING_SCENES` dan `story.json` dipakai oleh versi desktop
Python. Perbarui data yang relevan di kedua versi jika ingin isinya tetap sama.

## Versi desktop Python (opsional)

`main.py` adalah versi desktop terpisah. Untuk menjalankannya, pasang Python dan
dependensi dengan `pip install -r requirements.txt`, kemudian jalankan
`python main.py`. Situs GitHub Pages tidak memakai versi desktop ini.
