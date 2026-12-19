// Brand and contact details used across the website. Change them here only.
export const SITE_NAME = 'Unistia';
export const SITE_URL = 'https://unistia.com';
export const SITE_TAGLINE = 'JMI & AMU entrance preparation';
export const SUPPORT_EMAIL = 'jmi123quiz@gmail.com';
// Privacy questions and account deletion requests (website, app and Play Store listing)
export const PRIVACY_EMAIL = 'ayaznazir03@gmail.com';
export const DEFAULT_TITLE = `${SITE_NAME} | JMI & AMU PYQ, Mock Tests and Results`;
export const DEFAULT_DESCRIPTION =
  'Practise JMI and AMU entrance exam previous year questions (PYQs), take timed mock tests, track JMI results and find scholarships on Unistia.';
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

// "Page | Unistia", unless the title already names the brand
export const withBrand = (title) => (title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`);
