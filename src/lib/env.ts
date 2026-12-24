/** Dev-only pages and placeholders never show on a deployed build. */
export const isDev = process.env.NODE_ENV === "development";
