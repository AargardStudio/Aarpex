export function matchesBillingEmail(account?: string | null, billing?: string | null) {
  return Boolean(account?.trim()) && account?.trim().toLowerCase() === billing?.trim().toLowerCase();
}
