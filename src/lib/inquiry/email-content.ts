export type InquiryLine = [label: string, value: string];

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Plain text and HTML versions of one inquiry. Empty answers are left out. */
export function buildInquiryEmail(heading: string, lines: InquiryLine[]) {
  const answered = lines.filter(([, value]) => value.trim() !== "");
  const text = [heading, "", ...answered.map(([label, value]) => `${label}: ${value}`)].join("\n");
  const rows = answered
    .map(
      ([label, value]) =>
        `<tr><th align="left" valign="top" style="padding:8px 16px 8px 0;color:#4a6072;font-weight:normal">${escapeHtml(label)}</th>` +
        `<td style="padding:8px 0;color:#10263a">${escapeHtml(value).replaceAll("\n", "<br>")}</td></tr>`,
    )
    .join("");
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5">` +
    `<h1 style="font-size:20px;color:#02366b">${escapeHtml(heading)}</h1><table>${rows}</table></div>`;
  return { text, html };
}
