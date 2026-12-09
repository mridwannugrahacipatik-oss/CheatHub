# CheatHub

CheatHub adalah game companion untuk katalog game, panduan, kode resmi bawaan game, dan informasi kompatibilitas mod. Aplikasi ini bukan injector, cheat online, atau alat bypass anti-cheat.

## Jalankan lokal

```bash
npm ci
npm run dev
```

## Jalankan server API

```bash
npm run build
npm start
```

Server menyediakan `/health`, `/api/health`, dan `/api/games`. Tanpa kredensial Supabase, endpoint game memakai data demo. Untuk database online:

1. Buat project Supabase.
2. Jalankan `database/schema.sql` di SQL Editor.
3. Tambahkan `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` sebagai environment variables di server hosting.
4. Deploy ulang server.

Jangan pernah memasukkan service-role key ke aplikasi Android atau frontend.

## Android APK

Workflow GitHub Actions membangun APK debug saat dijalankan manual atau saat perubahan relevan masuk ke `main`. Buka tab Actions di repo dan unduh artifact `CheatHub-debug-apk` setelah workflow sukses.

Untuk build lokal: `npx cap add android`, `npx cap sync android`, lalu buka project di Android Studio dan pilih Build APK.

## Batasan tahap awal

Belum ada akun/login, sinkronisasi favorit lintas perangkat, pembayaran Premium, atau publikasi Play Store. Premium masih berupa rancangan UI. Database online memerlukan project Supabase dan secret milik pemilik akun.
