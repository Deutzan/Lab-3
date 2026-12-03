-- Corrige permissões necessárias para carregar o painel.
-- Execute este arquivo depois dos outros scripts do banco.

grant usage on schema public to authenticated;

-- Permissões de leitura usadas pelas telas.
grant select on table
  public.perfis,
  public.cursos,
  public.disciplinas,
  public.semestres,
  public.ofertas_disciplina,
  public.opcoes_matricula,
  public.matriculas,
  public.notificacoes_cobranca
to authenticated;

-- Permissões necessárias para operações feitas pela secretaria e pelo aluno.
grant insert, update, delete on table
  public.cursos,
  public.disciplinas,
  public.semestres,
  public.ofertas_disciplina
to authenticated;

grant update on table public.perfis to authenticated;
grant insert, update, delete on table public.opcoes_matricula to authenticated;
grant insert, update on table public.matriculas to authenticated;

-- Permite usar os identificadores automáticos das tabelas.
grant usage, select on all sequences in schema public to authenticated;

-- O professor pode consultar os dados dos alunos matriculados nas próprias turmas.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'perfis'
      and policyname = 'Professor consulta perfil dos alunos das suas turmas'
  ) then
    create policy "Professor consulta perfil dos alunos das suas turmas"
    on public.perfis
    for select
    to authenticated
    using (
      exists (
        select 1
        from public.matriculas m
        join public.ofertas_disciplina o on o.id = m.oferta_id
        where m.aluno_id = perfis.id
          and o.professor_id = auth.uid()
      )
    );
  end if;
end
$$;
