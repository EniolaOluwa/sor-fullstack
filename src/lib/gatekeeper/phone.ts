/** Formats the stored 11-digit local number for people: 0803 123 4567. */
export function formatGatekeeperPhone(phone: string): string {
  if (!/^0\d{10}$/.test(phone)) return phone;
  return `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`;
}

/** KudiSMS expects the international form without a leading plus. */
export function toKudiPhone(phone: string): string {
  return `234${phone.slice(1)}`;
}
