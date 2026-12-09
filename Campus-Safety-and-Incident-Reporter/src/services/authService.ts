import { supabase } from './supabaseClient';

const toUser = (u: any) => ({
  id: u.id as string,
  username: (u.user_metadata?.username ?? u.email) as string,
});

export async function register(email: string, username: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email, password, options: { data: { username } },
  });
  if (error) throw error;
  const needsConfirm = !data.session;
  if (data.session) await supabase.auth.signOut(); // user logs in manually
  return needsConfirm;
}

export async function login(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return toUser(data.user);
}

export async function getSessionUser() {
  const { data } = await supabase.auth.getSession();
  return data.session ? toUser(data.session.user) : null;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}