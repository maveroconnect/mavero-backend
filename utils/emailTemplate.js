// utils/emailTemplate.js

const BRAND = {
  name: process.env.APP_NAME || 'Mavero',
  color: '#2870EF',
  colorDark: '#174FB9',
  website: 'https://app.maveroconnect.com',
  support: 'support@maveroconnect.com',
  logoUrl:  'https://res.cloudinary.com/pooxufzm/image/upload/v1795783773/logo1.png',
};

/**
 * Universal email template.
 *
 * @param {Object} opts
 * @param {string}   opts.subject          - Email subject (also used as fallback title)
 * @param {string}   [opts.preheader]      - Hidden preview text
 * @param {string}   opts.title            - Main headline
 * @param {string}   opts.body             - Main HTML (paragraphs, lists, etc.)
 * @param {string}   [opts.greeting]       - e.g. "Hi John," — rendered above body
 * @param {string}   [opts.code]           - If set, renders a big 4/6-digit code box
 * @param {string}   [opts.codeLabel]      - Label above code (default "Your code")
 * @param {string}   [opts.ctaLabel]       - Button label (requires ctaUrl)
 * @param {string}   [opts.ctaUrl]         - Button URL
 * @param {string}   [opts.note]           - Small colored note box
 * @param {'info'|'success'|'warning'} [opts.noteType] - Note color (default info)
 * @param {Array<{label:string,value:string}>} [opts.details] - Key/value rows (receipts, confirmations)
 * @param {string}   [opts.footerNote]     - Extra line above footer
 * @param {boolean}  [opts.showFooter]     - Default true; set false to hide the footer block
 */
function buildEmail(opts = {}) {
  const {
    subject = BRAND.name,
    preheader = '',
    title = '',
    greeting = '',
    body = '',
    code = '',
    codeLabel = 'Your code',
    ctaLabel = '',
    ctaUrl = '',
    note = '',
    noteType = 'info',
    details = null,
    footerNote = '',
    showFooter = true,
  } = opts;

  // ---- Note palette ----
  const notePalette = {
    info: { bg: '#eff6ff', border: '#bfdbfe', color: '#1e40af' },
    success: { bg: '#ecfdf5', border: '#a7f3d0', color: '#065f46' },
    warning: { bg: '#fffbeb', border: '#fde68a', color: '#92400e' },
  };
  const noteColors = notePalette[noteType] || notePalette.info;

  // ---- Code box ----
  const codeBlock = code
    ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
        <tr>
          <td align="center" style="background:#f4f6fb;border:1px dashed ${BRAND.color};border-radius:12px;padding:24px;">
            <div style="font-size:12px;color:#6b7280;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px;">
              ${codeLabel}
            </div>
            <div style="font-size:36px;font-weight:800;letter-spacing:10px;color:${BRAND.colorDark};">
              ${code}
            </div>
          </td>
        </tr>
      </table>
    `
    : '';

  // ---- CTA button ----
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;">
        <tr>
          <td align="center" style="border-radius:8px;background:${BRAND.color};">
            <a href="${ctaUrl}" target="_blank"
               style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">
              ${ctaLabel}
            </a>
          </td>
        </tr>
      </table>
    `
      : '';

  // ---- Note box ----
  const noteBlock = note
    ? `
      <div style="margin:20px 0;padding:14px 16px;background:${noteColors.bg};border:1px solid ${noteColors.border};border-radius:10px;color:${noteColors.color};font-size:14px;line-height:1.6;">
        ${note}
      </div>
    `
    : '';

  // ---- Details table ----
  const detailsBlock = Array.isArray(details) && details.length
    ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;border:1px solid #eef2f7;border-radius:10px;overflow:hidden;">
        ${details
          .map(
            (row, i) => `
          <tr style="background:${i % 2 === 0 ? '#ffffff' : '#f9fafb'};">
            <td style="padding:12px 16px;font-size:14px;color:#6b7280;width:45%;">${row.label}</td>
            <td style="padding:12px 16px;font-size:14px;font-weight:600;color:#111827;text-align:right;">${row.value}</td>
          </tr>
        `
          )
          .join('')}
      </table>
    `
    : '';

  // ---- Greeting ----
  const greetingBlock = greeting
    ? `<p style="margin:0 0 16px 0;font-size:15px;color:#4b5563;">${greeting}</p>`
    : '';

  // ---- Footer ----
  const footerBlock = showFooter
    ? `
      <tr>
        <td style="background-color:#f9fafb;padding:24px 40px;border-top:1px solid #eef2f7;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr>
              <td align="center" style="font-size:13px;color:#6b7280;line-height:1.6;">
                ${footerNote ? `<div style="margin-bottom:12px;">${footerNote}</div>` : ''}
                Need help? Contact us at
                <a href="mailto:${BRAND.support}" style="color:${BRAND.color};text-decoration:none;font-weight:600;">
                  ${BRAND.support}
                </a>
                <br/>
                <a href="${BRAND.website}" style="color:${BRAND.color};text-decoration:none;font-weight:600;">
                  ${BRAND.website}
                </a>
                <div style="margin-top:12px;font-size:12px;color:#9ca3af;">
                  © ${new Date().getFullYear()} ${BRAND.name}. All rights reserved.
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `
    : '';

  // ---- Full HTML ----
  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">

  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    ${preheader}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f6fb;padding:32px 16px;">
    <tr>
      <td align="center">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 6px 24px rgba(23,79,185,0.08);">

          <!-- HEADER -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg, ${BRAND.color} 0%, ${BRAND.colorDark} 100%);padding:32px 24px;">
              <img src="${BRAND.logoUrl}" alt="${BRAND.name}" width="64" height="64" style="display:block;border-radius:12px;margin-bottom:12px;" />
              <div style="font-size:22px;font-weight:800;letter-spacing:2px;color:#ffffff;text-transform:uppercase;">
                ${BRAND.name}
              </div>
              <div style="font-size:13px;color:rgba(255,255,255,0.85);margin-top:4px;">
                Connecting people with trusted service providers
              </div>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="padding:40px 40px 32px 40px;">
              ${title ? `<h1 style="margin:0 0 16px 0;font-size:24px;line-height:1.3;font-weight:700;color:#111827;">${title}</h1>` : ''}
              ${greetingBlock}
              <div style="font-size:15px;line-height:1.65;color:#4b5563;">
                ${body}
              </div>
              ${detailsBlock}
              ${codeBlock}
              ${noteBlock}
              ${ctaBlock}
            </td>
          </tr>

          <!-- FOOTER -->
          ${footerBlock}

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
  `.trim();

  return { subject, html };
}

module.exports = { buildEmail, BRAND };