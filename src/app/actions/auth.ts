"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const ADMIN_ROUTE = "/admin" as Route;
const DASHBOARD_ROUTE = "/dashboard" as Route;
const LOGIN_ROUTE = "/login" as Route;
const PROFILE_ROUTE = "/profile" as Route;
const REGISTER_ROUTE = "/register" as Route;

function redirectWithError(path: typeof LOGIN_ROUTE | typeof REGISTER_ROUTE, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}` as Route);
}

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirectWithError(LOGIN_ROUTE, error.message);

  const { data } = await supabase.from("profiles").select("role").eq("email", email).single();
  redirect(data?.role === "admin" ? ADMIN_ROUTE : DASHBOARD_ROUTE);
}

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "");
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error || !data.user) {
    redirectWithError(REGISTER_ROUTE, error?.message ?? "Registration failed");
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    id: data.user.id,
    email,
    role: "advertiser",
    display_name: displayName
  });

  if (profileError) redirectWithError(REGISTER_ROUTE, profileError.message);

  redirect(PROFILE_ROUTE);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(LOGIN_ROUTE);
}
