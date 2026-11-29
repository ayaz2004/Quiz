// Shared layout for transactional emails. Table-based with inline styles so it
// renders the same in Gmail, Outlook and phone mail apps; no images, so nothing
// is hidden when a mail client blocks them. Every email also gets a plain-text part.

export const SITE_NAME = "Unistia";
export const SITE_TAGLINE = "JMI & AMU entrance preparation";

export const siteUrl = () =>
  (process.env.FRONTEND_URL || "https://unistia.com").trim().replace(/^"|"$/g, "").replace(/\/+$/, "");

const BRAND = "#1f5a45";
const TEXT = "#111827";
const MUTED = "#6b7280";
const BORDER = "#e5e7eb";
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const safeUrl = (url) => (/^https?:\/\//i.test(String(url || "")) ? String(url) : null);

const paragraph = (text) =>
  `<p style="margin:0 0 16px;font-family:${FONT};font-size:16px;line-height:24px;color:${TEXT};">${escapeHtml(text)}</p>`;

const button = ({ label, url }) => `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:8px 0 24px;">
    <tr>
      <td align="center" bgcolor="${BRAND}" style="border-radius:8px;">
        <a href="${escapeHtml(url)}" target="_blank" rel="noopener"
           style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:600;line-height:20px;color:#ffffff;text-decoration:none;border-radius:8px;">${escapeHtml(label)}</a>
      </td>
    </tr>
  </table>`;

const detailsBox = (rows) => `
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
         style="margin:0 0 24px;background:#f9fafb;border:1px solid ${BORDER};border-radius:8px;">
    ${rows
      .map(
        ({ label, value }) => `
    <tr>
      <td style="padding:12px 16px;font-family:${FONT};font-size:14px;line-height:20px;color:${MUTED};width:35%;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:12px 16px;font-family:${FONT};font-size:14px;line-height:20px;color:${TEXT};font-weight:600;">${escapeHtml(value)}</td>
    </tr>`
      )
      .join("")}
  </table>`;

/**
 * Builds the HTML and plain-text bodies of one email.
 * @param {object} o
 * @param {string} o.preheader  Preview text shown next to the subject in the inbox.
 * @param {string} o.title      Heading inside the email.
 * @param {string[]} o.intro    Paragraphs before the button.
 * @param {{label:string,url:string}} [o.action]  Main button.
 * @param {{label:string,value:string}[]} [o.details]  Small key/value box.
 * @param {{label:string,url:string}[]} [o.links]  Extra links under the button.
 * @param {string[]} [o.note]   Small print after the button.
 */
export function renderEmail({ preheader, title, intro = [], action, details = [], links = [], note = [] }) {
  const site = siteUrl();
  const host = site.replace(/^https?:\/\//, "");
  const actionUrl = action && safeUrl(action.url);
  const extraLinks = links.filter((l) => safeUrl(l.url));

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="supported-color-schemes" content="light">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f3f4f6;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f4f6;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;">
          <tr>
            <td style="padding:0 4px 20px;">
              <a href="${escapeHtml(site)}" target="_blank" rel="noopener" style="text-decoration:none;">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td width="36" height="36" align="center" bgcolor="${BRAND}"
                        style="width:36px;height:36px;border-radius:8px;font-family:${FONT};font-size:20px;font-weight:700;color:#d6ad5c;line-height:36px;"><img src="${escapeHtml(site)}/icon-192.png" width="36" height="36" alt="U" style="display:block;width:36px;height:36px;border:0;border-radius:8px;color:#d6ad5c;"></td>
                    <td style="padding-left:10px;font-family:${FONT};font-size:22px;font-weight:700;color:${TEXT};">${SITE_NAME}</td>
                  </tr>
                </table>
              </a>
            </td>
          </tr>
          <tr>
            <td style="background:#ffffff;border:1px solid ${BORDER};border-radius:12px;padding:32px;">
              <h1 style="margin:0 0 16px;font-family:${FONT};font-size:22px;line-height:30px;font-weight:700;color:${TEXT};">${escapeHtml(title)}</h1>
              ${intro.map(paragraph).join("")}
              ${details.length ? detailsBox(details) : ""}
              ${actionUrl ? button({ label: action.label, url: actionUrl }) : ""}
              ${extraLinks
                .map(
                  (l) =>
                    `<p style="margin:0 0 16px;font-family:${FONT};font-size:15px;line-height:22px;"><a href="${escapeHtml(l.url)}" target="_blank" rel="noopener" style="color:${BRAND};font-weight:600;">${escapeHtml(l.label)}</a></p>`
                )
                .join("")}
              ${
                actionUrl
                  ? `<p style="margin:0 0 4px;font-family:${FONT};font-size:13px;line-height:20px;color:${MUTED};">If the button doesn't work, copy and paste this link into your browser:</p>
              <p style="margin:0 0 24px;font-family:${FONT};font-size:13px;line-height:20px;word-break:break-all;"><a href="${escapeHtml(actionUrl)}" target="_blank" rel="noopener" style="color:${BRAND};">${escapeHtml(actionUrl)}</a></p>`
                  : ""
              }
              ${note
                .map(
                  (n) =>
                    `<p style="margin:0 0 8px;font-family:${FONT};font-size:13px;line-height:20px;color:${MUTED};">${escapeHtml(n)}</p>`
                )
                .join("")}
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:20px 16px 0;font-family:${FONT};font-size:12px;line-height:18px;color:${MUTED};">
              ${SITE_NAME} &middot; ${escapeHtml(SITE_TAGLINE)}<br>
              <a href="${escapeHtml(site)}" target="_blank" rel="noopener" style="color:${MUTED};">${escapeHtml(host)}</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    SITE_NAME,
    "",
    title,
    "",
    ...intro.flatMap((p) => [p, ""]),
    ...details.map((d) => `${d.label}: ${d.value}`),
    ...(details.length ? [""] : []),
    ...(actionUrl ? [`${action.label}: ${actionUrl}`, ""] : []),
    ...extraLinks.flatMap((l) => [`${l.label}: ${l.url}`, ""]),
    ...note,
    "",
    "--",
    `${SITE_NAME} · ${SITE_TAGLINE}`,
    site,
  ].join("\n");

  return { html, text };
}
