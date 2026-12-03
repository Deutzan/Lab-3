import { entrar, perfilAtual } from "./auth.js";

const form = document.getElementById("form-login");
const mensagem = document.getElementById("mensagem-login");
const botao = document.getElementById("btn-entrar");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  mensagem.textContent = "Validando acesso...";
  botao.disabled = true;

  try {
    const { error } = await entrar(
      document.getElementById("email").value,
      document.getElementById("senha").value
    );
    if (error) throw error;

    // Confere se existe um perfil acadêmico associado à conta autenticada.
    await perfilAtual();
    window.location.href = "./painel.html";
  } catch (error) {
    mensagem.textContent = error.message || "Não foi possível entrar.";
    botao.disabled = false;
  }
});
