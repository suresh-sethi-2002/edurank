const dangerousTagPattern = /<\/?(script|iframe|object|embed|base|form|input|button|link|meta)[^>]*>/gi;
const inlineEventPattern = /\s+on[a-z]+\s*=\s*(['"]).*?\1/gi;
const javascriptUrlPattern = /\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi;

export function normalizeText(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function sanitizeRichHtml(value: string) {
  return value
    .replace(dangerousTagPattern, "")
    .replace(inlineEventPattern, "")
    .replace(javascriptUrlPattern, "");
}
