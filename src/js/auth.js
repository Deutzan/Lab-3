import { supabase } from "./supabase.js";
import { Perfil } from "./entities.js";

export async function entrar(email, senha) {
  return await supabase.auth.signInWithPassword({ email, password: senha });
}

export async function sair() {
  return await supabase.auth.signOut();
}

export async function usuarioAtual() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function perfilAtual() {
  const user = await usuarioAtual();
  if (!user) return null;
  const { data, error } = await supabase
    .from("perfis")
    .select("id, nome, email, tipo, curso_id, cursos(id, nome, creditos)")
    .eq("id", user.id)
    .single();
  if (error) throw error;
  return new Perfil(data);
}
