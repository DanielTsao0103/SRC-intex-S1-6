/** Public, build-time campaign URL. Never put payment credentials in Vite variables. */
export function zeffyDonationUrl(): string | null {
  const configured = import.meta.env.VITE_ZEFFY_DONATION_URL?.trim();
  if (!configured) return null;

  try {
    const url = new URL(configured);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (!['zeffy.com', 'www.zeffy.com'].includes(url.hostname)) return null;
    if (url.pathname === '/' || !url.pathname) return null;
    return url.toString();
  } catch {
    return null;
  }
}
