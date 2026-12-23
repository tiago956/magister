-- =============================================================
-- Magister · Equipe de gestão e cadastro da equipe
-- 1) Função "equipe" (Equipe de gestão): entra nas regras de funções.
-- 2) Cadastro de quem entra na equipe (CLT ou PJ), enviado por um link externo,
--    com anexos. Só a direção e a própria pessoa (depois de vinculada) veem os dados.
-- =============================================================

-- ---------- 1. Função Equipe de gestão ----------
alter table public.perfis drop constraint perfis_funcoes;
alter table public.perfis add constraint perfis_funcoes check (cardinality(funcoes) between 1 and 5);

create or replace function public.ajustar_funcoes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_quem uuid := (select auth.uid());
begin
  -- Compatibilidade: quem alterar só "papel" troca as funções por essa única.
  if tg_op = 'UPDATE' and new.papel is distinct from old.papel and new.funcoes = old.funcoes then
    new.funcoes := array[new.papel];
  end if;

  new.funcoes := (select array_agg(distinct f order by f) from unnest(new.funcoes) f);
  if new.funcoes is null or cardinality(new.funcoes) = 0 then
    raise exception 'Marque ao menos uma função.';
  end if;

  new.papel := case
    when 'direcao' = any (new.funcoes) then 'direcao'
    when 'coordenacao' = any (new.funcoes) then 'coordenacao'
    when 'secretaria' = any (new.funcoes) then 'secretaria'
    when 'professor' = any (new.funcoes) then 'professor'
    else 'equipe' end::public.papel;

  if tg_op = 'UPDATE' and ('direcao' = any (new.funcoes)) <> ('direcao' = any (old.funcoes)) then
    if v_quem is not null and not exists (
      select 1 from public.perfis where id = v_quem and ativo and 'direcao' = any (funcoes)
    ) then
      raise exception 'Só a direção pode conceder ou retirar a função Direção.';
    end if;
    if not ('direcao' = any (new.funcoes)) and not exists (
      select 1 from public.perfis where id <> old.id and ativo and 'direcao' = any (funcoes)
    ) then
      raise exception 'É preciso manter ao menos uma pessoa na direção.';
    end if;
  end if;
  return new;
end;
$$;

-- ---------- 2. Cadastro da equipe ----------
create or replace function privado.eh_direcao()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.perfis
    where id = (select auth.uid()) and ativo and 'direcao' = any (funcoes)
  );
$$;
revoke execute on function privado.eh_direcao() from public, anon;
grant execute on function privado.eh_direcao() to authenticated;

create table public.cadastros_equipe (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('clt', 'pj')),
  funcao text not null check (funcao in ('professor', 'coordenacao', 'secretaria', 'equipe', 'outra')),
  nome text not null check (char_length(trim(nome)) between 3 and 160),
  email text not null check (char_length(email) between 5 and 160 and email like '%@%'),
  telefone text not null check (char_length(telefone) between 8 and 30),
  cpf text not null check (cpf ~ '^[0-9]{11}$'),
  dados jsonb not null default '{}'::jsonb check (jsonb_typeof(dados) = 'object' and pg_column_size(dados) < 30000),
  pasta_anexos uuid not null default gen_random_uuid() unique,   -- pasta dos anexos no armazenamento
  anexos_ate timestamptz not null default now() + interval '3 hours', -- até quando o envio externo pode anexar
  perfil_id uuid unique references public.perfis (id) on delete set null,
  vinculado_em timestamptz,
  vinculado_por uuid references public.perfis (id),
  arquivado boolean not null default false,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  atualizado_por uuid references public.perfis (id)
);

create index cadastros_equipe_criado_idx on public.cadastros_equipe (criado_em desc);
create index cadastros_equipe_vinculado_por_idx on public.cadastros_equipe (vinculado_por);
create index cadastros_equipe_atualizado_por_idx on public.cadastros_equipe (atualizado_por);

-- Quem não é da direção (a própria pessoa) só atualiza os dados; vínculo, tipo e arquivo são da direção.
create or replace function public.regras_cadastro_equipe()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select privado.eh_direcao()) then
    if new.tipo <> old.tipo or new.perfil_id is distinct from old.perfil_id or new.arquivado <> old.arquivado
       or new.funcao <> old.funcao or new.pasta_anexos <> old.pasta_anexos or new.anexos_ate <> old.anexos_ate then
      raise exception 'Só a direção pode alterar o tipo, a função ou o vínculo deste cadastro.';
    end if;
  end if;
  new.pasta_anexos := old.pasta_anexos;
  new.criado_em := old.criado_em;
  if new.perfil_id is distinct from old.perfil_id then
    new.vinculado_em := case when new.perfil_id is null then null else now() end;
    new.vinculado_por := case when new.perfil_id is null then null else (select auth.uid()) end;
  else
    new.vinculado_em := old.vinculado_em;
    new.vinculado_por := old.vinculado_por;
  end if;
  new.atualizado_em := now();
  new.atualizado_por := (select auth.uid());
  return new;
end;
$$;
revoke execute on function public.regras_cadastro_equipe() from public, anon, authenticated;

create trigger regras_cadastro_equipe
  before update on public.cadastros_equipe
  for each row execute function public.regras_cadastro_equipe();

alter table public.cadastros_equipe enable row level security;

create policy "direção e a própria pessoa leem o cadastro" on public.cadastros_equipe for select to authenticated
  using ((select privado.eh_direcao()) or perfil_id = (select auth.uid()));

create policy "direção e a própria pessoa atualizam o cadastro" on public.cadastros_equipe for update to authenticated
  using ((select privado.eh_direcao()) or perfil_id = (select auth.uid()))
  with check ((select privado.eh_direcao()) or perfil_id = (select auth.uid()));

-- Ninguém insere nem apaga direto: o envio externo passa pela função abaixo.
revoke all on public.cadastros_equipe from anon;
revoke insert, delete, truncate on public.cadastros_equipe from authenticated;

-- Envio pelo link externo (sem login). Devolve a pasta onde os anexos devem ser enviados.
create or replace function public.enviar_cadastro_equipe(
  p_tipo text, p_funcao text, p_nome text, p_email text, p_telefone text, p_cpf text, p_dados jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_pasta uuid;
  v_cpf text := regexp_replace(coalesce(p_cpf, ''), '\D', '', 'g');
begin
  -- Proteção contra abuso do link aberto.
  if (select count(*) from public.cadastros_equipe where criado_em > now() - interval '1 hour') >= 30 then
    raise exception 'Muitos cadastros enviados na última hora. Tente novamente mais tarde.';
  end if;
  if exists (select 1 from public.cadastros_equipe where cpf = v_cpf and criado_em > now() - interval '10 minutes') then
    raise exception 'Este CPF acabou de enviar um cadastro. Aguarde alguns minutos para enviar de novo.';
  end if;
  insert into public.cadastros_equipe (tipo, funcao, nome, email, telefone, cpf, dados)
  values (p_tipo, p_funcao, trim(p_nome), lower(trim(p_email)), trim(p_telefone), v_cpf, coalesce(p_dados, '{}'::jsonb))
  returning pasta_anexos into v_pasta;
  return v_pasta;
end;
$$;
revoke execute on function public.enviar_cadastro_equipe(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.enviar_cadastro_equipe(text, text, text, text, text, text, jsonb) to anon, authenticated;

-- ---------- 3. Anexos (armazenamento privado) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cadastros-equipe', 'cadastros-equipe', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do nothing;

-- Pode anexar: logo depois do envio externo (até "anexos_ate"), a própria pessoa vinculada, ou a direção.
create or replace function privado.pode_anexar_cadastro(p_nome text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.cadastros_equipe c
    where c.pasta_anexos::text = split_part(p_nome, '/', 1)
      and (c.anexos_ate > now() or c.perfil_id = (select auth.uid()) or (select privado.eh_direcao()))
  )
  and (
    select count(*) from storage.objects o
    where o.bucket_id = 'cadastros-equipe' and split_part(o.name, '/', 1) = split_part(p_nome, '/', 1)
  ) < 40;
$$;
revoke execute on function privado.pode_anexar_cadastro(text) from public;
grant execute on function privado.pode_anexar_cadastro(text) to anon, authenticated;

create or replace function privado.ve_anexo_cadastro(p_nome text)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.cadastros_equipe c
    where c.pasta_anexos::text = split_part(p_nome, '/', 1)
      and (c.perfil_id = (select auth.uid()) or (select privado.eh_direcao()))
  );
$$;
revoke execute on function privado.ve_anexo_cadastro(text) from public, anon;
grant execute on function privado.ve_anexo_cadastro(text) to authenticated;

create policy "cadastro da equipe: enviar anexos" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'cadastros-equipe' and privado.pode_anexar_cadastro(name));

create policy "cadastro da equipe: ver anexos" on storage.objects for select to authenticated
  using (bucket_id = 'cadastros-equipe' and privado.ve_anexo_cadastro(name));
