/**
 * Where an opening tag (`head`, `html`) ends in a document's source, past its attributes, skipping comments: a
 * starter that says `<!-- Edit only the <head> -->` before its real head must not get styles or scripts put inside
 * that comment, where they never apply. -1 when the source has no such tag.
 */
export function openingTagEnd(source: string, tag: string): number {
  const pattern = new RegExp(`<!--[\\s\\S]*?(?:-->|$)|<${tag}(?:\\s[^>]*)?>`, 'gi');
  for (const match of source.matchAll(pattern)) {
    if (!match[0].startsWith('<!--')) return (match.index ?? 0) + match[0].length;
  }
  return -1;
}

/** `insert` placed right after the opening tag, or null when the source has none outside comments. */
export function afterOpeningTag(source: string, tag: string, insert: string): string | null {
  const end = openingTagEnd(source, tag);
  return end < 0 ? null : `${source.slice(0, end)}${insert}${source.slice(end)}`;
}

/**
 * A script element with its text, or a lone `<script src="x"/>`, which would take the rest of the page in as its text.
 * As in the browser, the name ends at white space, a slash or the bracket, and an end tag may hold more than its name:
 * `</script foo>` closes a script too.
 */
const SCRIPT = /<script(?:[\s/][^>]*)?>([\s\S]*?)<\/script(?:[\s/][^>]*)?>|<script(?:[\s/][^>]*)?\/\s*>/gi;

/**
 * The source without its script elements, repeated until none is left: what stands around one can join into another.
 * A script that is never closed stays, as the browser reads the rest of the page as its text.
 */
export function withoutScripts(source: string): string {
  let text = source;
  let before: string;
  do {
    before = text;
    text = text.replace(SCRIPT, '');
  } while (text !== before);
  return text;
}

/** The text of each script element in the source. */
export function scriptTexts(source: string): string[] {
  return Array.from(source.matchAll(SCRIPT), (match) => match[1] ?? '');
}
