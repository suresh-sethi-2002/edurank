export const MAX_COMPARISON_OPTIONS = 3;

export type ComparisonChoice = { slug: string; program?: string };

export function comparisonKey({ slug, program }: ComparisonChoice) {
  return program ? `${slug}:${program}` : slug;
}

export function comparisonHref(choices: readonly ComparisonChoice[] = []) {
  const params = new URLSearchParams();
  for (const choice of choices) params.append("option", comparisonKey(choice));
  return params.size ? `/compare?${params.toString()}` : "/compare";
}

export function parseComparisonChoice(value: string): ComparisonChoice | null {
  const separator = value.indexOf(":");
  const slug = separator === -1 ? value : value.slice(0, separator);
  const program = separator === -1 ? undefined : value.slice(separator + 1);
  if (!/^[a-z0-9][a-z0-9-]{0,199}$/.test(slug)) return null;
  if (program !== undefined && (!program.trim() || program.length > 500)) return null;
  return { slug, program };
}
