-- ==============================================================================
-- 09_konten_edukasi.sql — Seed Draf Artikel Edukasi (10 Artikel)
--
-- PERHATIAN:
-- JANGAN dijalankan sebelum docs/konten-edukasi ditinjau pembimbing.
-- Seluruh artikel dimasukkan dengan status `published = false` (BELUM TERBIT).
-- `created_at` diisi eksplisit agar urutan `created_at DESC` di halaman Edukasi
-- menampilkan Artikel 01 di posisi paling atas hingga Artikel 10 paling bawah.
--
-- PENTING (Idempoten tanpa menimpa):
-- Skrip ini TIDAK memperbarui artikel yang judulnya sudah ada di tabel.
-- Jika Anda ingin memasukkan ulang draf yang sudah diperbarui, hapus dulu draf
-- lama lewat blok komentar DELETE ... WHERE published = false AND title IN (...)
-- di bagian bawah berkas ini, lalu jalankan ulang skrip ini.
-- ==============================================================================

BEGIN;

INSERT INTO public.education_articles (title, category, content, video_url, published, created_at)
SELECT v.title, v.category, v.content, v.video_url, false, v.created_at
FROM (
  VALUES
  (
    'Mengenal Diabetes Melitus Tipe 2',
    'Dasar Diabetes',
    $md$Diabetes melitus (DM) adalah kondisi menahun ketika kadar gula atau glukosa di dalam darah meningkat. Menurut pedoman klinis nasional, peningkatan ini terjadi karena tubuh mengalami gangguan dalam menghasilkan hormon insulin, atau sel tubuh tidak dapat menggunakan insulin dengan optimal untuk mengolah glukosa sebagai sumber energi.

Pada diabetes melitus tipe 2, masalah utamanya berawal dari kondisi yang disebut resistensi insulin. Seiring berjalannya waktu, kemampuan sel penghasil insulin di pankreas juga dapat menurun secara bertahap. Dahulu banyak orang mengira diabetes tipe 2 hanya muncul pada orang dewasa dan diabetes tipe 1 hanya pada anak-anak, padahal keduanya dapat terjadi pada semua kelompok usia.

## Faktor Risiko yang Perlu Diketahui

Beberapa faktor dapat meningkatkan risiko seseorang mengalami diabetes melitus tipe 2, baik faktor yang tidak dapat diubah maupun faktor yang dapat diperbaiki melalui kebiasaan sehari-hari.

Faktor yang tidak dapat diubah antara lain:
- Riwayat keluarga yang menderita diabetes melitus.
- Pertambahan usia, terutama usia di atas 45 tahun.
- Riwayat melahirkan bayi dengan berat lahir lebih dari 4 kg atau riwayat diabetes saat hamil.
- Riwayat lahir dengan berat badan rendah di bawah 2,5 kg.

Sementara itu, faktor yang dapat diubah meliputi:
- Berat badan berlebih atau obesitas.
- Kurangnya aktivitas fisik dalam keseharian.
- Tekanan darah tinggi dan gangguan kadar lemak darah.
- Pola makan tinggi gula serta rendah serat.

## Mengapa Pengelolaan Rutin Penting

Tujuan pengelolaan diabetes melitus dalam jangka pendek adalah membantu mengurangi keluhan serta menjaga agar kondisi tubuh tetap nyaman dalam menjalani aktivitas harian. Dalam jangka panjang, pengendalian gula darah, tekanan darah, berat badan, dan lemak darah bertujuan untuk mencegah atau memperlambat munculnya berbagai penyulit pada pembuluh darah, jantung, ginjal, mata, dan saraf.

Pengelolaan diabetes dilakukan secara menyeluruh melalui kerja sama antara pasien, keluarga, perawat, dan dokter sesuai rencana perawatan yang telah disepakati.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 9–10, 12–13, dan 73–74.

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:10:00+07'
  ),
  (
    'Komponen Pengelolaan Diabetes',
    'Dasar Diabetes',
    $md$Mengelola diabetes melitus tipe 2 tidak hanya bergantung pada satu langkah saja, melainkan memerlukan gabungan beberapa kebiasaan sehat dan pemantauan rutin. Dalam pedoman pelayanan klinis nasional, penatalaksanaan diabetes dilakukan secara menyeluruh sejak awal agar kendali gula darah tetap terjaga dan risiko penyulit dapat ditekan.

## Beberapa Komponen Utama Pengelolaan di Rumah

Setiap penyandang diabetes dianjurkan untuk menjalankan komponen pengelolaan berikut secara teratur bersama pendampingan keluarga dan tenaga kesehatan:

- **Edukasi dan pemahaman diri**: Mempelajari perjalanan penyakit, makna pemantauan gula darah, cara mengenali gejala gula darah rendah, serta cara memanfaatkan layanan kesehatan yang tersedia.
- **Tata laksana gizi atau pola makan sehat**: Mengatur jadwal makan, jenis makanan, serta jumlah porsi yang seimbang sesuai kebutuhan masing-masing individu.
- **Latihan fisik teratur**: Melakukan aktivitas jasmani secara rutin sesuai kemampuan tubuh untuk membantu kebugaran dan mendukung kerja insulin.
- **Terapi obat sesuai anjuran**: Mengonsumsi obat minum maupun obat suntikan secara aman dan teratur sesuai resep serta arahan dokter atau perawat.
- **Pemantauan glukosa darah mandiri**: Memeriksa kadar gula darah kapiler secara berkala dan memanfaatkan catatan hasil tersebut saat berkonsultasi dengan tenaga kesehatan.

## Peran Keluarga dan Tenaga Kesehatan

Proses pengelolaan ini akan berjalan lebih baik bila melibatkan dukungan keluarga atau pendamping di rumah. Diskusikan secara terbuka hasil catatan harian Anda saat kontrol agar tenaga kesehatan dapat menilai perkembangan kondisi Anda dan menyesuaikan rencana perawatan bila diperlukan.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 13, 16, 18, dan 62.

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:09:00+07'
  ),
  (
    'Cara Memantau Gula Darah di Rumah',
    'Pemantauan Gula Darah',
    $md$Pemantauan glukosa darah mandiri (PGDM) adalah pemeriksaan kadar gula darah menggunakan alat glukometer dengan mengambil setetes darah dari ujung jari (darah kapiler). Alat pengukur berbahan reagen kering yang banyak tersedia cukup praktis dan hasilnya dapat dipercaya selama alat dirawat dan dikalibrasi dengan baik serta digunakan sesuai petunjuk standar.

## Siapa yang Dianjurkan Memeriksa

Pedoman pelayanan klinis menganjurkan pemantauan gula darah mandiri terutama bagi pasien yang direncanakan mendapat terapi insulin maupun pasien yang menjalani terapi insulin, termasuk pada wanita yang merencanakan kehamilan, wanita hamil dengan kadar gula darah tinggi, kejadian hipoglikemia berulang, atau pasien dengan HbA1c yang belum mencapai target setelah terapi. Pemantauan ini juga dianjurkan bagi pasien yang mendapat terapi insulin dosis multipel atau obat pemacu sekresi insulin.

## Kapan Waktu Pemeriksaan Dilakukan

Waktu pemeriksaan disesuaikan dengan tujuan pemantauan serta pengobatan yang sedang dijalani. Dua waktu utama yang paling sering dianjurkan adalah:
- **Sebelum makan (atau puasa)**: Untuk melihat kondisi gula darah dasar sebelum asupan makanan.
- **2 jam sesudah makan**: Untuk menilai respons kenaikan gula darah setelah makan.

Selain dua waktu tersebut, tenaga kesehatan juga dapat menganjurkan pemeriksaan menjelang tidur malam atau saat muncul keluhan yang mengarah pada gula darah rendah.

Seberapa sering Anda perlu memeriksa gula darah di rumah ditentukan perawat atau dokter berdasarkan kestabilan kondisi Anda.

## Mencatat Hasil di Aplikasi

Setiap kali selesai memeriksa dengan glukometer, segera catat angka hasilnya ke dalam menu Gula Darah di aplikasi ini. Pilih jenis pemeriksaan yang sesuai (sebelum makan atau 1–2 jam setelah makan) dan tambahkan catatan singkat bila perlu, agar perawat dapat memantau pola gula darah Anda dari waktu ke waktu.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 10, 62, dan 63 (Tabel 13).

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:08:00+07'
  ),
  (
    'Cara Membaca Hasil Gula Darah di Aplikasi',
    'Pemantauan Gula Darah',
    $md$Setelah Anda memasukkan angka hasil pemeriksaan glukometer pada menu Gula Darah, sistem akan mengelompokkan hasil tersebut secara otomatis berdasarkan tabel nilai rujukan yang tersimpan di dalam aplikasi. Pengelompokan ini dilengkapi warna dan label teks agar mudah dibaca.

Penting untuk diingat bahwa pengelompokan di aplikasi **bukan merupakan diagnosis medis**. Hasil ini hanya membantu Anda dan perawat melihat posisi angka gula darah Anda terhadap batas rujukan yang dipakai aplikasi.

## Arti Kategori pada Aplikasi Saat Ini

Berdasarkan tabel rujukan aplikasi saat ini, hasil pemeriksaan dikelompokkan sebagai berikut:

- **Rendah, waspada hipoglikemia (kuning/oranye)**: Kadar glukosa darah di bawah 70 mg/dL. Pada pedoman klinis nasional, kondisi kadar glukosa darah di bawah 70 mg/dL menandai hipoglikemia.
- **Sebelum makan (puasa)**:
  - **Dalam target (hijau)**: 70 sampai 130 mg/dL pada sistem aplikasi saat ini.
  - **Di atas target (merah)**: 131 mg/dL atau lebih.
- **1 sampai 2 jam setelah makan**:
  - **Dalam target (hijau)**: 70 sampai 179 mg/dL (di bawah 180 mg/dL) pada sistem aplikasi saat ini.
  - **Di atas target (merah)**: 180 mg/dL atau lebih.

## Catatan Mengenai Angka 70–79 mg/dL

Pada pedoman klinis nasional (Tabel 14), sasaran kendali glukosa darah kapiler sebelum makan tertulis **80 sampai 130 mg/dL**, sedangkan batas hipoglikemia adalah **di bawah 70 mg/dL**. Di aplikasi saat ini, angka **70 sampai 79 mg/dL** masih masuk ke dalam kelompok hijau (**Dalam target**) karena batas bawah kategori normal aplikasi dimulai dari 70 mg/dL.

Pastikan Anda selalu memilih jenis pemeriksaan yang tepat (sebelum makan atau 1–2 jam setelah makan) sebelum menekan tombol simpan agar pengelompokan warna dan grafik tren Anda akurat.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 64 (Tabel 14) dan halaman 71.
- Tabel rujukan kendali aplikasi (`glucose_reference_ranges`, sumber PERKENI 2021).

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:07:00+07'
  ),
  (
    'Makan Sehat dan Seimbang',
    'Nutrisi & Gaya Hidup',
    $md$Pengaturan pola makan yang sehat dan seimbang merupakan bagian penting dalam menjaga kendali gula darah, berat badan, tekanan darah, dan kadar kolesterol. Dalam pedoman pelayanan klinis nasional, perencanaan makan bersifat pribadi karena kebutuhan setiap orang berbeda-beda sesuai kondisi kesehatan, kebiasaan sehari-hari, serta pengobatan yang sedang dijalani.

## Prinsip Utama Pola Makan

Penyandang diabetes dianjurkan untuk memperhatikan keteraturan jadwal makan, jenis bahan makanan, serta jumlah porsi yang dikonsumsi. Bagi Anda yang menggunakan obat penurun gula darah atau insulin, ketepatan waktu dan porsi makan sangat membantu menjaga kestabilan gula darah.

Beberapa anjuran pemilihan makanan dalam pedoman meliputi:
- **Pilih karbohidrat berserat dan berindeks glikemik rendah**: Utamakan sumber karbohidrat dari sayuran, buah-buahan, biji-bijian utuh, serta kacang-kacangan. Sebaliknya, makanan manis, pasta, roti putih, nasi putih, sereal rendah serat, dan kentang sebaiknya dibatasi.
- **Hindari minuman manis**: Hindari minuman yang mengandung gula, termasuk jus buah, untuk membantu kendali gula darah dan berat badan.
- **Penuhi kebutuhan serat dan protein**: Konsumsi serat yang cukup dari sayur, buah, serta polong-polongan membantu memperbaiki lonjakan gula darah setelah makan. Pilih sumber protein rendah lemak jenuh seperti ikan, ayam tanpa kulit, produk susu rendah lemak, serta kacang-kacangan.
- **Batasi lemak jenuh dan garam**: Kurangi makanan tinggi lemak jenuh dan batasi asupan garam atau natrium harian, terutama bila Anda juga memiliki tekanan darah tinggi.

## Konsultasikan Rencana Makan Anda

Jika Anda memiliki kondisi khusus seperti gangguan ginjal atau perubahan berat badan, diskusikan rencana makan yang paling sesuai bersama perawat, dokter, atau ahli gizi.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 18–19 dan 23–29 (termasuk Tabel 9).

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:06:00+07'
  ),
  (
    'Tetap Aktif Bergerak dengan Aman',
    'Nutrisi & Gaya Hidup',
    $md$Latihan fisik yang dilakukan secara teratur sangat bermanfaat bagi penyandang diabetes melitus tipe 2. Selain menjaga kebugaran tubuh, olahraga rutin membantu menurunkan berat badan berlebih dan memperbaiki kepekaan tubuh terhadap insulin, sehingga kadar gula darah dapat lebih terkendali.

Perlu diingat bahwa kegiatan sehari-hari biasa belum termasuk ke dalam latihan jasmani yang terstruktur.

## Anjuran Latihan Fisik Menurut Pedoman

Pedoman pelayanan klinis nasional menganjurkan program latihan fisik teratur dengan ketentuan berikut:
- **Jenis olahraga**: Latihan bersifat aerobik dengan intensitas sedang, seperti jalan cepat, bersepeda santai, jogging, atau berenang.
- **Durasi dan frekuensi**: Dilakukan 3 hingga 5 hari dalam seminggu, masing-masing selama sekitar 30 sampai 45 menit, sehingga mencapai total sekitar **150 menit per minggu**.
- **Jeda istirahat**: Usahakan jarak antar hari latihan tidak lebih dari 2 hari berturut-turut agar manfaatnya bagi kendali gula darah tetap terjaga.

## Hal yang Perlu Diperhatikan Sebelum Memulai

Latihan jasmani sebaiknya disesuaikan dengan usia dan tingkat kebugaran masing-masing orang. Bagi penyandang diabetes tanpa keluhan berat, aktivitas fisik intensitas ringan hingga sedang seperti berjalan cepat umumnya dapat dimulai secara bertahap. Namun, bila Anda berencana melakukan latihan berintensitas tinggi atau memiliki kondisi penyulit tertentu, pemeriksaan medis terlebih dahulu sangat diperlukan. Bila ada penyulit diabetes, jenis latihan ditentukan oleh dokter.

Sebelum memulai program olahraga baru atau mengubah intensitas latihan Anda, tanyakan dan konsultasikan terlebih dahulu dengan perawat atau dokter yang merawat Anda.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 30–32.

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:05:00+07'
  ),
  (
    'Pentingnya Minum Obat Secara Teratur',
    'Pengobatan',
    $md$Penggunaan obat diabetes secara aman dan teratur merupakan salah satu perilaku hidup sehat utama dalam mengelola diabetes melitus. Ketika perubahan pola makan dan aktivitas fisik dilakukan bersamaan dengan pengobatan yang dianjurkan, risiko munculnya komplikasi jangka pendek maupun jangka panjang dapat ditekan.

Pedoman pelayanan klinis juga menekankan pentingnya memahami hubungan antara asupan makanan, aktivitas fisik, serta obat yang Anda konsumsi. Jadwal makan dan aktivitas harian yang tidak seimbang dengan waktu kerja obat dapat memengaruhi kestabilan gula darah. Karena itu, ikuti selalu jadwal dan aturan minum obat yang telah ditetapkan oleh dokter atau perawat Anda.

## Menggunakan Fitur Jadwal di Aplikasi

Aplikasi SahabatDiabet menyediakan menu **Jadwal** untuk membantu Anda mengingat waktu minum obat harian:
- **Melihat daftar dosis hari ini**: Buka menu Jadwal atau lihat kartu **Obat Berikutnya** di halaman Beranda.
- **Menandai sudah diminum**: Tombol **"Sudah diminum"** akan aktif mulai beberapa saat sebelum jam jadwal tiba. Tekan tombol tersebut setiap kali Anda selesai meminum obat sesuai jadwal.
- **Penanda keterlambatan**: Jika dosis belum ditandai hingga melewati batas waktu tunggu, aplikasi akan menandainya sebagai **Terlambat** agar Anda dan perawat mengetahui catatan kepatuhan harian.

Perlu diperhatikan bahwa pengingat pada aplikasi ini **hanya tampil di dalam layar saat aplikasi dibuka** dan mengacu pada zona waktu Indonesia Barat (WIB). Aplikasi tidak mengirimkan alarm atau notifikasi ke luar layar HP.

Jadwal ini diatur oleh perawat. Jangan mengubah dosis sendiri. Hubungi perawat jika ragu.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 16, 18, 74, dan 144.

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:04:00+07'
  ),
  (
    'Mengenali Gula Darah Rendah (Hipoglikemia)',
    'Deteksi Dini',
    $md$Hipoglikemia adalah kondisi ketika kadar glukosa darah turun terlalu rendah, yaitu **kurang dari 70 mg/dL**. Penurunan kadar gula darah ini perlu diwaspadai oleh setiap penyandang diabetes karena dapat berdampak serius apabila tidak segera dikenali, terutama pada pasien lanjut usia.

Menurut pedoman klinis nasional, kondisi ini lebih berisiko dialami oleh pasien yang menggunakan insulin atau obat penurun gula darah golongan pemacu sekresi insulin, pasien dengan gangguan fungsi ginjal atau hati, pasien lanjut usia, riwayat lama menderita diabetes, atau pasien dengan gangguan kesadaran terhadap tanda gula darah rendah.

## Tanda dan Gejala yang Dapat Muncul

Pedoman klinis mengelompokkan gejala gula darah rendah menjadi dua kelompok utama:

- **Gejala otonom (adrenergik)**:
  - Rasa lapar mendadak.
  - Banyak berkeringat dan tampak pucat.
  - Jantung berdebar-debar, gemetar, atau merasa gelisah.
  - Kesemutan ringan.
- **Gejala neuroglikopenik (kekurangan glukosa pada otak)**:
  - Tubuh terasa lemah, lesu, atau pusing.
  - Kebingungan, perubahan sikap, atau sulit berkonsentrasi.
  - Pandangan menjadi kabur atau melihat ganda.
  - Penurunan kesadaran, kejang, hingga koma pada keadaan berat.

Berdasarkan tingkat keparahannya, pedoman membagi hipoglikemia menjadi derajat 1 (glukosa darah 54 sampai kurang dari 70 mg/dL), derajat 2 (kurang dari 54 mg/dL), dan derajat 3 apabila terjadi perubahan mental atau gangguan fisik yang memerlukan bantuan orang lain.

Perlu diingat bahwa sebagian orang dapat tetap merasa bergejala meskipun kadarnya tampak normal, dan sebaliknya ada pula yang tidak merasakan gejala walau gula darahnya sudah rendah.

[PERLU PERSETUJUAN PEMBIMBING] Segera hubungi perawat atau fasilitas kesehatan terdekat apabila Anda merasakan gejala di atas atau hasil glukometer menunjukkan nilai di bawah batas target rendah pada aplikasi.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 71, 142–143, dan 145 (Tabel 31 dan Tabel 32).

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:03:00+07'
  ),
  (
    'Mengenali Gula Darah Sangat Tinggi dan Keadaan Gawat',
    'Deteksi Dini',
    $md$Kadar gula darah yang sangat tinggi dan tidak terkendali dapat memicu penyulit akut yang berbahaya bagi penyandang diabetes melitus.

## Gejala Klasik Hiperglikemia

[BELUM ADA SUMBER] Rincian gejala klasik hiperglikemia bagi pasien belum dicantumkan di sini karena tidak terurai dalam dokumen pedoman klinis yang dirujuk. Istilah "gejala klasik diabetes" hanya disebut secara umum pada bagian kriteria diagnosis. Daftar gejala tersebut akan dilengkapi setelah tersedia sumber terverifikasi dari pembimbing.

## Keadaan Gawat yang Membutuhkan Rumah Sakit

Pedoman pelayanan klinis nasional menegaskan dua kondisi penyulit akut akibat gula darah sangat tinggi yang sangat berbahaya:

- **Ketoasidosis Diabetik (KAD)**: Kondisi gawat akibat kekurangan insulin berat yang disertai penumpukan asam dan zat keton di dalam darah serta dehidrasi berat.
- **Status Hiperglikemi Hiperosmolar (SHH)**: Kondisi gawat ketika osmolaritas darah sangat meningkat disertai kadar glukosa sangat tinggi, tanpa tanda asidosis yang menonjol.

Kedua keadaan tersebut memiliki angka kesakitan dan risiko kematian yang tinggi. Oleh karena itu, pasien dengan kecurigaan ketoasidosis diabetik maupun status hiperglikemi hiperosmolar **harus segera dirujuk dan mendapatkan perawatan di rumah sakit** agar ditangani oleh tenaga medis secara memadai.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 11, 16, 71, 136, dan 150.

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:02:00+07'
  ),
  (
    'Kapan Harus Menghubungi Perawat atau Layanan Darurat',
    'Deteksi Dini',
    $md$*(Kerangka artikel — isi klinis menunggu penyusunan dan persetujuan pembimbing)*

Aplikasi SahabatDiabet dirancang untuk membantu Anda mencatat gula darah dan mengingat jadwal minum obat sehari-hari. Aplikasi ini **bukan alat diagnosis** dan **tidak menggantikan layanan gawat darurat medis**.

## Situasi yang Memerlukan Menghubungi Perawat

Anda dianjurkan untuk menghubungi perawat pendamping melalui nomor kontak yang tersedia apabila:
- Merasa bingung membaca hasil pencatatan atau jadwal minum obat.
- Merasakan keluhan fisik yang tidak biasa atau merasa kurang sehat.
- [DITENTUKAN PEMBIMBING/PERAWAT] *(Daftar tanda dan gejala khusus yang perlu dilaporkan kepada perawat akan diisi setelah ditetapkan bersama pembimbing).*

## Keadaan Gawat Darurat

Apabila Anda atau keluarga menghadapi keadaan darurat yang membutuhkan pertolongan medis segera, jangan menunggu balasan catatan di dalam aplikasi. Segera buka menu **Darurat** di bagian bawah layar untuk menghubungi perawat, rumah sakit rujukan, atau layanan ambulans melalui tombol **Telepon** atau **WhatsApp**, atau langsung datangi fasilitas pelayanan kesehatan terdekat.

[DITENTUKAN PEMBIMBING/PERAWAT] *(Daftar tanda bahaya medis spesifik yang mengharuskan pasien langsung ke IGD akan dilengkapi setelah disepakati bersama pembimbing berdasarkan sumber klinis yang berlaku).*

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 16, 71, dan 150 (rujukan kasus krisis hiperglikemia dan hipoglikemia tidak teratasi).

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$,
    NULL::text,
    timestamptz '2026-01-01 08:01:00+07'
  )
) AS v(title, category, content, video_url, created_at)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.education_articles e
  WHERE e.title = v.title
);

-- ------------------------------------------------------------------------------
-- KUERI PENGAMAN (WAJIB DIJALANKAN SEBELUM & SESUDAH MENERBITKAN ARTIKEL)
-- Hasil kueri ini HARUS 0 baris (tidak boleh ada penanda draf pada artikel tayang).
-- ------------------------------------------------------------------------------
-- SELECT title
-- FROM public.education_articles
-- WHERE published
--   AND (
--     content LIKE '%[BELUM ADA SUMBER]%'
--     OR content LIKE '%[PERLU PERSETUJUAN%'
--     OR content LIKE '%[DITENTUKAN%'
--     OR content LIKE '%Kerangka artikel%'
--   );

-- ------------------------------------------------------------------------------
-- BLOK A (TIDAK AKTIF): TERBITKAN ARTIKEL 01–07
-- Boleh dibuka komentarnya setelah artikel 01–07 ditinjau oleh pembimbing.
-- ------------------------------------------------------------------------------
-- UPDATE public.education_articles
-- SET published = true
-- WHERE title IN (
--   'Mengenal Diabetes Melitus Tipe 2',
--   'Komponen Pengelolaan Diabetes',
--   'Cara Memantau Gula Darah di Rumah',
--   'Cara Membaca Hasil Gula Darah di Aplikasi',
--   'Makan Sehat dan Seimbang',
--   'Tetap Aktif Bergerak dengan Aman',
--   'Pentingnya Minum Obat Secara Teratur'
-- );

-- ------------------------------------------------------------------------------
-- BLOK B (TIDAK AKTIF): TERBITKAN ARTIKEL 08, 09, 10
-- PERINGATAN: JANGAN dibuka sebelum seluruh penanda [BELUM ADA SUMBER],
-- [PERLU PERSETUJUAN], [DITENTUKAN] dihapus dan isi disetujui pembimbing.
-- ------------------------------------------------------------------------------
-- UPDATE public.education_articles
-- SET published = true
-- WHERE title IN (
--   'Mengenali Gula Darah Rendah (Hipoglikemia)',
--   'Mengenali Gula Darah Sangat Tinggi dan Keadaan Gawat',
--   'Kapan Harus Menghubungi Perawat atau Layanan Darurat'
-- );

-- ------------------------------------------------------------------------------
-- BLOK OPSIONAL (TIDAK AKTIF): HAPUS DRAF UNTUK MEMASUKKAN ULANG
-- Jalankan blok ini jika Anda memperbarui isi artikel draf, lalu jalankan ulang
-- skrip 09_konten_edukasi.sql ini.
-- ------------------------------------------------------------------------------
-- DELETE FROM public.education_articles
-- WHERE published = false
--   AND title IN (
--     'Mengenal Diabetes Melitus Tipe 2',
--     'Komponen Pengelolaan Diabetes',
--     'Cara Memantau Gula Darah di Rumah',
--     'Cara Membaca Hasil Gula Darah di Aplikasi',
--     'Makan Sehat dan Seimbang',
--     'Tetap Aktif Bergerak dengan Aman',
--     'Pentingnya Minum Obat Secara Teratur',
--     'Mengenali Gula Darah Rendah (Hipoglikemia)',
--     'Mengenali Gula Darah Sangat Tinggi dan Keadaan Gawat',
--     'Kapan Harus Menghubungi Perawat atau Layanan Darurat'
--   );

-- ------------------------------------------------------------------------------
-- BLOK OPSIONAL: HAPUS ARTIKEL CONTOH LAMA (TIDAK AKTIF)
-- Buka komentar hanya setelah artikel baru di atas ditinjau & diterbitkan.
-- ------------------------------------------------------------------------------
-- DELETE FROM public.education_articles
-- WHERE title = 'Pentingnya Menjaga Pola Makan dan Gula Darah Stabil (Contoh)';

-- ------------------------------------------------------------------------------
-- BLOK OPSIONAL: KANDIDAT VIDEO YOUTUBE (TIDAK AKTIF / BELUM DIVERIFIKASI)
-- JANGAN diaktifkan sebelum pemilik memverifikasi kanal, pembicara, dan isi video
-- sesuai daftar periksa di docs/konten-edukasi/video-kandidat.md.
-- ------------------------------------------------------------------------------
-- UPDATE public.education_articles
-- SET video_url = 'https://www.youtube.com/watch?v=xhOMO7g-W64'
-- WHERE title = 'Mengenal Diabetes Melitus Tipe 2';
--
-- UPDATE public.education_articles
-- SET video_url = 'https://www.youtube.com/watch?v=AvmIYohwp8g'
-- WHERE title = 'Cara Memantau Gula Darah di Rumah';
--
-- UPDATE public.education_articles
-- SET video_url = 'https://www.youtube.com/watch?v=sjYAG2hSR-4'
-- WHERE title = 'Mengenali Gula Darah Rendah (Hipoglikemia)';
-- -- Cadangan untuk hipoglikemia: https://www.youtube.com/watch?v=fdEEkAnBXGc

COMMIT;
