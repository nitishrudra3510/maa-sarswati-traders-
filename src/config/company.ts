/** Confirmed company facts (handoff/docs/05-company-info.md, "Ready to use"). */
export const company = {
  name: "Maa Sarswati Pvt. Ltd.",
  tagline: "Building Trust. Growing Together.",
  since: 2012,
  owner: "Satyendra Yadav",
  place: "Taropur, Narhat, Nawada, Bihar",
  phoneDisplay: "+91 84341 09055",
  phoneHref: "tel:+918434109055",
  whatsappHref: "https://wa.me/918434109055",
  email: "contact@maasarswati.com",
  /** Until the quote page exists (phase 1 step), "Get a quote" opens WhatsApp with a ready message. */
  quoteHref: `https://wa.me/918434109055?text=${encodeURIComponent("Hello, I would like a quote. My list:")}`,
} as const;
