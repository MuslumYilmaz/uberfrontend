// Wrong: updates the leader only on a greater count while counting, so a tie goes to the follower that reached the count first.
// Fails: breaks a tie in favour of the follower that first came after the word
// Fails: predicts the expected follower for every word of a generated corpus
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
  // word -> { followers: Map of follower -> { count, first }, top }, with the prediction kept up to date.
  const stats = new Map();
  for (const sentence of sentences) {
    const words = toWords(sentence);
    for (let i = 0; i + 1 < words.length; i++) {
      let entry = stats.get(words[i]);
      if (entry === undefined) {
        entry = { followers: new Map(), top: null };
        stats.set(words[i], entry);
      }
      const follower = words[i + 1];
      let seen = entry.followers.get(follower);
      if (seen === undefined) {
        // first records the order in which followers first appeared after this word.
        seen = { count: 0, first: entry.followers.size };
        entry.followers.set(follower, seen);
      }
      seen.count += 1;
      const top = entry.top === null ? null : entry.followers.get(entry.top);
      // Reaching the top count first is not enough: a tie goes to the follower that appeared first.
      if (top === null || seen.count > top.count) {
        entry.top = follower;
      }
    }
  }
  return {
    predict(word) {
      if (typeof word !== 'string') {
        throw new TypeError('predict expects a word as a string');
      }
      return stats.get(normalize(word))?.top ?? null;
    },
  };
}
