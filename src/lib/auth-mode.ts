// How "Sign in with Google" works, chosen at build time with VITE_AUTH_MODE:
//   lovable  (default) Lovable's sign-in broker — only works on Lovable hosting
//   supabase           Supabase Auth's own Google provider (self-hosted / Railway)
//   email              no Google button; email + password only
export type AuthMode = "lovable" | "supabase" | "email";

export function authMode(): AuthMode {
  const v = String(import.meta.env.VITE_AUTH_MODE ?? "").toLowerCase();
  return v === "supabase" || v === "email" ? v : "lovable";
}
