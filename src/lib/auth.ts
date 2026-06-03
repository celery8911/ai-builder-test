import type { Route } from "next";
import { redirect } from "next/navigation";
import type { Profile } from "./types";
import { createClient } from "./supabase/server";

const LOGIN_ROUTE = "/login" as Route;

function adminLoginRoute(): Route {
  const message = encodeURIComponent("Admin access required. Please sign in with the admin test account.");
  return `/login?role=admin&error=${message}` as Route;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return data as Profile | null;
}

export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect(LOGIN_ROUTE);
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect(adminLoginRoute());
  if (profile.role !== "admin") redirect(adminLoginRoute());
  return profile;
}
