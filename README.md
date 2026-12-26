# WA Group Blaster

WA Group Blaster adalah ekstensi Chrome Manifest V3 untuk memilih grup WhatsApp dari daftar chat WhatsApp Web dan menyiapkan pesan broadcast secara bertahap.

## Fitur versi 0.2.0

- Branding WA Group Blaster dengan tema hijau gelap.
- Deteksi grup berdasarkan penanda grup yang tersedia pada DOM WhatsApp Web.
- Pencarian nama grup dan pilihan beberapa grup atau semua grup yang terdeteksi.
- Menyiapkan pesan pada kolom chat grup yang dipilih.
- Pengguna mengirim pesan secara manual dari WhatsApp Web.
- Tidak memakai GOWA, API tidak resmi, atau backend eksternal.

## Cara instalasi

1. Unduh ZIP source dari branch `wa-group-blaster-v0.2.0` lalu ekstrak.
2. Buka `chrome://extensions` di Chrome.
3. Aktifkan **Developer mode**.
4. Klik **Load unpacked**.
5. Pilih folder hasil ekstrak.
6. Buka WhatsApp Web dan login seperti biasa.
7. Buka WA Group Blaster, klik **Deteksi Grup**, pilih grup, tulis pesan, lalu klik **Siapkan Pesan**.
8. Tinjau pesan di WhatsApp Web dan tekan tombol **Kirim** secara manual. Gunakan **Grup Berikutnya** untuk menyiapkan pesan pada grup berikutnya.

## Batasan deteksi

WhatsApp Web tidak menyediakan API publik untuk membaca semua grup. Deteksi pada versi ini bergantung pada struktur DOM dan penanda grup yang terlihat pada daftar chat yang sedang dimuat. Grup yang belum dimuat atau penanda DOM yang berubah mungkin tidak terdeteksi. Jika daftar grup kosong, buka atau muat daftar chat WhatsApp Web lalu coba lagi.

## Privasi dan penggunaan

Data dan pesan diproses di browser. Ekstensi tidak mengirim daftar grup atau isi pesan ke server eksternal. Gunakan hanya untuk komunikasi yang relevan dan diizinkan oleh anggota grup. Pengiriman massal yang tidak diinginkan dapat melanggar ketentuan WhatsApp dan berisiko menyebabkan pembatasan akun.

## Pengembangan

```bash
npm ci
npm test
npm run test:types
npm run build
```

## Lisensi

Apache-2.0. Lihat [LICENSE](LICENSE).
