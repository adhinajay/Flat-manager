import { cache } from "react";
import { supabase } from "./supabase";

/** Runs once per page load, however many components ask. */
export const getMe = cache(async function getMe() {
  const sb = await supabase();
  const { data: { user } } = await sb.auth.getUser();
  const { data: profile } = user
    ? await sb.from("profiles").select("role, full_name").eq("id", user.id).maybeSingle()
    : { data: null };
  const email = user?.email ?? "";
  const name = profile?.full_name || (user?.user_metadata?.full_name as string | undefined) || email.split("@")[0] || "User";
  return { user, email, name, isCaretaker: profile?.role === "caretaker" };
});
