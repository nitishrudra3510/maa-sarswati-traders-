"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { accountLink, loginLink, signupLink } from "@/config/menu";

/**
 * Is someone signed in? Only used to choose which header links to show, so it reads the Supabase
 * session cookie in the browser (no network call). Pages and actions always check on the server.
 * It looks again after every page change, so it follows login and logout.
 */
const noSubscribe = () => () => {};
const hasSessionCookie = () => /(?:^|;\s*)sb-[^=;]*-auth-token/.test(document.cookie);

export function useSignedIn() {
  // Reading usePathname makes this run again after every page change.
  usePathname();
  return useSyncExternalStore(noSubscribe, hasSessionCookie, () => false);
}

const linkClass = "inline-flex min-h-11 items-center font-medium whitespace-nowrap no-underline hover:underline hover:underline-offset-8";

/** Desktop header links. From 1024px. The phone menu has its own copy. */
export function AuthLinks() {
  const signedIn = useSignedIn();
  return (
    <div className="hidden flex-none items-center gap-5 lg:flex">
      {signedIn ? (
        <Link href={accountLink.href} className="btn btn-ghost px-5">
          {accountLink.label}
        </Link>
      ) : (
        <>
          <Link href={loginLink.href} className={linkClass}>
            {loginLink.label}
          </Link>
          <Link href={signupLink.href} className="btn btn-ghost px-5">
            {signupLink.label}
          </Link>
        </>
      )}
    </div>
  );
}
