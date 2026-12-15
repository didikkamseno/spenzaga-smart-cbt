import { describe, expect, it } from "vitest";
import { getRichTextPlainText, sanitizeRichHtml } from "@/lib/richText";

describe("rich question content", () => {
  it("keeps basic formatting and safe images while removing executable markup", () => {
    const html = '<p><strong>Perhatikan</strong> gambar ini <img src="https://school.test/chart.png" alt="Grafik" onerror="alert(1)"><script>alert(1)</script></p>';
    const sanitized = sanitizeRichHtml(html);

    expect(sanitized).toContain("<strong>Perhatikan</strong>");
    expect(sanitized).toContain('<img src="https://school.test/chart.png" alt="Grafik">');
    expect(sanitized).not.toContain("onerror");
    expect(sanitized).not.toContain("<script>");
  });

  it("removes unsafe image URLs and returns readable search text", () => {
    const sanitized = sanitizeRichHtml('<p>Hitung <img src="javascript:alert(1)" alt="gambar"> hasil</p>');

    expect(sanitized).not.toContain("javascript:");
    expect(getRichTextPlainText(sanitized)).toBe("Hitung gambar hasil");
  });
});