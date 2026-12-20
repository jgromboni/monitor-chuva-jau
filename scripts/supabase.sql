-- Fotos dos moradores: rodar uma vez no SQL Editor do Supabase.
-- Qualquer pessoa envia e a foto aparece na hora. Some sozinha em 48 h, ou antes, com 3 denúncias.
-- moderar.html (opcional) serve para apagar alguma foto manualmente.
-- Importante: em Authentication > Sign In / Providers, desligue "Allow new users to sign up",
-- para que só a conta do moderador (criada em Authentication > Users) consiga entrar.

create table if not exists public.relatos (
  id uuid primary key default gen_random_uuid(),
  criado timestamptz not null default now(),
  lat double precision not null,
  lon double precision not null,
  texto text check (char_length(texto) <= 140),
  foto text not null,
  oculto boolean not null default false,
  denuncias int not null default 0
);
alter table public.relatos enable row level security;

create policy "publico ve recentes" on public.relatos for select to anon
  using (not oculto and denuncias < 3 and criado > now() - interval '48 hours');
create policy "publico envia" on public.relatos for insert to anon
  with check (oculto = false and denuncias = 0 and lat between -22.45 and -22.15 and lon between -48.75 and -48.35
              and foto = id::text || '.jpg');
create policy "moderador ve tudo" on public.relatos for select to authenticated using (true);
create policy "moderador oculta" on public.relatos for update to authenticated using (true) with check (true);

-- denúncia: qualquer um soma 1; com 3 a foto sai do mapa
create or replace function public.denunciar(rid uuid) returns void
language sql security definer set search_path = public
as $$ update public.relatos set denuncias = denuncias + 1 where id = rid $$;
revoke all on function public.denunciar(uuid) from public;
grant execute on function public.denunciar(uuid) to anon;
create policy "moderador apaga" on public.relatos for delete to authenticated using (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 3000000, array['image/jpeg'])
on conflict (id) do nothing;

create policy "publico envia foto" on storage.objects for insert to anon
  with check (bucket_id = 'fotos' and name ~ '^[0-9a-f-]{36}\.jpg$');
create policy "moderador apaga foto" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos');

-- Projetos novos do Supabase não dão acesso automático às tabelas: liberar só o necessário
grant usage on schema public to anon, authenticated;
grant select, insert on public.relatos to anon;
grant select, update, delete on public.relatos to authenticated;
