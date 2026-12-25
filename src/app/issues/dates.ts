export const DAY = 24 * 60 * 60 * 1000;

export function getToday() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export function formatDate(value: string | null) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('ru', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}
