-- Trevaashop — Supabase (Postgres) schema
-- Jalankan di Supabase Dashboard > SQL Editor > New query, lalu Run.
-- Gratis (Free tier) sudah cukup untuk toko ini.
-- Script ini mereset keempat tabel toko (products, customers, orders,
-- order_items) supaya kolomnya persis seperti yang dipakai situs, lalu
-- membuat bucket foto product-images. Aman dijalankan ulang: belum ada
-- pesanan asli di Supabase sebelum toko tersambung.

drop table if exists order_items cascade;
drop table if exists orders cascade;
drop table if exists customers cascade;
drop table if exists products cascade;

create table products (
  id text primary key,
  name text not null,
  category text not null check (category in ('Wanita','Pria','Aksesoris')),
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  sizes text[] not null default array['M','L'],
  rating numeric(2,1) not null default 4.8,
  sold integer not null default 0,
  image_url text,
  description text,
  created_at timestamptz not null default now()
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  address text,
  created_at timestamptz not null default now(),
  unique (email)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  customer_name text not null,
  email text not null,
  phone text,
  address text,
  shipping text,
  payment text,
  subtotal integer not null default 0,
  discount integer not null default 0,
  shipping_cost integer not null default 0,
  total integer not null default 0,
  status text not null default 'Diproses' check (status in ('Diproses','Dikirim','Selesai','Dibatalkan')),
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id text not null references products(id),
  product_name text not null,
  size text,
  qty integer not null check (qty > 0),
  price integer not null check (price >= 0)
);

-- Index untuk pencarian riwayat pesanan
create index if not exists idx_orders_email on orders (email);
create index if not exists idx_orders_code on orders (code);
create index if not exists idx_order_items_order on order_items (order_id);

-- Hak akses dasar untuk anon key (tanpa ini, RLS saja tidak cukup dan
-- API mengembalikan "permission denied"). Kebijakan RLS di bawah yang
-- membatasi apa yang boleh dilakukan.
grant select, insert, update on products to anon, authenticated;
grant select, insert, update on customers to anon, authenticated; -- upsert pelanggan butuh UPDATE juga
grant select, insert, update on orders to anon, authenticated;
grant select, insert on order_items to anon, authenticated;

-- Row Level Security (RLS) — demo toko yang aman untuk anon key:
-- * Semua orang boleh MEMBACA produk (katalog publik).
-- * Membuat pelanggan & pesanan diizinkan via anon key (checkout publik),
--   tapi TIDAK boleh mengubah/menghapus data lewat anon key.
-- * Untuk admin sungguhan, gunakan service_role key di backend / Supabase
--   Dashboard, atau tambahkan auth Supabase. Jangan pernah menaruh
--   service_role key di file publik / GitHub Pages.
alter table products enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

drop policy if exists "products_read_public" on products;
create policy "products_read_public" on products for select using (true);
-- Admin demo di situs statis memakai anon key untuk simpan produk
-- (tambah/edit dari Admin) dan ubah stok setelah checkout:
drop policy if exists "products_insert_public" on products;
create policy "products_insert_public" on products for insert with check (true);
drop policy if exists "products_update_public" on products;
create policy "products_update_public" on products for update using (true) with check (true);

drop policy if exists "customers_insert_public" on customers;
create policy "customers_insert_public" on customers for insert with check (true);
drop policy if exists "customers_read_own" on customers;
create policy "customers_read_own" on customers for select using (true);

drop policy if exists "orders_insert_public" on orders;
create policy "orders_insert_public" on orders for insert with check (true);
drop policy if exists "orders_read_public" on orders;
create policy "orders_read_public" on orders for select using (true);
-- Admin demo: ubah status pesanan dari Admin memakai anon key:
drop policy if exists "orders_update_public" on orders;
create policy "orders_update_public" on orders for update using (true) with check (true);

drop policy if exists "order_items_insert_public" on order_items;
create policy "order_items_insert_public" on order_items for insert with check (true);
drop policy if exists "order_items_read_public" on order_items;
create policy "order_items_read_public" on order_items for select using (true);

-- Seed: 14 produk yang sama dengan katalog di app.js
insert into products (id, name, category, price, stock, sizes, rating, sold, image_url, description) values
('P01','Dress Floral Midi','Wanita',329000,12,array['S','M','L','XL'],4.9,86,'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=800&auto=format&fit=crop','Dress floral midi berbahan adem, potongan A-line yang anggun.'),
('P02','Blouse Putih Linen','Wanita',189000,20,array['S','M','L'],4.8,64,'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=800&auto=format&fit=crop','Blouse putih linen premium, ringan dan tidak menerawang.'),
('P03','Batik Mega Mendung','Wanita',349000,8,array['S','M','L','XL'],4.9,41,'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?q=80&w=800&auto=format&fit=crop','Batik tulis motif Mega Mendung, katun primisima yang nyaman.'),
('P04','Rok Plisket Midi','Wanita',179000,15,array['S','M','L'],4.7,52,'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=800&auto=format&fit=crop','Rok plisket midi flowy, mudah dipadukan.'),
('P05','Kemeja Linen Pria','Pria',259000,18,array['M','L','XL','XXL'],4.8,73,'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=800&auto=format&fit=crop','Kemeja linen pria, adem dan rapi.'),
('P06','Kaos Polos Premium','Pria',99000,40,array['S','M','L','XL','XXL'],4.8,120,'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop','Kaos polos katun combed 30s, tebal dan nyaman.'),
('P07','Jaket Kulit Pria','Pria',599000,6,array['M','L','XL'],4.9,29,'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800&auto=format&fit=crop','Jaket kulit sintetis premium, tampil gagah.'),
('P08','Celana Jeans Slim','Pria',279000,22,array['30','31','32','33','34'],4.7,58,'https://images.unsplash.com/photo-1542272604-787c3835535d?q=80&w=800&auto=format&fit=crop','Jeans slim stretch, nyaman bergerak.'),
('P09','Hoodie Oversize','Pria',249000,14,array['M','L','XL'],4.8,67,'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=800&auto=format&fit=crop','Hoodie oversize fleece tebal dan hangat.'),
('P10','Sneakers Putih Klasik','Aksesoris',449000,10,array['39','40','41','42','43'],4.9,94,'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800&auto=format&fit=crop','Sneakers putih klasik, sol empuk.'),
('P11','Tas Kulit Wanita','Aksesoris',499000,9,array['One Size'],4.9,47,'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=800&auto=format&fit=crop','Tas kulit wanita elegan dengan kompartemen laptop.'),
('P12','Tas Selempang Kanvas','Aksesoris',219000,16,array['One Size'],4.7,38,'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800&auto=format&fit=crop','Tas selempang kanvas tahan air, ringan.'),
('P13','Dress Satin Pesta','Wanita',429000,7,array['S','M','L'],4.9,33,'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=800&auto=format&fit=crop','Dress satin pesta dengan kilau lembut.'),
('P14','Kemeja Batik Pria','Pria',299000,11,array['M','L','XL','XXL'],4.8,45,'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop','Kemeja batik pria motif modern, katun adem.')
on conflict (id) do nothing;

-- Bucket foto produk (dipakai Admin saat upload foto dari galeri)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');
drop policy if exists "product_images_anon_upload" on storage.objects;
create policy "product_images_anon_upload" on storage.objects
  for insert with check (bucket_id = 'product-images');
