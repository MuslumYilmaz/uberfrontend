// Wrong: counts only a to z, 0 to 9 and the accented Latin-1 letters as word characters, so Greek, Cyrillic and Japanese words and the digit ٣ are stripped away.
// Fails: treats letters and digits from any script as part of a word
// Word characters: a to z, 0 to 9 and the Latin-1 letters à to ÿ.
const EDGE_PUNCTUATION = /^[^a-z0-9à-ÿ]+|[^a-z0-9à-ÿ]+$/g;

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
    let top = null;
    let topCount = 0;
    for (const [follower, count] of counts) {
      // Strictly greater: on a tie, the follower that came first keeps the place.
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
