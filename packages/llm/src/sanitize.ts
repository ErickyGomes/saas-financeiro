/** Texto de utilizador não confiável: remove NUL, corta comprimento. */
export function sanitizeUserText(input: string, maxLen: number): string {
  return input.replace(/\0/g, "").trim().slice(0, maxLen);
}
