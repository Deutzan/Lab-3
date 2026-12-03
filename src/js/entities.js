// Classes de entidade alinhadas ao diagrama de classes (docs/uml/classes.puml)

export class Perfil {
  constructor({ id, nome, email, tipo, curso_id = null, cursos = null }) {
    this.id = id;
    this.nome = nome;
    this.email = email;
    this.tipo = tipo; // 'aluno' | 'professor' | 'secretaria'
    this.cursoId = curso_id;
    this.curso = cursos ? new Curso(cursos) : null;
  }
  autenticar() {
    return Boolean(this.id && this.email);
  }
}

export class Curso {
  constructor({ id, nome, creditos }) {
    this.id = id;
    this.nome = nome;
    this.creditos = creditos;
  }
}

export class Disciplina {
  constructor({ id, codigo, nome, creditos, curso_id = null }) {
    this.id = id;
    this.codigo = codigo;
    this.nome = nome;
    this.creditos = creditos;
    this.cursoId = curso_id;
  }
}

export class Semestre {
  constructor({ id, descricao, data_inicio, data_fim, matriculas_abertas = false }) {
    this.id = id;
    this.descricao = descricao;
    this.dataInicio = data_inicio;
    this.dataFim = data_fim;
    this.matriculasAbertas = Boolean(matriculas_abertas);
  }
}

export class OfertaDisciplina {
  constructor({ id, vagas_ocupadas = 0, status = "aberta", disciplina_id = null, professor_id = null, semestre_id = null, disciplinas = null, semestres = null }) {
    this.id = id;
    this.vagasOcupadas = vagas_ocupadas;
    this.status = status;
    this.disciplinaId = disciplina_id;
    this.professorId = professor_id;
    this.semestreId = semestre_id;
    this.disciplina = disciplinas ? new Disciplina(disciplinas) : null;
    this.semestre = semestres ? new Semestre(semestres) : null;
  }
  consultarVagas() {
    return Math.max(0, 60 - this.vagasOcupadas);
  }
  encerrar() {
    this.status = "encerrada";
  }
}

export class OpcaoMatricula {
  constructor({ id, tipo, aluno_id = null, oferta_id = null, semestre_id = null }) {
    this.id = id;
    this.tipo = tipo; // 'primeira' | 'alternativa'
    this.alunoId = aluno_id;
    this.ofertaId = oferta_id;
    this.semestreId = semestre_id;
  }
}

export class Matricula {
  constructor({ id, status = "solicitada", criada_em = null, aluno_id = null, oferta_id = null, semestre_id = null, ofertas_disciplina = null }) {
    this.id = id;
    this.status = status;
    this.criadaEm = criada_em;
    this.alunoId = aluno_id;
    this.ofertaId = oferta_id;
    this.semestreId = semestre_id;
    this.oferta = ofertas_disciplina ? new OfertaDisciplina(ofertas_disciplina) : null;
  }
  confirmar() {
    this.status = "confirmada";
  }
  cancelar() {
    this.status = "cancelada";
  }
}

export class NotificacaoCobranca {
  constructor({ id, enviada = false, matricula_id = null, criada_em = null }) {
    this.id = id;
    this.enviada = Boolean(enviada);
    this.matriculaId = matricula_id;
    this.criadaEm = criada_em;
  }
  registrar() {
    this.enviada = true;
  }
}
