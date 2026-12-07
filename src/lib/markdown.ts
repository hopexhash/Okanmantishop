/**
 * Tiny, safe Markdown subset renderer for admin-editable pages (no raw HTML allowed):
 * # / ## / ### headings, paragraphs, - lists, 1. lists, **bold**, *italic*, [link](url), > quote, ---
 */
const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function inline(s: string): string {
  let out = esc(s);
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>");
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text: string, href: string) => {
    const decoded = href.replace(/&amp;/g, "&");
    const safe = /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(decoded) ? href : "#";
    const ext = /^https?:\/\//i.test(decoded) ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${safe}"${ext}>${text}</a>`;
  });
  return out;
}

export function renderMarkdown(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  // Heading outline: the highest heading in the text becomes <h2> (the page has its own <h1>), so
  // levels never skip. The original look (# → h2 style, ## → h3 style, …) is kept via a class.
  const top = Math.min(4, ...lines.map((l) => l.match(/^(#{1,3})\s+/)?.[1].length ?? 4));
  const html: string[] = [];
  let para: string[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;
  const flushPara = () => {
    if (para.length) html.push(`<p>${inline(para.join(" "))}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) html.push(`<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.type}>`);
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    let m: RegExpMatchArray | null;
    if (!line.trim()) {
      flushPara();
      flushList();
    } else if ((m = line.match(/^(#{1,3})\s+(.*)$/))) {
      flushPara();
      flushList();
      const level = m[1].length - top + 2;
      const look = m[1].length + 1;
      html.push(`<h${level}${look !== level ? ` class="md-h${look}"` : ""}>${inline(m[2])}</h${level}>`);
    } else if (/^---+$/.test(line.trim())) {
      flushPara();
      flushList();
      html.push("<hr>");
    } else if ((m = line.match(/^\s*[-*]\s+(.*)$/))) {
      flushPara();
      if (!list || list.type !== "ul") {
        flushList();
        list = { type: "ul", items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      flushPara();
      if (!list || list.type !== "ol") {
        flushList();
        list = { type: "ol", items: [] };
      }
      list.items.push(m[1]);
    } else if ((m = line.match(/^>\s?(.*)$/))) {
      flushPara();
      flushList();
      html.push(`<blockquote>${inline(m[1])}</blockquote>`);
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  return html.join("\n");
}
