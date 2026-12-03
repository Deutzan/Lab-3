-- Estrutura inicial do banco de dados do sistema de matrículas.
create type tipo_usuario as enum ('aluno', 'professor', 'secretaria');
create type status_oferta as enum ('aberta', 'encerrada', 'ativa', 'cancelada');
create type tipo_opcao as enum ('primeira', 'alternativa');
create type status_matricula as enum ('solicitada', 'confirmada', 'cancelada');

create table perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  email text not null unique,
  tipo tipo_usuario not null
);

create table cursos (
  id bigint generated always as identity primary key,
  nome text not null,
  creditos integer not null check (creditos > 0)
);

create table disciplinas (
  id bigint generated always as identity primary key,
  curso_id bigint not null references cursos(id),
  codigo text not null unique,
  nome text not null,
  creditos integer not null check (creditos > 0)
);

create table semestres (
  id bigint generated always as identity primary key,
  descricao text not null,
  data_inicio date not null,
  data_fim date not null,
  matriculas_abertas boolean not null default false,
  check (data_fim >= data_inicio)
);

create table ofertas_disciplina (
  id bigint generated always as identity primary key,
  disciplina_id bigint not null references disciplinas(id),
  professor_id uuid references perfis(id),
  semestre_id bigint not null references semestres(id),
  vagas_ocupadas integer not null default 0 check (vagas_ocupadas between 0 and 60),
  status status_oferta not null default 'aberta',
  unique (disciplina_id, semestre_id)
);

create table opcoes_matricula (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references perfis(id),
  oferta_id bigint not null references ofertas_disciplina(id),
  semestre_id bigint not null references semestres(id),
  tipo tipo_opcao not null,
  unique (aluno_id, oferta_id, semestre_id)
);

create table matriculas (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references perfis(id),
  oferta_id bigint not null references ofertas_disciplina(id),
  semestre_id bigint not null references semestres(id),
  status status_matricula not null default 'solicitada',
  criada_em timestamptz not null default now(),
  unique (aluno_id, oferta_id, semestre_id)
);

create table notificacoes_cobranca (
  id bigint generated always as identity primary key,
  matricula_id bigint not null references matriculas(id),
  enviada boolean not null default false,
  criada_em timestamptz not null default now()
);

create index idx_ofertas_semestre on ofertas_disciplina(semestre_id);
create index idx_matriculas_aluno on matriculas(aluno_id);
create index idx_matriculas_oferta on matriculas(oferta_id);
