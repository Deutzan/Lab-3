alter table perfis enable row level security;
alter table cursos enable row level security;
alter table disciplinas enable row level security;
alter table semestres enable row level security;
alter table ofertas_disciplina enable row level security;
alter table opcoes_matricula enable row level security;
alter table matriculas enable row level security;
alter table notificacoes_cobranca enable row level security;

create policy "Usuário consulta seu perfil"
on perfis for select to authenticated using (id = auth.uid());

create policy "Usuários autenticados consultam cursos"
on cursos for select to authenticated using (true);

create policy "Usuários autenticados consultam disciplinas"
on disciplinas for select to authenticated using (true);

create policy "Usuários autenticados consultam semestres"
on semestres for select to authenticated using (true);

create policy "Usuários autenticados consultam ofertas"
on ofertas_disciplina for select to authenticated using (true);

create policy "Aluno consulta suas opções"
on opcoes_matricula for select to authenticated using (aluno_id = auth.uid());

create policy "Aluno consulta suas matrículas"
on matriculas for select to authenticated using (aluno_id = auth.uid());

create policy "Professor consulta matrículas de suas ofertas"
on matriculas for select to authenticated using (
  exists (
    select 1 from ofertas_disciplina o
    where o.id = matriculas.oferta_id and o.professor_id = auth.uid()
  )
);
