import { BottomBar } from "@/components/site/BottomBar";
import { HelpBox } from "@/components/site/HelpBox";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ContactProvider } from "@/features/settings/ContactProvider";
import { getContact } from "@/features/settings/queries";

/** Shared parts of every public page. Each child group adds its own header. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const contact = await getContact();
  return (
    <ContactProvider contact={contact}>
      {children}
      <SiteFooter />
      <HelpBox />
      <BottomBar />
    </ContactProvider>
  );
}
