-- ==============================================================================
-- 10_terbitkan_artikel_08_10.sql — SahabatDiabet
-- Memperbarui isi final artikel edukasi 08, 09, dan 10 (tanpa mengubah video_url)
-- lalu menerbitkannya (published = true) dengan penjaga keamanan penanda draf.
-- Jalankan di Supabase SQL Editor SETELAH 09_konten_edukasi.sql dijalankan.
-- ==============================================================================

BEGIN;

-- 1. Perbarui content artikel 08, 09, dan 10 berdasarkan title persis (hanya yang masih draf)
UPDATE public.education_articles
SET content = $md$Hipoglikemia adalah kondisi ketika kadar glukosa darah turun terlalu rendah, yaitu **kurang dari 70 mg/dL**. Penurunan kadar gula darah ini perlu diwaspadai oleh setiap penyandang diabetes, terutama pada pasien lanjut usia karena dampaknya dapat berbahaya dan pemulihan kesadarannya lebih lambat.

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

Perlu diingat bahwa sebagian orang dapat tetap menunjukkan gejala meskipun kadar glukosa darahnya tampak normal, dan sebaliknya sebagian orang tidak merasakan gejala meskipun kadar glukosa darahnya rendah.

Sebagai ketentuan penggunaan aplikasi SahabatDiabet, apabila gejala di atas muncul atau hasil pemeriksaan Anda di aplikasi berlabel **"Rendah"**, segera hubungi perawat pendamping atau fasilitas kesehatan terdekat.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 71, 142–143, dan 145 (Tabel 31 dan Tabel 32).

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$
WHERE title = 'Mengenali Gula Darah Rendah (Hipoglikemia)'
  AND published = false;

UPDATE public.education_articles
SET content = $md$Kadar gula darah yang sangat tinggi dan tidak terkendali dapat memicu penyulit akut yang berbahaya bagi penyandang diabetes melitus.

## Keadaan Gawat yang Membutuhkan Rumah Sakit

Pedoman pelayanan klinis nasional menegaskan dua komplikasi akut akibat kadar gula darah sangat tinggi yang paling serius:

- **Ketoasidosis Diabetik (KAD)**: Kondisi gawat akibat kekurangan insulin berat yang disertai peningkatan kadar glukosa darah, dehidrasi berat, pembentukan benda keton di dalam darah, serta tanda dan gejala asidosis.
- **Status Hiperglikemi Hiperosmolar (SHH)**: Kondisi gawat ketika terjadi peningkatan glukosa darah sangat tinggi dan osmolaritas darah sangat meningkat, tanpa tanda dan gejala asidosis.

Kedua keadaan tersebut memiliki angka kesakitan dan risiko kematian yang tinggi. Oleh karena itu, pasien dengan keadaan ketoasidosis diabetik maupun status hiperglikemi hiperosmolar **memerlukan perawatan di rumah sakit** untuk mendapatkan penanganan medis yang memadai.

## Arti Label "Di Atas Target" di Aplikasi

Sebagai ketentuan tampilan di aplikasi SahabatDiabet, hasil pengukuran yang melebihi batas target kendali pada tabel rujukan akan diberi label **"Di atas target"**. Apabila hasil Anda berulang kali berada di atas target atau Anda merasa tidak sehat, segera hubungi perawat pendamping untuk mendapatkan arahan lebih lanjut.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 16, 71, 136, dan 150.

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$
WHERE title = 'Mengenali Gula Darah Sangat Tinggi dan Keadaan Gawat'
  AND published = false;

UPDATE public.education_articles
SET content = $md$Aplikasi SahabatDiabet dirancang untuk membantu Anda mencatat hasil gula darah dan mengingat jadwal minum obat sehari-hari. Aplikasi ini **bukan alat diagnosis** dan **tidak menggantikan layanan gawat darurat medis**.

## Ketentuan Menghubungi Perawat di Aplikasi

Sebagai ketentuan penggunaan aplikasi SahabatDiabet, Anda dianjurkan menghubungi perawat pendamping apabila mengalami salah satu keadaan berikut:

- Hasil pemeriksaan gula darah di aplikasi berlabel **"Rendah"** atau Anda merasakan gejala gula darah rendah (seperti gemetar, berkeringat banyak, pusing, bingung, atau tubuh terasa lemah).
- Hasil pemeriksaan gula darah berulang kali berlabel **"Di atas target"**.
- Terdapat jadwal minum obat yang berlabel **Terlambat** atau dosis terlewat, atau Anda ragu mengenai jadwal obat yang perlu diminum.
- Anda merasa kurang sehat atau bingung membaca hasil pencatatan di aplikasi.

## Keadaan Darurat dan Menu Darurat

Apabila Anda atau keluarga menghadapi keadaan gawat (seperti penurunan kesadaran, kejang, atau kecurigaan keadaan darurat gula darah sangat tinggi yang membutuhkan perawatan rumah sakit), jangan menunggu balasan catatan di dalam aplikasi.

Segera buka menu **Darurat** di bagian bawah layar untuk menghubungi perawat, rumah sakit rujukan, atau layanan ambulans melalui tombol **Telepon** atau **WhatsApp**, atau langsung datangi fasilitas pelayanan kesehatan terdekat.

## Sumber

- Keputusan Menteri Kesehatan Republik Indonesia Nomor HK.01.07/MENKES/302/2026 tentang Pedoman Nasional Pelayanan Klinis Tatalaksana Diabetes Melitus Tipe 2 Dewasa, Kementerian Kesehatan Republik Indonesia, Tahun 2026, halaman 16, 71, 136, 145, dan 150 (mengenai gejala hipoglikemia serta rujukan kasus krisis hiperglikemia dan hipoglikemia tidak teratasi), dipadukan dengan ketentuan alur penggunaan aplikasi SahabatDiabet.

Informasi ini bersifat umum dan bukan pengganti penilaian tenaga kesehatan. Bila ragu atau merasa tidak sehat, hubungi perawat atau fasilitas kesehatan.$md$
WHERE title = 'Kapan Harus Menghubungi Perawat atau Layanan Darurat'
  AND published = false;

-- 2. Terbitkan artikel 08, 09, dan 10 hanya jika tidak ada penanda draf tersisa
UPDATE public.education_articles
SET published = true
WHERE title IN (
  'Mengenali Gula Darah Rendah (Hipoglikemia)',
  'Mengenali Gula Darah Sangat Tinggi dan Keadaan Gawat',
  'Kapan Harus Menghubungi Perawat atau Layanan Darurat'
)
AND content NOT LIKE '%[BELUM ADA SUMBER]%'
AND content NOT LIKE '%[PERLU PERSETUJUAN%'
AND content NOT LIKE '%[DITENTUKAN%';

-- 3. Verifikasi hasil penerbitan
SELECT title, published, length(content) AS content_length
FROM public.education_articles
WHERE title IN (
  'Mengenali Gula Darah Rendah (Hipoglikemia)',
  'Mengenali Gula Darah Sangat Tinggi dan Keadaan Gawat',
  'Kapan Harus Menghubungi Perawat atau Layanan Darurat'
)
ORDER BY created_at DESC;

COMMIT;
