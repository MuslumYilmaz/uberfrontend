// Wrong: deletes every character that is not a letter, digit, mark or apostrophe anywhere in the token, so e-mail becomes email and 3.14 becomes 314.
// Fails: compares words without case and strips punctuation and symbols at their edges
function normalize(token) {
  return token
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}']/gu, '')
    .replace(/^'+|'+$/g, '');
}

function toWords(sentence) {
  return sentence.split(/\s+/).map(normalize).filter((word) => word !== '');
}

export default function buildPredictor(sentences) {
  if (!Array.isArray(sentences) || !sentences.every((sentence) => typeof sentence === 'string')) {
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