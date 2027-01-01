# XpressCAD

(Dahulu Pelan Kotak.) Web satu fail (`index.html`) untuk melukis pelan rumah dengan menyusun kotak, kemudian simpan ke AutoCAD (DXF).

**Buka app:** https://fidzmie97.github.io/pelan-kotak/

## Pasang
- **Android / PC (Chrome atau Edge):** ☰ > Pasang sebagai app.
- **iPhone (Safari):** Share > Add to Home Screen.

## Kemas kini
Push sahaja, tiada nombor versi untuk dinaikkan. App membanding failnya dengan yang di internet dan menunjukkan **Versi baru sudah sedia**. Kalau butang tak ditekan, versi baru masuk sendiri bila app dibuka semula. Semak sendiri: ☰ > Semak versi baru. Fail baru yang app perlukan mesti ditambah dalam `F` di `sw.js`.

`pelan.html` ialah alamat lama dan terus membuka app baru. Pelan lama kekal kerana kunci simpanan (`pelan`, `pelanLama` dan lain-lain) tidak ditukar.

## Keputusan setakat ini
- Semuanya kotak: putih = asal, merah = ext, silang X = void.
- Kotak senama yang bersentuhan ialah satu bentuk: nama, warna, garisan putus, seret dan salin kena pada semuanya. Yang tak bersentuhan tak terjejas. Kod: `piece()`.
- Ext: tekan Ext, tarik dinding luar ke luar (atau tekan sekali untuk 1.50 m). Tepi void boleh ditarik ke dalam (ext menutup void) atau ke luar. Bila saiz ext ditukar, ia membesar menjauhi rumah.
- Kotak bertindih (`S.tindih`): kotak atas memotong bentuk, luas dan dim kotak bawah; dikira semula setiap kali, jadi petak asal kembali bila tindihan dibuang. Lebih kecil di atas; Ke atas / Ke bawah (`b.lapis`) mendahului saiz. Pelan lama tanpa `tindih` kekal dengan kiraan lama sehingga pengguna setuju.
- Bilik di dalam (`bekas()`): bilik yang duduk di dalam rumah, ext, ruang terbuka atau bilik lain ialah pembahagi sahaja; luasnya masuk bekas itu dan hanya ditolak bila dipilih Kira luas > Asingkan. Rumah asal yang sudah ada sebelum ext dilukis di atasnya kekal rumah (`rumahAsal()`); `b.milik` ialah pilihan pengguna.
- Peraturan pejabat (28 Dis 2026): bahagian putih yang terkeluar tetapi melekat pada rumah kekal Kediaman melainkan dipilih lain; ext sentiasa ruang lain dengan luasnya sendiri.
- Kotak rumah yang bertindih separuh ialah satu badan: tiada yang ditolak dan panel tak menulis "tinggal". Kotak yang dipilih Asingkan memegang luas penuhnya sendiri (`asingDulu()`), dan hanya itu yang ditolak daripada ruang utama.
- Label ruang utama hanya mengira kotak asal yang bersambung dengannya. Yang jauh ialah bangunan berasingan dengan labelnya sendiri (`jauh()`). Jumlah di bawah = campuran angka pada label.
- Potong (kiraan lama): tindihan rumah dengan ext dibuang daripada rumah (bentuk L); dinding penuh antara dua bilik sewarna dibuang = satu bentuk; selain itu garisan sahaja hilang dan luas kekal. Void ikut peraturan yang sama (dikira putih, tanpa luas).
- Sudut serong (`b.serong`): dalam Potong, conteng serong merentas dua garisan di satu sudut luar. Kotak kekal petak dan segi tiga ditolak daripada kumpulannya (`regionSerong`). Satu garisan = garisan sahaja. Tukar atau kosongkan ukuran dalam Ubah.
- Void: Ubah > Void (X). Tiada tulisan, tiada dim, tak masuk luas, dan lantai yang dilukis di atasnya ditolak sendiri.
- Saiz diisi sebagai lebar x panjang, atau luas + lebar.
- Ukuran ext dari gambar ialah anggaran. Lukisan tidak menulis nota; bawah pelan hanya ada nama tingkat.
- Label Kediaman menunjukkan luas seluruh tingkat (asal, tak termasuk ruang terbuka).
- Meter dan meter persegi sahaja (28 Dis 2026): pilihan mm dan kaki dibuang; pelan lama dibuka dalam meter. Dim menunjukkan beza sekecil 1 cm, dan dinding condong ditulis panjangnya. Bilik di sudut condong dipotong ikut garis condong bekasnya (`TEPI`).
- Ukuran dalaman ialah meter. `shapes()` menghasilkan bentuk untuk skrin dan DXF sekali gus.
- Rupa (26 Dis 2026): template yang dipakai sentiasa nampak di atas; tekan untuk tukar, kongsi atau buang (✕). Menu keluar terus di bawah ☰.
- Fon: alat melukis dan Masuk senarai di bar bawah. PC dan laptop: alat di jalur kiri, senarai di panel kanan.
- Hijau = Masuk senarai. Merah = ext dan padam sahaja.

## DWG jadi template (1 Jan 2027)
- Seret DWG (AutoCAD 2018 ke atas) atau DXF ke mana-mana dalam app, atau Pilih template > Muat DWG atau fail. Hanya garisan putih diambil.
- Kod dalam `index.html`: `DWG` membaca fail (daripada MPJ Merger 3.1.4), `KESAN` menukar garisan kepada kotak ikut bentuk, kemudian pratonton. Layer, block dan tulisan hanya membantu. Uji: `node uji/dwg.cjs`.
- Had: pintu dan tangga tidak dibawa masuk, dinding melengkung jadi lurus. Belum diuji dengan DWG rumah sebenar.
- **Batalkan:** `git revert` commit "Seret DWG jadi template", atau ambil semula `index.html` daripada branch `sebelum-dwg`. Template yang sudah dimasukkan kekal boleh dibuka dalam versi lama.

## Status
- Proto 1: DXF meter, mm dan kaki dibuka dalam AutoCAD 2024 dengan 0 ralat audit.
- Belum diuji: muat naik gambar rujukan, dan guna pada skrin fon.
- Seterusnya: buat satu rumah lain dari kosong, kemudian baiki bahagian yang paling leceh.
