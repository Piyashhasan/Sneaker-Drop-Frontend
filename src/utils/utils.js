// -- drop active or not helper --
export const isDropActive = (drop) => {
  const now = new Date();
  if (new Date(drop.startsAt) > now) return false;
  if (drop.endsAt && new Date(drop.endsAt) < now) return false;
  return true;
};

// -- top 3 user how many time ago buy drop helper --
export const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};
