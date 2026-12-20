-- Jalankan script ini di SQL Editor pada dashboard Supabase (https://supabase.com)
-- agar memories tersimpan online dan bisa dilihat serta ditambahkan dari perangkat mana saja.

create table if not exists public.memories (
  id text primary key,
  title text not null,
  athlete text not null,
  category text not null,
  class_name text not null default 'Kelas Umum',
  medal text not null default 'Tanpa Medali',
  round text not null default 'Kejuaraan',
  event_date text,
  story text not null,
  photo_data_url text default '',
  author_name text default '',
  created_at timestamptz not null default now()
);

alter table public.memories enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, delete on table public.memories to anon, authenticated;

-- Izinkan semua pengunjung melihat kenangan
drop policy if exists "Semua orang bisa melihat kenangan" on public.memories;
create policy "Semua orang bisa melihat kenangan"
  on public.memories
  for select
  to anon, authenticated
  using (true);

-- Izinkan semua pengunjung menambahkan kenangan baru
drop policy if exists "Semua orang bisa menambah kenangan" on public.memories;
create policy "Semua orang bisa menambah kenangan"
  on public.memories
  for insert
  to anon, authenticated
  with check (true);

-- Izinkan penghapusan per item kenangan (hapus satu tidak menghapus yang lain)
drop policy if exists "Semua orang bisa menghapus kenangan" on public.memories;
create policy "Semua orang bisa menghapus kenangan"
  on public.memories
  for delete
  to anon, authenticated
  using (true);

-- Data awal kejuaraan (aman dijalankan ulang tanpa menimpa data baru)
insert into public.memories (id, title, athlete, category, class_name, medal, round, event_date, story, photo_data_url, author_name, created_at)
values
  ('m1', 'Tendangan Sabit Penentu di Detik Terakhir', 'Riki Alfiansyah', 'Tanding', 'Kelas D Putra (60–65 kg)', 'Emas', 'Final', '2025-12-14', 'Babak ketiga berjalan sangat ketat dengan skor imbang. Di 10 detik terakhir, instruksi pelatih dari sudut merah terdengar jelas: tahan jarak dan masuk dengan sabit kanan. Eksekusi bersih menghasilkan poin penentu sekaligus mengunci medali emas pertama kontingen.', '', 'Admin Kontingen', '2025-12-14T16:00:00Z'),
  ('m2', 'Ketepatan Jurus Tunggal Baku Tanpa Cela', 'Nadia Azzahra', 'Tunggal', 'Tunggal Putri Dewasa', 'Emas', 'Final', '2025-12-13', 'Tampil tepat di waktu 3 menit 00 detik dengan kemantapan gerak tangan kosong, golok, dan toya. Sorak dukungan teman-teman kontingen dari tribun membuat suasana gelanggang terasa bergetar.', '', 'Admin Kontingen', '2025-12-13T15:00:00Z'),
  ('m3', 'Kekompakan Serang Bela Jurus Ganda', 'Dimas & Fajar', 'Ganda', 'Ganda Putra Remaja', 'Perak', 'Final', '2025-12-13', 'Latihan intensif selama tiga bulan terbayar lunas di matras utama. Meski selisih tipis di penilaian akhir, pelukan seusai salam penutup menjadi salah satu momen paling membanggakan sepanjang kejuaraan.', '', 'Admin Kontingen', '2025-12-13T14:00:00Z'),
  ('m4', 'Irama Serempak Tiga Pesilat Regu Putri', 'Siti, Ayu & Tari', 'Regu', 'Regu Putri', 'Perunggu', 'Semifinal', '2025-12-12', 'Berdiri sejajar dengan kuda-kuda kokoh dan gerakan serempak sejak jurus pertama. Medali perunggu ini adalah pembuktian bahwa kerja tim mengalahkan rasa gugup tampil di kejuaraan besar.', '', 'Admin Kontingen', '2025-12-12T13:00:00Z'),
  ('m5', 'Malam Evaluasi & Doa Bersama Sebelum Final', 'Seluruh Kontingen & Pelatih', 'Momen Kontingen', 'Kebersamaan Tim', 'Tanpa Medali', 'Persiapan', '2025-12-13', 'Duduk melingkar di penginapan, membalut pergelangan kaki yang pegal sambil bercanda dan mendengarkan pesan pelatih: ''Menang atau kalah, jaga adab pesilat dan tetap rendah hati.''', '', 'Admin Kontingen', '2025-12-13T12:00:00Z'),
  ('m6', 'Bangkit Setelah Tertinggal di Babak Pertama', 'Bagus Setiawan', 'Tanding', 'Kelas C Putra (55–60 kg)', 'Perunggu', 'Semifinal', '2025-12-13', 'Sempat tertinggal poin karena jatuh di babak awal, tetapi mampu membalikkan keadaan lewat bantingan bersih dan pukulan beruntun hingga melaju ke semifinal.', '', 'Admin Kontingen', '2025-12-13T11:00:00Z')
on conflict (id) do nothing;
