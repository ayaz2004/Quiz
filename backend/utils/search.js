// Admin list search: every word typed must match at least one of the
// given fields (case-insensitive). "ayaz nazir" finds first "Ayaz", last
// "Nazir"; "ayaz@gm" finds the email.

const clean = (value) => String(value ?? "").trim().slice(0, 100);

/** Words of a ?search= value, or [] when empty. */
export const searchWords = (value) => clean(value).split(/\s+/).filter(Boolean);

/** Prisma conditions on a User: email, first or last name. */
export const userMatch = (word) => [
  { email: { contains: word, mode: "insensitive" } },
  { firstName: { contains: word, mode: "insensitive" } },
  { lastName: { contains: word, mode: "insensitive" } },
];

/**
 * A Prisma where clause for [value]: [fieldsFor](word) lists the
 * conditions any one of which a word may meet. {} when nothing is typed.
 */
export const searchWhere = (value, fieldsFor) => {
  const words = searchWords(value);
  return words.length ? { AND: words.map((w) => ({ OR: fieldsFor(w) })) } : {};
};
