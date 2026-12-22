"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireStaff } from "@/lib/auth";
import { STATUSES } from "./labels";

/*
  Every action here calls requireStaff() first, on the server. Reads and edits use the signed-in
  user's own client, so row level security applies and change_log records who made the change.
*/

const id = z.uuid();
const text = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : "");

function back(enquiryId: string, key: "saved" | "error", value: string): never {
  redirect(`/admin/enquiries/${enquiryId}?${key}=${value}`);
}

function logFail(where: string, code?: string) {
  console.error(`[admin] ${where} failed: ${code ?? "unknown"}`);
}

/** Checks the id field. A bad id goes back to the list. */
function enquiryIdFrom(form: FormData) {
  const parsed = id.safeParse(text(form.get("id")));
  if (!parsed.success) redirect("/admin/enquiries");
  return parsed.data;
}

export async function changeStatus(form: FormData) {
  const { db } = await requireStaff();
  const enquiryId = enquiryIdFrom(form);
  const status = z.enum(STATUSES as [string, ...string[]]).safeParse(text(form.get("status")));
  if (!status.success) back(enquiryId, "error", "status");

  const current = await db.from("enquiries").select("status").eq("id", enquiryId).maybeSingle();
  if (current.error || !current.data) {
    logFail("status read", current.error?.code);
    back(enquiryId, "error", "save");
  }
  // No change, no write: it keeps the history free of empty entries.
  if (current.data.status !== status.data) {
    const { data, error } = await db
      .from("enquiries")
      .update({ status: status.data as (typeof STATUSES)[number] })
      .eq("id", enquiryId)
      .select("id");
    if (error || !data?.length) {
      logFail("status update", error?.code);
      back(enquiryId, "error", "save");
    }
  }
  back(enquiryId, "saved", "status");
}

export async function assignStaff(form: FormData) {
  const { db } = await requireStaff();
  const enquiryId = enquiryIdFrom(form);
  const raw = text(form.get("assigned_to"));
  let assignee: string | null = null;
  if (raw) {
    const parsed = id.safeParse(raw);
    if (!parsed.success) back(enquiryId, "error", "assign");
    const person = await db.from("profiles").select("id").eq("id", parsed.data).in("role", ["staff", "owner"]).maybeSingle();
    if (!person.data) back(enquiryId, "error", "assign");
    assignee = parsed.data;
  }
  const current = await db.from("enquiries").select("assigned_to").eq("id", enquiryId).maybeSingle();
  if (current.error || !current.data) {
    logFail("assign read", current.error?.code);
    back(enquiryId, "error", "save");
  }
  if (current.data.assigned_to !== assignee) {
    const { data, error } = await db.from("enquiries").update({ assigned_to: assignee }).eq("id", enquiryId).select("id");
    if (error || !data?.length) {
      logFail("assign update", error?.code);
      back(enquiryId, "error", "save");
    }
  }
  back(enquiryId, "saved", "assign");
}

export async function setCallAgain(form: FormData) {
  const { db } = await requireStaff();
  const enquiryId = enquiryIdFrom(form);
  const raw = text(form.get("call_again_on"));
  const day = raw === "" ? null : /^\d{4}-\d{2}-\d{2}$/.test(raw) && !Number.isNaN(Date.parse(raw)) ? raw : undefined;
  if (day === undefined) back(enquiryId, "error", "date");
  const { data, error } = await db.from("enquiries").update({ call_again_on: day }).eq("id", enquiryId).select("id");
  if (error || !data?.length) {
    logFail("call again", error?.code);
    back(enquiryId, "error", "save");
  }
  back(enquiryId, "saved", "date");
}

export async function addNote(form: FormData) {
  const { db, staff } = await requireStaff();
  const enquiryId = enquiryIdFrom(form);
  const body = z.string().trim().min(1).max(2000).safeParse(text(form.get("body")));
  if (!body.success) back(enquiryId, "error", "note");
  const { error } = await db.from("enquiry_notes").insert({ enquiry_id: enquiryId, author_id: staff.id, body: body.data });
  if (error) {
    logFail("note", error.code);
    back(enquiryId, "error", "save");
  }
  back(enquiryId, "saved", "note");
}
