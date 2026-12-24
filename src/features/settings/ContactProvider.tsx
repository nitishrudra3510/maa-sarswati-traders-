"use client";

import { createContext, useContext, type ReactNode } from "react";
import { fallbackContact, type Contact } from "./contact";

const Ctx = createContext<Contact>(fallbackContact);

/** Hands the contact details read on the server to client components (menu, help box, bottom bar). */
export function ContactProvider({ contact, children }: { contact: Contact; children: ReactNode }) {
  return <Ctx.Provider value={contact}>{children}</Ctx.Provider>;
}

export const useContact = () => useContext(Ctx);
