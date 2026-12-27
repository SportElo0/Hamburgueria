-- Conversas pelo Google Meet marcadas no site: a pessoa manda o pedido, escolhe o dia e a reunião nasce no Google Agenda da empresa.
alter table integracoes drop constraint if exists integracoes_tipo_check;
alter table integracoes add constraint integracoes_tipo_check check (tipo in ('whatsapp', 'ia', 'telefonia', 'google_ads', 'google_agenda'));

create table reunioes (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  oportunidade_id uuid not null,
  contato_id uuid not null,
  inicio timestamptz not null,
  fim timestamptz not null,
  email text not null,
  -- reservada = segurando o horário enquanto o Google cria a reunião (vale por poucos minutos).
  estado text not null default 'reservada' check (estado in ('reservada', 'marcada', 'realizada', 'faltou', 'cancelada', 'falhou')),
  evento_google text not null default '',
  link_meet text not null default '',
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  check (fim > inicio),
  unique (empresa_id, id),
  foreign key (empresa_id, oportunidade_id) references oportunidades (empresa_id, id) on delete cascade,
  foreign key (empresa_id, contato_id) references contatos (empresa_id, id) on delete cascade
);
create index on reunioes (empresa_id, inicio);
create index on reunioes (empresa_id, oportunidade_id);
-- Dois visitantes nunca ficam com o mesmo horário.
create unique index reunioes_horario_unico on reunioes (empresa_id, inicio) where estado in ('reservada', 'marcada');

-- Quem acabou de mandar o pedido recebe um código para escolher o dia. Só o hash fica guardado.
create table convites_reuniao (
  token_hash text primary key,
  empresa_id uuid not null,
  oportunidade_id uuid not null,
  -- O nome escrito neste envio (o contato pode já existir com outro nome).
  nome text not null default '',
  expira_em timestamptz not null,
  reuniao_id uuid,
  criado_em timestamptz not null default now(),
  foreign key (empresa_id, oportunidade_id) references oportunidades (empresa_id, id) on delete cascade,
  foreign key (reuniao_id) references reunioes (id) on delete set null
);
create index on convites_reuniao (empresa_id, oportunidade_id);
