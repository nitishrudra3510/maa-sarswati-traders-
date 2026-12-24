import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export type Staff = { id: string; email: string; name: string; role: "staff" | "owner" };

/**
 * Who is signed in, checked on the server with Supabase Auth (not just a cookie), and their role
 * read from `profiles`. Returns null for visitors and for customers.
 * `db` is the signed-in user's own client: row level security and change_log see this person.
 */
async function currentStaff() {
  // Admin data is per person: never prepared ahead (prerender or link prefetch), only at request time.
  await connection();
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  const user = data.user;
  if (!user) return null;
  const { data: profile } = await db.from("profiles").select("role, full_name, email").eq("id", user.id).maybeSingle();
  if (!profile || (profile.role !== "staff" && profile.role !== "owner")) return null;
  const email = user.email ?? profile.email ?? "";
  const staff: Staff = { id: user.id, email, name: profile.full_name.trim() || email || "Staff", role: profile.role };
  return { db, staff };
}

/** Call first in every admin page and every admin server action. Visitors and customers go to the login page. */
export async function requireStaff() {
  const found = await currentStaff();
  if (!found) redirect("/admin/login");
  return found;
}

/** Same, but only for the owner. A staff member is sent back to the dashboard. */
export async function requireOwner() {
  const found = await requireStaff();
  if (found.staff.role !== "owner") redirect("/admin");
  return found;
}

/** For the login page only: is a staff member already signed in? */
export async function isStaffSignedIn() {
  return (await currentStaff()) !== null;
}
