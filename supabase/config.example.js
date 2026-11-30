// Trevaashop — Supabase config (CONTOH — jangan isi kredensial asli di file ini
// lalu commit begitu saja tanpa sadar; file ini aman karena hanya placeholder).
//
// Cara memakai:
//   1. Salin file ini menjadi:  supabase/config.js
//      cp supabase/config.example.js supabase/config.js
//   2. Isi url + anonKey dari Supabase Dashboard > Project Settings > API.
//      - url:        https://xxxx.supabase.co
//      - anonKey:    kunci "anon public" (bukan service_role!)
//   3. Commit & push supabase/config.js — anon key memang dirancang untuk
//      dipakai di browser, dan RLS di schema.sql membatasi apa yang bisa
//      dilakukan anon key. JANGAN pernah menaruh service_role key di sini.
//   4. Jika config.js tidak ada / masih placeholder, app.js otomatis
//      memakai localStorage (mode demo) — toko tetap berfungsi penuh.
//
// Catatan: file supabase/config.js TIDAK disertakan di repo ini secara
// default; buatlah dari contoh ini setelah project Supabase dibuat.
window.TREVA_SUPABASE = {
  url: 'https://YOUR_PROJECT.supabase.co',
  anonKey: 'YOUR_SUPABASE_ANON_KEY'
};
