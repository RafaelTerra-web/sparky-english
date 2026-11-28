export type EltisEligibleCandidate = {
  email?: string | null;
  name?: string | null;
};

/**
 * Determines whether the signed-in user should see the Startup Mode Launcher
 * (Sparky Tradicional vs. Modo ELTiS 2.0 Nível 5).
 *
 * When SPARKY_ELTIS_FOCUS_EMAILS is configured, only those exact emails match.
 * Otherwise, every authenticated account can choose between Sparky Tradicional
 * and Intensivo ELTiS 2.0.
 */
export function isEltisFocusEligible(
  user: EltisEligibleCandidate | null | undefined,
  configuredEmails = process.env.SPARKY_ELTIS_FOCUS_EMAILS,
): boolean {
  if (!user) return false;
  const email = (user.email ?? "").trim().toLowerCase();
  const configured = (configuredEmails ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  if (configured.length > 0) {
    return Boolean(email && configured.includes(email));
  }

  return true;
}
