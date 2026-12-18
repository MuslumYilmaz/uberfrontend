// Right: ranks the followers by count, then by first appearance, and takes the first.
const EDGE_PUNCTUATION = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}\p{M}]+$/gu;

// Lowercases a token and strips punctuation from its edges. '' means the token holds no word.
function normalize(token) {
  return token.toLowerCase().replace(EDGE_PUNCTUATION, '');
}

function toWords(sentence) {
  return sentence.split(/\s+/).map(normalize).filter((word) => word !== '');
}

export default function buildPredictor(sentences) {
  if (!Array.isArray(sentences) || !sentences.every((sentence) => typeof sentence === 'string')) {
    throw new TypeError('buildPredictor expects an array of sentence strings');
  }
  // word -> Map of follower -> count. A Map keeps the followers in the order they first followed the word.
  const followers = new Map();
  for (const sentence of sentences) {
    const words = toWords(sentence);
    // Pairs stay inside one sentence, so a sentence's last word never links to the next sentence.
    for (let i = 0; i + 1 < words.length; i++) {
      let counts = followers.get(words[i]);
      if (counts === undefined) {
        counts = new Map();
        followers.set(words[i], counts);
      }
      counts.set(words[i + 1], (counts.get(words[i + 1]) ?? 0) + 1);
    }
  }
  // Pick every word's prediction once, so each query is a lookup.
  const best = new Map();
  for (const [word, counts] of followers) {
    // Rank by count, then by the order of first appearance, which is the Map's order.
    const ranked = [...counts].map(([follower, count], first) => ({ follower, count, first }));
    ranked.sort((a, b) => b.count - a.count || a.first - b.first);
    best.set(word, ranked[0].follower);
  }
  return {
    predict(word) {
      if (typeof word !== 'string') {
        throw new TypeError('predict expects a word as a string');
      }
      return best.get(normalize(word)) ?? null;
    },
  };
}
