-- Vincula curso ao perfil do aluno (opcional)
alter table perfis
  add column if not exists curso_id bigint references cursos(id);

create policy "Usuário atualiza seu próprio perfil"
on perfis for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy "Aluno gerencia suas próprias opções"
on opcoes_matricula for all to authenticated
using (aluno_id = auth.uid())
with check (aluno_id = auth.uid());

create policy "Aluno insere sua matrícula"
on matriculas for insert to authenticated
with check (aluno_id = auth.uid());

create policy "Aluno atualiza (cancela) sua matrícula"
on matriculas for update to authenticated
using (aluno_id = auth.uid())
with check (aluno_id = auth.uid());

create policy "Secretaria gerencia cursos"
on cursos for all to authenticated
using (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'))
with check (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'));

create policy "Secretaria gerencia disciplinas"
on disciplinas for all to authenticated
using (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'))
with check (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'));

create policy "Secretaria gerencia semestres"
on semestres for all to authenticated
using (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'))
with check (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'));

create policy "Secretaria gerencia ofertas"
on ofertas_disciplina for all to authenticated
using (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'))
with check (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'));

create policy "Secretaria consulta matrículas"
on matriculas for select to authenticated
using (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'));

create policy "Secretaria consulta notificações de cobrança"
on notificacoes_cobranca for select to authenticated
using (exists (select 1 from perfis p where p.id = auth.uid() and p.tipo = 'secretaria'));

create or replace function recalcular_vagas_oferta(p_oferta_id bigint)
returns integer language plpgsql security definer as $$
declare
  v_total integer;
begin
  select count(*) into v_total
  from matriculas
  where oferta_id = p_oferta_id and status = 'confirmada';

  update ofertas_disciplina
  set vagas_ocupadas = v_total,
      status = case
        when v_total >= 60 and status = 'aberta' then 'encerrada'::status_oferta
        else status
      end
  where id = p_oferta_id;

  return v_total;
end;
$$;

create or replace function matricular_em_oferta(
  p_semestre_id bigint,
  p_oferta_id bigint
) returns void language plpgsql security definer as $$
declare
  v_aluno uuid := auth.uid();
  v_aberto boolean;
  v_status_oferta status_oferta;
  v_confirmadas integer;
  v_matricula_id bigint;
begin
  if v_aluno is null then
    raise exception 'Usuário não autenticado.';
  end if;

  select matriculas_abertas into v_aberto
  from semestres
  where id = p_semestre_id;

  if coalesce(v_aberto, false) = false then
    raise exception 'Período de matrículas encerrado para este semestre.';
  end if;

  select status into v_status_oferta
  from ofertas_disciplina
  where id = p_oferta_id and semestre_id = p_semestre_id
  for update;

  if not found then
    raise exception 'Oferta não encontrada para o semestre.';
  end if;

  if v_status_oferta <> 'aberta' then
    raise exception 'Esta oferta não está disponível para novas matrículas.';
  end if;

  select count(*) into v_confirmadas
  from matriculas
  where oferta_id = p_oferta_id and status = 'confirmada';

  if v_confirmadas >= 60 then
    update ofertas_disciplina set status = 'encerrada' where id = p_oferta_id;
    raise exception 'Limite de 60 alunos atingido para esta disciplina.';
  end if;

  insert into matriculas (aluno_id, oferta_id, semestre_id, status)
  values (v_aluno, p_oferta_id, p_semestre_id, 'solicitada')
  on conflict (aluno_id, oferta_id, semestre_id)
  do update set status = 'solicitada'
  returning id into v_matricula_id;

  update matriculas
  set status = 'confirmada'
  where id = v_matricula_id;

  perform recalcular_vagas_oferta(p_oferta_id);
end;
$$;

create or replace function cancelar_matricula_aluno(
  p_matricula_id bigint
) returns void language plpgsql security definer as $$
declare
  v_aluno uuid := auth.uid();
  v_oferta_id bigint;
  v_semestre_id bigint;
  v_aberto boolean;
begin
  if v_aluno is null then
    raise exception 'Usuário não autenticado.';
  end if;

  select oferta_id, semestre_id into v_oferta_id, v_semestre_id
  from matriculas
  where id = p_matricula_id and aluno_id = v_aluno;

  if not found then
    raise exception 'Matrícula não encontrada.';
  end if;

  select matriculas_abertas into v_aberto
  from semestres
  where id = v_semestre_id;

  if coalesce(v_aberto, false) = false then
    raise exception 'Cancelamento permitido apenas durante o período de matrículas aberto.';
  end if;

  update matriculas
  set status = 'cancelada'
  where id = p_matricula_id and aluno_id = v_aluno;

  perform recalcular_vagas_oferta(v_oferta_id);
end;
$$;
