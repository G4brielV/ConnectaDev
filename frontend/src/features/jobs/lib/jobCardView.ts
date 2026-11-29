const CATEGORY_LABELS: Record<string, string> = {
  TECNOLOGIA_GERAL: "Tecnologia Geral",
};

export function getMatchPercentage(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function formatJobCategory(category: string): string {
  const trimmed = category.trim();
  if (!trimmed) {
    return "Tecnologia";
  }

  const mapped = CATEGORY_LABELS[trimmed.toUpperCase()];
  if (mapped) {
    return mapped;
  }

  if (/^[A-Z0-9_]+$/.test(trimmed) && trimmed.includes("_")) {
    return trimmed
      .split("_")
      .filter(Boolean)
      .map((word) => word[0] + word.slice(1).toLowerCase())
      .join(" ");
  }

  return trimmed;
}

export function formatJobSnippet(description: string): string {
  const cleaned = description
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

  return cleaned;
}

export function formatJobUpdatedLabel(
  updatedAt: string,
  now: Date = new Date(),
): string | null {
  const parsed = new Date(updatedAt);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfParsed = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  ).getTime();
  const diffDays = Math.floor((startOfToday - startOfParsed) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return "Atualizada hoje";
  if (diffDays === 1) return "Atualizada ontem";
  if (diffDays < 30) return `Atualizada há ${diffDays} dias`;
  return "Atualizada há mais de 1 mês";
}
