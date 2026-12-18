// Wrong: tests the edges one UTF-16 code unit at a time, so a letter outside the Basic Multilingual Plane, such as 𩸽, looks like two non-letters and is stripped.
// Fails: treats letters and digits from any script as part of a word
const WORD_UNIT = /[\p{L}\p{N}]/u;

function normalize(token) {
  const lower = token.toLowerCase();
  let start = 0;
  let end = lower.length;
  while (start < end && !WORD_UNIT.test(lower[start])) start++;
  while (end > start && !WORD_UNIT.test(lower[end - 1])) end--;
  return lower.slice(start, end);
}

function toWords(sentence) {
  return sentence.split(/\s+/).map(normalize).filter((word) => word !== '');
}

export default function buildPredictor(sentences) {
  if (!Array.isArray(sentences) || !sentences.every((s) => typeof s === 'string')) {
    throw new TypeError('buildPredictor expects an array of sentence strings');
  }
  const followers = new Map();
  for (const sentence of sentences) {
    const words = toWords(sentence);
    for (let i = 0; i + 1 < words.length; i++) {
      let counts = followers.get(words[i]);
      if (counts === undefined) {
        counts = new Map();
        followers.set(words[i], counts);
      }
      counts.set(words[i + 1], (counts.get(words[i + 1]) ?? 0) + 1);
    }
  }
  const best = new Map();
  for (const [word, counts] of followers) {
    let top = null;
    let topCount = 0;
    for (const [follower, count] of counts) {
      if (count > topCount) {
        top = follower;
        topCount = count;
      }
    }
    best.set(word, top);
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
