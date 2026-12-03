import { supabase } from "./supabase.js";
import { sair, perfilAtual } from "./auth.js";
import {
  listarCursos,
  atualizarCursoPerfil,
  listarDisciplinas,
  listarTodasOfertasSemestre,
  salvarOpcoes,
  matricularEmOferta,
  cancelarMatricula,
  listarMinhasMatriculas,
  listarTurmasProfessor,
  listarAlunosDaDisciplina,
  listarSemestres,
  listarCatalogoDisciplinas,
  criarCurso,
  criarDisciplina,
  criarOfertaSemestre,
  alternarPeriodoSemestre,
  finalizarOfertasSemestre
} from "./matriculas.js";

const $ = (id) => document.getElementById(id);

let estado = {
  perfil: null,
  semestreAtivo: null,
  semestres: [],
  cursos: []
};

async function carregarContextoBase() {
  const [semestres, cursos] = await Promise.all([listarSemestres(), listarCursos()]);
  estado.semestres = semestres;
  estado.cursos = cursos;
  estado.semestreAtivo = semestres.find((s) => s.matriculasAbertas) || semestres[0] || null;
}

function atualizarCabecalho() {
  const { perfil, semestreAtivo } = estado;
  $("usuario-logado").textContent = perfil.nome || perfil.email;
  $("badge-perfil").textContent = perfil.tipo;

  const cursoTexto = perfil.curso?.nome ? `Curso: ${perfil.curso.nome} (${perfil.curso.creditos} créd.)` : "Curso não vinculado";
  const periodoTexto = semestreAtivo
    ? `Semestre: ${semestreAtivo.descricao} (${semestreAtivo.matriculasAbertas ? "Período ABERTO" : "Período FECHADO"})`
    : "Sem semestre cadastrado";

  $("info-contexto").textContent = `${cursoTexto} • ${periodoTexto}`;
}

async function renderAluno() {
  const { perfil, semestreAtivo, cursos } = estado;
  const aberto = Boolean(semestreAtivo?.matriculasAbertas);

  $("select-curso-aluno").innerHTML =
    `<option value="">-- Selecione seu curso --</option>` +
    cursos.map((c) => `<option value="${c.id}" ${c.id === perfil.cursoId ? "selected" : ""}>${c.nome} (${c.creditos} créd.)</option>`).join("");

  const ofertas = semestreAtivo ? await listarDisciplinas(semestreAtivo.id) : [];

  for (const id of ["primeiras", "alternativas"]) {
    $(id).innerHTML = "";
    ofertas.forEach((oferta) => {
      const opt = document.createElement("option");
      opt.value = oferta.id;
      const semVaga = oferta.vagasOcupadas >= 60;
      const cod = oferta.disciplina?.codigo || "";
      const nome = oferta.disciplina?.nome || "";
      opt.textContent = `${cod} - ${nome} (${oferta.vagasOcupadas}/60)${semVaga ? " [LOTADA]" : ""}`;
      opt.disabled = semVaga || !aberto;
      $(id).appendChild(opt);
    });
  }

  $("btn-salvar-opcoes").disabled = !aberto;
  $("btn-matricular-selecionadas").disabled = !aberto;

  $("lista-ofertas-aluno").innerHTML = ofertas.length
    ? ofertas.map((o) => {
        const lotada = o.vagasOcupadas >= 60;
        return `
          <div class="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <strong>${o.disciplina?.codigo || ""}</strong> - ${o.disciplina?.nome || ""}
              <div class="text-muted">Vagas ocupadas: ${o.vagasOcupadas}/60 • Restantes: ${o.consultarVagas()}</div>
            </div>
            <button class="btn btn-sm ${lotada || !aberto ? "btn-secondary" : "btn-outline-primary"} btn-matricular-item"
              data-oferta="${o.id}" ${lotada || !aberto ? "disabled" : ""}>
              ${lotada ? "Lotada" : "Matricular"}
            </button>
          </div>`;
      }).join("")
    : `<div class="list-group-item text-muted">Nenhuma oferta aberta no momento.</div>`;

  document.querySelectorAll(".btn-matricular-item").forEach((btn) => {
    btn.addEventListener("click", async () => {
      $("mensagem-matricula").textContent = "";
      try {
        await matricularEmOferta(semestreAtivo.id, btn.dataset.oferta);
        $("mensagem-matricula").textContent = "Matrícula confirmada e notificação de cobrança registrada.";
        await renderAluno();
      } catch (err) {
        $("mensagem-matricula").textContent = err.message;
      }
    });
  });

  const minhas = await listarMinhasMatriculas(perfil.id, semestreAtivo?.id);
  $("lista-minhas-matriculas").innerHTML = minhas.length
    ? minhas.map((m) => {
        const podeCancelar = aberto && m.status !== "cancelada";
        return `
          <div class="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <strong>${m.oferta?.disciplina?.codigo || ""}</strong> - ${m.oferta?.disciplina?.nome || ""}
              <div class="text-muted">Status: <span class="fw-semibold">${m.status}</span></div>
            </div>
            ${podeCancelar
              ? `<button class="btn btn-sm btn-outline-danger btn-cancelar-mat" data-mat="${m.id}">Cancelar</button>`
              : ""}
          </div>`;
      }).join("")
    : `<div class="list-group-item text-muted">Nenhuma matrícula registrada neste semestre.</div>`;

  document.querySelectorAll(".btn-cancelar-mat").forEach((btn) => {
    btn.addEventListener("click", async () => {
      $("mensagem-matricula").textContent = "";
      try {
        await cancelarMatricula(btn.dataset.mat);
        $("mensagem-matricula").textContent = "Matrícula cancelada.";
        await renderAluno();
      } catch (err) {
        $("mensagem-matricula").textContent = err.message;
      }
    });
  });
}

async function renderProfessor() {
  const turmas = await listarTurmasProfessor(estado.perfil.id);
  if (!turmas.length) {
    $("lista-turmas").innerHTML = `<p class="text-muted small mb-0">Nenhuma oferta vinculada a este professor.</p>`;
    return;
  }

  const cards = await Promise.all(turmas.map(async (turma) => {
    const alunos = await listarAlunosDaDisciplina(turma.id);
    const itensAlunos = alunos.length
      ? `<ul class="list-group list-group-flush small">${alunos.map((a) =>
          `<li class="list-group-item px-0">${a.perfis?.nome || "Aluno"} (${a.perfis?.email || ""})</li>`
        ).join("")}</ul>`
      : `<p class="text-muted small mb-0">Nenhum aluno confirmado ainda.</p>`;

    return `
      <div class="col-md-6">
        <div class="card border h-100">
          <div class="card-body">
            <h3 class="h6 mb-1">${turma.disciplina?.codigo || ""} - ${turma.disciplina?.nome || ""}</h3>
            <p class="text-muted small mb-2">${turma.semestre?.descricao || ""} • Status: ${turma.status} • Vagas: ${turma.vagasOcupadas}/60</p>
            ${itensAlunos}
          </div>
        </div>
      </div>`;
  }));

  $("lista-turmas").innerHTML = cards.join("");
}

async function renderSecretaria() {
  const select = $("select-semestre-sec");
  const selecionadoAnterior = select.value || estado.semestreAtivo?.id;

  select.innerHTML = estado.semestres.map((s) =>
    `<option value="${s.id}" ${String(s.id) === String(selecionadoAnterior) ? "selected" : ""}>
      ${s.descricao} (${s.matriculasAbertas ? "ABERTO" : "FECHADO"})
    </option>`
  ).join("");

  $("select-curso-disc").innerHTML = estado.cursos
    .map((c) => `<option value="${c.id}">${c.nome}</option>`).join("");

  const disciplinasCatalogo = await listarCatalogoDisciplinas();
  $("select-disc-oferta").innerHTML = disciplinasCatalogo
    .map((d) => `<option value="${d.id}">${d.codigo} - ${d.nome}</option>`).join("");

  const semestreId = select.value;
  if (!semestreId) {
    $("resumo-ofertas-sec").innerHTML = `<p class="text-muted">Nenhum semestre encontrado.</p>`;
    return;
  }

  const ofertas = await listarTodasOfertasSemestre(semestreId);
  $("resumo-ofertas-sec").innerHTML = ofertas.length
    ? `<table class="table table-sm table-bordered align-middle mb-0">
        <thead><tr><th>Disciplina</th><th>Vagas</th><th>Status</th></tr></thead>
        <tbody>${ofertas.map((o) => `
          <tr>
            <td>${o.disciplina?.codigo || ""} - ${o.disciplina?.nome || ""}</td>
            <td>${o.vagasOcupadas}/60</td>
            <td><span class="badge text-bg-light border">${o.status}</span></td>
          </tr>`).join("")}
        </tbody>
      </table>`
    : `<p class="text-muted mb-0">Sem ofertas cadastradas neste semestre.</p>`;
}

async function mostrarSistema(perfil) {
  estado.perfil = perfil;
  $("tela-sistema").classList.remove("d-none");
  $("btn-sair").classList.remove("d-none");
  $("info-contexto").textContent = "Carregando informações do sistema...";
  await carregarContextoBase();

  $("area-aluno").classList.toggle("d-none", perfil.tipo !== "aluno");
  $("area-professor").classList.toggle("d-none", perfil.tipo !== "professor");
  $("area-secretaria").classList.toggle("d-none", perfil.tipo !== "secretaria");

  atualizarCabecalho();

  if (perfil.tipo === "aluno") await renderAluno();
  if (perfil.tipo === "professor") await renderProfessor();
  if (perfil.tipo === "secretaria") await renderSecretaria();
}


$("btn-salvar-curso-aluno")?.addEventListener("click", async () => {
  const cursoId = $("select-curso-aluno").value || null;
  try {
    await atualizarCursoPerfil(estado.perfil.id, cursoId);
    estado.perfil = await perfilAtual();
    atualizarCabecalho();
    $("mensagem-matricula").textContent = "Curso atualizado.";
  } catch (error) {
    $("mensagem-matricula").textContent = error.message;
  }
});

$("btn-salvar-opcoes").addEventListener("click", async () => {
  const primeiras = [...$("primeiras").selectedOptions].map((o) => o.value);
  const alternativas = [...$("alternativas").selectedOptions].map((o) => o.value);
  $("mensagem-matricula").textContent = "";
  try {
    await salvarOpcoes(estado.semestreAtivo?.id, primeiras, alternativas);
    $("mensagem-matricula").textContent = "Opções salvas com sucesso.";
  } catch (error) {
    $("mensagem-matricula").textContent = error.message;
  }
});

$("btn-matricular-selecionadas").addEventListener("click", async () => {
  const primeiras = [...$("primeiras").selectedOptions].map((o) => o.value);
  $("mensagem-matricula").textContent = "";
  if (!primeiras.length) {
    $("mensagem-matricula").textContent = "Selecione ao menos uma disciplina na primeira opção.";
    return;
  }
  try {
    for (const ofertaId of primeiras) {
      await matricularEmOferta(estado.semestreAtivo?.id, ofertaId);
    }
    $("mensagem-matricula").textContent = "Matrículas confirmadas e notificação de cobrança registrada.";
    await renderAluno();
  } catch (error) {
    $("mensagem-matricula").textContent = error.message;
  }
});

$("form-novo-curso")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await criarCurso({ nome: $("nome-curso").value, creditos: $("creditos-curso").value });
    $("form-novo-curso").reset();
    await carregarContextoBase();
    await renderSecretaria();
    $("mensagem-secretaria").textContent = "Curso cadastrado.";
  } catch (err) {
    $("mensagem-secretaria").textContent = err.message;
  }
});

$("form-nova-disciplina")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await criarDisciplina({
      cursoId: $("select-curso-disc").value,
      codigo: $("codigo-disc").value,
      nome: $("nome-disc").value,
      creditos: $("creditos-disc").value
    });
    $("form-nova-disciplina").reset();
    await renderSecretaria();
    $("mensagem-secretaria").textContent = "Disciplina cadastrada.";
  } catch (err) {
    $("mensagem-secretaria").textContent = err.message;
  }
});

$("form-nova-oferta")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await criarOfertaSemestre({
      semestreId: $("select-semestre-sec").value,
      disciplinaId: $("select-disc-oferta").value,
      professorId: $("uuid-prof-oferta").value || null
    });
    $("form-nova-oferta").reset();
    await renderSecretaria();
    $("mensagem-secretaria").textContent = "Oferta criada para o semestre.";
  } catch (err) {
    $("mensagem-secretaria").textContent = err.message;
  }
});

$("select-semestre-sec").addEventListener("change", renderSecretaria);

$("btn-toggle-periodo").addEventListener("click", async () => {
  const id = $("select-semestre-sec").value;
  const sem = estado.semestres.find((s) => String(s.id) === String(id));
  if (!sem) return;
  $("mensagem-secretaria").textContent = "";
  try {
    await alternarPeriodoSemestre(sem.id, !sem.matriculasAbertas);
    await carregarContextoBase();
    atualizarCabecalho();
    await renderSecretaria();
    $("mensagem-secretaria").textContent = `Período ${!sem.matriculasAbertas ? "aberto" : "encerrado"}.`;
  } catch (error) {
    $("mensagem-secretaria").textContent = error.message;
  }
});

$("btn-finalizar-ofertas").addEventListener("click", async () => {
  const id = $("select-semestre-sec").value;
  if (!id) return;
  $("mensagem-secretaria").textContent = "";
  try {
    await finalizarOfertasSemestre(id);
    await renderSecretaria();
    $("mensagem-secretaria").textContent = "Ofertas finalizadas: disciplinas com menos de 3 alunos confirmados foram canceladas.";
  } catch (error) {
    $("mensagem-secretaria").textContent = error.message;
  }
});

$("btn-sair").addEventListener("click", async () => {
  await sair();
  location.reload();
});

function mostrarErroPainel(error) {
  console.error("Erro ao carregar o painel:", error);
  const caixa = $("erro-painel");
  if (caixa) {
    caixa.classList.remove("d-none");
    caixa.textContent =
      "Não foi possível carregar os dados do painel: " +
      (error?.message || "erro desconhecido") +
      ". Confira as permissões das tabelas no Supabase e o Console do navegador.";
  }
  const info = $("info-contexto");
  if (info) info.textContent = "Falha ao carregar os dados.";
}

let inicializando = false;

async function iniciarPainel() {
  if (inicializando || estado.perfil) return;
  inicializando = true;
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      window.location.href = "./login.html";
      return;
    }
    const perfil = await perfilAtual();
    if (!perfil) throw new Error("Não foi encontrado um perfil para este usuário.");
    await mostrarSistema(perfil);
  } catch (error) {
    mostrarErroPainel(error);
  } finally {
    inicializando = false;
  }
}

supabase.auth.onAuthStateChange((_event, session) => {
  if (!session) {
    window.location.href = "./login.html";
    return;
  }
  if (!estado.perfil) {
    // Evita executar consultas diretamente dentro do callback de autenticação.
    setTimeout(() => iniciarPainel(), 0);
  }
});

await iniciarPainel();
