<!-- Documentação do Laboratório 03 - DIW | PUC Minas -->

# Sistema de Matrículas Universitárias

> Sistema web acadêmico para gerenciamento de matrículas universitárias, com áreas específicas para alunos, professores e secretaria, controle de ofertas por semestre e integração com Supabase.

---

## 🚧 Status do Projeto

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5-7952B3?logo=bootstrap&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL%20%2B%20Auth-3FCF8E?logo=supabase&logoColor=white)

**Situação:** protótipo acadêmico em desenvolvimento, com autenticação, painéis por perfil e operações de matrícula implementadas na base atual.

---

## 📚 Índice

- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
  - [Organização dos módulos](#organização-dos-módulos)
  - [Modelo de Classes](#modelo-de-classes)
  - [Relacionamentos entre as classes](#relacionamentos-entre-as-classes)
  - [Regras de negócio](#regras-de-negócio)
- [Instalação e Execução](#-instalação-e-execução)
  - [Pré-requisitos](#pré-requisitos)
  - [Configuração do Supabase](#configuração-do-supabase)
  - [Execução local](#execução-local)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis

- **Repositório:** endereço do repositório GitHub do grupo (a inserir).
- **Documentação UML:** [`docs/uml/`](./docs/uml/).
- **Histórias de Usuário:** [`docs/HISTORIAS_DE_USUARIO.md`](./docs/HISTORIAS_DE_USUARIO.md).
- **Decisões e pendências:** [`docs/DECISOES_E_PENDENCIAS.md`](./docs/DECISOES_E_PENDENCIAS.md).
- **Template de README do professor:** [template_README.md](https://github.com/joaopauloaramuni/desenvolvimento-de-interfaces-web/blob/main/TEMPLATES/template_README.md).

Não há endereço de demonstração publicado informado nesta versão do projeto.

---

## 📝 Sobre o Projeto

O **Sistema de Matrículas Universitárias** é um protótipo desenvolvido para o Laboratório 03 da disciplina Desenvolvimento de Interfaces Web (DIW), da PUC Minas. Seu objetivo é informatizar o processo de matrícula de uma universidade, centralizando informações de cursos, disciplinas, semestres, professores e alunos.

A aplicação organiza o acesso conforme o tipo de usuário autenticado:

- **Aluno:** consulta ofertas de disciplinas, registra suas opções de matrícula, confirma matrículas e realiza cancelamentos durante o período permitido.
- **Professor:** consulta as ofertas/turmas vinculadas ao seu perfil e os alunos com matrícula confirmada.
- **Secretaria:** administra cursos, disciplinas e ofertas, controla o período de matrícula e finaliza as ofertas do semestre.

O projeto utiliza Supabase para persistência dos dados e autenticação. As regras essenciais de matrícula são executadas no PostgreSQL por meio de funções e políticas de segurança, reduzindo a dependência de validações feitas apenas na interface.

### Contexto do problema

De acordo com o enunciado do Laboratório 03, a universidade precisa organizar as matrículas semestrais considerando:

- quatro disciplinas como primeira opção e até duas alternativas por aluno;
- períodos definidos para abertura e encerramento das matrículas;
- limite de 60 alunos por oferta;
- mínimo de três alunos confirmados para que uma oferta seja ativada ao final do período;
- cancelamento das ofertas que não atingirem o mínimo;
- comunicação ao sistema de cobranças quando uma matrícula for confirmada;
- consulta, pelos professores, dos alunos matriculados em suas disciplinas.

---

## ✨ Funcionalidades Principais

### Aluno
- Login por e-mail e senha utilizando Supabase Auth.
- Consulta ao curso vinculado ao perfil e possibilidade de atualizar esse vínculo.
- Consulta das ofertas disponíveis no semestre.
- Seleção e salvamento de até quatro primeiras opções e duas alternativas.
- Confirmação de matrícula em uma oferta disponível.
- Consulta das próprias matrículas.
- Cancelamento de matrícula enquanto o período estiver aberto.
- Bloqueio de novas matrículas em ofertas encerradas ou com 60 vagas ocupadas.

### Professor
- Login com perfil de professor.
- Consulta das ofertas vinculadas ao seu usuário.
- Consulta dos alunos com matrícula confirmada em cada oferta.

### Secretaria
- Login com perfil de secretaria.
- Cadastro de cursos.
- Cadastro de disciplinas vinculadas a cursos.
- Criação de ofertas de disciplinas para um semestre e associação de professor.
- Abertura e encerramento do período de matrícula.
- Consulta do resumo de ofertas, quantidade de vagas ocupadas e situação.
- Finalização das ofertas do semestre, ativando aquelas com pelo menos três matrículas confirmadas e cancelando as demais.

### Sistema e banco de dados
- Persistência em PostgreSQL por meio do Supabase.
- Autenticação e identificação do usuário pelo Supabase Auth.
- Controle de acesso por perfil e políticas de Row Level Security (RLS).
- Registro de notificação interna para cobrança quando uma matrícula passa a ser confirmada.

> **Observação sobre as alternativas:** o protótipo permite registrar as duas alternativas escolhidas pelo aluno. O processamento automático de alternativas para substituir uma primeira opção não atendida ainda consta como pendência de validação, conforme [`docs/DECISOES_E_PENDENCIAS.md`](./docs/DECISOES_E_PENDENCIAS.md).

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end
- **Estrutura:** HTML5.
- **Estilização:** CSS3.
- **Linguagem:** JavaScript (módulos ES6).
- **Interface:** Bootstrap 5.
- **Biblioteca de acesso ao Supabase:** supabase-js, carregada pela página HTML.

### 🖥️ Back-end e persistência
- **Banco de dados:** PostgreSQL, disponibilizado pelo Supabase.
- **Autenticação:** Supabase Auth.
- **Acesso a dados:** consultas e operações pelo cliente `supabase-js`.
- **Regras de negócio no banco:** funções e procedimentos em PL/pgSQL.
- **Segurança:** Row Level Security (RLS) e políticas de acesso por usuário/perfil.

### ⚙️ Ferramentas e documentação
- **Modelagem:** UML com arquivos PlantUML (`.puml`).
- **Versionamento:** Git e GitHub.
- **Ambiente de desenvolvimento:** navegador e servidor HTTP local, como Live Server.

---

## 🏗 Arquitetura

### Visão geral

O sistema utiliza uma arquitetura web cliente-servidor, organizada em módulos JavaScript no front-end e serviços gerenciados pelo Supabase.

1. O usuário acessa `index.html`, que o encaminha para a tela de login.
2. O módulo `auth.js` realiza a autenticação pelo Supabase Auth e recupera o perfil associado ao usuário.
3. O módulo `app.js` identifica o tipo de perfil e apresenta somente a área correspondente: aluno, professor ou secretaria.
4. O módulo `matriculas.js` concentra as consultas, operações e chamadas RPC relacionadas às matrículas.
5. O módulo `entities.js` transforma os registros retornados pelo banco em objetos das classes do domínio.
6. O PostgreSQL armazena os dados e executa as regras de negócio. As políticas RLS controlam quais registros cada usuário pode consultar ou alterar.

### Organização dos módulos

| Módulo | Responsabilidade |
| :--- | :--- |
| `src/js/supabase.js` | Inicializa o cliente Supabase utilizado pela aplicação. |
| `src/js/auth.js` | Realiza login, logout, consulta o usuário autenticado e carrega seu perfil. |
| `src/js/login.js` | Controla o formulário de login e o redirecionamento após a autenticação. |
| `src/js/app.js` | Controla o estado da interface, carrega os dados e renderiza as áreas de aluno, professor e secretaria. |
| `src/js/matriculas.js` | Executa consultas, cadastros, atualizações e chamadas de funções RPC referentes às matrículas. |
| `src/js/entities.js` | Define as classes de domínio utilizadas para representar os dados do sistema. |
| `database/` | Contém os scripts SQL de estrutura, regras, segurança e fluxo de matrículas. |
| `docs/uml/` | Contém os diagramas UML em PlantUML. |

### Modelo de Classes

O diagrama de classes do projeto está disponível em [`docs/uml/classes.puml`](./docs/uml/classes.puml). A tabela abaixo documenta as classes, seus atributos, operações e responsabilidades, considerando a implementação presente em `src/js/entities.js`.

| Classe | Atributos principais | Métodos | Responsabilidade |
| :--- | :--- | :--- | :--- |
| **Perfil** | `id: UUID`; `nome: String`; `email: String`; `tipo: TipoUsuario`; `cursoId: Number`; `curso: Curso` | `autenticar()` | Representa o usuário do sistema e seu papel (`aluno`, `professor` ou `secretaria`), podendo manter vínculo com um curso. |
| **Curso** | `id: Number`; `nome: String`; `creditos: Number` | — | Representa um curso universitário e sua quantidade de créditos. |
| **Disciplina** | `id: Number`; `codigo: String`; `nome: String`; `creditos: Number`; `cursoId: Number` | — | Representa uma disciplina pertencente a um curso. |
| **Semestre** | `id: Number`; `descricao: String`; `dataInicio: Date`; `dataFim: Date`; `matriculasAbertas: Boolean` | — | Representa o período letivo e informa se as matrículas estão abertas. |
| **OfertaDisciplina** | `id: Number`; `vagasOcupadas: Number`; `status: StatusOferta`; `disciplinaId: Number`; `professorId: UUID`; `semestreId: Number`; `disciplina: Disciplina`; `semestre: Semestre` | `consultarVagas()`; `encerrar()` | Representa a oferta de uma disciplina em determinado semestre, com professor, situação e quantidade de vagas ocupadas. |
| **OpcaoMatricula** | `id: Number`; `tipo: TipoOpcao`; `alunoId: UUID`; `ofertaId: Number`; `semestreId: Number` | — | Armazena a escolha de uma oferta como primeira opção ou alternativa de um aluno. |
| **Matricula** | `id: Number`; `status: StatusMatricula`; `criadaEm: DateTime`; `alunoId: UUID`; `ofertaId: Number`; `semestreId: Number`; `oferta: OfertaDisciplina` | `confirmar()`; `cancelar()` | Representa a matrícula do aluno em uma oferta de disciplina. |
| **NotificacaoCobranca** | `id: Number`; `enviada: Boolean`; `matriculaId: Number`; `criadaEm: DateTime` | `registrar()` | Representa o registro interno de notificação ao módulo de cobrança associado a uma matrícula confirmada. |

#### Tipos enumerados utilizados no domínio

| Tipo | Valores | Finalidade |
| :--- | :--- | :--- |
| `TipoUsuario` | `aluno`, `professor`, `secretaria` | Identifica o perfil de acesso do usuário. |
| `TipoOpcao` | `primeira`, `alternativa` | Diferencia as prioridades escolhidas pelo aluno. |
| `StatusOferta` | `aberta`, `encerrada`, `ativa`, `cancelada` | Identifica a situação de uma oferta de disciplina. |
| `StatusMatricula` | `solicitada`, `confirmada`, `cancelada` | Identifica a situação de uma matrícula. |

#### Relacionamentos entre as classes

| Relacionamento | Cardinalidade | Significado |
| :--- | :--- | :--- |
| `Curso` — `Disciplina` | 1 para 1..* | Um curso é composto por uma ou mais disciplinas; cada disciplina pertence a um curso. |
| `Curso` — `Perfil` | 1 para 0..* | Um curso pode estar associado a vários perfis de alunos. |
| `Disciplina` — `OfertaDisciplina` | 1 para 0..* | Uma disciplina pode possuir ofertas em diferentes semestres. |
| `Semestre` — `OfertaDisciplina` | 1 para 0..* | Um semestre pode possuir várias ofertas. |
| `Perfil` — `OfertaDisciplina` (professor) | 1 para 0..* | Um professor pode estar associado a várias ofertas. |
| `Perfil` — `OpcaoMatricula` (aluno) | 1 para 0..* | Um aluno pode registrar várias opções de matrícula. |
| `OfertaDisciplina` — `OpcaoMatricula` | 1 para 0..* | Uma oferta pode ser escolhida por vários alunos. |
| `Perfil` — `Matricula` (aluno) | 1 para 0..* | Um aluno pode possuir várias matrículas. |
| `OfertaDisciplina` — `Matricula` | 1 para 0..* | Uma oferta pode receber várias matrículas, respeitando o limite de vagas. |
| `Matricula` — `NotificacaoCobranca` | 1 para 0..1 | Uma matrícula pode possuir um registro de notificação de cobrança. |

### Regras de negócio

| Regra | Descrição | Implementação |
| :--- | :--- | :--- |
| RN01 — Opções prioritárias | O aluno pode registrar até quatro primeiras opções. | `salvar_opcoes_matricula` |
| RN02 — Opções alternativas | O aluno pode registrar até duas alternativas, sem repetir uma oferta nas duas categorias. | `salvar_opcoes_matricula` |
| RN03 — Período de matrícula | Matrículas e cancelamentos só podem ocorrer enquanto o período do semestre estiver aberto. | `matricular_em_oferta` e `cancelar_matricula_aluno` |
| RN04 — Limite de vagas | Uma oferta aceita no máximo 60 matrículas confirmadas. | `matricular_em_oferta` e `recalcular_vagas_oferta` |
| RN05 — Ativação de oferta | Ao finalizar o semestre, ofertas com pelo menos três matrículas confirmadas são ativadas. | `finalizar_ofertas` |
| RN06 — Cancelamento de oferta | Ao finalizar o semestre, ofertas com menos de três matrículas confirmadas são canceladas. | `finalizar_ofertas` |
| RN07 — Notificação de cobrança | Quando uma matrícula passa a confirmada, é criado um registro em `notificacoes_cobranca`. | Trigger `trg_notificar_cobranca` |
| RN08 — Acesso por perfil | As operações e consultas são limitadas por políticas de segurança. | Políticas RLS em `03_rls.sql` e `04_fluxo_matriculas.sql` |

### Decisões e limitações conhecidas

- O registro de notificação de cobrança é interno ao banco de dados. Não há, nesta base, integração com uma API externa de cobrança.
- O processamento automático das alternativas ainda está pendente de validação.
- Pré-requisitos, conflitos de horário e limite de carga horária não foram definidos no enunciado e não foram implementados como regras.
- O diagrama e as classes devem ser atualizados caso novas regras ou funcionalidades sejam adicionadas.

---

## 🔧 Instalação e Execução

### Pré-requisitos

- Navegador atualizado.
- Projeto Supabase criado.
- Acesso ao SQL Editor do Supabase.
- Servidor HTTP local, como a extensão Live Server do Visual Studio Code.
- Conexão com a internet para carregar as bibliotecas externas.

### Configuração do Supabase

1. Crie ou acesse um projeto no [Supabase](https://supabase.com/).
2. No painel do projeto, abra o **SQL Editor**.
3. Execute os scripts SQL na ordem abaixo:

   1. [`database/01_schema.sql`](./database/01_schema.sql) — cria os tipos enumerados, tabelas e índices.
   2. [`database/02_regras_e_funcoes.sql`](./database/02_regras_e_funcoes.sql) — cria funções e trigger das regras de matrícula e cobrança.
   3. [`database/03_rls.sql`](./database/03_rls.sql) — habilita RLS e cria políticas iniciais de consulta.
   4. [`database/04_fluxo_matriculas.sql`](./database/04_fluxo_matriculas.sql) — configura permissões por perfil e funções de matrícula/cancelamento.
   5. [`database/05_corrigir_permissoes_painel.sql`](./database/05_corrigir_permissoes_painel.sql) — aplica permissões adicionais necessárias ao carregamento do painel.

4. Em **Authentication**, configure os usuários de teste e seus respectivos registros na tabela `perfis`, com o mesmo UUID do usuário criado no Supabase Auth.
5. Preencha a configuração do cliente Supabase em `src/js/supabase.js` com a URL do projeto e a chave pública (publishable/anon) correspondente.

> **Segurança:** utilize somente a chave pública apropriada para aplicações cliente. Nunca coloque a `service_role` ou qualquer segredo administrativo em arquivos JavaScript versionados. O arquivo `.env.example` é apenas um exemplo de configuração; a versão atual do cliente é inicializada diretamente em `src/js/supabase.js`.

### Execução local

1. Abra a pasta do projeto no Visual Studio Code.
2. Inicie um servidor local pela extensão Live Server ou por outro servidor HTTP estático.
3. Abra `index.html` pelo servidor. A página redirecionará para `src/pages/login.html`.
4. Entre com um usuário previamente cadastrado no Supabase Auth e associado a um perfil na tabela `perfis`.

Não é necessário executar `npm install` nesta versão, pois o projeto utiliza arquivos HTML, CSS e JavaScript e carrega as bibliotecas externas pela página HTML.

### Correção de permissões do painel

Caso o painel apresente erro de permissão ou permaneça carregando, confirme se os cinco scripts SQL foram executados na ordem indicada. O último script concede permissões adicionais sem desativar o RLS.

---

## 🚀 Deploy

Esta versão não informa um endereço de produção ou um provedor de hospedagem configurado.

Para disponibilizar o protótipo, publique os arquivos estáticos (`index.html` e a pasta `src/`) em um serviço de hospedagem de sites estáticos e mantenha o projeto Supabase ativo. Configure a URL e a chave pública corretas no cliente Supabase antes da publicação.

A configuração de produção deve utilizar somente credenciais públicas apropriadas ao navegador e manter as políticas RLS habilitadas no banco de dados.

---

## 📂 Estrutura de Pastas

```text
Lab-3/
├── .env.example                         # Exemplo de configuração do Supabase
├── .gitignore                           # Arquivos ignorados pelo Git
├── index.html                           # Página de entrada e redirecionamento
├── README.md                            # Documentação principal
│
├── database/
│   ├── 01_schema.sql                    # Tipos, tabelas e índices
│   ├── 02_regras_e_funcoes.sql          # Regras, funções e trigger
│   ├── 03_rls.sql                       # Políticas iniciais de segurança
│   ├── 04_fluxo_matriculas.sql          # Fluxo de matrícula e permissões
│   └── 05_corrigir_permissoes_painel.sql# Permissões adicionais do painel
│
├── docs/
│   ├── DECISOES_E_PENDENCIAS.md         # Decisões e pontos pendentes
│   ├── HISTORIAS_DE_USUARIO.md          # Histórias de usuário
│   └── uml/
│       ├── README.md                    # Índice dos diagramas
│       ├── casos-de-uso.puml            # Diagrama de casos de uso
│       └── classes.puml                 # Diagrama de classes
│
└── src/
    ├── css/
    │   └── style.css                    # Estilos próprios
    ├── js/
    │   ├── app.js                       # Controle dos painéis e da interface
    │   ├── auth.js                      # Autenticação e perfil
    │   ├── entities.js                  # Classes do domínio
    │   ├── login.js                     # Comportamento da tela de login
    │   ├── matriculas.js                # Operações de matrícula e secretaria
    │   └── supabase.js                  # Inicialização do cliente Supabase
    └── pages/
        ├── README.md                    # Descrição das páginas
        ├── login.html                   # Tela de autenticação
        └── painel.html                  # Painel por perfil
```

---

## 🎥 Demonstração

### Aplicação Web

As telas principais desta versão são:

| Tela | Descrição |
| :--- | :--- |
| **Login** | Autenticação do usuário por e-mail e senha. |
| **Painel do aluno** | Consulta de ofertas, seleção de opções e gerenciamento das matrículas. |
| **Painel do professor** | Consulta das turmas e dos alunos matriculados. |
| **Painel da secretaria** | Gerenciamento de cursos, disciplinas, ofertas e períodos de matrícula. |

> Capturas de tela e GIFs de demonstração podem ser adicionados aqui após a execução do sistema com dados de teste.

---

## 🧪 Testes

O repositório não contém, nesta versão, uma suíte automatizada de testes unitários, integração ou E2E.

A validação funcional deve ser realizada com usuários de teste dos três perfis e com dados cadastrados no Supabase. Recomenda-se verificar:

1. Login e redirecionamento conforme o perfil.

```text **Quando for testar esse pedaço do pode-se usar um desses 3 logins:**
-> professor@teste.com  | senha: professor
-> aluno@teste.com      | senha: aluno
-> secretaria@teste.com | senha: secretaria
```

2. Salvamento de até quatro primeiras opções e duas alternativas.
3. Rejeição de opções acima dos limites e de ofertas repetidas entre os grupos.
4. Bloqueio de matrícula e cancelamento quando o período estiver fechado.
5. Bloqueio de novas matrículas quando a oferta atingir 60 alunos.
6. Atualização da quantidade de vagas após matrícula e cancelamento.
7. Ativação de ofertas com pelo menos três matrículas confirmadas e cancelamento das demais ao finalizar o semestre.
8. Criação do registro de cobrança após a confirmação da matrícula.
9. Restrição das consultas do professor às próprias ofertas. 

---

## 🔗 Documentações utilizadas

- [Enunciado do Laboratório 03 — Sistema de Matrículas](https://github.com/joaopauloaramuni/desenvolvimento-de-interfaces-web).
- [Template de README disponibilizado pelo professor](https://github.com/joaopauloaramuni/desenvolvimento-de-interfaces-web/blob/main/TEMPLATES/template_README.md).
- [Documentação oficial do Bootstrap 5](https://getbootstrap.com/docs/5.3/).
- [Documentação oficial do Supabase](https://supabase.com/docs).
- [Supabase JavaScript — supabase-js](https://supabase.com/docs/reference/javascript/introduction).
- [Supabase Auth](https://supabase.com/docs/guides/auth).
- [PostgreSQL — documentação oficial](https://www.postgresql.org/docs/).
- [PlantUML — documentação](https://plantuml.com/).

---

## 👥 Autor

Preencher com os nomes e perfis dos integrantes do grupo antes da entrega.

| Nome | GitHub | LinkedIn |
| :--- | :--- | :--- |
| Luís Felipe | [https://github.com/Deutzan/](#) | [https://www.linkedin.com/in/lu%C3%ADs-felipe-dias-3634a1388/](#) |


---

## 🤝 Contribuição

Como se trata de um projeto acadêmico, as alterações devem ser realizadas de forma colaborativa e alinhadas às decisões do grupo.

1. Atualize sua cópia do repositório.
2. Crie uma branch para a alteração.
3. Realize mudanças compatíveis com os requisitos e com os diagramas UML.
4. Teste as funcionalidades afetadas.
5. Registre as alterações em um commit com mensagem objetiva.
6. Envie as alterações ao repositório do grupo para revisão.

---

## 🙏 Agradecimentos

- À PUC Minas, pelo contexto acadêmico e infraestrutura de ensino.
- Ao professor João Paulo Carneiro Aramuni, por ser um goat ao disponibilizar o material, diferente de certos betinhas.
- À equipe de desenvolvimento, pela colaboração na modelagem e implementação do protótipo.

---

## 📄 Licença

Este site não apresenta nenhuma licença. :>
