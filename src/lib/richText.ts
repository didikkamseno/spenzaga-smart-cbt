const allowedTags = new Set([
  "A", "B", "BLOCKQUOTE", "BR", "EM", "H1", "H2", "H3", "HR", "I", "IMG", "LI", "OL", "P", "SPAN", "STRONG", "U", "UL",
]);

const blockedTags = new Set(["IFRAME", "OBJECT", "SCRIPT", "STYLE", "SVG"]);

const escapeText = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const isSafeUrl = (value: string) => {
  const url = value.trim();
  if (!url) return false;
  if (/^(https?:\/\/|\/|\.\/|\.\.\/|#)/i.test(url)) return true;
  return false;
};

const cleanNode = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) return escapeText(node.textContent || "");
  if (!(node instanceof Element)) return "";

  const tag = node.tagName.toUpperCase();
  if (blockedTags.has(tag)) return "";

  const children = Array.from(node.childNodes).map(cleanNode).join("");
  if (!allowedTags.has(tag)) return children;

  if (tag === "IMG") {
    const src = node.getAttribute("src") || "";
    if (!isSafeUrl(src)) return escapeText(node.getAttribute("alt") || "");
    const alt = node.getAttribute("alt") || "";
    return `<img src="${escapeText(src)}" alt="${escapeText(alt)}">`;
  }

  if (tag === "A") {
    const href = node.getAttribute("href") || "";
    const title = node.getAttribute("title");
    const safeTitle = title ? ` title="${escapeText(title)}"` : "";
    return isSafeUrl(href)
      ? `<a href="${escapeText(href)}"${safeTitle}>${children}</a>`
      : children;
  }

  return `<${tag.toLowerCase()}>${children}</${tag.toLowerCase()}>`;
};

export const sanitizeRichHtml = (html: string) => {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  return Array.from(parsed.body.childNodes).map(cleanNode).join("");
};

export const getRichTextPlainText = (html: string) => {
  const parsed = new DOMParser().parseFromString(sanitizeRichHtml(html), "text/html");
  return parsed.body.textContent || "";
};