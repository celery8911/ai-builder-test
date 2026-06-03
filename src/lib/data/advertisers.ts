import { createClient } from "@/lib/supabase/server";
import type { Advertiser } from "@/lib/types";

type EditableAdvertiserPayload = {
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  service_type: string;
  company_intro: string;
  website_url: string;
  linkedin_url: string;
  social_url: string;
  logo_url: string;
  license_file_url: string;
};

type NewAdvertiserPayload = EditableAdvertiserPayload & {
  owner_user_id: string;
  verification_status: "pending";
};

function getFormValue(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

export async function getMyAdvertiser(userId: string): Promise<Advertiser | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("advertisers").select("*").eq("owner_user_id", userId).maybeSingle();
  return data as Advertiser | null;
}

export async function upsertMyAdvertiser(userId: string, formData: FormData) {
  const supabase = await createClient();
  const editablePayload: EditableAdvertiserPayload = {
    company_name: getFormValue(formData, "company_name"),
    contact_name: getFormValue(formData, "contact_name"),
    email: getFormValue(formData, "email"),
    phone: getFormValue(formData, "phone"),
    country: getFormValue(formData, "country"),
    city: getFormValue(formData, "city"),
    service_type: getFormValue(formData, "service_type"),
    company_intro: getFormValue(formData, "company_intro"),
    website_url: getFormValue(formData, "website_url"),
    linkedin_url: getFormValue(formData, "linkedin_url"),
    social_url: getFormValue(formData, "social_url"),
    logo_url: getFormValue(formData, "logo_url"),
    license_file_url: getFormValue(formData, "license_file_url")
  };

  const { data: existingAdvertiser, error: lookupError } = await supabase
    .from("advertisers")
    .select("id")
    .eq("owner_user_id", userId)
    .maybeSingle();

  if (lookupError) {
    throw new Error(`Unable to load advertiser profile: ${lookupError.message}`);
  }

  if (!existingAdvertiser) {
    const insertPayload: NewAdvertiserPayload = {
      ...editablePayload,
      owner_user_id: userId,
      verification_status: "pending"
    };
    const { error } = await supabase.from("advertisers").insert(insertPayload);

    if (error) {
      throw new Error(`Unable to create advertiser profile: ${error.message}`);
    }

    return;
  }

  const { error } = await supabase.from("advertisers").update(editablePayload).eq("owner_user_id", userId);

  if (error) {
    throw new Error(`Unable to update advertiser profile: ${error.message}`);
  }
}
