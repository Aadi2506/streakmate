export function parseDate(dateStr) {
  if (dateStr) {
    return new Date(`${dateStr}T00:00:00.000Z`);
  }
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(now.getUTCDate()).padStart(2, "0");
  return new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
}

export function formatDate(date) {
  return new Date(date).toISOString().slice(0, 10);
}
