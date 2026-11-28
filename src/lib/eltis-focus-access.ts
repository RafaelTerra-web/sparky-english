export type EltisEligibleCandidate = {
  email?: string | null;
  name?: string | null;
};

/**
 * Determines whether the signed-in user should see the Startup Mode Launcher
 * (Sparky Tradicional vs. Modo ELTiS 2.0 Nível 5).
 *
 * When SPARKY_ELTIS_FOCUS_EMAILS is configured, only those exact emails match.
 * Otherwise, defaults to matching Ana Beatriz (by first name or email handle)
 * so existing invitations work seamlessly with zero extra env config.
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

  const normalizedName = (user.name ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
  const localPart = email.split("@")[0] ?? "";

  if (/^an(?:a\b|inha\b)/.test(normalizedName) || /\bbeatriz\b/.test(normalizedName)) {
    return true;
  }

  return /(?:^|[._-])(anabeatriz|ana[._-]?beatriz|aninha|beatrizplaza|francisplaza)(?:$|[._\d-])/i.test(
    localPart,
  );
}
