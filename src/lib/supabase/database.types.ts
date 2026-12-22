/**
 * Table types, written by hand from supabase/migrations/20261222000000_initial_setup.sql.
 * Keep in step with the SQL when a new migration changes a table.
 */

export type UserRole = "customer" | "staff" | "owner";
export type AccountType = "business" | "home" | "farmer" | "partner";
export type ApprovalStatus = "approved" | "waiting" | "papers_needed" | "rejected";
export type EnquiryStatus = "new" | "contacted" | "quotation_sent" | "converted" | "closed";
export type BuyerKind = "business" | "home";
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type ProductSpec = { label: string; value: string };

export type DivisionRow = { id: string; name_en: string; name_hi: string; intro: string; sort: number };

export type ProductRow = {
  id: string;
  slug: string;
  division_id: string;
  name_en: string;
  name_hi: string;
  summary: string;
  description: string;
  specs: Json;
  search_words: string;
  tile_bg: string;
  tile_ink: string;
  units: string[];
  is_visible: boolean;
  is_featured: boolean;
  sort: number;
  product_type: string;
  created_at: string;
  updated_at: string;
};

export type ProductImageRow = { id: string; product_id: string; path: string; alt: string; sort: number };

export type ProfileRow = {
  id: string;
  role: UserRole;
  account_type: AccountType;
  approval: ApprovalStatus;
  full_name: string;
  phone: string | null;
  email: string | null;
  business_name: string | null;
  gstin: string | null;
  village: string | null;
  district: string | null;
  state: string | null;
  pin: string | null;
  language: "en" | "hi";
  whatsapp_ok: boolean;
  created_at: string;
};

export type EnquiryRow = {
  id: string;
  ref: string;
  buyer: BuyerKind;
  full_name: string;
  phone: string;
  email: string | null;
  business_name: string | null;
  buyer_type: string | null;
  gstin: string | null;
  city: string;
  state: string | null;
  pin: string | null;
  needed_by: string | null;
  delivery: string | null;
  message: string | null;
  status: EnquiryStatus;
  assigned_to: string | null;
  customer_id: string | null;
  call_again_on: string | null;
  request_id: string | null;
  source: "form" | "list" | "contact" | "assistant";
  created_at: string;
  updated_at: string;
};

export type EnquiryItemRow = {
  id: string;
  enquiry_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit: string;
  note: string | null;
};

export type EnquiryNoteRow = { id: string; enquiry_id: string; author_id: string | null; body: string; created_at: string };

export type CropOfferRow = {
  id: string;
  full_name: string;
  phone: string;
  crop: string;
  quantity_quintal: number;
  village: string;
  ready_from: string | null;
  dried: string | null;
  transport: string | null;
  status: "new" | "visit_fixed" | "bought" | "not_bought";
  created_at: string;
};

export type RateRow = {
  id: string;
  product_id: string;
  grade: string;
  unit: string;
  price: number;
  is_published: boolean;
  updated_at: string;
};

export type SettingRow = { key: string; value: string; is_public: boolean };

export type EmailQueueRow = {
  id: string;
  kind: string;
  enquiry_id: string | null;
  status: "waiting" | "sent" | "failed";
  tries: number;
  last_error: string | null;
  next_try_at: string;
  created_at: string;
};

export type RateLimitRow = { key: string; window_start: string; hits: number };

export type ChangeLogRow = {
  id: number;
  actor_id: string | null;
  table_name: string;
  row_id: string;
  action: string;
  before: Json | null;
  after: Json | null;
  created_at: string;
};

export type AiAnswerRow = { id: string; question: string; answer: string; is_approved: boolean; updated_at: string };
export type AiChatRow = { id: string; visitor_hash: string; customer_id: string | null; created_at: string; last_at: string };
export type AiMessageRow = {
  id: number;
  chat_id: string;
  role: "user" | "assistant";
  body: string;
  not_answered: boolean;
  tokens_in: number;
  tokens_out: number;
  created_at: string;
};

type Table<Row, Required extends keyof Row = never> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      divisions: Table<DivisionRow, "id" | "name_en" | "name_hi">;
      products: Table<ProductRow, "slug" | "division_id" | "name_en" | "name_hi">;
      product_images: Table<ProductImageRow, "product_id" | "path">;
      profiles: Table<ProfileRow, "id">;
      enquiries: Table<EnquiryRow, "buyer" | "full_name" | "phone" | "city">;
      enquiry_items: Table<EnquiryItemRow, "enquiry_id" | "product_name" | "quantity" | "unit">;
      enquiry_notes: Table<EnquiryNoteRow, "enquiry_id" | "body">;
      crop_offers: Table<CropOfferRow, "full_name" | "phone" | "crop" | "quantity_quintal" | "village">;
      rates: Table<RateRow, "product_id" | "unit" | "price">;
      settings: Table<SettingRow, "key">;
      email_queue: Table<EmailQueueRow, "kind">;
      rate_limits: Table<RateLimitRow, "key" | "window_start">;
      change_log: Table<ChangeLogRow, "table_name" | "row_id" | "action">;
      ai_answers: Table<AiAnswerRow, "question" | "answer">;
      ai_chats: Table<AiChatRow, "visitor_hash">;
      ai_messages: Table<AiMessageRow, "chat_id" | "role" | "body">;
    };
    Views: Record<string, never>;
    Functions: {
      /** Saves an enquiry and its items in one step. Returns the MS number. The same request_id returns the same number. */
      create_enquiry: { Args: { p: Json; p_items: Json; p_customer?: string | null }; Returns: string };
      /** Counts one hit. Returns false when the limit is over. */
      use_limit: { Args: { p_key: string; p_max: number; p_seconds: number }; Returns: boolean };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
