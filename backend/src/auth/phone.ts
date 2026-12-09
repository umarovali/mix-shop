/**
 * Номер Кыргызстана → только цифры с кодом страны: «+996 555 52 52 52», «0555525252», «555525252» → «996555525252».
 * null — не похоже на номер.
 */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('996')) digits = digits.slice(3);
  else if (digits.length === 10 && digits.startsWith('0')) digits = digits.slice(1);
  return digits.length === 9 ? `996${digits}` : null;
}
