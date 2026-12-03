-- Ativa disciplinas com pelo menos 3 matrículas e cancela as demais.
create or replace function finalizar_ofertas(p_semestre_id bigint)
returns void language plpgsql security definer as $$
begin
  update ofertas_disciplina o
  set vagas_ocupadas = (
    select count(*) from matriculas m
    where m.oferta_id = o.id and m.status = 'confirmada'
  ),
  status = case
    when (select count(*) from matriculas m
          where m.oferta_id = o.id and m.status = 'confirmada') >= 3
      then 'ativa'::status_oferta
    else 'cancelada'::status_oferta
  end
  where o.semestre_id = p_semestre_id and o.status in ('aberta','encerrada');
end;
$$;

-- Salva as escolhas do aluno respeitando 4 primeiras e 2 alternativas.
create or replace function salvar_opcoes_matricula(
  p_semestre_id bigint,
  p_primeiras bigint[],
  p_alternativas bigint[]
) returns void language plpgsql security definer as $$
declare
  v_aluno uuid := auth.uid();
begin
  if v_aluno is null then raise exception 'Usuário não autenticado.'; end if;
  if cardinality(coalesce(p_primeiras, array[]::bigint[])) > 4 then
    raise exception 'Limite de 4 primeiras opções excedido.';
  end if;
  if cardinality(coalesce(p_alternativas, array[]::bigint[])) > 2 then
    raise exception 'Limite de 2 alternativas excedido.';
  end if;
  if exists (
    select 1 from unnest(coalesce(p_primeiras, array[]::bigint[])) a
    join unnest(coalesce(p_alternativas, array[]::bigint[])) b on a = b
  ) then raise exception 'Uma oferta não pode estar nos dois grupos.'; end if;

  delete from opcoes_matricula
  where aluno_id = v_aluno and semestre_id = p_semestre_id;

  insert into opcoes_matricula(aluno_id, oferta_id, semestre_id, tipo)
  select v_aluno, x, p_semestre_id, 'primeira'
  from unnest(coalesce(p_primeiras, array[]::bigint[])) x;

  insert into opcoes_matricula(aluno_id, oferta_id, semestre_id, tipo)
  select v_aluno, x, p_semestre_id, 'alternativa'
  from unnest(coalesce(p_alternativas, array[]::bigint[])) x;
end;
$$;

-- Notifica o módulo de cobrança quando uma matrícula for confirmada.
create or replace function registrar_notificacao_cobranca()
returns trigger language plpgsql security definer as $$
begin
  if new.status = 'confirmada' and old.status is distinct from new.status then
    insert into notificacoes_cobranca(matricula_id) values (new.id);
  end if;
  return new;
end;
$$;

create trigger trg_notificar_cobranca
after update of status on matriculas
for each row execute function registrar_notificacao_cobranca();
