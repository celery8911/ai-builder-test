export type UserRole = "advertiser" | "admin";

export type AdvertiserVerificationStatus = "pending" | "approved" | "rejected";

export type OrderStatus =
  | "draft"
  | "unpaid"
  | "payment_processing"
  | "pending_review"
  | "active"
  | "paused"
  | "rejected"
  | "ended"
  | "cancelled"
  | "payment_failed"
  | "refunded";

export type PaymentStatus = "unpaid" | "processing" | "paid" | "failed" | "refunded";

export type Profile = {
  id: string;
  email: string;
  role: UserRole;
  display_name: string | null;
};

export type Advertiser = {
  id: string;
  owner_user_id: string;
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
  verification_status: AdvertiserVerificationStatus;
};

export type AdOrder = {
  id: string;
  advertiser_id: string;
  created_by: string;
  target_country: string;
  target_city: string;
  service_type: string;
  content_contexts: string[];
  project_types: string[];
  title: string;
  description: string;
  cta_label: string;
  target_url: string;
  creative_asset_url: string | null;
  duration_days: number;
  budget_amount: number;
  currency: string;
  invoice_name: string;
  invoice_email: string;
  invoice_address: string;
  status: OrderStatus;
  review_reason: string | null;
  starts_at: string | null;
  ends_at: string | null;
};
