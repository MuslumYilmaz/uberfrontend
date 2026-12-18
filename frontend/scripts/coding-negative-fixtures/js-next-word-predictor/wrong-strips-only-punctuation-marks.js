// Wrong: strips only punctuation marks (\p{P}) from the edges of a word, so a symbol such as $, +, € or < stays on it.
// Fails: compares words without case and strips punctuation and symbols at their edges
const EDGE_PUNCT = /^\p{P}+|\p{P}+$/gu;
const HAS_WORD_CHAR = /[\p{L}\p{N}]/u;

function normalize(token) {
  return token.toLowerCase().replace(EDGE_PUNCT, '');
}

function toWords(sentence) {
  return sentence
    .split(/\s+/)
    .map(normalize)
    .filter((w) => HAS_WORD_CHAR.test(w));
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
