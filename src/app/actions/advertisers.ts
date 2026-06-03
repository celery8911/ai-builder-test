"use server";

import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { upsertMyAdvertiser } from "@/lib/data/advertisers";

export async function saveAdvertiserProfileAction(formData: FormData) {
  const profile = await requireProfile();
  await upsertMyAdvertiser(profile.id, formData);
  redirect("/profile?message=Profile%20saved");
}
