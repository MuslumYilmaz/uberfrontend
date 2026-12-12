// Wrong: counts in plain objects, so followers such as 10 and 2 come back in numeric order, and a trained constructor finds the object's inherited constructor instead of its own counts.
// Fails: predicts the word that most often followed it, across sentences
// Fails: breaks a tie in favour of the follower that first came after the word
const EDGE_PUNCTUATION = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;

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
  // word -> { follower: count } in plain objects.
  const followers = {};
  for (const sentence of sentences) {
    const words = toWords(sentence);
    for (let i = 0; i + 1 < words.length; i++) {
      const counts = followers[words[i]] || (followers[words[i]] = {});
      counts[words[i + 1]] = (counts[words[i + 1]] || 0) + 1;
    }
  }
  return {
    predict(word) {
      if (typeof word !== 'string') {
        throw new TypeError('predict expects a word as a string');
      }
      const counts = Object.hasOwn(followers, normalize(word)) ? followers[normalize(word)] : null;
      if (counts === null) {
        return null;
      }
      let top = null;
      let topCount = 0;
      // for...in lists integer-like keys such as '2' and '10' first, in numeric order, not in insertion order.
      for (const follower in counts) {
        if (counts[follower] > topCount) {
          top = follower;
          topCount = counts[follower];
        }
      }
      return top;
    },
  };
}
