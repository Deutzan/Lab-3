import { supabase } from "./supabase.js";
import { Curso, Disciplina, Semestre, OfertaDisciplina, Matricula } from "./entities.js";

export async function listarCursos() {
  const { data, error } = await supabase
    .from("cursos")
    .select("id, nome, creditos")
    .order("nome", { ascending: true });
  if (error) throw error;
  return (data || []).map((c) => new Curso(c));
}

export async function atualizarCursoPerfil(perfilId, cursoId) {
  const { error } = await supabase
    .from("perfis")
    .update({ curso_id: cursoId ? Number(cursoId) : null })
    .eq("id", perfilId);
  if (error) throw error;
}

export async function listarDisciplinas(semestreId) {
  const { data, error } = await supabase
    .from("ofertas_disciplina")
    .select("id, vagas_ocupadas, status, disciplina_id, semestre_id, disciplinas(id, codigo, nome, creditos, curso_id)")
    .eq("semestre_id", semestreId)
    .eq("status", "aberta");
  if (error) throw error;
  return (data || []).map((o) => new OfertaDisciplina(o));
}

export async function listarTodasOfertasSemestre(semestreId) {
  const { data, error } = await supabase
    .from("ofertas_disciplina")
    .select("id, vagas_ocupadas, status, disciplina_id, professor_id, semestre_id, disciplinas(id, codigo, nome, creditos, curso_id)")
    .eq("semestre_id", semestreId)
    .order("id", { ascending: true });
  if (error) throw error;
  return (data || []).map((o) => new OfertaDisciplina(o));
}

export async function salvarOpcoes(semestreId, primeiraOpcao, alternativas) {
  if (!semestreId) throw new Error("Nenhum semestre com matrículas abertas.");
  if (primeiraOpcao.length > 4) throw new Error("Escolha no máximo 4 primeiras opções.");
  if (alternativas.length > 2) throw new Error("Escolha no máximo 2 alternativas.");

  const { data, error } = await supabase.rpc("salvar_opcoes_matricula", {
    p_semestre_id: Number(semestreId),
    p_primeiras: primeiraOpcao.map(Number),
    p_alternativas: alternativas.map(Number)
  });
  if (error) throw error;
  return data;
}

export async function matricularEmOferta(semestreId, ofertaId) {
  if (!semestreId) throw new Error("Nenhum semestre com matrículas abertas.");
  const { error } = await supabase.rpc("matricular_em_oferta", {
    p_semestre_id: Number(semestreId),
    p_oferta_id: Number(ofertaId)
  });
  if (error) throw error;
}

export async function cancelarMatricula(matriculaId) {
  const { error } = await supabase.rpc("cancelar_matricula_aluno", {
    p_matricula_id: Number(matriculaId)
  });
  if (error) throw error;
}

export async function listarMinhasMatriculas(alunoId, semestreId) {
  let query = supabase
    .from("matriculas")
    .select("id, status, criada_em, aluno_id, oferta_id, semestre_id, ofertas_disciplina(id, vagas_ocupadas, status, disciplinas(id, codigo, nome, creditos))")
    .eq("aluno_id", alunoId)
    .order("id", { ascending: false });

  if (semestreId) {
    query = query.eq("semestre_id", semestreId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map((m) => new Matricula(m));
}

export async function listarTurmasProfessor(professorId) {
  const { data, error } = await supabase
    .from("ofertas_disciplina")
    .select("id, vagas_ocupadas, status, disciplina_id, professor_id, semestre_id, disciplinas(id, codigo, nome, creditos), semestres(id, descricao, data_inicio, data_fim, matriculas_abertas)")
    .eq("professor_id", professorId);
  if (error) throw error;
  return (data || []).map((o) => new OfertaDisciplina(o));
}

export async function listarAlunosDaDisciplina(ofertaId) {
  const { data, error } = await supabase
    .from("matriculas")
    .select("aluno_id, status, perfis!matriculas_aluno_id_fkey(nome, email)")
    .eq("oferta_id", ofertaId)
    .eq("status", "confirmada");
  if (error) throw error;
  return data || [];
}

export async function listarSemestres() {
  const { data, error } = await supabase
    .from("semestres")
    .select("id, descricao, data_inicio, data_fim, matriculas_abertas")
    .order("id", { ascending: false });
  if (error) throw error;
  return (data || []).map((s) => new Semestre(s));
}

export async function listarCatalogoDisciplinas() {
  const { data, error } = await supabase
    .from("disciplinas")
    .select("id, codigo, nome, creditos, curso_id")
    .order("codigo", { ascending: true });
  if (error) throw error;
  return (data || []).map((d) => new Disciplina(d));
}

export async function criarCurso({ nome, creditos }) {
  const { error } = await supabase
    .from("cursos")
    .insert({ nome: nome.trim(), creditos: Number(creditos) });
  if (error) throw error;
}

export async function criarDisciplina({ cursoId, codigo, nome, creditos }) {
  const { error } = await supabase
    .from("disciplinas")
    .insert({
      curso_id: Number(cursoId),
      codigo: codigo.trim().toUpperCase(),
      nome: nome.trim(),
      creditos: Number(creditos)
    });
  if (error) throw error;
}

export async function criarOfertaSemestre({ semestreId, disciplinaId, professorId = null }) {
  const { error } = await supabase
    .from("ofertas_disciplina")
    .insert({
      semestre_id: Number(semestreId),
      disciplina_id: Number(disciplinaId),
      professor_id: professorId || null,
      vagas_ocupadas: 0,
      status: "aberta"
    });
  if (error) throw error;
}

export async function alternarPeriodoSemestre(semestreId, abrir) {
  const { error } = await supabase
    .from("semestres")
    .update({ matriculas_abertas: Boolean(abrir) })
    .eq("id", Number(semestreId));
  if (error) throw error;
}

export async function finalizarOfertasSemestre(semestreId) {
  const { error } = await supabase.rpc("finalizar_ofertas", {
    p_semestre_id: Number(semestreId)
  });
  if (error) throw error;
}
