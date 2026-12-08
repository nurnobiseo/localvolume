import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

export const isSupabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) && Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

let browserClient: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (browserClient) return browserClient;
  browserClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  );
  return browserClient;
}

export async function getCurrentUser(): Promise<User | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data, error } = await sb.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
}

export async function signOutUser(): Promise<void> {
  const sb = getSupabase();
  if (sb) await sb.auth.signOut();
}

/** Best-effort: record a search in the search_history table when Supabase
 *  is configured and the table exists. Never blocks the search itself. */
export async function saveSearchHistory(
  userId: string | null,
  keyword: string,
  city: string | null,
  resultCount: number,
): Promise<"saved" | "table-missing" | "not-configured" | "error"> {
  const sb = getSupabase();
  if (!sb) return "not-configured";
  const { error } = await sb.from("search_history").insert({
    user_id: userId,
    keyword,
    city,
    result_count: resultCount,
  });
  if (!error) return "saved";
  if (error.code === "42P01" || /relation .* does not exist/i.test(error.message)) return "table-missing";
  return "error";
}
