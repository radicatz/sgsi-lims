# Pertanyaan untuk Tim SGSI

Disusun 27 November 2026, untuk aplikasi SGSI LIMS versi 1. Diperbarui 3 Desember 2026 dengan jawaban tim SGSI: pertanyaan yang sudah dijawab ditandai **(sudah dijawab)**, dan pertanyaan lanjutan ditandai **(Wajib)** atau **(Segera)**.

Bapak/Ibu yang terhormat,

Aplikasi sudah selesai dibangun sampai tahap akhir. Supaya bisa dipakai di lab (go-live), kami butuh jawaban dan beberapa file dari tim SGSI. Dokumen ini berisi semua pertanyaan yang masih terbuka, dikelompokkan menurut siapa yang paling tepat menjawab.

## Cara memakai dokumen ini

- Jawab dengan kata-kata biasa. Tidak perlu formal.
- Kalau jawabannya berupa file (misalnya daftar Excel), kirim apa adanya. Tidak perlu dirapikan.
- Kalau belum bisa menjawab, tidak apa-apa. Setiap pertanyaan punya bagian **"Kalau belum dijawab"**: itu pilihan yang kami pakai sementara, supaya pekerjaan tetap jalan. Jawaban Bapak/Ibu bisa mengubahnya kapan saja.
- Pertanyaan bertanda **(Wajib)** harus dijawab sebelum go-live. Bertanda **(Segera)** perlu dijawab lebih dulu karena pekerjaan lain menunggu.

## Istilah yang dipakai

| Istilah | Artinya |
| --- | --- |
| **RoA** | Report of Analysis: laporan hasil analisis internal per batch |
| **CoA** | Certificate of Analysis: sertifikat hasil analisis untuk klien |
| **Batch** | Kelompok sampel yang dianalisis bersama |
| **Job order** | Permintaan kerja dari klien |
| **CSO** | Customer Service Officer |
| **Go-live** | Hari aplikasi mulai dipakai lab untuk pekerjaan sungguhan |
| **UAT** | Uji coba oleh staf lab di HP dan tablet mereka sendiri sebelum go-live |

## Ringkasan

| No. | Topik | Yang menjawab | Prioritas | Status (3 Desember 2026) |
| --- | --- | --- | --- | --- |
| A1 sampai A7 | Tempat aplikasi berjalan, alamat web, email, akun | Tim IT SGSI | Segera | Sudah dijawab, kecuali lanjutan A4 (satu email satu orang) |
| B1 sampai B5 | Daftar klien, drill hole, staf, volume sampel | Admin lab dan geologi | Wajib | Sudah dijawab, kecuali lanjutan B3 (daftar staf) |
| C1 sampai C8 | Metode, perhitungan, jenis uji | Manajer mutu atau kepala lab | Wajib | C1, C3, C4 sudah dijawab. Tersisa lanjutan C1 (Rapid), C2, C5, C6, C7. C8 digabung ke C1 |
| D1 sampai D5 | Kode sampel, nomor batch, penerimaan, label | CSO, tim Preparation, Pak Hans | Wajib | Belum dijawab |
| E0 sampai E8 | Dokumen untuk klien, isi dan tanda tangan laporan | Manajer lab dan Lab admin | E0 Segera, lainnya Wajib | Belum dijawab. E0 baru |
| F1 | Pemberitahuan di aplikasi | Manajer lab | Wajib | Belum dijawab |
| G1 dan G2 | Privasi dan data pribadi | Manajer lab dan IT | Wajib | Belum dijawab |
| H1 dan H2 | Uji coba, pelatihan, tanggal go-live | Manajer lab | Wajib | Belum dijawab |
| I1 sampai I3 | Hal yang boleh dijawab nanti | Berbagai pihak | Boleh nanti | Belum dijawab |

---

## A. Tempat aplikasi berjalan (Tim IT SGSI)

Bagian ini paling mendesak. Server, alamat web, dan pengiriman email tidak bisa disiapkan sebelum pertanyaan A1 sampai A3 dijawab.

### A1. Aplikasi dijalankan di mana? (sudah dijawab)

**Jawaban (3 Desember 2026):** Awalnya di VPS Hostinger. Nantinya mungkin pindah ke layanan Google yang lebih hemat biaya (Google Cloud, Firebase Hosting, dan sejenisnya), karena SGSI sudah berlangganan beberapa layanan Google.

**Yang kami lakukan:** Aplikasi dipasang di VPS Hostinger. Kedua pilihan database (cloud dan server sendiri) sudah kami siapkan dan uji (2 Desember 2026), jadi database bisa berjalan di VPS yang sama tanpa mengubah aplikasi. Untuk pindah ke Google nanti: halaman web bisa dipindah ke Firebase Hosting, dan program server ke Google Cloud. Google Sites tidak bisa menjalankan aplikasi ini, karena hanya untuk halaman web biasa.

### A2. Alamat web dan akses domain (sudah dijawab)

**Jawaban (3 Desember 2026):** Developer sudah diberi akses ke Niagahoster, jadi bisa mengatur sendiri nanti. VPS Hostinger disetujui (lihat A1).

**Yang kami lakukan:** Alamat `lims.sgsi-lab.com` diarahkan ke VPS LIMS. Website sgsi-lab.com tidak terganggu.

### A3. Email pengirim (sudah dijawab)

**Jawaban (3 Desember 2026):** Developer sudah diberi akses ke Google Workspace, jadi bisa mengatur sendiri nanti.

**Yang kami lakukan:** Membuat kata sandi aplikasi untuk `noreply@sgsi-lab.com` dan mengaktifkan DKIM untuk domain, supaya email undangan dan reset password tidak masuk spam.

### A4. Cara login staf (dijawab sebagian, ada satu pertanyaan lanjutan)

**Jawaban (3 Desember 2026):** Login dengan email kantor, misalnya `gm@sgsi-lab.com` dan `mutu@sgsi-lab.com`.

**Yang kami lakukan:** Login memakai email kantor dan password yang dibuat di aplikasi. Tidak perlu login lewat akun Google.

**Pertanyaan lanjutan (Wajib):** Email seperti `gm@` dan `mutu@` tampaknya email jabatan. Apakah setiap email itu **hanya dipakai satu orang**?

**Kenapa kami tanya:** Setiap akun di aplikasi harus milik satu orang. Log kegiatan mencatat siapa yang mengubah data, dan tanda tangan di laporan tidak boleh dipinjamkan (lihat E1). Kalau satu email dipakai bersama, kami tidak bisa tahu siapa yang sebenarnya melakukannya.

**Jawaban berupa:** "Ya, satu email satu orang", atau daftar email yang dipakai bersama. Daftar lengkapnya bisa digabung dengan B3.

**Kalau belum dijawab:** Satu email dianggap satu orang.

### A5. Internet dan perangkat di lab (sudah dijawab)

**Jawaban (3 Desember 2026):** Koneksi cenderung stabil. Staf memakai berbagai HP, baik Android maupun iOS, jadi aplikasi berbasis web yang bisa dibuka di berbagai perangkat.

**Yang kami lakukan:** Aplikasi sudah berbasis web dan menyesuaikan diri dengan ukuran layar komputer, tablet, dan HP. Uji coba dilakukan di Chrome (Android) dan Safari (iPhone), termasuk koneksi yang terputus saat menyimpan.

### A6. Akun atas nama siapa? (sudah dijawab)

**Jawaban (3 Desember 2026):** SGSI.

**Yang kami lakukan:** Semua akun layanan (server, database, domain, email, GitHub, cadangan) dibuat atas nama SGSI memakai email kantor, dengan developer sebagai administrator kedua.

### A7. Tempat menyimpan cadangan data (sudah dijawab)

**Jawaban (3 Desember 2026):** Boleh di Google Drive kantor.

**Yang kami lakukan:** Cadangan setiap malam (database dan file laporan) dikirim ke folder Google Drive kantor SGSI. Cadangan disimpan 30 hari, dan satu salinan tiap awal bulan disimpan setahun.

---

## B. Data master dan staf (Admin lab dan geologi)

### B1. Daftar klien dan kontak (sudah dijawab)

**Jawaban (3 Desember 2026):** Masih kosong. Belum ada data klien maupun kontak sama sekali.

**Yang kami lakukan:** Aplikasi mulai tanpa klien. CSO menambahkan klien dan kontaknya di aplikasi saat job order pertama masuk.

### B2. Daftar drill hole, seam, dan litologi (sudah dijawab)

**Jawaban (3 Desember 2026):** Belum ada data sama sekali.

**Yang kami lakukan:** Aplikasi mulai dengan daftar kosong. Nama drill hole, seam, dan litologi ditambahkan di aplikasi saat dibutuhkan.

### B3. Daftar staf dan perannya (dijawab sebagian, ada satu pertanyaan lanjutan)

**Jawaban (3 Desember 2026):** Sebagian besar mengikuti peran yang sudah ditetapkan sekarang. Satu orang boleh memegang beberapa peran.

**Yang kami lakukan:** Tujuh peran tetap seperti sekarang, dan satu orang bisa memegang beberapa peran.

**Pertanyaan lanjutan (Wajib):** Mohon kirim daftar staf yang akan memakai aplikasi: nama, email kantor (lihat A4), dan perannya. Perannya: CSO, Lab admin, Preparation, Analis, Supervisor, Manager, dan Superadmin.

**Kenapa kami tanya:** Akun staf dibuat dari daftar ini sebelum uji coba dan go-live.

**Jawaban berupa:** Tabel nama, email, dan peran.

**Kalau belum dijawab:** Akun contoh di tahap uji coba. Go-live menunggu daftar ini.

### B4. Jumlah sampel (sudah dijawab)

**Jawaban (3 Desember 2026):** Kapasitas maksimal lab 40 sampel per hari. Itu bukan rata-rata sampel yang benar-benar masuk.

**Yang kami lakukan:** Uji kecepatan memakai 400 sampel per batch dan 20.000 sampel per tahun. Dengan 40 sampel per hari, lab paling banyak menerima sekitar 12.000 sampel per tahun pada 300 hari kerja. Jadi 20.000 sudah memberi cadangan yang cukup.

### B5. Data lama dari Excel (sudah dijawab)

**Jawaban (3 Desember 2026):** Ya, mulai dari data baru.

**Yang kami lakukan:** Job order lama tidak dimasukkan. Job order baru dicatat di aplikasi sejak go-live.

---

## C. Metode dan perhitungan (Manajer mutu atau kepala lab)

### C1. Daftar metode per parameter (dijawab, ada pertanyaan lanjutan tentang "Rapid")

**Jawaban (3 Desember 2026):** Pakai metode yang sudah ada di aplikasi. Ada satu standar tambahan, yaitu **"Rapid"**. Tolong diteliti dan ditambahkan ke aplikasi.

**Yang kami lakukan:** Metode ASTM, ISO, dan GB/T yang sudah ada, beserta edisi, r, R, dan batas deteksinya, dipakai sebagai daftar resmi. Lab admin tetap bisa mengubahnya di Configuration. "Rapid" ditambahkan sebagai pilihan standar keempat di job order.

**Hasil penelitian kami:** "Rapid" bukan badan standar seperti ASTM, ISO, atau GB/T. Di lab batu bara, "rapid analysis" adalah analisis cepat: sedikit parameter, hasil dalam hitungan jam, dan sering memakai alat instrumen. Contohnya analisis proksimat dengan alat TGA (ASTM D7582). Hasilnya biasanya bersifat sementara, lalu disusul analisis lengkap dengan standar resmi. Lembar kerja pengiriman kapal yang kami punya juga berisi "Rapid Analysis Report": TM, IM, Ash, dan TS per lot, dengan target satu jam.

**Pertanyaan lanjutan (Wajib):** Supaya "Rapid" di aplikasi sama dengan yang lab kerjakan, mohon jawab:
1. Parameter apa saja yang diuji pada Rapid? Misalnya TM, IM, Ash, VM, TS, CV.
2. Metode atau alat apa yang dipakai untuk tiap parameter? Misalnya "TGA ASTM D7582" atau "sama dengan ASTM, waktunya dipersingkat".
3. Berapa target waktunya, dalam jam atau hari?
4. Apakah laporan Rapid ditandai **"sementara"** (preliminary)? Apakah sampelnya kemudian dianalisis lagi dengan ASTM atau ISO?
5. Net CV pada Rapid dihitung dengan rumus standar mana: ASTM, ISO, atau GB/T?

**Kenapa kami tanya:** Setiap standar di aplikasi punya daftar metode sendiri, dan metode itu tercetak di laporan. Net CV juga dihitung mengikuti standar job order (lihat C3).

**Jawaban berupa:** Jawaban per nomor, atau contoh laporan Rapid yang pernah dibuat lab.

**Kalau belum dijawab:** Rapid memakai parameter dan metode ASTM dengan label "Rapid" dan target waktu 1 hari. Net CV mengikuti rumus ASTM. Laporannya tidak ditandai sementara.

### C2. Parameter "Form of Sulphur" dan "Metal in Ash" (Wajib)

**Pertanyaan:** Parameter apa saja yang ada di dua tab ini? Untuk tiap parameter: namanya, satuannya, dan basisnya (misalnya adb atau db).

**Kenapa kami tanya:** Kami hanya tahu nama kedua tab dari SIM Lab, belum tahu isinya.

**Jawaban berupa:** Daftar parameter, atau foto atau contoh form dari lab.

**Kalau belum dijawab:** Dua tab ini dikosongkan di aplikasi sampai daftarnya ada.

### C3. Net Calorific Value (Net CV): memakai standar apa? (sudah dijawab)

**Jawaban (3 Desember 2026):** Standar mengikuti pilihan di job order. Kalau job order memilih ISO, Net CV juga dihitung dengan rumus ISO, dan begitu juga untuk standar lain.

**Yang kami lakukan:** Aplikasi memang sudah bekerja seperti itu. Pertanyaan ini hanya untuk memastikan lab tidak memakai satu rumus tetap untuk semua job order. Rumusnya: ISO 1928, ASTM D5865, dan GB/T 213, sesuai standar batch dari job order. Hidrogen diperkirakan dengan cara Seyler. Net CV dicetak hanya kalau dipilih di job order. Untuk Rapid, lihat C1.

### C4. Pembulatan Fixed Carbon pada basis AR (sudah diputuskan, tidak perlu dijawab)

**Keputusan (3 Desember 2026):** Fixed Carbon (FC) pada tiap basis dihitung dengan **mengonversi nilai ADB**, seperti parameter lain, lalu dibulatkan. Cara ini sama dengan contoh RoA lab (`pdf-roa-contoh.pdf`).

**Dasarnya:** Pada empat sampel di contoh RoA itu, FC basis AR tercetak 32,99, 32,25, 31,13, dan 31,67. Konversi dari nilai ADB menghasilkan angka yang persis sama. Cara lain, yaitu 100 dikurangi TM, Ash, dan VM yang sudah dibulatkan, menghasilkan 33,00, 32,24, 31,14, dan 31,67. Itu selisih 0,01 pada tiga dari empat sampel. Pada basis DB dan DAF, kedua cara menghasilkan angka yang sama.

**Yang perlu dicek lab:** Tidak ada pertanyaan. Saat CoA pertama dicetak, mohon cocokkan FC basis AR dengan dokumen lab sendiri. Kalau ada selisih, kami ubah.

**Catatan:** Contoh RoA itu berasal dari laboratorium lain (PT Jasa Mutu Mineral Indonesia), bukan dari lab SGSI. Lembar kerja pengiriman kapal yang kami punya memakai cara selisih. Kedua sumber tidak sama, jadi pengecekan pada CoA pertama tetap perlu.

### C5. Uji batu bara kokas (Wajib)

**Pertanyaan:** Apakah CSR/CRI, G index, dan Y value dikerjakan sendiri oleh lab SGSI, atau dikirim ke lab lain (subkontrak)?

**Kenapa kami tanya:** Aplikasi menandai uji tersebut "subkontrak" supaya CSO tidak menjanjikan hal yang tidak dikerjakan di lab.

**Jawaban berupa:** Untuk tiap uji: "dikerjakan sendiri" atau "subkontrak".

**Kalau belum dijawab:** CSR/CRI ditandai "subkontrak". Uji lain tampil sebagai uji biasa.

### C6. Jenis sampel (Wajib)

**Pertanyaan:**
1. Jenis sampel apa saja yang diterima lab? Aplikasi sekarang mengenal: Exploration cores, Shipment, Stockpile, dan Channel samples. Apakah itu sudah benar dan lengkap?
2. Apakah sampel produksi dan stockpile benar-benar dikerjakan di lab ini? Kalau ya, apa kodenya dan dari lokasi mana?

**Kenapa kami tanya:** Jenis sampel dipakai di pilihan job order dan di grafik dashboard.

**Jawaban berupa:** Daftar jenis sampel yang benar.

**Kalau belum dijawab:** Empat jenis di atas.

### C7. Target waktu pengerjaan (Wajib)

**Pertanyaan:** Berapa hari target penyelesaian untuk tiap paket layanan lab (misalnya paket Basic dan Full)? Dihitung hari kerja atau hari kalender?

**Kenapa kami tanya:** Dashboard memberi peringatan kalau pekerjaan hampir melewati target. Tanggal selesai yang disarankan di job order juga dihitung dari angka ini.

**Jawaban berupa:** Daftar layanan dan jumlah harinya.

**Kalau belum dijawab:** Basic 5 hari dan Full 10 hari.

### C8. Analisis cepat (digabung ke C1)

Pertanyaan ini sekarang menjadi bagian dari pertanyaan lanjutan C1 tentang standar "Rapid".

---

## D. Penerimaan sampel, kode, dan label (CSO, tim Preparation, Pak Hans)

### D1. Konfirmasi format kode sampel (Wajib)

Format kode ini berasal dari penjelasan Pak Hans. Enam detail di bawah kami putuskan sementara dengan pilihan paling masuk akal, dan **belum dikonfirmasi lab**. Mohon dicek.

Kode sampel dibuat otomatis oleh aplikasi dengan bentuk **`SG.YYMMDD.CCC.BB.NNN`**, contoh `SG.260901.001.RI.001`. Bagian sampel dari kode itu, ditambah nomor lot, menjadi kode pendek, contoh `001.RI.001.Lot01`.

| No. | Pertanyaan | Yang kami pakai sekarang |
| --- | --- | --- |
| 1 | Tanggal di kode (YYMMDD) adalah **tanggal sampel diterima** di lab, bukan tanggal sampel diambil. Benar? | Tanggal diterima. Tanggal pengambilan boleh diisi terpisah |
| 2 | Nomor urut (NNN) dihitung **per perusahaan, per hari**, dan mulai lagi dari 001 setiap hari. Benar? Kalau satu perusahaan mengirim lebih dari 999 sampel dalam sehari, apakah perlu diperlebar? | 001 sampai 999 per hari. Setelah 999, aplikasi menolak dan admin harus memperlebar |
| 3 | Kode cabang (BB) hanya **RI** (Rapak Indah). Apakah ada cabang lain yang menerima sampel? Kalau ada, apa kodenya? | Hanya RI |
| 4 | Kode perusahaan (CCC) 3 angka diberikan **otomatis oleh aplikasi** berurutan saat klien dibuat. Setuju? Atau lab sudah punya kode perusahaan sendiri? | Otomatis. Superadmin bisa mengubahnya sampai sampel pertama klien diterima |
| 5 | Nomor lot selalu **Lot01** kecuali tim Preparation mengubahnya saat penerimaan. Benar? | Lot01 |
| 6 | **Referensi klien** (nama sampel menurut klien) **tidak dicetak** di RoA dan CoA, hanya ada di aplikasi. Benar? | Tidak dicetak |

**Jawaban berupa:** "Benar" atau koreksi per nomor.

**Kalau belum dijawab:** Kolom paling kanan.

### D2. Format nomor batch dan nomor job order (Wajib)

**Pertanyaan:**
1. Bagaimana lab menulis nomor batch? Aplikasi memakai `B-2026-0001` (huruf B, tahun, nomor urut), dan nomor itu tidak boleh sama dengan batch lain di lab.
2. Nomor job order sekarang `JO-2026-0001`. Apakah nomor job order diberikan oleh sistem lain (misalnya sistem klien atau induk perusahaan) yang harus dipakai?

**Kenapa kami tanya:** Nomor ini tercetak di label dan laporan, jadi harus sesuai kebiasaan lab.

**Jawaban berupa:** Contoh nomor batch dan job order yang lab pakai sekarang.

**Kalau belum dijawab:** Format di atas.

### D3. Pilihan isian di aplikasi (Wajib)

**Pertanyaan:** Mohon cek apakah pilihan berikut sudah sesuai dengan kebiasaan lab. Tambah, hapus, atau ganti kata yang kurang tepat.
- **Kondisi sampel saat diterima:** Good, Damaged, Wet, Short, No tag.
- **Alasan menahan sampel (hold):** Damaged, Insufficient, Client request, Other.
- **Cara mengirim CoA ke klien:** Hard copy, Email, WhatsApp, Other.

**Kenapa kami tanya:** Ini tampil sebagai pilihan di layar, jadi harus sama dengan istilah yang lab pakai.

**Jawaban berupa:** "Sudah sesuai" atau daftar yang benar.

**Kalau belum dijawab:** Pilihan di atas.

### D4. Sampel yang datang bertahap (Wajib)

**Pertanyaan:** Seberapa sering sampel dari satu job order datang tidak sekaligus, misalnya sebagian dulu dan sisanya menyusul? Apa yang dilakukan lab sekarang kalau ada sampel yang belum datang saat batch sudah mau mulai dikerjakan?

**Kenapa kami tanya:** Aplikasi mengeluarkan sampel yang belum datang dari batch, lalu menandainya "Awaiting arrival". Kami ingin memastikan cara itu cocok.

**Jawaban berupa:** Perkiraan (jarang, kadang, sering) dan cara yang dipakai sekarang.

**Kalau belum dijawab:** Sampel yang belum datang keluar dari batch saat Start Preparation dan masuk batch baru setelah datang.

### D5. Printer dan ukuran label (Wajib)

**Pertanyaan:** Printer label apa yang dipakai atau akan dibeli (merek dan tipe), dan berapa ukuran labelnya?

**Kenapa kami tanya:** Label berisi kode sampel dan barcode. Ukurannya harus pas.

**Jawaban berupa:** Merek, tipe, dan ukuran label (misalnya 50 x 25 mm).

**Kalau belum dijawab:** Aplikasi membuat lembar label dalam PDF yang dicetak dari browser.

---

## E. CoA dan RoA (Manajer lab dan Lab admin)

### E0. SGSI belum boleh menerbitkan CoA: dokumen apa yang diterima klien? (Segera)

**Yang kami ketahui (3 Desember 2026):** SGSI saat ini belum boleh menerbitkan CoA (Certificate of Analysis), karena ada syarat untuk penerbit CoA yang belum dipenuhi SGSI.

**Pertanyaan:**
1. Selama belum boleh menerbitkan CoA, dokumen hasil apa yang diberikan lab kepada klien? Misalnya "Report of Analysis" atau "Laporan Hasil Uji" yang ditandatangani Manager.
2. Judul dan kalimat apa yang boleh tercetak di dokumen itu? Apakah ada kata yang tidak boleh dipakai, misalnya "Certificate" atau "certify"?
3. Syarat apa yang belum dipenuhi, dan kira-kira kapan SGSI bisa memenuhinya?

**Kenapa kami tanya:** Aplikasi sudah bisa membuat, menandatangani, dan mengirim CoA. Kalau klien tetap menerima dokumen hasil dengan nama lain, proses itu bisa tetap dipakai dengan judul dan kalimat yang diganti. Saat syarat CoA sudah dipenuhi, aplikasi tinggal dikembalikan ke CoA tanpa membuat ulang.

**Jawaban berupa:** Nama dokumen dan contoh judul atau kalimatnya, atau "klien tidak menerima dokumen dari aplikasi".

**Kalau belum dijawab:** Aplikasi menerbitkan **"Report of Analysis"** untuk klien, tanpa kata "Certificate" atau "certify". Tanda tangan, nomor, dan pengirimannya tetap seperti CoA. Pertanyaan E1 sampai E7 di bawah berlaku untuk dokumen ini.

### E1. Siapa yang boleh menandatangani CoA? (Wajib)

**Pertanyaan:** Sudah dijawab bahwa Laboratory Manager yang menandatangani CoA. Pertanyaan lanjutan:
1. Apakah Supervisor boleh menandatangani sendiri tanpa Manager, atau harus selalu Manager?
2. Kalau Manager meminta orang lain menandatangani, bagaimana lab ingin mengontrolnya? Di aplikasi, yang menandatangani adalah orang yang sedang login (tanda tangan tidak bisa dipinjamkan). Mendelegasikan berarti mengganti nama penandatangan di job order, dan setiap penggantian tercatat.

**Kenapa kami tanya:** Lab sendiri bertanya apakah pendelegasian bermasalah dan bagaimana cara mengontrolnya.

**Jawaban berupa:** Aturan siapa boleh menandatangani, beserta gelar dan jabatan yang dicetak.

**Kalau belum dijawab:** Manager menandatangani. Supervisor boleh menandatangani "atas nama" kalau namanya dipilih di job order.

### E2. Apakah tanda tangan pengganti memakai stempel lab? (Wajib)

**Pertanyaan:** Kalau CoA ditandatangani oleh pengganti Manager, apakah stempel lab tetap dicetak?

**Jawaban berupa:** "Ya" atau "tidak".

**Kalau belum dijawab:** Ya. Stempel menandakan lab, dan nama penandatangan tetap tercetak.

### E3. Gambar tanda tangan dan stempel (Wajib)

**Pertanyaan:** Mohon kirim gambar tanda tangan setiap orang yang boleh menandatangani CoA, dan gambar stempel lab. Format PNG dengan latar belakang transparan.

**Kenapa kami tanya:** Gambar yang ada sekarang hanya contoh dan harus diganti sebelum go-live. Setiap orang sebaiknya mengunggah tanda tangannya sendiri.

**Jawaban berupa:** File PNG, atau konfirmasi bahwa setiap penandatangan mengunggahnya sendiri lewat aplikasi.

**Kalau belum dijawab:** Gambar contoh, yang tidak boleh dipakai pada dokumen sungguhan.

### E4. Kode form, revisi, dan kalimat syarat (Wajib)

**Pertanyaan:** Apa kode form dan nomor revisi resmi untuk CoA dan untuk RoA? Dan apa kalimat persis untuk bagian syarat dan ketentuan di bawah CoA?

**Kenapa kami tanya:** Kode yang ada sekarang (`FM-LAB-014 rev 1` untuk CoA dan `FM-LAB-021` untuk RoA) hanya contoh.

**Jawaban berupa:** Kode form dan revisi, dan teks syarat dan ketentuan.

**Kalau belum dijawab:** Kode contoh dan kalimat bawaan.

### E5. Penomoran CoA dan RoA (Wajib)

**Pertanyaan:** Apakah lab punya aturan penomoran sendiri untuk CoA dan RoA?

**Kenapa kami tanya:** Aplikasi memberi nomor CoA dengan bentuk `CoA-{nomor job order}-{revisi}`.

**Jawaban berupa:** Contoh nomor CoA dan RoA yang dipakai sekarang.

**Kalau belum dijawab:** Format bawaan di atas.

### E6. Isi RoA (Wajib)

**Pertanyaan:** Mohon cek tiga hal pada RoA yang dibuat aplikasi:
1. **Date Tested** diisi dengan tanggal nilai pertama sampai tanggal nilai terakhir yang dimasukkan analis. Benar?
2. **Reference order** diisi dengan referensi klien dari job order. Benar?
3. Garis tanda tangan di bawah diberi tulisan **"Laboratory Supervisor"**. Benar?

**Jawaban berupa:** "Benar" atau koreksi per nomor.

**Kalau belum dijawab:** Seperti di atas.

### E7. Tanda tangan elektronik bersertifikat (Wajib)

**Pertanyaan:** Apakah ada klien atau badan akreditasi (KAN) yang mensyaratkan tanda tangan elektronik bersertifikat dari penyelenggara resmi (PSrE)?

**Kenapa kami tanya:** Tanda tangan di aplikasi sekarang berupa gambar tanda tangan dan penandatangan memasukkan password. Itu belum sama dengan tanda tangan elektronik bersertifikat. Kalau diwajibkan, perlu pekerjaan tambahan.

**Jawaban berupa:** "Tidak ada yang mensyaratkan", atau nama klien atau badan yang mensyaratkannya.

**Kalau belum dijawab:** Tanda tangan berupa gambar, dengan kontrol seperti di E1.

### E8. Contoh dokumen nyata (Wajib)

**Pertanyaan:** Mohon kirim:
1. Satu job order nyata sebagaimana CSO menerimanya sekarang (surat penawaran, PO, atau email), beserta CoA yang dikirim untuk job order itu.
2. Satu batch yang sudah selesai, beserta RoA yang sudah ditandatangani.
3. Template CoA yang dipakai sekarang (logo, kalimat, susunan).

**Kenapa kami tanya:** Kami mencocokkan angka dan tampilan aplikasi dengan dokumen lab, sampai sama persis. Sejauh ini kami hanya punya contoh dari lab lain.

**Jawaban berupa:** File PDF atau foto. Data klien boleh dikaburkan.

**Kalau belum dijawab:** Aplikasi mengikuti contoh yang ada. Kecocokan tampilan baru bisa diperiksa setelah job order nyata pertama.

---

## F. Pemberitahuan di aplikasi

### F1. Siapa diberi tahu tentang apa? (Wajib)

**Pertanyaan:** Aplikasi menampilkan pemberitahuan di dalam aplikasi, misalnya "Batch siap diterima", "Analisis selesai", dan "CoA siap ditandatangani". Siapa yang perlu diberi tahu untuk setiap kejadian? Adakah kejadian lain yang perlu diberi tahu?

**Kenapa kami tanya:** Pemberitahuan harus sampai ke orang yang tepat, dan tidak mengganggu orang yang tidak perlu.

**Jawaban berupa:** Daftar kejadian dan nama peran penerimanya.

**Kalau belum dijawab:** Daftar kejadian yang sudah dirancang (N1 sampai N10). Pemberitahuan lewat email tidak ada di versi 1.

---

## G. Privasi dan data pribadi (Manajer lab dan IT)

### G1. Teks Privasi di halaman login (Wajib)

**Pertanyaan:** Halaman login punya tautan **Privacy**. Isinya masih **draf** dan belum dikonfirmasi lab. Isinya: aplikasi menyimpan data staf dan kontak klien, log kegiatan (audit log) disimpan tanpa batas waktu, mengacu pada UU PDP No. 27 Tahun 2022, dan menyebut siapa yang dihubungi untuk pertanyaan data pribadi. Mohon dibaca, lalu:
1. Apakah isinya benar dan boleh dipakai?
2. Siapa nama dan email yang boleh dicantumkan sebagai kontak untuk pertanyaan data pribadi?

**Jawaban berupa:** "Boleh" atau teks perbaikan, ditambah nama dan email kontak.

**Kalau belum dijawab:** Draf dipakai, tapi go-live menunggu konfirmasi lab.

### G2. Berapa lama data harus disimpan? (Wajib)

**Pertanyaan:** Apakah SGSI atau klien punya kewajiban menyimpan data atau menghapusnya setelah jangka waktu tertentu (misalnya data kontak klien, data hasil uji, dokumen CoA)? Apakah ada aturan perlindungan data lain dari SGSI atau klien yang perlu diikuti?

**Jawaban berupa:** Lama penyimpanan per jenis data, atau "belum ada aturan".

**Kalau belum dijawab:** Hanya nama dan email staf yang disimpan sebagai data pribadi. Audit log disimpan tanpa batas waktu. Pemberitahuan lebih dari 90 hari dihapus otomatis.

---

## H. Uji coba, pelatihan, dan go-live (Manajer lab)

### H1. Siapa yang ikut uji coba dan pelatihan? (Wajib)

**Pertanyaan:** Mohon tunjuk satu orang dari tiap kelompok peran untuk uji coba (UAT) memakai HP atau tablet sendiri, dan tentukan siapa yang ikut pelatihan. Kelompoknya: CSO, Lab admin dan Preparation, Analis, Supervisor dan Manager, Superadmin.

**Kenapa kami tanya:** Uji coba oleh pemakai sungguhan menemukan masalah yang tidak terlihat oleh pembuat aplikasi. Pelatihan dilakukan per kelompok peran, memakai alamat uji coba dan panduan satu halaman.

**Jawaban berupa:** Nama peserta per kelompok, dan jadwal yang memungkinkan.

**Kalau belum dijawab:** Kami menjadwalkan ulang saat nama peserta sudah ada.

### H2. Job order nyata pertama dan tanggal go-live (Wajib)

**Pertanyaan:**
1. Kapan target lab mulai memakai aplikasi untuk job order baru sungguhan?
2. Job order nyata mana yang akan dipakai sebagai yang pertama?
3. Bersediakah lab membandingkan CoA pertama yang dicetak aplikasi dengan CoA lab yang biasa, berdampingan, sebelum dikirim ke klien?

**Kenapa kami tanya:** Aplikasi dianggap siap kalau job order baru benar-benar dicatat di aplikasi, bukan lagi di Excel. Sebelum itu, lab perlu menyetujui hasil cetak CoA dan RoA yang pertama.

**Jawaban berupa:** Tanggal target dan nama job order.

**Kalau belum dijawab:** Tanggal go-live ditentukan setelah semua pertanyaan bertanda Wajib dijawab.

---

## I. Boleh dijawab nanti (setelah versi 1)

Pertanyaan berikut tidak menghalangi go-live. Kami mencatatnya supaya tidak terlupa.

### I1. Pengiriman kapal atau tongkang

**Pertanyaan:** Apakah lab SGSI juga mengambil sampel dan menganalisis muatan kapal atau tongkang? Kalau ya, mohon satu set file lengkap: laporan cepat per lot, laporan akhir, dan CoA.

**Kenapa kami tanya:** Alur pengiriman kapal (rata-rata per lot berdasarkan tonase, spesifikasi kontrak pembeli) belum ada di versi 1. File contoh membantu kami merancangnya kemudian.

**Kalau belum dijawab:** Versi 1 hanya melayani pekerjaan eksplorasi dan job order biasa.

### I2. Alat laboratorium

**Pertanyaan:** Kalau suatu saat hasil alat ingin dimasukkan otomatis, alat apa saja yang ada, dan format file hasilnya apa? Mohon satu contoh file per alat.

**Kalau belum dijawab:** Hasil dimasukkan manual oleh analis di versi 1.

### I3. Ekspor untuk perangkat lunak geologi dan penyimpanan laporan

**Pertanyaan:**
1. Apakah ada kebutuhan ekspor data dalam format perangkat lunak geologi tertentu (collar, interval, assay)? Mohon satu contoh file.
2. Apakah laporan harus disimpan di SharePoint? Kalau ya, di situs yang mana?

**Kalau belum dijawab:** Tidak ada ekspor khusus dan tidak ada integrasi SharePoint di versi 1. Laporan dapat diunduh sebagai PDF, XLSX, atau CSV.

---

## Lampiran 1. Yang sudah dijawab (tidak perlu ditanyakan lagi)

| Hal | Jawaban | Tanggal |
| --- | --- | --- |
| Jumlah desimal | 2 desimal, seperti RoA lab | 16 November 2026 |
| Hidrogen untuk Net CV | Diperkirakan (Seyler), bukan diukur | 16 November 2026 |
| Penandatangan CoA | Laboratory Manager | 16 November 2026 |
| Penerbit CoA | Lab SGSI sendiri. **Diubah 3 Desember 2026:** SGSI belum boleh menerbitkan CoA (lihat E0) | 16 November 2026 |
| Tanda tangan CoA | Digital | 20 November 2026 |
| Isi satu kontak per job order | Satu kontak yang menjadi pihak yang dituju di RoA | 27 Oktober 2026 |
| Domain | SGSI sudah punya domain `sgsi-lab.com`, dikelola di Niagahoster. Developer sudah punya akses dan mengaturnya sendiri | 27 November dan 3 Desember 2026 |
| Email pengirim | Akun Google Workspace `noreply@sgsi-lab.com`. Developer punya akses admin dan mengatur kata sandi aplikasi serta DKIM sendiri | 27 November dan 3 Desember 2026 |
| Kontainer per sampel | Satu sampel datang dalam satu kontainer, tidak ada kolom jumlah kontainer | 29 Oktober 2026 |
| Fixed Carbon pada tiap basis (C4) | Dikonversi dari nilai ADB, sama dengan contoh RoA lab. Dicek ulang pada CoA pertama | 3 Desember 2026 |
| Tempat aplikasi (A1) | VPS Hostinger. Nanti mungkin pindah ke layanan Google | 3 Desember 2026 |
| Internet dan perangkat (A5) | Koneksi stabil. HP Android dan iOS, lewat aplikasi web | 3 Desember 2026 |
| Pemilik akun layanan (A6) | SGSI | 3 Desember 2026 |
| Tempat cadangan data (A7) | Google Drive kantor | 3 Desember 2026 |
| Data klien, drill hole, seam, litologi (B1, B2) | Belum ada. Diisi di aplikasi saat dibutuhkan | 3 Desember 2026 |
| Peran staf (B3) | Tujuh peran yang ada. Satu orang boleh memegang beberapa peran | 3 Desember 2026 |
| Kapasitas lab (B4) | Maksimal 40 sampel per hari. Bukan rata-rata sampel yang masuk | 3 Desember 2026 |
| Data lama (B5) | Tidak dimasukkan. Mulai dari data baru | 3 Desember 2026 |
| Metode (C1) | Pakai metode yang ada di aplikasi, ditambah standar "Rapid" (lihat lanjutan C1) | 3 Desember 2026 |
| Net CV (C3) | Rumus mengikuti standar job order. Aplikasi sudah begitu | 3 Desember 2026 |
| Format kode sampel dan kode sampel pendek | Dari penjelasan Pak Hans (detail lain masih perlu konfirmasi, lihat D1) | 10 November 2026 |

## Lampiran 2. Catatan untuk tim pengembang (asal tiap pertanyaan)

| Pertanyaan | Sumber di dokumen proyek |
| --- | --- |
| A1 sampai A7 | `Phase6_Build_Design.md` bagian 8 (butir 1 sampai 3), keputusan P6-6, P6-7, P6-8; `V1_Build_Plan.md` bagian 4 butir 1; spec R-11, D-25 |
| A4 | Spec R-11 ("authentication requirement") |
| B1 sampai B3 | `V1_Build_Plan.md` bagian 4 butir 2 dan 11; spec R-08, R-09 |
| B4 | `Phase6_Build_Design.md` P6-9 (angka tahunan tidak ada sumbernya) |
| B5 | `Phase6_Build_Design.md` P6-10; spec R-15 |
| C1 | `V1_Build_Plan.md` butir 3; spec R-05, R-06; `Reports_Build_Design.md` bagian 18, G3 |
| C2 | Spec R-04; `Open_Points_Check_Nov25.md` bagian 3 |
| C3 | `V1_Build_Plan.md` butir 13 |
| C4 | `Reports_Build_Design.md` bagian 18, G2; spec R-06 |
| C5 | `Job_Order_Screen_Plan.md` open point 6 (Revision 2) |
| C6 | `Phase5_Build_Design.md` keputusan 7; Research Plan (pertanyaan terbuka) |
| C7 | `Dashboard_v2_Screen_Plan.md` open point 3 |
| C8 | Research Plan (pertanyaan untuk v2) |
| D1 | Spec 6.1 (enam keputusan); `Sample_Identifiers_Plan.md`; `V1_Build_Plan.md` butir 6 |
| D2 | Spec D-45; `V1_Build_Plan.md` butir 6; `Open_Points_Check_Nov25.md` bagian 3 |
| D3 | `V1_Build_Plan.md` butir 4 |
| D4 | Spec R-01, D-41; `Open_Points_Check_Nov25.md` bagian 3 |
| D5 | `V1_Build_Plan.md` butir 7 |
| E0 | Jawaban tim SGSI 3 Desember 2026; rencana `CoA_Off_and_Rapid_Plan.md` |
| Lanjutan C1 (Rapid) | Jawaban C1, 3 Desember 2026; spec W-12 dan F-SHP (Rapid Analysis Report di lembar kerja pengiriman); `CoA_Off_and_Rapid_Plan.md` |
| E1, E2 | `Reports_Build_Design.md` bagian 14 dan open point 15; G6; spec R-21 |
| E3 | G4 |
| E4, E5 | G5; spec R-10 |
| E6 | G8 (`Reports_Build_Design.md` bagian 17) |
| E7 | G7; spec open point 12 |
| E8 | `V1_Build_Plan.md` butir 5, 8, 9; spec R-03, R-20 |
| F1 | `V1_Build_Plan.md` butir 10; spec R-14, D-28 |
| G1, G2 | `Phase5_Build_Design.md` bagian 14 (A-1); `V1_Build_Plan.md` butir 12 |
| H1, H2 | `Phase6_Build_Design.md` D7, D8, D10, P6-11; `Reports_Build_Design.md` G1, G9 |
| I1 | `V1_Build_Plan.md` butir 14; spec R-12 |
| I2, I3 | Spec R-13, R-16, R-18 |

Pertanyaan Phase 5 yang masih terbuka tapi tidak masuk dokumen ini karena itu keputusan pemilik, bukan lab: C-4 (ekspor mana yang dicatat di audit log) dan C-7 (grafik Trend CV per sampel atau per batch).
