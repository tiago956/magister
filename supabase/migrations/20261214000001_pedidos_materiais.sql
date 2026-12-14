-- Encomendas de materiais 2027 feitas pelas famílias no site (trinitasvillabranca.com.br/materiais-2027).
-- O site grava com a chave pública (anon) e só pode inserir pedidos novos; ninguém de fora lê nada.
-- Direção, coordenação e secretaria leem e atualizam o andamento pelo Magister (página Pedidos de materiais).

create table if not exists public.pedidos_materiais (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  ano_letivo int not null default 2027,
  serie text not null check (char_length(serie) between 1 and 40),
  aluno text not null check (char_length(aluno) between 2 and 120),
  responsavel text not null check (char_length(responsavel) between 2 and 120),
  telefone text not null check (char_length(telefone) between 8 and 30),
  email text check (email is null or char_length(email) <= 160),
  itens jsonb not null check (jsonb_typeof(itens) = 'array' and jsonb_array_length(itens) between 1 and 30),
  total numeric(10,2) not null check (total >= 0),
  parcelas smallint check (parcelas between 1 and 3),
  observacoes text check (observacoes is null or char_length(observacoes) <= 1000),
  status text not null default 'novo' check (status in ('novo','confirmado','pago','entregue','cancelado'))
);

create index if not exists pedidos_materiais_criado_em on public.pedidos_materiais (criado_em desc);

alter table public.pedidos_materiais enable row level security;

grant insert on public.pedidos_materiais to anon, authenticated;
grant select, update on public.pedidos_materiais to authenticated;

drop policy if exists "site envia pedidos" on public.pedidos_materiais;
create policy "site envia pedidos" on public.pedidos_materiais
  for insert to anon, authenticated
  with check (status = 'novo');

-- Olha todas as funções da pessoa (quem acumula, por exemplo, professor e secretaria também entra).
drop policy if exists "gestao le pedidos" on public.pedidos_materiais;
create policy "gestao le pedidos" on public.pedidos_materiais
  for select to authenticated
  using (exists (
    select 1 from public.perfis p
    where p.id = (select auth.uid()) and p.ativo
      and p.funcoes && array['direcao','coordenacao','secretaria']::public.papel[]
  ));

drop policy if exists "gestao atualiza pedidos" on public.pedidos_materiais;
create policy "gestao atualiza pedidos" on public.pedidos_materiais
  for update to authenticated
  using (exists (
    select 1 from public.perfis p
    where p.id = (select auth.uid()) and p.ativo
      and p.funcoes && array['direcao','coordenacao','secretaria']::public.papel[]
  ))
  with check (exists (
    select 1 from public.perfis p
    where p.id = (select auth.uid()) and p.ativo
      and p.funcoes && array['direcao','coordenacao','secretaria']::public.papel[]
  ));
