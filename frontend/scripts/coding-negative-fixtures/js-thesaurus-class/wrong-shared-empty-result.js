// Wrong: relatedTo returns one module-level empty array for every word without relatives, so a caller can change later results.
// Fails: returns new arrays that the caller can change freely
// Fails: agrees with a small relation model on generated additions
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

const NONE = [];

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
    if (group === undefined || group.size === 1) {
      return NONE;
    }
    const others = [];
    if (group !== undefined) {
      for (const other of group) {
        if (other !== word) {
          others.push(other);
        }
      }
    }
    return others.sort();
  }

  search(prefix) {
    assertPrefix(prefix);
    const found = [];
    for (const word of this.#groupOf.keys()) {
      if (word.startsWith(prefix)) {
        found.push(word);
      }
    }
    return found.sort();
  }
}

export default Thesaurus;
