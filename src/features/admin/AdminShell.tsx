import Link from "next/link";
import type { ReactNode } from "react";
import type { Staff } from "@/lib/auth";
import { logout } from "./login-actions";

const link = "inline-flex min-h-11 items-center rounded-ctl px-3 font-semibold text-cream-text underline-offset-4 hover:underline";

/** Header and page frame for signed-in admin pages. The page must have called requireStaff() first. */
export function AdminShell({ staff, children }: { staff: Staff; children: ReactNode }) {
  return (
    <>
      <header className="bg-forest text-cream-text">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
          <nav aria-label="Admin" className="flex items-center gap-1">
            <span className="mr-2 font-display font-bold text-white">MS Admin</span>
            <Link href="/admin" className={link}>Dashboard</Link>
            <Link href="/admin/enquiries" className={link}>Enquiries</Link>
            <Link href="/admin/products" className={link}>Products</Link>
            {staff.role === "owner" && <Link href="/admin/settings" className={link}>Settings</Link>}
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden text-[15px] sm:inline">{staff.name}</span>
            <form action={logout}>
              <button type="submit" className="min-h-11 rounded-ctl border-2 border-cream-text px-4 font-semibold text-cream-text hover:bg-forest-2">
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</main>
    </>
  );
}
