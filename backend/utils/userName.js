// People's names as they type them: letters of any script (Hindi, Urdu,
// English...), spaces, dots, apostrophes and hyphens. Last names are
// optional; many students have none.

const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
export const MAX_NAME = 50;

/** Trims and collapses spaces. Returns { value } or { error }. */
export const cleanName = (value, { required, label }) => {
  if (value === undefined || value === null) {
    return required ? { error: `${label} is required` } : { value: null };
  }
  if (typeof value !== "string") return { error: `${label} must be text` };
  const v = value.trim().replace(/\s+/g, " ");
  if (!v) return required ? { error: `${label} is required` } : { value: null };
  if (v.length > MAX_NAME) return { error: `${label} can be up to ${MAX_NAME} characters` };
  if (!NAME.test(v)) return { error: `${label} can only contain letters, spaces, dots, apostrophes and hyphens` };
  return { value: v };
};

/** "Ayesha K." for public lists such as leaderboards; null without a name. */
export const publicName = (user) => {
  const first = user?.firstName?.trim();
  if (!first) return null;
  const last = user?.lastName?.trim();
  return last ? `${first} ${last[0].toUpperCase()}.` : first;
};
