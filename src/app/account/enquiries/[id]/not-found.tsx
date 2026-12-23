import Link from "next/link";

export default function EnquiryNotFound() {
  return (
    <main id="main" className="min-h-dvh bg-cream px-page pt-[140px] pb-20 text-dark">
      <h1 className="font-display text-[clamp(32px,4vw,48px)] font-bold">We cannot find this enquiry</h1>
      <p className="mt-3 max-w-[34em] text-[18px] leading-[1.6]">It may be a wrong link, or it was not sent from your account.</p>
      <Link href="/account/enquiries" className="btn btn-marigold mt-6">My enquiries</Link>
    </main>
  );
}
