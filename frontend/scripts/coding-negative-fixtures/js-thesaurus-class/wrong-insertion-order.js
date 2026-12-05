// Wrong: relatedTo and search return words in the order they were stored instead of alphabetical order.
// Fails: merges groups that share a word, through any chain of shared words
// Fails: lists the other related words in alphabetical order
// Fails: finds stored words by prefix in alphabetical order
// Fails: stores each word once, however often it is added
// Fails: returns new arrays that the caller can change freely
// Fails: leaves the word lists it is given unchanged, frozen lists included
// Fails: agrees with a small relation model on generated additions
// Fails: handles 20,000 words joined pair by pair in either order, then 40,000 questions
// Fails: addRelated throws a TypeError for a list or a word it cannot store, and stores nothing
// Fails: areRelated, relatedTo and search throw a TypeError for a word or prefix they cannot use
const WORD = /^[a-z]+$/;
const PREFIX = /^[a-z]*$/;

function assertWord(word, name) {
  if (typeof word !== 'string' || !WORD.test(word)) {
    throw new TypeError(`${name} expects a word made of the letters a to z`);
  }
}

function assertWords(words) {
  if (!Array.isArray(words)) {
    throw new TypeError('addRelated expects an array of words');
  }
  for (let i = 0; i < words.length; i++) {
    assertWord(words[i], 'addRelated');
  }
}

function assertPrefix(prefix) {
  if (typeof prefix !== 'string' || !PREFIX.test(prefix)) {
    throw new TypeError('search expects a prefix made of the letters a to z');
  }
}

class Thesaurus {
  // Each word maps to the Set of its group, and every member of a group shares that one Set.
  #groupOf = new Map();

  addRelated(words) {
    assertWords(words);
    let group = null;
    for (const word of words) {
      const current = this.#groupOf.get(word);
      if (current === undefined) {
        if (group === null) {
          group = new Set();
        }
        group.add(word);
        this.#groupOf.set(word, group);
      } else if (group === null) {
        group = current;
      } else if (current !== group) {
        group = this.#merge(group, current);
      }
    }
  }

  #merge(first, second) {
    const [smaller, larger] = first.size < second.size ? [first, second] : [second, first];
    for (const word of smaller) {
      larger.add(word);
      this.#groupOf.set(word, larger);
    }
    return larger;
  }

  areRelated(first, second) {
    assertWord(first, 'areRelated');
    assertWord(second, 'areRelated');
    const group = this.#groupOf.get(first);
    return group !== undefined && group.has(second);
  }

  relatedTo(word) {
    assertWord(word, 'relatedTo');
    const group = this.#groupOf.get(word);
    const others = [];
    if (group !== undefined) {
      for (const other of group) {
        if (other !== word) {
          others.push(other);
        }
      }
    }
    return others;
  }

  search(prefix) {
    assertPrefix(prefix);
    const found = [];
    for (const word of this.#groupOf.keys()) {
      if (word.startsWith(prefix)) {
        found.push(word);
      }
    }
    return found;
  }
}

export default Thesaurus;
