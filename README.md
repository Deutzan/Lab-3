# Sistema de Matrículas Universitárias

Projeto acadêmico desenvolvido para o Laboratório 03 da disciplina Desenvolvimento de Interfaces Web (DIW) — PUC Minas.

## Funcionalidades implementadas nesta base
- Autenticação com Supabase Auth e carregamento de perfil (`aluno`, `professor`, `secretaria`) e curso vinculado.
- Classes de entidade alinhadas ao `docs/uml/classes.puml` em `src/js/entities.js`.
- Seleção de até 4 disciplinas de primeira opção e até 2 alternativas (`salvar_opcoes_matricula`), além de confirmação de matrícula e cancelamento durante período aberto (`matricular_em_oferta` e `cancelar_matricula_aluno`).
- Validações no banco (PostgreSQL/PLpgSQL + RLS): limite de 60 vagas por oferta, bloqueio fora do período de matrícula, ativação/cancelamento ao final do período com mínimo de 3 alunos (`finalizar_ofertas`) e notificação automática na tabela `notificacoes_cobranca` via trigger.
- Painel do professor com turmas e alunos confirmados, e painel da secretaria para abrir/encerrar período, criar ofertas/cursos/disciplinas e finalizar ofertas do semestre.

## Como executar
1. Execute no SQL Editor do Supabase na ordem:
   - `database/01_schema.sql`
   - `database/02_regras_e_funcoes.sql`
   - `database/03_rls.sql`
   - `database/04_fluxo_matriculas.sql`
2. Configure `SUPABASE_URL` e `SUPABASE_ANON_KEY` em `src/js/supabase.js`.
3. Sirva `index.html` via servidor local (ex.: Live Server no VS Code).


## Organização das páginas HTML

- `index.html`: entrada do projeto; encaminha para a página de login.
- `src/pages/login.html`: tela exclusiva de autenticação.
- `src/pages/painel.html`: área principal do sistema; mostra somente o painel correspondente ao perfil autenticado (aluno, professor ou secretaria).
- `src/js/login.js`: controla o formulário de login e redireciona após autenticação.
- `src/js/app.js`: controla o painel e suas funcionalidades.

A visibilidade das áreas é controlada pelo JavaScript conforme `perfil.tipo`. As áreas começam com `d-none` e o sistema remove essa classe somente da área correspondente ao perfil. O acesso ao painel também verifica a sessão Supabase; sem sessão, o usuário volta ao login.


## Correção de permissões do painel

Se o painel ficar preso em "Carregando conteúdo" ou apresentar erro de permissão,
execute `database/05_corrigir_permissoes_painel.sql` no SQL Editor do Supabase,
depois dos arquivos anteriores. O arquivo concede as permissões SQL necessárias
sem desativar o RLS. Ele também permite que o professor veja os dados dos alunos
matriculados nas próprias turmas.

O painel atualizado mostra na própria página a mensagem do erro caso alguma
consulta falhe, em vez de deixar apenas o texto de carregamento.
