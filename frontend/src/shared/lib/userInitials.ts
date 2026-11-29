export function getUserInitials(
  name?: string | null,
  email?: string | null,
): string | null {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length > 0) {
    const first = words[0][0] ?? "";
    const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : "";
    return `${first}${last}`.toUpperCase();
  }

  const fromEmail = (email ?? "").trim()[0];
  return fromEmail ? fromEmail.toUpperCase() : null;
}
