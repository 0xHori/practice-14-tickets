export function normalizeTicketTitle(value) {
  if (typeof value !== 'string') return null;

  const title = value.trim();
  const length = [...title].length;

  return length >= 3 && length <= 100 ? title : null;
}

export function isTicketStatus(value) {
  return value === 'open' || value === 'closed';
}

export function isPositiveId(value) {
  return Number.isInteger(value) && value >= 1 && value <= 2147483647;
}

export function parseRouteId(value) {
  if (!/^[0-9]+$/.test(value)) return null;

  const id = Number(value);
  return isPositiveId(id) ? id : null;
}
