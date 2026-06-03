import { createClient } from "@/lib/supabase/server";
import { cities, countries, serviceTypes } from "@/lib/constants";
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
  website_url: string | null;
  linkedin_url: string | null;
  social_url: string | null;
  logo_url: string | null;
  license_file_url: string | null;
};

type NewAdvertiserPayload = EditableAdvertiserPayload & {
  owner_user_id: string;
  verification_status: "pending";
};

function getFormValue(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function requireFormValue(formData: FormData, name: keyof EditableAdvertiserPayload): string {
  const value = getFormValue(formData, name);
  if (!value) {
    throw new Error(`${name} is required.`);
  }
  return value;
}

function validateChoice(value: string, allowedValues: readonly string[], fieldName: string): string {
  if (!allowedValues.includes(value)) {
    throw new Error(`${fieldName} is not supported.`);
  }
  return value;
}

function validateEmail(value: string): string {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new Error("Email must be a valid email address.");
  }
  return value;
}

function optionalUrl(formData: FormData, name: keyof EditableAdvertiserPayload): string | null {
  const value = getFormValue(formData, name);
  if (!value) return null;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${name} must be a valid absolute URL.`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${name} must start with http:// or https://.`);
  }

  return value;
}

function parseAdvertiserForm(formData: FormData): EditableAdvertiserPayload {
  return {
    company_name: requireFormValue(formData, "company_name"),
    contact_name: requireFormValue(formData, "contact_name"),
    email: validateEmail(requireFormValue(formData, "email")),
    phone: requireFormValue(formData, "phone"),
    country: validateChoice(requireFormValue(formData, "country"), countries, "Country"),
    city: validateChoice(requireFormValue(formData, "city"), cities, "City"),
    service_type: validateChoice(requireFormValue(formData, "service_type"), serviceTypes, "Service type"),
    company_intro: requireFormValue(formData, "company_intro"),
    website_url: optionalUrl(formData, "website_url"),
    linkedin_url: optionalUrl(formData, "linkedin_url"),
    social_url: optionalUrl(formData, "social_url"),
    logo_url: optionalUrl(formData, "logo_url"),
    license_file_url: optionalUrl(formData, "license_file_url")
  };
}

export async function getMyAdvertiser(userId: string): Promise<Advertiser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("advertisers").select("*").eq("owner_user_id", userId).maybeSingle();
  if (error) {
    throw new Error(`Unable to load advertiser profile: ${error.message}`);
  }
  return data as Advertiser | null;
}

export async function upsertMyAdvertiser(userId: string, formData: FormData) {
  const supabase = await createClient();
  const editablePayload = parseAdvertiserForm(formData);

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
