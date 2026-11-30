/**
 * payloadDescriptionValidCheck.ts
 *
 * a helper function that checks for length of payload and content if needed
 *
 * @param description
 * @returns boolean (true/ false)
 */
export function payloadDescriptionValidCheck(description: string) {
  if (description === undefined) return false;

  const trimmed = description.trim();

  return trimmed.length >= 1 && trimmed.length <= 400;
}
