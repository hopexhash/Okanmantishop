/** Splits Markdown into sections at level-2 headings ("## Title"). Text before the first heading is `intro`. */
export function splitSections(md: string): { intro: string; sections: { title: string; body: string }[] } {
  const parts = md.split(/^##\s+(.+)$/m);
  const intro = parts[0].trim();
  const sections: { title: string; body: string }[] = [];
  for (let i = 1; i < parts.length; i += 2) sections.push({ title: parts[i].trim(), body: (parts[i + 1] ?? "").trim() });
  return { intro, sections };
}
