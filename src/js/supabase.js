// Preencha com os dados do projeto Supabase.
const SUPABASE_URL = "https://vqblxjanoadfqcylfmes.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_JYk54OsuaU6PTQba-YeFsQ_Ee5AHxlL";

export const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
