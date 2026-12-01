// What to call a signed-in user: the name they gave at sign-up. Accounts
// made before sign-up asked for a name are called by the part of their
// email before the @, as they always were.

const emailName = (user) => user?.email?.split('@')[0] || '';

/** "Ayesha Khan", or the email name for accounts without a name yet. */
export const displayName = (user) => {
  const full = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();
  return full || emailName(user) || 'User';
};

/** "Ayesha", for greetings. */
export const firstName = (user) => user?.firstName?.trim() || emailName(user);

/** One letter for an avatar. */
export const userInitial = (user) => (user?.firstName?.trim() || user?.email || 'U').charAt(0).toUpperCase();

/** Same rule as the server: letters of any script, spaces, . ' - */
export const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u;
export const MAX_NAME = 50;

/** An error message, or '' when [value] is a valid name. */
export const nameError = (value, { required, label }) => {
  const v = (value || '').trim();
  if (!v) return required ? `${label} is required` : '';
  if (v.length > MAX_NAME) return `${label} can be up to ${MAX_NAME} characters`;
  if (!NAME_PATTERN.test(v)) return `${label} can only contain letters, spaces, dots, apostrophes and hyphens`;
  return '';
};
