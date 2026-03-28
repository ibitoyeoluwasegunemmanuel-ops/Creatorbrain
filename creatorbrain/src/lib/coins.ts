import { supabase } from './supabase';

/**
 * Get the current user's coin balance from Supabase.
 * Returns 0 if not logged in.
 */
export async function getCoins(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;

  const { data, error } = await supabase
    .from('profiles')
    .select('coins')
    .eq('id', user.id)
    .single();

  if (error || !data) return 0;
  return data.coins ?? 0;
}

/**
 * Deduct coins from the user's balance.
 * Returns true if successful, false if insufficient balance or error.
 */
export async function spendCoins(amount: number): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const current = await getCoins();
  if (current < amount) return false;

  const { error } = await supabase
    .from('profiles')
    .update({ coins: current - amount })
    .eq('id', user.id);

  return !error;
}

/**
 * Add coins to the user's balance.
 */
export async function addCoins(amount: number): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const current = await getCoins();
  await supabase
    .from('profiles')
    .update({ coins: current + amount })
    .eq('id', user.id);
}

export const PLAN_COINS = {
  free: 50,
  pro: 500,
  premium: 9999,
};
