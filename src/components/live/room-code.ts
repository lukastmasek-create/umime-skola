// Keep leading zeros and accept full-width digits from Japanese input methods.
export function normalizeRoomPin(value: string) {
  return value.replace(/[０-９]/g, (digit) => String(digit.charCodeAt(0) - 0xff10)).replace(/\D/g, "").slice(0, 6);
}
