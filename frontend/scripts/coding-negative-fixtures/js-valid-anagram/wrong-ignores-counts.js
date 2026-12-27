// Wrong: checks that every character of s occurs in t, but not how often.
// Fails: fails when character frequencies differ
export default function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const chars = new Set(t);
  for (const ch of s) {
    if (!chars.has(ch)) return false;
  }
  return true;
}
