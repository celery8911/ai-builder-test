"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { upsertMyAdvertiser } from "@/lib/data/advertisers";

const DASHBOARD_ROUTE = "/dashboard" as Route;

export async function saveAdvertiserProfileAction(formData: FormData) {
  const profile = await requireProfile();
  await upsertMyAdvertiser(profile.id, formData);
  redirect(DASHBOARD_ROUTE);
}
